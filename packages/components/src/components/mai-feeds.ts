export type FeedsPreset = 'cover' | 'expert' | 'compact';

const PRESETS = new Set<FeedsPreset>(['cover', 'expert', 'compact']);

/**
 * 资源流网格：只负责排版，不感知卡片外观。
 * 子节点为 `mai-feed-cover` / `mai-feed-expert` / `mai-feed-skill` / `mai-feed-connector`。
 * 不用 Lit 渲染，页面可 `innerHTML` 灌入。
 *
 * <mai-feeds preset="cover" label="模板">
 *   <mai-feed-cover id="tpl-1" title="…" cover="cover.png"></mai-feed-cover>
 * </mai-feeds>
 *
 * `preset`：`cover` 封面流（列距 18 / 行距 40 / 最多 4 列）·
 * `expert` 专家流（列距 16 / 行距 38 / 断点 1→2→3 列）· `compact` 紧凑流。
 * 列数和间距由库断点决定，页面不再自己写。
 */
export class MaiFeeds extends HTMLElement {
  static get observedAttributes() {
    return ['preset', 'label'];
  }

  get preset(): FeedsPreset {
    const value = this.getAttribute('preset');
    return value && PRESETS.has(value as FeedsPreset) ? (value as FeedsPreset) : 'cover';
  }

  set preset(value: string) {
    this.setAttribute('preset', value);
  }

  get label() {
    return this.getAttribute('label') || '';
  }

  set label(value: string) {
    this.setAttribute('label', value);
  }

  connectedCallback() {
    if (!this.getAttribute('preset')) this.setAttribute('preset', 'cover');
    this.#sync();
  }

  attributeChangedCallback() {
    this.#sync();
  }

  #sync() {
    const preset = this.getAttribute('preset') || 'cover';
    if (!PRESETS.has(preset as FeedsPreset)) this.setAttribute('preset', 'cover');
    const label = (this.getAttribute('label') || '').trim();
    if (label) this.setAttribute('aria-label', label);
    else this.removeAttribute('aria-label');
  }
}

customElements.define('mai-feeds', MaiFeeds);

declare global {
  interface HTMLElementTagNameMap {
    'mai-feeds': MaiFeeds;
  }
}
