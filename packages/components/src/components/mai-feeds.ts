export type FeedsVariant = 'cover' | 'identity' | 'compact';

export type CoverSize = 'sm' | 'lg';

const VARIANTS = new Set<FeedsVariant>(['cover', 'identity', 'compact']);

/**
 * 资源流网格。子节点为 `mai-feed-item`。
 * 不用 Lit 渲染，页面可 `innerHTML` 灌入。
 *
 * <mai-feeds variant="cover" label="模板">
 *   <mai-feed-item id="tpl-1" title="…" cover="cover.png"></mai-feed-item>
 * </mai-feeds>
 *
 * `variant`：`cover` 封面流 / `identity` 专家卡 / `compact` 技能短卡。
 */
export class MaiFeeds extends HTMLElement {
  static get observedAttributes() {
    return ['variant', 'label'];
  }

  get variant() {
    return this.getAttribute('variant') || 'cover';
  }

  set variant(value: string) {
    this.setAttribute('variant', value);
  }

  /** 封面流：sm 为首页，lg 为灵感社区。 */
  get size(): CoverSize {
    return this.getAttribute('size') === 'sm' ? 'sm' : 'lg';
  }

  set size(value: CoverSize) {
    this.setAttribute('size', value);
  }

  get label() {
    return this.getAttribute('label') || '';
  }

  set label(value: string) {
    this.setAttribute('label', value);
  }

  connectedCallback() {
    if (!this.getAttribute('variant')) this.setAttribute('variant', 'cover');
    this.#sync();
  }

  attributeChangedCallback() {
    this.#sync();
  }

  #sync() {
    const variant = this.getAttribute('variant') || 'cover';
    if (!VARIANTS.has(variant as FeedsVariant)) this.setAttribute('variant', 'cover');
    const label = (this.getAttribute('label') || '').trim();
    if (label) this.setAttribute('aria-label', label);
  }
}

customElements.define('mai-feeds', MaiFeeds);

declare global {
  interface HTMLElementTagNameMap {
    'mai-feeds': MaiFeeds;
  }
}
