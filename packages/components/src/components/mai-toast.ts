import { html, nothing, type PropertyValues } from 'lit';
import { customElement, property } from 'lit/decorators.js';
import { repeat } from 'lit/directives/repeat.js';
import { MaiElement } from '../mai-element';

export type MaiToastPosition =
  | 'top-left'
  | 'top-center'
  | 'top-right'
  | 'bottom-left'
  | 'bottom-center'
  | 'bottom-right';

export type MaiToastType = 'neutral' | 'info' | 'success' | 'warning' | 'error';

export type MaiToastDismissReason = 'timeout' | 'close' | 'action' | 'api' | 'overflow';

export type MaiToastAction = {
  label: string;
  value?: string;
};

export type MaiToastOptions = {
  /** 自定义 id；与可见条目同 id 时原地更新该条并重置计时。 */
  id?: string;
  duration?: number;
  type?: MaiToastType;
  action?: string | MaiToastAction;
  closable?: boolean;
  /** 富内容；传入后替代文本作为提示主体展示，message 仍用于事件。 */
  content?: Node;
};

export type MaiToastActionDetail = {
  id: string;
  message: string;
  action: { label: string; value?: string };
};

export type MaiToastDismissDetail = {
  id: string;
  message: string;
  reason: MaiToastDismissReason;
};

export type MaiToastOpenChangeDetail = {
  open: boolean;
};

type ToastItem = {
  id: string;
  message: string;
  content?: Node;
  type: MaiToastType;
  action: { label: string; value?: string } | null;
  closable: boolean;
  duration: number;
  remaining: number;
  timer: ReturnType<typeof setTimeout> | null;
  startedAt: number;
  hovered: boolean;
  focused: boolean;
};

const POSITIONS: ReadonlySet<string> = new Set([
  'top-left',
  'top-center',
  'top-right',
  'bottom-left',
  'bottom-center',
  'bottom-right',
]);

const TYPES: ReadonlySet<string> = new Set(['neutral', 'info', 'success', 'warning', 'error']);

const DEFAULT_DURATION = 1600;
const DEFAULT_MAX_VISIBLE = 3;

function isToastType(value: unknown): value is MaiToastType {
  return typeof value === 'string' && TYPES.has(value);
}

function normalizeDuration(value: unknown, fallback: number): number {
  if (typeof value !== 'number' || Number.isNaN(value)) return fallback;
  // 0、负数与 Infinity 都表示不自动关闭；其余正数按毫秒使用。
  if (!Number.isFinite(value) || value <= 0) return 0;
  return value;
}

function normalizeAction(value: unknown): { label: string; value?: string } | null {
  if (typeof value === 'string') {
    const label = value.trim();
    return label ? { label } : null;
  }
  if (!value || typeof value !== 'object') return null;
  const raw = value as { label?: unknown; value?: unknown };
  if (typeof raw.label !== 'string') return null;
  const label = raw.label.trim();
  if (!label) return null;
  return raw.value == null ? { label } : { label, value: String(raw.value) };
}

/**
 * 轻提示。一个 `<mai-toast>` 是一个定位容器，内部按条堆叠，每条有独立计时。
 *
 * <mai-toast id="toast" position="bottom-center" type="neutral" closable></mai-toast>
 * const toast = document.getElementById('toast');
 * toast.show('收藏成功'); // 默认 1.6s 后收起
 * toast.show('已删除', { duration: 0, action: '撤销' });
 * toast.show('已更新', { id: 'sync', content: someNode, duration: 3000 });
 * toast.hide('sync'); // 关闭指定条；hide() 关闭全部
 *
 * 默认堆叠最多 3 条（max-visible），超出时最早的以 reason 'overflow' 退出。
 * 悬停/聚焦暂停计时；页面隐藏或宿主断开时暂停，恢复后从剩余时间继续。
 * 事件：open-change / dismiss / action（cancelable，未取消时关闭该条）。
 */
@customElement('mai-toast')
export class MaiToast extends MaiElement {
  /** 最新一条可见提示的文案；直接赋值会更新最新一条。 */
  @property()
  message = '';

  /** 是否有提示显示；赋 true 用当前 message 弹出，赋 false 关闭全部。 */
  @property({ type: Boolean, reflect: true })
  open = false;

  @property({ reflect: true })
  position: MaiToastPosition = 'bottom-center';

  /** 宿主默认类型；单条可用 options.type 覆盖。 */
  @property({ reflect: true })
  type: MaiToastType = 'neutral';

  /** 宿主默认停留时长（毫秒），show 省略 duration 时使用；0/负数/Infinity 表示常驻。 */
  @property({ type: Number })
  duration = DEFAULT_DURATION;

  /** 宿主默认是否显示关闭按钮；单条可用 options.closable 覆盖。 */
  @property({ type: Boolean, reflect: true })
  closable = false;

  /** 同时最多可见条数；超出时淘汰最早一条。非法值回退 3。 */
  @property({ type: Number, attribute: 'max-visible' })
  maxVisible = DEFAULT_MAX_VISIBLE;

  #items: ToastItem[] = [];
  #seq = 0;
  #openState = false;
  #focusReturn: HTMLElement | null = null;
  #visibilityBound = false;

  protected override contentSelector(): string | null {
    return null;
  }

  /**
   * 弹出一条提示。第二参可继续传数字毫秒，也可传 options 对象。
   * 返回条目 id；空文案且无 content 时不创建，返回 ''。
   */
  show(text: string, durationOrOptions?: number | MaiToastOptions): string {
    return this.#upsert(text, durationOrOptions);
  }

  /**
   * 关闭全部（hide()）或指定 id 的一条（hide(id)）。返回是否命中了可见条目。
   */
  hide(id?: string): boolean {
    if (id === undefined) {
      if (!this.#items.length) {
        this.#settleOpen();
        return false;
      }
      for (const item of [...this.#items]) this.#dismiss(item.id, 'api');
      return true;
    }
    const target = this.#items.find((item) => item.id === id);
    if (!target) return false;
    return this.#dismiss(target.id, 'api');
  }

  override connectedCallback(): void {
    super.connectedCallback();
    if (!this.#visibilityBound) {
      document.addEventListener('visibilitychange', this.#onVisibilityChange);
      this.#visibilityBound = true;
    }
    if (this.#items.length) {
      for (const item of this.#items) {
        item.hovered = false;
        item.focused = false;
        this.#startTimer(item);
      }
    }
  }

  override disconnectedCallback(): void {
    for (const item of this.#items) this.#stopTimer(item, true);
    if (this.#visibilityBound) {
      document.removeEventListener('visibilitychange', this.#onVisibilityChange);
      this.#visibilityBound = false;
    }
    this.#focusReturn = null;
    super.disconnectedCallback();
  }

  protected override willUpdate(changed: PropertyValues<this>): void {
    super.willUpdate(changed);

    if (!POSITIONS.has(this.position)) this.position = 'bottom-center';
    if (!isToastType(this.type)) this.type = 'neutral';
    if (!Number.isInteger(this.maxVisible) || this.maxVisible < 1) {
      this.maxVisible = DEFAULT_MAX_VISIBLE;
    }
    const normalizedDuration = normalizeDuration(this.duration, DEFAULT_DURATION);
    if (normalizedDuration !== this.duration) this.duration = normalizedDuration;

    // 宿主 max-visible 调小时同样按溢出淘汰最早一条。
    while (this.#items.length > this.#maxVisible()) {
      const oldest = this.#items[0];
      if (!oldest) break;
      this.#dismiss(oldest.id, 'overflow');
    }

    if (changed.has('open')) {
      if (!this.open) {
        if (this.#items.length) {
          for (const item of [...this.#items]) this.#dismiss(item.id, 'api');
        }
      } else if (!this.#items.length) {
        // 属性驱动：open=true 时用当前 message 以宿主默认创建一条。
        if (!this.#upsert(this.message, { duration: this.duration })) {
          this.#settleOpen();
        }
      }
    }

    if (changed.has('message') && this.#items.length) {
      const newest = this.#items[this.#items.length - 1]!;
      if (newest.message !== this.message) {
        newest.message = this.message;
        this.requestUpdate();
      }
    }
  }

  protected override render() {
    return html`
      <div class="mai-toast__region" role="region" aria-label=${this.maiText('toast.region')}>
        ${repeat(
          this.#items,
          (item) => item.id,
          (item) => html`
            <div
              class="mai-toast__panel"
              data-toast-id=${item.id}
              data-type=${item.type}
              role=${item.type === 'error' ? 'alert' : 'status'}
              aria-live=${item.type === 'error' ? 'assertive' : 'polite'}
              aria-atomic="true"
              @pointerenter=${() => this.#onPointerEnter(item)}
              @pointerleave=${() => this.#onPointerLeave(item)}
              @focusin=${(event: FocusEvent) => this.#onFocusIn(item, event)}
              @focusout=${(event: FocusEvent) => this.#onFocusOut(item, event)}
              @keydown=${this.#onKeyDown}
            >
              <div class="mai-toast__content">${item.content ?? item.message}</div>
              ${item.action
                ? html`<button
                    type="button"
                    class="mai-toast__action"
                    @click=${(event: Event) => this.#onAction(event, item)}
                  >
                    ${item.action.label}
                  </button>`
                : nothing}
              ${item.closable
                ? html`<button
                    type="button"
                    class="mai-toast__close"
                    aria-label=${this.maiText('toast.close')}
                    @click=${() => this.#dismiss(item.id, 'close')}
                  >
                    <svg width="12" height="12" viewBox="0 0 12 12" fill="none" aria-hidden="true">
                      <path
                        d="M2.5 2.5l7 7m0-7l-7 7"
                        stroke="currentColor"
                        stroke-width="1.4"
                        stroke-linecap="round"
                      />
                    </svg>
                  </button>`
                : nothing}
            </div>
          `,
        )}
      </div>
    `;
  }

  #upsert(text: string, durationOrOptions?: number | MaiToastOptions): string {
    const options: MaiToastOptions =
      typeof durationOrOptions === 'number'
        ? { duration: durationOrOptions }
        : durationOrOptions && typeof durationOrOptions === 'object'
          ? durationOrOptions
          : {};

    const message = text == null ? '' : String(text);
    const content = typeof Node !== 'undefined' && options.content instanceof Node ? options.content : undefined;
    if (!message.trim() && !content) return '';

    const requestedId = typeof options.id === 'string' ? options.id.trim() : '';
    let id = requestedId;
    if (!id) {
      do {
        id = `mai-toast-${++this.#seq}`;
      } while (this.#items.some((item) => item.id === id));
    }

    const hostDuration = normalizeDuration(this.duration, DEFAULT_DURATION);
    const duration =
      options.duration === undefined ? hostDuration : normalizeDuration(options.duration, hostDuration);
    const hostType = isToastType(this.type) ? this.type : 'neutral';
    const type = isToastType(options.type) ? options.type : hostType;
    const action = normalizeAction(options.action);
    const closable = typeof options.closable === 'boolean' ? options.closable : Boolean(this.closable);

    const existing = this.#items.find((item) => item.id === id);
    if (existing) {
      // 同 id 原地更新：先清旧 timer，再按新选项重置剩余时长；悬停/聚焦状态保留。
      this.#stopTimer(existing, false);
      existing.message = message;
      existing.content = content;
      existing.type = type;
      existing.action = action;
      existing.closable = closable;
      existing.duration = duration;
      existing.remaining = duration;
      existing.startedAt = 0;
      this.#syncMessage();
      this.requestUpdate();
      this.#startTimer(existing);
      return id;
    }

    const item: ToastItem = {
      id,
      message,
      content,
      type,
      action,
      closable,
      duration,
      remaining: duration,
      timer: null,
      startedAt: 0,
      hovered: false,
      focused: false,
    };
    this.#items.push(item);
    this.#syncMessage();
    this.#settleOpen();

    while (this.#items.length > this.#maxVisible()) {
      const oldest = this.#items[0];
      if (!oldest) break;
      this.#dismiss(oldest.id, 'overflow');
    }

    this.requestUpdate();
    this.#startTimer(item);
    return id;
  }

  #maxVisible(): number {
    return Number.isInteger(this.maxVisible) && this.maxVisible >= 1 ? this.maxVisible : DEFAULT_MAX_VISIBLE;
  }

  #syncMessage(): void {
    const newest = this.#items[this.#items.length - 1];
    if (newest && this.message !== newest.message) this.message = newest.message;
  }

  #settleOpen(): void {
    const next = this.#items.length > 0;
    const prev = this.#openState;
    this.open = next;
    if (prev === next) return;
    this.#openState = next;
    this.#emit('open-change', { open: next } satisfies MaiToastOpenChangeDetail);
  }

  #emit(name: string, detail: unknown, cancelable = false): boolean {
    return this.dispatchEvent(
      new CustomEvent(name, { detail, bubbles: true, composed: true, cancelable }),
    );
  }

  #startTimer(item: ToastItem): void {
    if (!this.#items.includes(item) || item.timer != null) return;
    if (item.duration <= 0 || item.hovered || item.focused || !this.isConnected || document.hidden) return;
    if (item.remaining <= 0) {
      this.#dismiss(item.id, 'timeout');
      return;
    }
    item.startedAt = Date.now();
    item.timer = setTimeout(() => {
      item.timer = null;
      item.startedAt = 0;
      this.#dismiss(item.id, 'timeout');
    }, item.remaining);
  }

  #stopTimer(item: ToastItem, accumulate: boolean): void {
    if (item.timer != null) {
      clearTimeout(item.timer);
      item.timer = null;
    }
    if (accumulate && item.startedAt) {
      item.remaining = Math.max(0, item.remaining - (Date.now() - item.startedAt));
    }
    item.startedAt = 0;
  }

  #findItemElement(id: string): HTMLElement | null {
    const panels = this.querySelectorAll<HTMLElement>('.mai-toast__panel');
    for (const panel of panels) {
      if (panel.dataset.toastId === id) return panel;
    }
    return null;
  }

  #dismiss(id: string, reason: MaiToastDismissReason): boolean {
    const index = this.#items.findIndex((item) => item.id === id);
    if (index < 0) return false;
    const [item] = this.#items.splice(index, 1);
    if (!item) return false;
    this.#stopTimer(item, false);

    const panel = this.#findItemElement(id);
    const active = document.activeElement;
    const focusTarget =
      panel &&
      active instanceof Node &&
      panel.contains(active) &&
      this.#focusReturn &&
      this.#focusReturn.isConnected
        ? this.#focusReturn
        : null;

    if (this.#items.length === 0) {
      this.#focusReturn = null;
    } else if (index === this.#items.length) {
      // 被关闭的是最新一条：message 同步为剩余里最新一条。
      this.#syncMessage();
    }

    focusTarget?.focus();

    this.#settleOpen();
    this.requestUpdate();
    this.#emit('dismiss', { id: item.id, message: item.message, reason } satisfies MaiToastDismissDetail);
    return true;
  }

  #onPointerEnter(item: ToastItem): void {
    item.hovered = true;
    this.#stopTimer(item, true);
  }

  #onPointerLeave(item: ToastItem): void {
    item.hovered = false;
    if (!item.focused) this.#startTimer(item);
  }

  #onFocusIn(item: ToastItem, event: FocusEvent): void {
    if (!this.#focusReturn || !this.#focusReturn.isConnected) {
      const previous = event.relatedTarget;
      if (previous instanceof HTMLElement && previous !== this && !this.contains(previous)) {
        this.#focusReturn = previous;
      }
    }
    item.focused = true;
    this.#stopTimer(item, true);
  }

  #onFocusOut(item: ToastItem, event: FocusEvent): void {
    const panel = event.currentTarget;
    const next = event.relatedTarget;
    if (next instanceof Node && panel instanceof Node && panel.contains(next)) return;
    item.focused = false;
    if (!item.hovered) this.#startTimer(item);
  }

  #onAction(event: Event, item: ToastItem): void {
    if (!item.action) return;
    event.stopPropagation();
    const keepOpen = !this.#emit(
      'action',
      { id: item.id, message: item.message, action: { ...item.action } } satisfies MaiToastActionDetail,
      true,
    );
    if (!keepOpen) this.#dismiss(item.id, 'action');
  }

  #onKeyDown = (event: KeyboardEvent): void => {
    if (event.key !== 'Escape' && event.key !== 'Esc') return;
    const target = event.target instanceof Element ? event.target : null;
    const panel = target?.closest('.mai-toast__panel');
    if (!panel || !this.contains(panel)) return;
    const id = panel.getAttribute('data-toast-id');
    if (!id) return;
    event.preventDefault();
    event.stopPropagation();
    this.#dismiss(id, 'close');
  };

  #onVisibilityChange = (): void => {
    if (document.hidden) {
      for (const item of this.#items) this.#stopTimer(item, true);
      return;
    }
    for (const item of this.#items) {
      if (!item.hovered && !item.focused) this.#startTimer(item);
    }
  };
}

declare global {
  interface HTMLElementTagNameMap {
    'mai-toast': MaiToast;
  }
}
