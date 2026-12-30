import { html, nothing, type PropertyValues, type TemplateResult } from 'lit';
import { property, state } from 'lit/decorators.js';
import { MaiElement } from '../mai-element';
import './mai-icon';
import { MaiDialog } from './mai-dialog';
import './mai-button';

let feedMenuSeq = 0;

interface FeedDetailOptions {
  cover?: boolean;
  tools?: TemplateResult | typeof nothing;
  layout?: 'expert' | 'skill' | 'connector';
  heading?: string;
  alias?: string;
  tags?: readonly string[];
  examplesLabel?: string;
  examplesDisabled?: boolean;
  status?: string;
  description?: string;
  media?: TemplateResult | typeof nothing;
  content?: TemplateResult | typeof nothing;
  actions?: TemplateResult | typeof nothing;
}

/**
 * 资源流四张卡共用的内部底座（不注册标签，不对外公开）。
 *
 * 共享标题 / 图标 / 菜单 / 详情弹窗。业务状态由页面写回，菜单和详情开合由组件管理。
 */
export abstract class MaiFeedCardBase extends MaiElement {
  /** 展示标题使用 heading，避免触发浏览器的原生提示。 */
  @property()
  heading = '';

  // 兼容已有的 title 属性。旧标记在卡片根节点用空 title 阻断浏览器向下继承。
  static override get observedAttributes() {
    return [...super.observedAttributes, 'title'];
  }

  override attributeChangedCallback(name: string, prev: string | null, value: string | null) {
    if (name === 'title') {
      if (!this.hasAttribute('heading')) this.heading = value ?? '';
      this.requestUpdate();
      return;
    }
    super.attributeChangedCallback(name, prev, value);
    if (name === 'heading' && value === null) this.heading = this.getAttribute('title') ?? '';
  }

  /** 真实品牌图地址；没有时依次回退到 mark-src 头像、mark 字标、内置图标。 */
  @property({ attribute: 'icon-src' })
  iconSrc = '';

  /** 无图时的首字 / 字标。 */
  @property()
  mark = '';

  /** 字标头像地址（如市场专家头像），优先于字标、次于 icon-src。 */
  @property({ attribute: 'mark-src' })
  markSrc = '';

  /** 字标底色，仅影响 mark 字标。 */
  @property({ attribute: 'mark-color' })
  markColor = '';

  /** 更多菜单开关，由组件反映到属性上，页面也可受控写入。 */
  @property({ type: Boolean, reflect: true, attribute: 'menu-open' })
  menuOpen = false;

  /** 状态提示（替代描述的单行文案）。 */
  @property()
  notice = '';

  /** 提示为错误语义。 */
  @property({ type: Boolean, reflect: true })
  error = false;

  /** 操作区禁用（预览 / 选择仍可点；菜单项是否可用由页面给的按钮决定）。 */
  @property({ type: Boolean, reflect: true })
  disabled = false;

  /** 点击卡片默认打开内置详情；可受控写入。 */
  @property({ type: Boolean, reflect: true, attribute: 'detail-open' })
  detailOpen = false;

  /** 兼容外部详情：关闭内置弹窗，仍发 activate。 */
  @property({ type: Boolean, attribute: 'detail-disabled' })
  detailDisabled = false;

  @property({ attribute: 'detail-description' })
  detailDescription = '';

  @property({ attribute: 'detail-version' })
  detailVersion = '';

  /** 详情示例，使用 JS 数组传入；点击发 example（prompt）。 */
  @property({ attribute: false })
  detailExamples: readonly string[] = [];

  private detailTrigger: HTMLElement | null = null;
  private detailWasOpen = false;

  @state()
  protected iconError = false;

  @state()
  protected markSrcError = false;

  private slotNodes: Record<string, Node[]> = {};
  private readonly menuId = `mai-feed-menu-${++feedMenuSeq}`;

  /** 命名插槽：icon / menu；菜单里每一项的 data-action 会随 menu-select 事件发出。 */
  protected hasSlot(name: string): boolean {
    return (this.slotNodes[name]?.length ?? 0) > 0;
  }

  /** 冒泡的意图事件。detail 统一带 id 与 title。 */
  protected emit(name: string, detail: Record<string, unknown> = {}): boolean {
    return this.dispatchEvent(
      new CustomEvent(name, {
        detail: { id: this.id, title: this.heading, ...detail },
        bubbles: true,
        composed: true,
        cancelable: name === 'activate' || name === 'detail-open-change',
      }),
    );
  }

  protected activateDetail(): void {
    if (this.emit('activate') && !this.detailDisabled) this.showDetail();
  }

  showDetail(): void {
    this.setDetailOpen(true);
  }

  closeDetail(): void {
    this.setDetailOpen(false);
  }

  private setDetailOpen(open: boolean): boolean {
    if (this.detailOpen === open) return true;
    if (!this.emit('detail-open-change', { open })) return false;
    this.detailOpen = open;
    return true;
  }

  /** 默认正文与业务动作均由具体卡片提供，页面可以补充正文或替换操作区。 */
  protected renderDetail(options: FeedDetailOptions = {}): TemplateResult | typeof nothing {
    if (!this.detailOpen) return nothing;
    const description = this.detailDescription || options.description || '';
    return html`<mai-dialog
      class=${options.layout ? 'mai-feed-detail mai-feed-detail--market' : options.cover ? 'mai-feed-detail mai-feed-detail--cover' : 'mai-feed-detail'}
      data-feed-detail-layout=${options.layout || nothing}
      .heading=${options.heading || this.heading || this.maiText('feed.untitled')}
      .locale=${this.locale}
      .open=${true}
      size="lg"
      @open-change=${this.#onDetailOpenChange}
      @click=${this.#onDetailBackdrop}
    >
      <div class="mai-feed-detail__layout">
        ${options.layout ? this.#renderMarketDetail(options, description) : options.cover ? html`
          <div class="mai-feed-detail__cover-layout">
            ${options.media}
            <aside class="mai-feed-detail__side">
              <div class="mai-feed-detail__side-content">
                <h2 data-feed-detail-title>${this.heading || this.maiText('feed.untitled')}</h2>
                <p class="mai-feed-detail__description">${description || this.maiText('feed.detail.noDescription')}</p>
                ${options.tools}
                ${options.content}
                <div data-feed-slot="detail"></div>
              </div>
              <div class="mai-feed-detail__actions">
                ${this.hasSlot('detail-actions') ? html`<div data-feed-slot="detail-actions"></div>` : options.actions}
              </div>
            </aside>
          </div>
        ` : html`
        ${options.media}
        <div class="mai-feed-detail__content">
        ${options.content}
        ${description ? html`<p class="mai-feed-detail__description">${description}</p>` : nothing}
        ${this.notice ? html`<p role="status">${this.notice}</p>` : nothing}
        ${this.detailVersion ? html`<p class="mai-feed-detail__version">${this.maiText('feed.detail.version')} ${this.detailVersion}</p>` : nothing}
        ${this.detailExamples.length ? html`<section class="mai-feed-detail__examples">
          <h3>${this.maiText('feed.detail.examples')}</h3>
          ${this.detailExamples.map(prompt => html`<button type="button"
            class="mai-feed-detail__example" ?disabled=${this.disabled}
            @click=${() => { if (!this.disabled) this.emit('example', { prompt }); }}
          >${prompt}<mai-icon name="jiantouyoushangxiao"></mai-icon></button>`)}
        </section>` : nothing}
        <div data-feed-slot="detail"></div>
        </div>
        `}
      </div>
      ${options.layout || options.cover ? nothing : html`<div slot="actions" class="mai-feed-detail__actions">
        ${this.hasSlot('detail-actions') ? html`<div data-feed-slot="detail-actions"></div>` : options.actions}
      </div>`}
    </mai-dialog>`;
  }

  #renderMarketDetail(options: FeedDetailOptions, description: string): TemplateResult {
    const title = options.heading || this.heading || this.maiText('feed.untitled');
    const actions = html`<div class="mai-feed-detail__actions">
      ${this.hasSlot('detail-actions') ? html`<div data-feed-slot="detail-actions"></div>` : options.actions}
    </div>`;
    const status = this.notice || options.status;
    const extra = html`${status ? html`<p class="mai-feed-detail__status" role="status">${status}</p>` : nothing}
      ${this.#renderMarketExamples(options)}<div data-feed-slot="detail"></div>`;
    if (options.layout === 'connector') {
      return html`<div class="mai-feed-detail__connect">
        <div class="mai-feed-detail__connection" aria-hidden="true">${options.content}</div>
        <h2 data-feed-detail-title>${title}</h2>
        ${description ? html`<p class="mai-feed-detail__description">${description}</p>` : nothing}
        ${actions}${extra}
      </div>`;
    }
    const alias = options.alias?.trim();
    const version = this.detailVersion.trim();
    return html`<header class="mai-feed-detail__market-head">
      <div class="mai-feed-detail__identity" aria-hidden="true">${options.content}</div>
      <div class="mai-feed-detail__heading-main">
        <h2 data-feed-detail-title>
          <span>${title}</span>${alias && alias !== title ? html`<span class="mai-feed-detail__alias">
            <span aria-hidden="true">|</span> ${alias}</span>` : nothing}
        </h2>
        ${actions}
      </div>
    </header>
    <div class="mai-feed-detail__market-body">
      ${description ? html`<p class="mai-feed-detail__description">${description}</p>` : nothing}
      ${options.tags?.length ? html`<div class="mai-feed-detail__tags">
        ${options.tags.map(tag => html`<mai-tag>${tag}</mai-tag>`)}</div>` : nothing}
      ${version ? html`<div class="mai-feed-detail__version">
        <strong>${/^v/i.test(version) ? version : `v${version}`}</strong>
        <span>${this.maiText('feed.detail.version')}</span>
      </div>` : nothing}
      ${extra}
    </div>`;
  }

  #renderMarketExamples(options: FeedDetailOptions): TemplateResult | typeof nothing {
    if (!this.detailExamples.length) return nothing;
    const disabled = options.examplesDisabled ?? this.disabled;
    return html`<section class="mai-feed-detail__examples">
      <h3>${options.layout === 'expert'
        ? html`<svg viewBox="0 0 16 16" fill="none" aria-hidden="true"><path d="M8 8.8a2 2 0 1 0 0-4 2 2 0 0 0 0 4Z" stroke="currentColor" stroke-width="1.4"/><path d="M8 14.5s4.5-3.2 4.5-7A4.5 4.5 0 1 0 3.5 7.5c0 3.8 4.5 7 4.5 7Z" stroke="currentColor" stroke-width="1.4"/></svg>`
        : html`<svg viewBox="0 0 16 16" fill="none" aria-hidden="true"><path d="M6.2 11.5h3.6M6.6 13h2.8M8 2.5a3.8 3.8 0 0 0-2.2 6.9c.4.3.7.8.7 1.3v.3h3v-.3c0-.5.3-1 .7-1.3A3.8 3.8 0 0 0 8 2.5Z" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"/></svg>`}
        <span>${options.examplesLabel || this.maiText('feed.detail.examples')}</span></h3>
      <ul class="mai-feed-detail__example-list">${this.detailExamples.map(prompt => html`<li>
        <button type="button" class="mai-feed-detail__example" ?disabled=${disabled}
          @click=${() => { if (!disabled) this.emit('example', { prompt }); }}>
          <span>${prompt}</span><mai-icon name="jiantouyoushangxiao"></mai-icon>
        </button>
      </li>`)}</ul>
    </section>`;
  }

  protected detailAction(label: string, action: () => void, disabled = this.disabled): TemplateResult {
    return html`<mai-button .disabled=${disabled} @click=${() => { if (!disabled) action(); }}>${label}</mai-button>`;
  }

  #onDetailOpenChange = (event: CustomEvent<{ open: boolean }>): void => {
    if (event.target !== this.querySelector('mai-dialog.mai-feed-detail')) return;
    event.stopPropagation();
    if (!this.setDetailOpen(event.detail.open)) event.preventDefault();
  };

  #onDetailBackdrop = (event: MouseEvent): void => {
    const dialog = this.querySelector<HTMLDialogElement>('mai-dialog.mai-feed-detail > dialog');
    if (!dialog || event.target !== dialog) return;
    const rect = dialog.getBoundingClientRect();
    if (event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom) {
      this.closeDetail();
    }
  };

  protected override createRenderRoot(): HTMLElement | DocumentFragment {
    return this;
  }

  protected override update(changed: PropertyValues<this>): void {
    this.#scanSlots();
    if (this.detailOpen && !this.detailWasOpen) {
      this.detailTrigger = this.contains(document.activeElement)
        ? document.activeElement as HTMLElement
        : this.querySelector<HTMLElement>('article button');
      this.closeMenu();
    }
    if (changed.has('iconSrc')) this.iconError = false;
    if (changed.has('markSrc')) this.markSrcError = false;
    super.update(changed);
  }

  /** 认领带 `slot` 的直接子节点；每次更新都扫一遍，页面后插入的菜单项也能收进来。 */
  #scanSlots(): void {
    for (const node of Array.from(this.childNodes)) {
      if (node.nodeType !== 1) continue;
      const el = node as Element;
      const name = el.getAttribute('slot');
      if (!name) continue;
      el.removeAttribute('slot');
      if (name === 'menu' && el.tagName === 'BUTTON' && !el.hasAttribute('role')) {
        el.setAttribute('role', 'menuitem');
      }
      this.slotNodes[name] ??= [];
      if (!this.slotNodes[name].includes(el)) this.slotNodes[name].push(el);
      if (name === 'detail' || name === 'detail-actions') el.remove();
    }
  }

  protected override updated(): void {
    for (const [name, nodes] of Object.entries(this.slotNodes)) {
      const target = this.querySelector<HTMLElement>(`[data-feed-slot="${name}"]`);
      if (!target) continue;
      for (const node of nodes) {
        if (node.parentNode !== target) target.append(node);
      }
    }
    if (!this.detailOpen && this.detailWasOpen && this.detailTrigger?.isConnected) {
      this.detailTrigger.focus();
    }
    this.detailWasOpen = this.detailOpen;
    const detail = this.querySelector<MaiDialog>('mai-dialog.mai-feed-detail');
    if (detail) void detail.updateComplete.then(() => {
      if (!detail.isConnected) return;
      const dialog = detail.querySelector('dialog');
      const title = detail.querySelector('[data-feed-detail-title]') || detail.querySelector('h2');
      if (dialog && title) {
        title.id = `${this.menuId}-detail-title`;
        dialog.setAttribute('aria-labelledby', title.id);
        dialog.oncancel = event => {
          event.preventDefault();
          this.closeDetail();
        };
      }
    });
  }

  override connectedCallback(): void {
    super.connectedCallback();
    document.addEventListener('pointerdown', this.#onDocPointerDown, true);
    this.addEventListener('focusout', this.#onFocusOut);
  }

  override disconnectedCallback(): void {
    this.querySelector<HTMLDialogElement>('mai-dialog.mai-feed-detail > dialog')?.close();
    this.detailOpen = false;
    this.detailWasOpen = false;
    document.removeEventListener('pointerdown', this.#onDocPointerDown, true);
    this.removeEventListener('focusout', this.#onFocusOut);
    super.disconnectedCallback();
  }

  /** 图标槽：页面 slot="icon" > icon-src 真实图 > mark-src 头像 > mark 字标 > 内置图标。 */
  protected renderIcon(fallback: string, useSlot = true): TemplateResult {
    if (useSlot && this.hasSlot('icon')) {
      return html`<span class="mai-feed-icon" data-feed-slot="icon"></span>`;
    }
    const src =
      this.iconSrc && !this.iconError
        ? this.iconSrc
        : this.markSrc && !this.markSrcError
          ? this.markSrc
          : '';
    if (src) {
      return html`<span class="mai-feed-icon"
        ><img src=${src} alt="" @error=${this.#onIconError}
      /></span>`;
    }
    if (this.mark) {
      return html`<span
        class="mai-feed-icon mai-feed-icon--mark"
        style=${this.markColor ? `background-color:${this.markColor}` : ''}
        >${this.mark}</span
      >`;
    }
    return html`<span class="mai-feed-icon mai-feed-icon--glyph" aria-hidden="true"
      ><mai-icon name=${fallback}></mai-icon
    ></span>`;
  }

  /** 提示行：单行截断；错误语义由宿主 [error] 决定颜色。 */
  protected renderNotice(): TemplateResult {
    return html`<span class="mai-feed-notice">${this.notice}</span>`;
  }

  /**
   * 更多菜单：页面在 `slot="menu"` 里写按钮，菜单内容与权限归页面。
   * hoverOnly 时触发钮只在 hover / focus-within / menu-open / 无 hover 设备显示；
   * triggerDisabled 默认跟随卡片 disabled（封面卡沿用），三张市场卡按前端不随卡片禁用。
   */
  protected renderMenu(
    options: { hoverOnly?: boolean; triggerDisabled?: boolean; tooltip?: boolean } = {},
  ): TemplateResult | typeof nothing {
    if (!this.hasSlot('menu')) return nothing;
    const label = this.maiText('feed.more');
    const triggerDisabled = options.triggerDisabled ?? this.disabled;
    const withTooltip = options.tooltip === true;
    const anchorClass = options.hoverOnly
      ? 'mai-feed-menu-anchor mai-feed-menu-anchor--hover'
      : 'mai-feed-menu-anchor';
    const button = html`<button
      type="button"
      class="mai-feed-actionbtn"
      data-feed-menu-trigger
      aria-haspopup="menu"
      aria-expanded=${this.menuOpen ? 'true' : 'false'}
      aria-controls=${this.menuId}
      aria-label=${label}
      ?disabled=${triggerDisabled}
      @click=${this.#onMenuTriggerClick}
      @keydown=${this.#onMenuTriggerKeydown}
    >
      <mai-icon name="gengduo"></mai-icon>
    </button>`;
    const trigger = withTooltip
      ? html`<mai-tooltip content=${label} delay="150" appearance="chat"
          ><span class="mai-feed-menu-triggerwrap" tabindex=${triggerDisabled ? '0' : nothing}
            >${button}</span
          ></mai-tooltip
        >`
      : button;
    return html`<span class=${anchorClass}>
      ${trigger}
      <div
        class="mai-feed-menu"
        role="menu"
        id=${this.menuId}
        aria-label=${label}
        data-feed-slot="menu"
        ?hidden=${!this.menuOpen}
        @keydown=${this.#onMenuKeydown}
        @click=${this.#onMenuClick}
      ></div>
    </span>`;
  }

  #onIconError = (): void => {
    if (this.iconSrc && !this.iconError) this.iconError = true;
    else this.markSrcError = true;
  };

  private menuItems(): HTMLElement[] {
    const menu = this.querySelector<HTMLElement>('.mai-feed-menu');
    if (!menu) return [];
    const nodes = menu.querySelectorAll<HTMLElement>('button, a[href], [role="menuitem"]');
    return Array.from(nodes).filter(
      (el) => !(el as HTMLButtonElement).disabled && el.getAttribute('aria-disabled') !== 'true',
    );
  }

  private focusMenuItem(index: number): void {
    const items = this.menuItems();
    const item = items[index];
    item?.focus();
  }

  #onMenuTriggerClick = (event: Event): void => {
    event.stopPropagation();
    this.setMenuOpen(!this.menuOpen, true);
  };

  #onMenuTriggerKeydown = (event: KeyboardEvent): void => {
    if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      event.preventDefault();
      this.setMenuOpen(true, true, event.key === 'ArrowUp' ? -1 : 0);
    }
  };

  #onMenuClick = (event: Event): void => {
    const target = event.target as Element | null;
    const item = target?.closest('button, a[href], [role="menuitem"]');
    if (!item || !this.contains(item)) return;
    if ((item as HTMLButtonElement).disabled || item.getAttribute('aria-disabled') === 'true') return;
    const menu = this.querySelector<HTMLElement>('.mai-feed-menu');
    if (!menu || !menu.contains(item)) return;
    const action = item.getAttribute('data-action') ?? '';
    this.emit('menu-select', { action });
    this.closeMenu(true);
  };

  #onMenuKeydown = (event: KeyboardEvent): void => {
    const items = this.menuItems();
    const current = event.target as Element | null;
    const index = current ? items.indexOf(current as HTMLElement) : -1;
    switch (event.key) {
      case 'ArrowDown':
        event.preventDefault();
        this.focusMenuItem(index < 0 ? 0 : (index + 1) % items.length);
        break;
      case 'ArrowUp':
        event.preventDefault();
        this.focusMenuItem(index <= 0 ? items.length - 1 : index - 1);
        break;
      case 'Home':
        event.preventDefault();
        this.focusMenuItem(0);
        break;
      case 'End':
        event.preventDefault();
        this.focusMenuItem(items.length - 1);
        break;
      case 'Escape':
        event.preventDefault();
        this.closeMenu(true);
        break;
      case 'Tab':
        event.preventDefault();
        this.closeMenu(true);
        break;
      case 'Enter':
      case ' ':
        if (current && current.tagName !== 'BUTTON' && current.tagName !== 'A') {
          event.preventDefault();
          (current as HTMLElement).click();
        }
        break;
      default:
        break;
    }
  };

  /** 受控菜单：focusFirst 时打开后把焦点放到第一项（dir=-1 为最后一项）。 */
  protected setMenuOpen(open: boolean, focusFirst = false, dir = 0): void {
    if (this.menuOpen === open) return;
    this.menuOpen = open;
    this.emit('menu-open', { open });
    if (!open) return;
    if (focusFirst) {
      void this.updateComplete.then(() => {
        if (!this.menuOpen) return;
        const items = this.menuItems();
        if (!items.length) return;
        items[dir < 0 ? items.length - 1 : 0]?.focus();
      });
    }
  }

  /** 关闭菜单；refocus 时把焦点还给触发按钮（键盘路径）。 */
  protected closeMenu(refocus = false): void {
    if (!this.menuOpen) return;
    this.menuOpen = false;
    this.emit('menu-open', { open: false });
    if (refocus) this.querySelector<HTMLElement>('[data-feed-menu-trigger]')?.focus();
  }

  #onDocPointerDown = (event: Event): void => {
    if (!this.menuOpen) return;
    const target = event.target as Node | null;
    if (target && this.contains(target)) return;
    this.closeMenu(false);
  };

  #onFocusOut = (event: FocusEvent): void => {
    if (!this.menuOpen) return;
    const next = event.relatedTarget as Node | null;
    if (next && this.contains(next)) return;
    this.closeMenu(false);
  };
}
