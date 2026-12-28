import { html, nothing, type PropertyValues } from 'lit';
import { customElement, property, state } from 'lit/decorators.js';
import { MaiFeedCardBase } from './mai-feed-card-base';
import './mai-icon';
import './mai-tag';

/**
 * 专家卡（identity 规格：48 图标 + 标题/别名 + 两行摘要 + 标签）。
 *
 * 正常模式：整卡预览（activate）、右上角召唤（chat）与页面给的更多菜单。
 * 选择器模式（mode="picker"）：整卡是选择按钮（select），右上角出现选中标记。
 * 标签最多露 3 个，按标签行可用宽度逐级隐藏；动作区宽度会实测并让出标题位置。
 */
@customElement('mai-feed-expert')
export class MaiFeedExpert extends MaiFeedCardBase {
  /** 别名 / 英文名。 */
  @property()
  alias = '';

  /** 两行摘要。 */
  @property()
  summary = '';

  /** 逗号分隔，最多 3 个，渲染为 mai-tag。 */
  @property()
  tags = '';

  /** 来源：catalog 的「已添加」才播报；personal 更多菜单由页面给。 */
  @property({ reflect: true })
  source: 'catalog' | 'personal' = 'catalog';

  /** 是否已添加（catalog 来源时用读屏状态反馈）。 */
  @property({ type: Boolean, reflect: true })
  added = false;

  /** 正常 / 选择器模式。 */
  @property({ reflect: true })
  mode: 'normal' | 'picker' = 'normal';

  /** 选择器模式下的选中态（受控）。 */
  @property({ type: Boolean, reflect: true })
  selected = false;

  /** 召唤按钮文案；不写用内置词条。 */
  @property({ attribute: 'chat-label' })
  chatLabel = '';

  @state()
  private visibleTags = Number.POSITIVE_INFINITY;

  private tagRow: HTMLElement | null = null;
  private tagObserver: ResizeObserver | null = null;
  private actionsNode: HTMLElement | null = null;
  private actionsObserver: ResizeObserver | null = null;

  protected override willUpdate(changed: PropertyValues<this>): void {
    if (changed.has('tags')) this.visibleTags = Number.POSITIVE_INFINITY;
  }

  protected override updated(): void {
    super.updated();
    this.#observeTags();
    this.#observeActions();
  }

  override disconnectedCallback(): void {
    this.tagObserver?.disconnect();
    this.tagObserver = null;
    this.tagRow = null;
    this.actionsObserver?.disconnect();
    this.actionsObserver = null;
    this.actionsNode = null;
    super.disconnectedCallback();
  }

  #tagList(): string[] {
    return this.tags
      .split(',')
      .map((tag) => tag.trim())
      .filter(Boolean)
      .slice(0, 3);
  }

  #observeTags(): void {
    const row = this.querySelector<HTMLElement>('[data-feed-tagrow]');
    if (row === this.tagRow) {
      if (row) this.#measureTags();
      return;
    }
    this.tagObserver?.disconnect();
    this.tagObserver = null;
    this.tagRow = row;
    if (!row) return;
    this.#measureTags();
    if (typeof ResizeObserver === 'function') {
      this.tagObserver = new ResizeObserver(() => this.#measureTags());
      this.tagObserver.observe(row);
    }
  }

  #measureTags = (): void => {
    const row = this.querySelector<HTMLElement>('[data-feed-tagrow]');
    const measure = this.querySelector<HTMLElement>('[data-feed-tagmeasure]');
    if (!row || !measure) return;
    const available = row.clientWidth;
    if (available <= 0) {
      // 没有布局信息（未挂载 / 隐藏）时不裁剪，等真实宽度回来再量。
      if (this.visibleTags !== Number.POSITIVE_INFINITY) {
        this.visibleTags = Number.POSITIVE_INFINITY;
      }
      return;
    }
    let width = 0;
    let count = 0;
    for (const child of Array.from(measure.children)) {
      const next = width + (count > 0 ? 6 : 0) + Math.ceil(child.getBoundingClientRect().width);
      if (next > available) break;
      width = next;
      count += 1;
    }
    if (count !== this.visibleTags) this.visibleTags = count;
  };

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
      this.style.removeProperty('--mai-feed-actions-width');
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
    this.style.setProperty('--mai-feed-actions-width', `${width}px`);
  };

  #onMainClick = (): void => {
    if (this.mode === 'picker') {
      this.emit('select', { selected: !this.selected });
      return;
    }
    this.emit('activate');
  };

  #onChat = (): void => {
    this.emit('chat');
  };

  protected override render() {
    const picker = this.mode === 'picker';
    const tagList = this.#tagList();
    const shownTags = tagList.slice(0, Math.min(this.visibleTags, tagList.length));
    const title = this.heading;
    const mainLabel = picker
      ? this.maiText('feed.expert.picker', { title })
      : this.maiText('feed.preview', { title });
    const added = this.source === 'catalog' && this.added;
    return html`
      <article class="mai-feed-card mai-feed-expert">
        <button
          type="button"
          class="mai-feed-expert__main"
          aria-label=${mainLabel}
          aria-pressed=${picker ? (this.selected ? 'true' : 'false') : nothing}
          @click=${this.#onMainClick}
        >
          <span class="mai-feed-expert__top">
            ${this.renderIcon('zhuanjia')}
            <span class="mai-feed-expert__id">
              <strong class="mai-feed-expert__title" title=${title}>${title}</strong>
              ${this.alias
                ? html`<span class="mai-feed-expert__alias" title=${this.alias}>${this.alias}</span>`
                : nothing}
            </span>
          </span>
          ${this.summary
            ? html`<span class="mai-feed-expert__summary" title=${this.summary}>${this.summary}</span>`
            : nothing}
          ${tagList.length
            ? html`<span class="mai-feed-expert__tagswrap">
                <span
                  class="mai-feed-expert__tags"
                  role="list"
                  aria-label=${this.maiText('feed.expert.tags')}
                  data-feed-tagrow
                >
                  ${shownTags.map(
                    (tag) => html`<mai-tag role="listitem" title=${tag}>${tag}</mai-tag>`,
                  )}
                </span>
                <span class="mai-feed-expert__tagmeasure" aria-hidden="true" data-feed-tagmeasure>
                  ${tagList.map((tag) => html`<mai-tag>${tag}</mai-tag>`)}
                </span>
              </span>`
            : nothing}
        </button>
        ${picker
          ? this.selected
            ? html`<span class="mai-feed-expert__selected" aria-hidden="true"
                ><mai-icon name="xiaoyan-xiao"></mai-icon
              ></span>`
            : nothing
          : html`<span class="mai-feed-expert__actions" data-feed-actions>
              <button
                type="button"
                class="mai-feed-expert__chat"
                ?disabled=${this.disabled}
                @click=${this.#onChat}
              >
                ${this.chatLabel || this.maiText('feed.expert.chat')}
              </button>
              ${this.renderMenu()}
            </span>`}
        ${added
          ? html`<span class="mai-feed-sr" role="status">${this.maiText('feed.expert.added')}</span>`
          : nothing}
      </article>
    `;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    'mai-feed-expert': MaiFeedExpert;
  }
}
