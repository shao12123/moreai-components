import { html, nothing, type PropertyValues, type TemplateResult } from 'lit';
import { customElement, property, state } from 'lit/decorators.js';
import { MaiFeedCardBase } from './mai-feed-card-base';
import './mai-icon';
import './mai-tooltip';

export type FeedSkillState = 'available' | 'installing' | 'installed' | 'disabled';
export type FeedSkillSource = 'catalog' | 'personal';

const SKILL_STATES = new Set<FeedSkillState>(['available', 'installing', 'installed', 'disabled']);

/**
 * 技能卡，对齐前端 MarketSkillCard（目录）与 MarketInstalledSkillCard（个人库）。
 *
 * - 目录（source="catalog"，默认）：未添加只有 24px 加号按钮（安装 / installing 时
 *   loading 且禁用，无取消文字态）；已添加（state installed / disabled）由 hoverOnly
 *   菜单 + 绿点状态 + 28px 聊天图标组成。目录 disabled 只淡化主内容按钮。
 * - 个人库（source="personal"）：overlay 布局 + hoverOnly 菜单 + 置顶（仅 pinnable，
 *   未置顶也 hoverOnly）+ 33×24 wrap 里的 26×16 switch；没有独立聊天按钮（聊天在菜单里）；
 *   state=disabled 时整卡淡化、描述用 connector-muted。activated switch 用
 *   market-library-enabled / 关闭用 market-library-disabled。
 * - 批量选择（selectable）：inline 布局，Checkbox 作为独立前置控件（role=checkbox，
 *   aria-checked），选中隐藏动作区；主按钮点击发 select。
 *
 * 状态全部受控，点击只发意图：install / chat / toggle / pin / select / activate / menu-select。
 * `disabled` 只禁用动作区（菜单、置顶、开关、checkbox），不拦截预览 / 选择。
 */
@customElement('mai-feed-skill')
export class MaiFeedSkill extends MaiFeedCardBase {
  /** 展示状态。disabled = 已安装但被停用（目录：主内容淡化；个人：整卡淡化）。 */
  @property({ reflect: true })
  state: FeedSkillState = 'available';

  /** 来源：catalog = 市场目录（默认），personal = 个人库已安装。 */
  @property({ reflect: true })
  source: FeedSkillSource = 'catalog';

  /** 一句话描述（单行 12/16）。 */
  @property()
  description = '';

  /** 是否提供置顶入口（仅个人库；未置顶时 hoverOnly，已置顶常显）。 */
  @property({ type: Boolean, reflect: true })
  pinnable = false;

  /** 是否已置顶（受控）。 */
  @property({ type: Boolean, reflect: true })
  pinned = false;

  /** 批量选择模式：inline 布局，Checkbox 前置，隐藏动作，主按钮点击发 select。 */
  @property({ type: Boolean, reflect: true })
  selectable = false;

  /** 选择模式下的选中态（受控）。 */
  @property({ type: Boolean, reflect: true })
  selected = false;

  @state()
  private actionsWidth = 0;

  private actionsNode: HTMLElement | null = null;
  private actionsObserver: ResizeObserver | null = null;

  protected override willUpdate(changed: PropertyValues<this>): void {
    if (changed.has('state') && !SKILL_STATES.has(this.state)) this.state = 'available';
    if (changed.has('source') && this.source !== 'catalog' && this.source !== 'personal') {
      this.source = 'catalog';
    }
  }

  protected override updated(): void {
    super.updated();
    this.#observeActions();
  }

  override disconnectedCallback(): void {
    this.actionsObserver?.disconnect();
    this.actionsObserver = null;
    this.actionsNode = null;
    super.disconnectedCallback();
  }

  #observeActions(): void {
    const node = this.querySelector<HTMLElement>('[data-feed-actions]');
    if (node === this.actionsNode) {
      if (node) this.#measureActions();
      return;
    }
    this.actionsObserver?.disconnect();
    this.actionsObserver = null;
    this.actionsNode = node;
    if (!node) {
      if (this.actionsWidth !== 0) this.actionsWidth = 0;
      return;
    }
    this.#measureActions();
    if (typeof ResizeObserver === 'function') {
      this.actionsObserver = new ResizeObserver(() => this.#measureActions());
      this.actionsObserver.observe(node);
    }
  }

  #measureActions = (): void => {
    const node = this.querySelector<HTMLElement>('[data-feed-actions]');
    if (!node) return;
    const width = Math.ceil(node.getBoundingClientRect().width);
    if (width !== this.actionsWidth) this.actionsWidth = width;
  };

  #installed(): boolean {
    return this.state === 'installed' || this.state === 'disabled';
  }

  #onMainClick = (): void => {
    if (this.selectable) {
      this.emit('select', { selected: !this.selected });
      return;
    }
    this.activateDetail();
  };

  #onCheckboxClick = (): void => {
    if (this.disabled) return;
    this.emit('select', { selected: !this.selected });
  };

  #onInstall = (): void => {
    if (this.disabled || this.state === 'installing') return;
    this.emit('install');
  };

  #onChat = (): void => {
    this.emit('chat');
  };

  #onToggle = (): void => {
    if (this.disabled) return;
    this.emit('toggle', { enabled: !(this.state === 'installed') });
  };

  #onPin = (): void => {
    if (this.disabled) return;
    this.emit('pin', { pinned: !this.pinned });
  };

  #mainLabel(): string {
    if (this.selectable) return this.maiText('feed.select', { title: this.heading });
    return this.maiText('feed.preview', { title: this.heading });
  }

  /**
   * 操作提示复用 mai-tooltip，对齐前端 MarketActionTooltip：hover 延迟 150ms，
   * 聚焦立即显示，appearance="chat"。不可用 / 禁用的触发元素外包可聚焦 span，
   * 让键盘与悬停仍能触发提示。
   *
   * 可禁用按钮始终渲染同一个 wrapper（未禁用时 display: contents），避免在
   * 可聚焦与不可聚焦之间切换时重写 tooltip 的子节点模板，拆掉 light DOM 渲染标记。
   */
  #withTooltip(
    label: string,
    trigger: TemplateResult,
    options: { wrap?: boolean; focusable?: boolean } = {},
  ): TemplateResult {
    const wrapped = options.wrap
      ? html`<span class="mai-feed-skill__actionwrap" tabindex=${options.focusable ? '0' : nothing}
          >${trigger}</span
        >`
      : trigger;
    return html`<mai-tooltip content=${label} delay="150" appearance="chat">${wrapped}</mai-tooltip>`;
  }

  #renderAvailable() {
    const busy = this.state === 'installing';
    const label = this.maiText('feed.install');
    const blocked = this.disabled || busy;
    const button = html`<button
      type="button"
      class="mai-feed-actionbtn mai-feed-skill__add${busy ? ' is-busy' : ''}"
      data-feed-add
      aria-label=${label}
      aria-disabled=${blocked ? 'true' : nothing}
      ?disabled=${blocked}
      aria-busy=${busy ? 'true' : nothing}
      @click=${this.#onInstall}
    >
      <mai-icon name=${busy ? 'jiazai' : 'jia'} class=${busy ? 'is-spinning' : nothing}></mai-icon>
    </button>`;
    return this.#withTooltip(label, button, { wrap: true, focusable: blocked });
  }

  #renderCatalogAdded() {
    const installedLabel = this.maiText('feed.skill.installed');
    const chat = this.maiText('feed.skill.chat', { title: this.heading });
    const status = html`<span
        class="mai-feed-skill__status"
        role="status"
        tabindex="0"
        aria-label=${installedLabel}
      >
        <span class="mai-feed-skill__dot" aria-hidden="true"></span>
      </span>`;
    const chatButton = html`<button
      type="button"
      class="mai-feed-actionbtn mai-feed-skill__chat"
      data-feed-chat
      aria-label=${chat}
      ?disabled=${this.disabled}
      @click=${this.#onChat}
    >
      <mai-icon name="xiaoxi"></mai-icon>
    </button>`;
    return html`${this.renderMenu({ hoverOnly: true, triggerDisabled: false, tooltip: true })}
      <span
        class="mai-feed-skill__added"
        data-feed-added
        role="status"
        aria-label=${installedLabel}
      >
        ${this.#withTooltip(installedLabel, status)}
        ${this.#withTooltip(chat, chatButton, { wrap: true, focusable: this.disabled })}
      </span>`;
  }

  #renderPersonal() {
    const on = this.state === 'installed';
    const toggleLabel = this.maiText('feed.skill.toggle', { title: this.heading });
    const toggleTooltip = this.maiText(on ? 'feed.skill.disable' : 'feed.skill.enable');
    const pinLabel = this.maiText(this.pinned ? 'feed.skill.unpin' : 'feed.skill.pin', {
      title: this.heading,
    });
    const pinButton = html`<button
      type="button"
      class="mai-feed-actionbtn mai-feed-skill__pin${this.pinned ? ' is-pinned' : ''}"
      aria-label=${pinLabel}
      aria-pressed=${this.pinned ? 'true' : 'false'}
      ?disabled=${this.disabled}
      @click=${this.#onPin}
    >
      <mai-icon name=${this.pinned ? 'quxiaozhiding' : 'zhiding'}></mai-icon>
    </button>`;
    const toggle = html`<span class="mai-feed-skill__switchwrap" tabindex=${this.disabled ? '0' : nothing}>
        <button
          type="button"
          class="mai-feed-switch"
          role="switch"
          aria-checked=${on ? 'true' : 'false'}
          aria-label=${toggleLabel}
          ?disabled=${this.disabled}
          @click=${this.#onToggle}
        >
          <span class="mai-feed-switch__thumb"></span>
        </button>
      </span>`;
    return html`${this.renderMenu({ hoverOnly: true, triggerDisabled: false, tooltip: true })}
      ${this.pinnable ? this.#withTooltip(pinLabel, pinButton, { wrap: true, focusable: this.disabled }) : nothing}
      ${this.#withTooltip(toggleTooltip, toggle)}`;
  }

  #renderActions() {
    const personal = this.source === 'personal';
    const inner = personal
      ? this.#renderPersonal()
      : this.#installed()
        ? this.#renderCatalogAdded()
        : this.#renderAvailable();
    return html`<span class="mai-feed-skill__actions" data-feed-actions>${inner}</span>`;
  }

  private renderCardDetail() {
    const installed = this.#installed();
    const label = installed ? this.maiText('feed.detail.chat')
      : this.maiText(this.state === 'installing' ? 'feed.skill.installing' : 'feed.install');
    return this.renderDetail({
      layout: 'skill',
      description: this.description,
      examplesDisabled: this.disabled || this.state === 'installing',
      content: this.renderIcon('jineng', false),
      actions: this.detailAction(label, installed ? this.#onChat : this.#onInstall, this.disabled || this.state === 'installing'),
    });
  }

  protected override render() {
    const inline = this.selectable;
    const title = this.heading;
    return html`
      <article title=${this.hasAttribute('title') ? '' : nothing} class="mai-feed-card mai-feed-skill${inline ? ' mai-feed-skill--inline' : ''}">
        ${inline
          ? html`<button
              type="button"
              class="mai-feed-skill__checkbox"
              role="checkbox"
              aria-checked=${this.selected ? 'true' : 'false'}
              aria-label=${this.maiText('feed.select', { title })}
              ?disabled=${this.disabled}
              @click=${this.#onCheckboxClick}
            >
              ${this.selected
                ? html`<mai-icon name="xiaoyan-xiao" aria-hidden="true"></mai-icon>`
                : nothing}
            </button>`
          : nothing}
        <button
          type="button"
          class="mai-feed-skill__main"
          aria-label=${this.#mainLabel()}
          style="--mai-feed-skill-actions-width:${this.actionsWidth}px"
          @click=${this.#onMainClick}
        >
          ${this.renderIcon('jineng')}
          <span class="mai-feed-skill__id">
            <strong class="mai-feed-skill__title">
              <span class="mai-feed-skill__nametext">${title}</span>
            </strong>
            ${this.notice
              ? this.renderNotice()
              : this.description
                ? html`<span class="mai-feed-skill__desc"
                    >${this.description}</span
                  >`
                : nothing}
          </span>
        </button>
        ${inline ? nothing : this.#renderActions()}
      </article>
      ${this.renderCardDetail()}
    `;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    'mai-feed-skill': MaiFeedSkill;
  }
}
