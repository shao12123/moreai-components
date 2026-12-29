import { nothing } from 'lit';
import { customElement, property } from 'lit/decorators.js';
import { MaiElement } from '../mai-element';

export type TooltipSide = 'top' | 'right' | 'bottom' | 'left';
export type TooltipAlign = 'start' | 'center' | 'end';
export type TooltipAppearance = 'default' | 'chat';
export type TooltipOpenReason =
  | 'hover'
  | 'focus'
  | 'touch'
  | 'leave'
  | 'blur'
  | 'escape'
  | 'outside'
  | 'api';

export interface MaiTooltipOpenChangeDetail {
  open: boolean;
  reason: TooltipOpenReason;
}

const SIDES = new Set<TooltipSide>(['top', 'right', 'bottom', 'left']);
const ALIGNS = new Set<TooltipAlign>(['start', 'center', 'end']);
const OPPOSITE: Record<TooltipSide, TooltipSide> = {
  top: 'bottom',
  bottom: 'top',
  left: 'right',
  right: 'left',
};

/** 视口安全边距（现网 collisionPadding 常见 12，默认留 8 更贴近气泡 4px 偏移）。 */
const VIEWPORT_PADDING = 8;
/** 聚焦抑制标记：菜单关闭回焦只恢复操作位置，不当成一次新的 Tooltip 触发。 */
const SUPPRESS_FOCUS_ATTRIBUTE = 'data-tooltip-suppress-focus';

let tooltipSequence = 0;

/**
 * MOREAI 气泡提示。light DOM，默认把子元素当触发元素，content 属性或 slot="content" 当提示内容。
 *
 * <mai-tooltip content="复制">
 *   <button type="button">复制</button>
 * </mai-tooltip>
 *
 * <mai-tooltip content="说明" side="right" align="start" offset="8" delay="300" appearance="chat">
 *   <button type="button">悬停或聚焦</button>
 * </mai-tooltip>
 *
 * <mai-tooltip appearance="chat">
 *   <button type="button">富内容</button>
 *   <div slot="content"><strong>标题</strong><p>多行说明</p></div>
 * </mai-tooltip>
 *
 * 视觉对齐 moreai-electron 的 tooltip.tsx：default 为 popover 气泡（圆角 8、12/20、px12/py2、
 * light #E3E4E7 边框、z 90）；appearance="chat" 为深色气泡（#191a1d、white/90、14/22、px12/py8、
 * 圆角 6、drop-shadow、12×6 箭头、z 100）。hover 延迟由 delay 决定（默认 200ms），focus 立即打开；
 * 离开或失焦按 close-delay（默认 100ms）收起。Esc、视口外点击、触屏点按均可关闭，关闭不移动焦点。
 * 浮层挂在 body 下并用 fixed 定位，不被 overflow 裁切；滚动 / resize 时重算，空间不够自动 flip 并 clamp。
 *
 * open 反射属性；交互或 show()/hide() 派发可取消的 open-change（detail: { open, reason }），
 * preventDefault() 可保持原状态；外部直接写 open 属性/attribute 不派发事件。
 * 触发元素上的 data-tooltip-suppress-focus 会抑制由回焦引起的打开。
 */
@customElement('mai-tooltip')
export class MaiTooltip extends MaiElement {
  /** 纯文本内容；存在 slot="content" 子节点时以富内容为准 */
  @property()
  content = '';

  @property({ reflect: true })
  side: TooltipSide = 'top';

  @property({ reflect: true })
  align: TooltipAlign = 'center';

  /** 与触发元素的距离（px），对齐 Radix sideOffset 默认 4 */
  @property({ type: Number })
  offset = 4;

  /** hover 打开延迟（ms），focus 不受影响 */
  @property({ type: Number })
  delay = 200;

  /** 离开 / 失焦关闭延迟（ms） */
  @property({ type: Number, attribute: 'close-delay' })
  closeDelay = 100;

  @property({ reflect: true })
  appearance: TooltipAppearance = 'default';

  @property({ type: Boolean, reflect: true })
  open = false;

  /** 禁用后不响应交互并强制收起 */
  @property({ type: Boolean, reflect: true })
  disabled = false;

  readonly #tooltipId = `mai-tooltip-${++tooltipSequence}`;

  #popup: HTMLElement | null = null;
  #body: HTMLElement | null = null;
  #arrow: HTMLElement | null = null;
  #trigger: Element | null = null;
  #contentNodes: Node[] = [];

  #observer: MutationObserver | null = null;
  #openTimer: ReturnType<typeof setTimeout> | undefined;
  #closeTimer: ReturnType<typeof setTimeout> | undefined;

  #hovering = false;
  #focusWithin = false;
  #pointerDown = false;
  #pointerTimer: ReturnType<typeof setTimeout> | undefined;
  #globalBound = false;

  #ariaApplied = false;
  #ariaTrigger: Element | null = null;
  #savedDescribedBy: string | null = null;

  override connectedCallback(): void {
    super.connectedCallback();
    this.#ensurePopup();
    this.#collectContent();
    this.#moveContentNodes();
    this.#refreshTrigger();
    this.addEventListener('focusin', this.#onFocusIn);
    this.addEventListener('focusout', this.#onFocusOut);
    this.#observer = new MutationObserver(this.#onHostMutation);
    this.#observer.observe(this, { childList: true });
    if (this.open) this.#syncPopup();
  }

  override disconnectedCallback(): void {
    super.disconnectedCallback();
    this.#observer?.disconnect();
    this.#observer = null;
    this.removeEventListener('focusin', this.#onFocusIn);
    this.removeEventListener('focusout', this.#onFocusOut);
    this.#cancelTimers();
    this.#hovering = false;
    this.#focusWithin = false;
    this.#pointerDown = false;
    this.#unbindGlobal();
    this.#restoreAria();
    this.#popup?.remove();
    this.#popup = null;
    this.#body = null;
    this.#arrow = null;
  }

  /** 请求打开；受 disabled 与空内容约束，可被 open-change 取消 */
  show(): void {
    this.#requestOpen(true, 'api');
  }

  /** 请求关闭；可被 open-change 取消 */
  hide(): void {
    this.#requestOpen(false, 'api');
  }

  protected override updated(): void {
    if (!this.isConnected) return;
    if (this.disabled) {
      this.#cancelTimers();
      this.#hovering = false;
      this.#focusWithin = false;
      if (this.open) this.open = false;
    } else if (this.open && !this.#hasContent()) {
      this.open = false;
    }
    this.#syncPopup();
  }

  protected override render() {
    // 宿主子节点就是触发元素与 slot="content" 内容；不在这里渲染，避免覆盖作者 DOM。
    return nothing;
  }

  // #region 内容与触发元素
  #ensurePopup(): HTMLElement {
    if (this.#popup) return this.#popup;
    const doc = this.ownerDocument;
    const popup = doc.createElement('div');
    popup.className = 'mai-tooltip__content';
    popup.id = this.#tooltipId;
    popup.setAttribute('role', 'tooltip');
    popup.setAttribute('data-state', 'closed');
    popup.setAttribute('data-side', this.#normalizedSide());
    popup.setAttribute('data-align', this.#normalizedAlign());
    popup.setAttribute('data-appearance', this.#normalizedAppearance());
    popup.hidden = true;

    const body = doc.createElement('div');
    body.className = 'mai-tooltip__body';
    const arrow = doc.createElement('span');
    arrow.className = 'mai-tooltip__arrow';
    arrow.setAttribute('aria-hidden', 'true');
    popup.append(body, arrow);
    doc.body.append(popup);

    this.#popup = popup;
    this.#body = body;
    this.#arrow = arrow;
    return popup;
  }

  #collectContent(): void {
    for (const node of Array.from(this.childNodes)) {
      if (node.nodeType === Node.ELEMENT_NODE && (node as Element).getAttribute('slot') === 'content') {
        if (!this.#contentNodes.includes(node)) this.#contentNodes.push(node);
      }
    }
  }

  #moveContentNodes(): void {
    const body = this.#body;
    if (!body) return;
    this.#contentNodes = this.#contentNodes.filter((node) => node.parentNode !== null);
    for (const node of this.#contentNodes) {
      if (node.parentNode !== body) body.append(node);
    }
  }

  #renderContent(): void {
    const body = this.#body;
    if (!body) return;
    this.#contentNodes = this.#contentNodes.filter(
      (node) => node.parentNode === body || node.parentNode === this,
    );
    if (this.#contentNodes.length > 0) {
      for (const child of Array.from(body.childNodes)) {
        if (!this.#contentNodes.includes(child)) child.remove();
      }
      for (const node of this.#contentNodes) {
        if (node.parentNode !== body) body.append(node);
      }
      return;
    }
    const text = this.content;
    if (body.textContent !== text) body.textContent = text;
  }

  #hasContent(): boolean {
    return this.#contentNodes.length > 0 || this.content.trim().length > 0;
  }

  #resolveTrigger(): Element | null {
    let first: Element | null = null;
    for (const child of Array.from(this.children)) {
      if (child.getAttribute('slot') === 'content') continue;
      if (child.getAttribute('slot') === 'trigger') return child;
      if (!first) first = child;
    }
    return first;
  }

  #refreshTrigger(): boolean {
    const next = this.#resolveTrigger();
    if (next === this.#trigger) return false;
    if (this.#trigger) this.#detachTrigger(this.#trigger);
    this.#restoreAria();
    this.#trigger = next;
    if (next) this.#attachTrigger(next);
    if (next && this.open) {
      this.#syncAria();
      this.#position();
    }
    return true;
  }

  #attachTrigger(trigger: Element): void {
    trigger.addEventListener('pointerenter', this.#onPointerEnter);
    trigger.addEventListener('pointerleave', this.#onPointerLeave);
    trigger.addEventListener('pointerdown', this.#onPointerDown);
  }

  #detachTrigger(trigger: Element): void {
    trigger.removeEventListener('pointerenter', this.#onPointerEnter);
    trigger.removeEventListener('pointerleave', this.#onPointerLeave);
    trigger.removeEventListener('pointerdown', this.#onPointerDown);
  }

  #onHostMutation = (records: MutationRecord[]): void => {
    let contentChanged = false;
    for (const record of records) {
      for (const node of record.addedNodes) {
        if (
          node.nodeType === Node.ELEMENT_NODE &&
          (node as Element).getAttribute('slot') === 'content' &&
          !this.#contentNodes.includes(node)
        ) {
          this.#contentNodes.push(node);
          contentChanged = true;
        }
      }
    }
    if (contentChanged) this.#moveContentNodes();
    const triggerChanged = this.#refreshTrigger();
    if (contentChanged || triggerChanged) {
      if (this.open) this.#syncPopup();
    }
  };

  // #endregion

  // #region 交互
  #onPointerEnter = (event: Event): void => {
    if ((event as PointerEvent).pointerType === 'touch') return;
    if (this.disabled) return;
    this.#hovering = true;
    this.#cancelCloseTimer();
    if (this.open) return;
    this.#scheduleOpen('hover', this.#ms(this.delay, 200));
  };

  #onPointerLeave = (event: Event): void => {
    if ((event as PointerEvent).pointerType === 'touch') return;
    this.#hovering = false;
    this.#cancelOpenTimer();
    if (this.open && !this.#focusWithin) this.#scheduleClose('leave');
  };

  #onPointerDown = (event: Event): void => {
    this.#pointerDown = true;
    if (this.#pointerTimer) clearTimeout(this.#pointerTimer);
    this.#pointerTimer = setTimeout(() => {
      this.#pointerTimer = undefined;
      this.#pointerDown = false;
    }, 0);
    if ((event as PointerEvent).pointerType !== 'touch' || this.disabled) return;
    this.#cancelTimers();
    if (this.open) this.#requestOpen(false, 'touch');
    else this.#requestOpen(true, 'touch');
  };

  #onFocusIn = (event: FocusEvent): void => {
    const trigger = this.#trigger;
    const target = event.target as Element | null;
    if (!trigger || !target || !trigger.contains(target)) return;
    if (this.#isFocusSuppressed(target)) return;
    // 鼠标 / 触屏按下引起的聚焦不打开：hover 走延迟，touch 已在 pointerdown 处理，
    // 避免点击后焦点留在触发元素上导致鼠标移开仍不收起。
    if (this.#pointerDown) return;
    if (this.disabled) return;
    this.#focusWithin = true;
    this.#cancelTimers();
    this.#requestOpen(true, 'focus');
  };

  #onFocusOut = (event: FocusEvent): void => {
    const next = event.relatedTarget as Node | null;
    if (next && (this.contains(next) || this.#popup?.contains(next))) return;
    this.#focusWithin = false;
    this.#cancelOpenTimer();
    if (this.open && !this.#hovering) this.#scheduleClose('blur');
  };

  #onDocKeydown = (event: KeyboardEvent): void => {
    if (!this.open || event.key !== 'Escape' || event.defaultPrevented) return;
    this.#cancelTimers();
    this.#requestOpen(false, 'escape');
  };

  #onDocPointerDown = (event: PointerEvent): void => {
    if (!this.open) return;
    const target = event.target as Node | null;
    if (target && (this.contains(target) || this.#popup?.contains(target))) return;
    this.#cancelTimers();
    this.#hovering = false;
    this.#focusWithin = false;
    this.#requestOpen(false, 'outside');
  };

  #onViewportChange = (): void => {
    if (this.open) this.#position();
  };

  #isFocusSuppressed(target: Element): boolean {
    const trigger = this.#trigger;
    if (!trigger) return false;
    const holder = target.closest(`[${SUPPRESS_FOCUS_ATTRIBUTE}]`);
    return !!holder && (holder === trigger || trigger.contains(holder));
  }

  #scheduleOpen(reason: 'hover', ms: number): void {
    this.#cancelOpenTimer();
    if (ms <= 0) {
      this.#openNow(reason);
      return;
    }
    this.#openTimer = setTimeout(() => {
      this.#openTimer = undefined;
      this.#openNow(reason);
    }, ms);
  }

  #openNow(reason: 'hover' | 'focus'): void {
    if (this.disabled) return;
    if (reason === 'hover' && !this.#hovering) return;
    if (reason === 'focus' && !this.#focusWithin) return;
    if (!this.#hasContent()) return;
    this.#requestOpen(true, reason);
  }

  #scheduleClose(reason: 'leave' | 'blur'): void {
    this.#cancelCloseTimer();
    const ms = this.#ms(this.closeDelay, 100);
    if (ms <= 0) {
      this.#closeFor(reason);
      return;
    }
    this.#closeTimer = setTimeout(() => {
      this.#closeTimer = undefined;
      this.#closeFor(reason);
    }, ms);
  }

  #closeFor(reason: 'leave' | 'blur'): void {
    if (reason === 'leave' && (this.#hovering || this.#focusWithin)) return;
    if (reason === 'blur' && (this.#focusWithin || this.#hovering)) return;
    this.#requestOpen(false, reason);
  }

  #requestOpen(next: boolean, reason: TooltipOpenReason): void {
    if (this.open === next) return;
    if (next && (this.disabled || !this.#hasContent())) return;
    const event = new CustomEvent<MaiTooltipOpenChangeDetail>('open-change', {
      detail: { open: next, reason },
      cancelable: true,
      bubbles: true,
      composed: true,
    });
    this.dispatchEvent(event);
    if (!event.defaultPrevented) this.open = next;
  }

  #cancelOpenTimer(): void {
    if (this.#openTimer !== undefined) {
      clearTimeout(this.#openTimer);
      this.#openTimer = undefined;
    }
  }

  #cancelCloseTimer(): void {
    if (this.#closeTimer !== undefined) {
      clearTimeout(this.#closeTimer);
      this.#closeTimer = undefined;
    }
  }

  #cancelTimers(): void {
    this.#cancelOpenTimer();
    this.#cancelCloseTimer();
    if (this.#pointerTimer !== undefined) {
      clearTimeout(this.#pointerTimer);
      this.#pointerTimer = undefined;
    }
  }

  // #endregion

  // #region 同步、无障碍与定位
  #syncPopup(): void {
    if (!this.isConnected) return;
    const popup = this.#ensurePopup();
    const appearance = this.#normalizedAppearance();
    popup.setAttribute('data-appearance', appearance);
    popup.setAttribute('data-align', this.#normalizedAlign());
    this.#renderContent();

    if (!this.open) {
      popup.setAttribute('data-state', 'closed');
      popup.hidden = true;
      this.#restoreAria();
      this.#unbindGlobal();
      return;
    }

    popup.hidden = false;
    this.#syncAria();
    this.#bindGlobal();
    this.#position();
  }

  #syncAria(): void {
    const trigger = this.#trigger;
    const popup = this.#popup;
    if (!trigger || !popup) return;
    if (this.#ariaApplied && this.#ariaTrigger !== trigger) this.#restoreAria();
    if (this.#ariaApplied) return;
    this.#ariaTrigger = trigger;
    this.#savedDescribedBy = trigger.getAttribute('aria-describedby');
    const tokens = (this.#savedDescribedBy ?? '').split(/\s+/).filter(Boolean);
    if (!tokens.includes(popup.id)) tokens.push(popup.id);
    trigger.setAttribute('aria-describedby', tokens.join(' '));
    this.#ariaApplied = true;
  }

  #restoreAria(): void {
    if (!this.#ariaApplied || !this.#ariaTrigger) return;
    if (this.#savedDescribedBy) this.#ariaTrigger.setAttribute('aria-describedby', this.#savedDescribedBy);
    else this.#ariaTrigger.removeAttribute('aria-describedby');
    this.#ariaApplied = false;
    this.#ariaTrigger = null;
    this.#savedDescribedBy = null;
  }

  #bindGlobal(): void {
    if (this.#globalBound) return;
    this.#globalBound = true;
    const win = this.ownerDocument.defaultView;
    win?.addEventListener('resize', this.#onViewportChange);
    win?.addEventListener('scroll', this.#onViewportChange, true);
    this.ownerDocument.addEventListener('keydown', this.#onDocKeydown);
    this.ownerDocument.addEventListener('pointerdown', this.#onDocPointerDown, true);
  }

  #unbindGlobal(): void {
    if (!this.#globalBound) return;
    this.#globalBound = false;
    const win = this.ownerDocument.defaultView;
    win?.removeEventListener('resize', this.#onViewportChange);
    win?.removeEventListener('scroll', this.#onViewportChange, true);
    this.ownerDocument.removeEventListener('keydown', this.#onDocKeydown);
    this.ownerDocument.removeEventListener('pointerdown', this.#onDocPointerDown, true);
  }

  #position(): void {
    const popup = this.#popup;
    if (!popup) return;
    const doc = this.ownerDocument;
    const win = doc.defaultView;
    const trigger = this.#trigger;
    if (!trigger) {
      popup.setAttribute('data-side', this.#normalizedSide());
      popup.setAttribute('data-state', 'open');
      return;
    }

    const triggerRect = trigger.getBoundingClientRect();
    popup.style.left = '0px';
    popup.style.top = '0px';
    const rect = popup.getBoundingClientRect();
    const tipW = popup.offsetWidth || rect.width || 0;
    const tipH = popup.offsetHeight || rect.height || 0;
    const vw = win?.innerWidth ?? doc.documentElement?.clientWidth ?? 0;
    const vh = win?.innerHeight ?? doc.documentElement?.clientHeight ?? 0;
    const pad = VIEWPORT_PADDING;
    const offset = this.#ms(this.offset, 4);
    const preferred = this.#normalizedSide();
    const align = this.#normalizedAlign();

    const place = (side: TooltipSide): { left: number; top: number } => {
      let left: number;
      let top: number;
      if (side === 'top' || side === 'bottom') {
        if (align === 'start') left = triggerRect.left;
        else if (align === 'end') left = triggerRect.right - tipW;
        else left = triggerRect.left + (triggerRect.width - tipW) / 2;
        top = side === 'top' ? triggerRect.top - offset - tipH : triggerRect.bottom + offset;
      } else {
        if (align === 'start') top = triggerRect.top;
        else if (align === 'end') top = triggerRect.bottom - tipH;
        else top = triggerRect.top + (triggerRect.height - tipH) / 2;
        left = side === 'left' ? triggerRect.left - offset - tipW : triggerRect.right + offset;
      }
      return { left, top };
    };

    const overflow = (p: { left: number; top: number }): number =>
      Math.max(0, pad - p.left) +
      Math.max(0, p.left + tipW - (vw - pad)) +
      Math.max(0, pad - p.top) +
      Math.max(0, p.top + tipH - (vh - pad));

    let chosen = preferred;
    let pos = place(preferred);
    if (overflow(pos) > 0) {
      const opposite = OPPOSITE[preferred];
      const alt = place(opposite);
      if (overflow(alt) < overflow(pos)) {
        chosen = opposite;
        pos = alt;
      }
    }

    const maxLeft = Math.max(pad, vw - pad - tipW);
    const maxTop = Math.max(pad, vh - pad - tipH);
    const left = Math.min(Math.max(pos.left, pad), maxLeft);
    const top = Math.min(Math.max(pos.top, pad), maxTop);

    popup.setAttribute('data-side', chosen);
    popup.style.left = `${Math.round(left)}px`;
    popup.style.top = `${Math.round(top)}px`;

    const arrow = this.#arrow;
    if (arrow) {
      if (chosen === 'top' || chosen === 'bottom') {
        const center = triggerRect.left + triggerRect.width / 2;
        const max = Math.max(8, tipW - 8 - 12);
        const x = Math.min(Math.max(center - left - 6, 8), max);
        arrow.style.left = `${Math.round(x)}px`;
        arrow.style.top = '';
      } else {
        const center = triggerRect.top + triggerRect.height / 2;
        const max = Math.max(8, tipH - 8 - 12);
        const y = Math.min(Math.max(center - top - 6, 8), max);
        arrow.style.top = `${Math.round(y)}px`;
        arrow.style.left = '';
      }
    }

    popup.setAttribute('data-state', 'open');
  }

  #normalizedSide(): TooltipSide {
    return SIDES.has(this.side) ? this.side : 'top';
  }

  #normalizedAlign(): TooltipAlign {
    return ALIGNS.has(this.align) ? this.align : 'center';
  }

  #normalizedAppearance(): TooltipAppearance {
    return this.appearance === 'chat' ? 'chat' : 'default';
  }

  #ms(value: number, fallback: number): number {
    return Number.isFinite(value) && value >= 0 ? value : fallback;
  }

  // #endregion
}

declare global {
  interface HTMLElementTagNameMap {
    'mai-tooltip': MaiTooltip;
  }
}
