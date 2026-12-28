import { html, nothing, type PropertyValues } from 'lit';
import { customElement, property, state } from 'lit/decorators.js';
import { MaiFeedCardBase } from './mai-feed-card-base';
import './mai-icon';

export type FeedSkillState = 'available' | 'installing' | 'installed' | 'disabled';

const SKILL_STATES = new Set<FeedSkillState>(['available', 'installing', 'installed', 'disabled']);

/**
 * 技能卡（compact 规格）。展示未安装 / 安装中 / 已安装 / 已停用 四个状态。
 *
 * 状态全部受控（`state`、`pinned`、`selected` 由页面写回），点击只发意图：
 * install / cancel / chat / toggle / pin / select / activate / menu-select。
 */
@customElement('mai-feed-skill')
export class MaiFeedSkill extends MaiFeedCardBase {
  /** 展示状态。disabled = 已安装但被停用（开关关、整卡变淡）。 */
  @property({ reflect: true })
  state: FeedSkillState = 'available';

  /** 一句话描述（两行截断）。 */
  @property()
  description = '';

  /** 是否展示置顶入口。 */
  @property({ type: Boolean, reflect: true })
  pinnable = false;

  /** 是否已置顶（受控）。 */
  @property({ type: Boolean, reflect: true })
  pinned = false;

  /** 批量选择模式：显示勾选框、隐藏动作，整卡点击发 select。 */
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
    if (changed.has('state')) {
      if (!SKILL_STATES.has(this.state)) this.state = 'available';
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
    this.emit('activate');
  };

  #onInstall = (): void => {
    this.emit('install');
  };

  #onCancel = (): void => {
    this.emit('cancel');
  };

  #onChat = (): void => {
    this.emit('chat');
  };

  #onToggle = (): void => {
    this.emit('toggle', { enabled: !(this.state === 'installed') });
  };

  #onPin = (): void => {
    this.emit('pin', { pinned: !this.pinned });
  };

  #mainLabel(): string {
    if (this.selectable) return this.maiText('feed.select', { title: this.heading });
    return this.maiText('feed.preview', { title: this.heading });
  }

  #renderActions() {
    const state = this.state;
    const disabled = this.disabled ? true : nothing;
    if (state === 'available') {
      const label = this.maiText('feed.skill.install', { title: this.heading });
      return html`<span class="mai-feed-skill__actions" data-feed-actions>
        <button
          type="button"
          class="mai-feed-actionbtn mai-feed-actionbtn--text"
          aria-label=${label}
          title=${label}
          ?disabled=${disabled}
          @click=${this.#onInstall}
        >
          <mai-icon name="jia"></mai-icon>
          <span>${this.maiText('feed.install')}</span>
        </button>
        ${this.renderMenu()}
      </span>`;
    }
    if (state === 'installing') {
      const label = this.maiText('feed.skill.cancel', { title: this.heading });
      return html`<span class="mai-feed-skill__actions" data-feed-actions>
        <button
          type="button"
          class="mai-feed-actionbtn mai-feed-actionbtn--text mai-feed-skill__installing"
          aria-label=${label}
          title=${label}
          ?disabled=${disabled}
          @click=${this.#onCancel}
        >
          <mai-icon name="jiazai" class="is-spinning"></mai-icon>
          <span>${this.maiText('feed.skill.installing')}</span>
        </button>
        ${this.renderMenu()}
      </span>`;
    }
    const on = state === 'installed';
    const chat = this.maiText('feed.skill.chat', { title: this.heading });
    return html`<span class="mai-feed-skill__actions" data-feed-actions>
      <button
        type="button"
        class="mai-feed-actionbtn"
        aria-label=${chat}
        title=${chat}
        ?disabled=${disabled}
        @click=${this.#onChat}
      >
        <mai-icon name="xiaoxi"></mai-icon>
      </button>
      ${this.pinnable
        ? (() => {
            const pinLabel = this.maiText(this.pinned ? 'feed.skill.unpin' : 'feed.skill.pin', {
              title: this.heading,
            });
            return html`<button
              type="button"
              class="mai-feed-actionbtn mai-feed-skill__pin ${this.pinned ? 'is-pinned' : ''}"
              aria-label=${pinLabel}
              title=${pinLabel}
              aria-pressed=${this.pinned ? 'true' : 'false'}
              ?disabled=${disabled}
              @click=${this.#onPin}
            >
              <mai-icon name=${this.pinned ? 'quxiaozhiding' : 'zhiding'}></mai-icon>
            </button>`;
          })()
        : nothing}
      <button
        type="button"
        class="mai-feed-switch"
        role="switch"
        aria-checked=${on ? 'true' : 'false'}
        aria-label=${this.maiText('feed.skill.toggle', { title: this.heading })}
        ?disabled=${disabled}
        @click=${this.#onToggle}
      >
        <span class="mai-feed-switch__thumb"></span>
      </button>
      ${this.renderMenu()}
    </span>`;
  }

  protected override render() {
    const installed = this.#installed();
    const title = this.heading;
    const showDot = installed;
    return html`
      <article class="mai-feed-card mai-feed-skill">
        <button
          type="button"
          class="mai-feed-skill__main"
          aria-label=${this.#mainLabel()}
          aria-pressed=${this.selectable ? (this.selected ? 'true' : 'false') : nothing}
          ?disabled=${this.disabled ? true : nothing}
          style="--mai-feed-skill-actions-width:${this.actionsWidth}px"
          @click=${this.#onMainClick}
        >
          ${this.selectable
            ? html`<span
                class="mai-feed-skill__check ${this.selected ? 'is-checked' : ''}"
                aria-hidden="true"
              >
                <mai-icon name="xiaoyan-xiao"></mai-icon>
              </span>`
            : nothing}
          ${this.renderIcon('jineng')}
          <span class="mai-feed-skill__id">
            <strong class="mai-feed-skill__title" title=${title}>
              ${showDot
                ? html`<span
                    class="mai-feed-skill__dot"
                    role="img"
                    aria-label=${this.maiText('feed.skill.installed')}
                  ></span>`
                : nothing}
              <span class="mai-feed-skill__nametext">${title}</span>
            </strong>
            ${this.notice
              ? this.renderNotice()
              : this.description
                ? html`<span class="mai-feed-skill__desc" title=${this.description}
                    >${this.description}</span
                  >`
                : nothing}
          </span>
        </button>
        ${this.selectable ? nothing : this.#renderActions()}
      </article>
    `;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    'mai-feed-skill': MaiFeedSkill;
  }
}
