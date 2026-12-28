import { html, nothing, type PropertyValues, type TemplateResult } from 'lit';
import { property, state } from 'lit/decorators.js';
import { MaiElement } from '../mai-element';
import './mai-icon';

let feedMenuSeq = 0;

/**
 * 资源流四张卡共用的内部底座（不注册标签，不对外公开）。
 *
 * 它只负责：共享的标题 / 图标 / 更多菜单 / 命名插槽与意图事件。
 * 卡片的展示状态全部由属性驱动，点击只发事件，不改自己的状态。
 */
export abstract class MaiFeedCardBase extends MaiElement {
  /** 卡片标题（属性名 title，避免和 HTMLElement.title 冲突）。 */
  @property({ attribute: 'title' })
  heading = '';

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

  /** 状态提示（替代描述的单行文案，title 里保留全文）。 */
  @property()
  notice = '';

  /** 提示为错误语义。 */
  @property({ type: Boolean, reflect: true })
  error = false;

  /** 操作区禁用（预览 / 选择仍可点；菜单项是否可用由页面给的按钮决定）。 */
  @property({ type: Boolean, reflect: true })
  disabled = false;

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
  protected emit(name: string, detail: Record<string, unknown> = {}): void {
    this.dispatchEvent(
      new CustomEvent(name, {
        detail: { id: this.id, title: this.heading, ...detail },
        bubbles: true,
        composed: true,
      }),
    );
  }

  protected override createRenderRoot(): HTMLElement | DocumentFragment {
    return this;
  }

  protected override update(changed: PropertyValues<this>): void {
    this.#scanSlots();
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
  }

  override connectedCallback(): void {
    super.connectedCallback();
    document.addEventListener('pointerdown', this.#onDocPointerDown, true);
    this.addEventListener('focusout', this.#onFocusOut);
  }

  override disconnectedCallback(): void {
    document.removeEventListener('pointerdown', this.#onDocPointerDown, true);
    this.removeEventListener('focusout', this.#onFocusOut);
    super.disconnectedCallback();
  }

  /** 图标槽：页面 slot="icon" > icon-src 真实图 > mark-src 头像 > mark 字标 > 内置图标。 */
  protected renderIcon(fallback: string): TemplateResult {
    if (this.hasSlot('icon')) {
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

  /** 提示行：单行截断，原生 title 看全文；错误语义由宿主 [error] 决定颜色。 */
  protected renderNotice(): TemplateResult {
    return html`<span class="mai-feed-notice" title=${this.notice}>${this.notice}</span>`;
  }

  /**
   * 更多菜单：页面在 `slot="menu"` 里写按钮，菜单内容与权限归页面。
   * hoverOnly 时触发钮只在 hover / focus-within / menu-open / 无 hover 设备显示；
   * triggerDisabled 默认跟随卡片 disabled（封面卡沿用），三张市场卡按前端不随卡片禁用。
   */
  protected renderMenu(options: { hoverOnly?: boolean; triggerDisabled?: boolean } = {}): TemplateResult | typeof nothing {
    if (!this.hasSlot('menu')) return nothing;
    const label = this.maiText('feed.more');
    const triggerDisabled = options.triggerDisabled ?? this.disabled;
    const anchorClass = options.hoverOnly
      ? 'mai-feed-menu-anchor mai-feed-menu-anchor--hover'
      : 'mai-feed-menu-anchor';
    return html`<span class=${anchorClass}>
      <button
        type="button"
        class="mai-feed-actionbtn"
        data-feed-menu-trigger
        aria-haspopup="menu"
        aria-expanded=${this.menuOpen ? 'true' : 'false'}
        aria-controls=${this.menuId}
        aria-label=${label}
        title=${label}
        ?disabled=${triggerDisabled}
        @click=${this.#onMenuTriggerClick}
        @keydown=${this.#onMenuTriggerKeydown}
      >
        <mai-icon name="gengduo"></mai-icon>
      </button>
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
