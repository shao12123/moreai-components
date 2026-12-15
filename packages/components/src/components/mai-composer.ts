import { html, nothing } from 'lit';
import { customElement, property, state } from 'lit/decorators.js';
import { MaiElement } from '../mai-element';
import './mai-icon';
import '../../../../js/composer-plus.js';

export type ComposerVariant = 'home' | 'chat';

const VARIANTS = new Set<ComposerVariant>(['home', 'chat']);

const DEFAULT_MODES = [
  '工作助手',
  '创作文档',
  '分析数据',
  '制作 PPT',
  '深度研究',
  '定时任务',
];

const DEFAULT_SPEEDS = ['快速', '深度'];

type PlusApi = {
  close: () => void;
  open: () => void;
};

type PlusGlobal = {
  initComposerPlus?: (
    root: Element,
    options?: { onSelect?: (key: string, item?: Element) => boolean | void },
  ) => PlusApi | null;
};

function parseJsonList(raw: string, fallback: string[]): string[] {
  const text = raw.trim();
  if (!text) return fallback.slice();
  try {
    const parsed = JSON.parse(text) as unknown;
    if (!Array.isArray(parsed)) return fallback.slice();
    return parsed.map((item) => String(item)).filter(Boolean);
  } catch {
    return fallback.slice();
  }
}

const PLUS_ICON = html`<mai-icon name="jia" size="sm"></mai-icon>`;
const SEND_ICON = html`<mai-icon name="shang-xiao" size="sm"></mai-icon>`;
const CLOSE_ICON = html`<mai-icon name="guanbi-xiao" size="sm"></mai-icon>`;
const SUGGEST_ICON = html`<mai-icon name="jiantouyoushangxiao" size="sm"></mai-icon>`;
const ZAP_ICON = html`<mai-icon name="shandian" size="sm"></mai-icon>`;

/**
 * MOREAI 对话输入。首页 `variant=home`（模式 Tab、积分、速度、建议词）；
 * 内页 `variant=chat`（figma 壳 + 加号 + 发送）。加号菜单挂 `js/composer-plus.js`。
 *
 * 图标走 `mai-icon`：`jia` / `shang-xiao` / `guanbi-xiao` / `jiantouyoushangxiao` / `shandian`。
 * 尺寸由宿主 CSS `font-size` 锁定。
 *
 * <mai-composer variant="home" credits-text="还剩 90 积分"></mai-composer>
 * <mai-composer variant="chat" placeholder="有什么想问的"></mai-composer>
 *
 * 事件：`submit` / `input` / `change` / `mode-change` / `speed-change` / `plus-select` /
 * `credits-dismiss` / `upgrade` / `suggest`。
 * 不做灵感网格、提及编辑器、技能面板、流式停止。
 */
@customElement('mai-composer')
export class MaiComposer extends MaiElement {
  @property({ reflect: true })
  variant: ComposerVariant = 'chat';

  @property()
  placeholder = '';

  @property()
  value = '';

  @property({ type: Boolean, reflect: true })
  disabled = false;

  @property({ reflect: true })
  mode = '工作助手';

  @property({ reflect: true })
  speed = '快速';

  @property({ attribute: 'credits-text' })
  creditsText = '还剩 90 积分';

  @property({ type: Boolean, attribute: 'credits-hidden', reflect: true })
  creditsHidden = false;

  /** JSON 字符串数组，如 `["工作助手","创作文档"]` */
  @property()
  modes = '';

  /** JSON 字符串数组；空则不渲染建议词 */
  @property()
  suggestions = '';

  /** JSON 字符串数组，默认快速 / 深度 */
  @property()
  speeds = '';

  @state()
  private _speedOpen = false;

  #plusApi: PlusApi | null = null;

  protected override contentSelector(): string | null {
    return null;
  }

  protected override updated(): void {
    super.updated();
    const ta = this.querySelector('textarea');
    if (ta && ta.value !== this.value) ta.value = this.value;
    this.#bindPlus();
  }


  #modeList(): string[] {
    return parseJsonList(this.modes, DEFAULT_MODES);
  }

  #speedList(): string[] {
    return parseJsonList(this.speeds, DEFAULT_SPEEDS);
  }

  #suggestList(): string[] {
    return parseJsonList(this.suggestions, []);
  }

  #canSubmit(): boolean {
    return !this.disabled && this.value.trim().length > 0;
  }

  #placeholder(): string {
    if (this.placeholder.trim()) return this.placeholder;
    return this.variant === 'home' ? '描述你想处理的工作或问题' : '有什么想问的';
  }

  #emit(name: string, detail: Record<string, unknown>): void {
    this.dispatchEvent(
      new CustomEvent(name, {
        detail,
        bubbles: true,
        composed: true,
      }),
    );
  }

  #onInput(event: Event): void {
    const ta = event.target as HTMLTextAreaElement;
    this.value = ta.value;
    this.#emit('input', { value: this.value });
  }

  #onChange(event: Event): void {
    const ta = event.target as HTMLTextAreaElement;
    this.value = ta.value;
    this.#emit('change', { value: this.value });
  }

  #submit(): void {
    if (!this.#canSubmit()) return;
    this.#emit('submit', {
      value: this.value.trim(),
      mode: this.variant === 'home' ? this.mode : undefined,
      speed: this.variant === 'home' ? this.speed : undefined,
    });
  }

  #onKeydown(event: KeyboardEvent): void {
    if (event.key === 'Enter' && !event.shiftKey) {
      event.preventDefault();
      this.#submit();
    }
  }

  #setMode(next: string): void {
    if (this.mode === next) return;
    this.mode = next;
    this.#emit('mode-change', { mode: next });
  }

  #setSpeed(next: string): void {
    this.speed = next;
    this._speedOpen = false;
    this.#emit('speed-change', { speed: next });
  }

  #bindPlus(): void {
    const root = this.querySelector('[data-composer-plus]');
    if (!root) return;
    if (root instanceof HTMLElement && root.dataset.composerPlusReady === '1') return;
    const api = (globalThis as unknown as PlusGlobal).initComposerPlus;
    if (!api) return;
    this.#plusApi = api(root, {
      onSelect: (key, item) => {
        this.#emit('plus-select', { key, item });
      },
    });
  }

  #closeMenus(): void {
    this.#plusApi?.close();
    this._speedOpen = false;
  }

  protected override render() {
    const variant = VARIANTS.has(this.variant) ? this.variant : 'chat';
    return variant === 'home' ? this.#renderHome() : this.#renderChat();
  }

  #renderHome() {
    const modes = this.#modeList();
    const speeds = this.#speedList();
    const suggestions = this.#suggestList();
    const ready = this.#canSubmit();
    const activeMode = modes.includes(this.mode) ? this.mode : modes[0] || this.mode;

    return html`
      <section class="home-composer" aria-label="发消息">
        <div class="home-modes" role="tablist" aria-label="模式">
          ${modes.map(
            (item) => html`
              <button
                type="button"
                class="home-mode ${item === activeMode ? 'is-on' : ''}"
                role="tab"
                aria-selected=${item === activeMode ? 'true' : 'false'}
                ?disabled=${this.disabled}
                @click=${() => this.#setMode(item)}
              >
                ${item}
              </button>
            `,
          )}
        </div>
        <div class="home-panel">
          <div class="home-field">
            <slot name="top"></slot>
            <textarea
              rows="2"
              aria-label="消息"
              placeholder=${this.#placeholder()}
              .value=${this.value}
              ?disabled=${this.disabled}
              @input=${this.#onInput}
              @change=${this.#onChange}
              @keydown=${this.#onKeydown}
            ></textarea>
          </div>
          <div class="home-tools">
            <div class="home-plus" data-composer-plus data-composer-plus-manual>
              <button
                type="button"
                class="home-icon-btn composer-plus"
                aria-label="添加"
                aria-expanded="false"
                aria-haspopup="menu"
                ?disabled=${this.disabled}
                @click=${() => {
                  this._speedOpen = false;
                }}
              >
                ${PLUS_ICON}
              </button>
            </div>
            <div class="home-meta">
              ${this.creditsHidden || !this.creditsText.trim()
                ? nothing
                : html`
                    <span class="home-credits">
                      ${ZAP_ICON}
                      <span>${this.creditsText}</span>
                      <button
                        type="button"
                        class="home-linkish"
                        @click=${() => this.#emit('upgrade', {})}
                      >
                        升级
                      </button>
                      <button
                        type="button"
                        class="home-icon-btn"
                        aria-label="关闭提示"
                        @click=${() => {
                          this.creditsHidden = true;
                          this.#emit('credits-dismiss', {});
                        }}
                      >
                        ${CLOSE_ICON}
                      </button>
                    </span>
                  `}
              <div class="home-speed">
                <button
                  type="button"
                  class="home-speed-btn"
                  aria-expanded=${this._speedOpen ? 'true' : 'false'}
                  ?disabled=${this.disabled}
                  @click=${(event: Event) => {
                    event.stopPropagation();
                    this.#plusApi?.close();
                    this._speedOpen = !this._speedOpen;
                  }}
                >
                  ${this.speed}
                </button>
                <div class="home-menu home-speed-menu" role="menu" ?hidden=${!this._speedOpen}>
                  ${speeds.map(
                    (item) => html`
                      <button
                        type="button"
                        role="menuitem"
                        class=${item === this.speed ? 'is-on' : ''}
                        data-speed=${item}
                        @click=${() => this.#setSpeed(item)}
                      >
                        ${item}
                      </button>
                    `,
                  )}
                </div>
              </div>
              <button
                type="button"
                class="home-send ${ready ? '' : 'is-off'}"
                aria-label="发送"
                ?disabled=${!ready}
                @click=${() => this.#submit()}
              >
                ${SEND_ICON}
              </button>
            </div>
          </div>
        </div>
      </section>
      ${suggestions.length
        ? html`
            <ul class="home-suggest">
              ${suggestions.map(
                (label) => html`
                  <li>
                    <button
                      type="button"
                      ?disabled=${this.disabled}
                      @click=${() => {
                        this.value = label;
                        this.#emit('suggest', { value: label });
                        this.#emit('input', { value: label });
                      }}
                    >
                      ${label}${SUGGEST_ICON}
                    </button>
                  </li>
                `,
              )}
            </ul>
          `
        : nothing}
    `;
  }

  #renderChat() {
    const ready = this.#canSubmit();
    return html`
      <form
        class="composer composer-figma"
        data-composer
        aria-label="发消息"
        @submit=${(event: Event) => {
          event.preventDefault();
          this.#submit();
        }}
      >
        <slot name="top"></slot>
        <textarea
          rows="2"
          data-composer-input
          aria-label="消息"
          placeholder=${this.#placeholder()}
          .value=${this.value}
          ?disabled=${this.disabled}
          @input=${this.#onInput}
          @change=${this.#onChange}
          @keydown=${this.#onKeydown}
        ></textarea>
        <div class="composer-tools">
          <div class="composer-plus-wrap" data-composer-plus>
            <button
              type="button"
              class="composer-plus"
              aria-label="添加文件或能力"
              aria-expanded="false"
              aria-haspopup="menu"
              ?disabled=${this.disabled}
            >
              ${PLUS_ICON}
            </button>
          </div>
          <slot name="meta"></slot>
          <button
            class="composer-send"
            type="submit"
            aria-label="发送消息"
            ?disabled=${!ready}
          >
            ${SEND_ICON}
          </button>
        </div>
      </form>
    `;
  }

  protected override firstUpdated(): void {
    document.addEventListener('click', this.#onDocClick);
  }

  #onDocClick = (event: MouseEvent): void => {
    if (!this._speedOpen) return;
    const path = event.composedPath();
    if (!path.includes(this)) this.#closeMenus();
    else {
      const speed = this.querySelector('.home-speed');
      if (speed && !path.includes(speed)) this._speedOpen = false;
    }
  };

  override disconnectedCallback(): void {
    document.removeEventListener('click', this.#onDocClick);
    this.#plusApi = null;
    const plus = this.querySelector('[data-composer-plus]');
    if (plus instanceof HTMLElement) delete plus.dataset.composerPlusReady;
    super.disconnectedCallback();
  }
}

declare global {
  interface HTMLElementTagNameMap {
    'mai-composer': MaiComposer;
  }
}
