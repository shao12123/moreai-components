import { html, nothing, type PropertyValues } from 'lit';
import { customElement, property } from 'lit/decorators.js';
import { MaiElement } from '../mai-element';
import type { FeedsVariant } from './mai-feeds';
import './mai-tag';

const PLUS = html`<svg viewBox="0 0 16 16" fill="none" aria-hidden="true"><path d="M8 3.5v9M3.5 8h9" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/></svg>`;

/**
 * 资源流里的一条。外观跟父级 `mai-feeds` 的 `variant`。
 *
 * 收藏钮写在子节点 `<button slot="fav">`，状态由页面管。
 * 点卡片冒泡 `activate`（`detail.id`）；点动作钮冒泡 `action`，不触发 `activate`。
 */
@customElement('mai-feed-item')
export class MaiFeedItem extends MaiElement {
  /** 条目标题。属性名 title，避免覆盖 HTMLElement.title 的写法用 heading 存值。 */
  @property({ attribute: 'title' })
  heading = '';

  @property()
  cover = '';

  /** 大尺寸封面悬停预览。数组包含封面和同一份模板的后续内页。 */
  @property({ type: Array })
  previews: string[] = [];

  @property()
  mark = '';

  /** identity 卡片的头像地址，未提供时使用字标。 */
  @property({ attribute: 'mark-src' })
  markSrc = '';

  /** 字标底色；不设则走品牌浅底 */
  @property({ attribute: 'mark-color' })
  markColor = '';

  @property()
  alias = '';

  @property()
  summary = '';

  @property()
  description = '';

  /** 逗号分隔，identity 渲染为 mai-tag */
  @property()
  tags = '';

  /** identity 动作文案；compact 用作「+」的无障碍名 */
  @property({ attribute: 'action-label' })
  actionLabel = '';

  @property({ type: Boolean, reflect: true })
  featured = false;

  #fav: Element[] = [];
  #timer?: number;
  #track?: HTMLElement;

  #startPreview(event: PointerEvent) {
    if (event.pointerType === 'touch' || this.#track || !Array.isArray(this.previews) || this.previews.length < 2) return;
    const feed = this.closest('mai-feeds');
    if (feed?.getAttribute('size') === 'sm') return;
    const track = document.createElement('div');
    track.className = 'mai-feed-preview';
    track.setAttribute('aria-hidden', 'true');
    for (const src of this.previews) {
      const img = new Image();
      img.alt = '';
      img.draggable = false;
      img.src = src;
      track.append(img);
    }
    (event.currentTarget as HTMLElement).append(track);
    this.#track = track;
    let page = 0;
    this.#timer = window.setInterval(() => {
      if (feed?.getAttribute('size') === 'sm') return this.#stopPreview();
      page = (page + 1) % track.childElementCount;
      track.scrollTo({
        left: page * track.clientWidth,
        behavior: page && !window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'smooth' : 'instant',
      });
    }, 1400);
  }

  #stopPreview() {
    if (this.#timer !== undefined) window.clearInterval(this.#timer);
    this.#timer = undefined;
    this.#track?.remove();
    this.#track = undefined;
  }

  override update(changed: PropertyValues<this>): void {
    if (!this.hasUpdated) {
      this.#fav = Array.from(this.querySelectorAll('[slot="fav"]'));
    }
    if (changed.has('cover') || changed.has('previews')) this.#stopPreview();
    super.update(changed);
  }

  protected override updated(): void {
    const host = this.querySelector('.mai-feed-fav');
    if (!host) return;
    for (const node of this.#fav) {
      if (node.parentNode !== host) host.append(node);
    }
  }

  #variant(): FeedsVariant {
    const fromParent = this.closest('mai-feeds')?.getAttribute('variant');
    if (fromParent === 'identity' || fromParent === 'compact' || fromParent === 'cover') return fromParent;
    return 'cover';
  }

  #tagList(): string[] {
    return this.tags
      .split(',')
      .map((tag) => tag.trim())
      .filter(Boolean)
      .slice(0, 3);
  }

  #onClick = (event: Event) => {
    const target = event.target as Element | null;
    if (target?.closest('.mai-feed-action')) {
      event.stopPropagation();
      this.dispatchEvent(
        new CustomEvent('action', {
          detail: { id: this.id },
          bubbles: true,
          cancelable: true,
        }),
      );
      return;
    }
    if (target?.closest('.mai-feed-fav, [slot="fav"]')) return;
    this.dispatchEvent(
      new CustomEvent('activate', {
        detail: { id: this.id },
        bubbles: true,
        cancelable: true,
      }),
    );
  };

  #onKey = (event: KeyboardEvent) => {
    if (event.key !== 'Enter' && event.key !== ' ') return;
    if ((event.target as Element | null)?.closest('.mai-feed-action, .mai-feed-fav, [slot="fav"]')) return;
    event.preventDefault();
    this.dispatchEvent(
      new CustomEvent('activate', {
        detail: { id: this.id },
        bubbles: true,
        cancelable: true,
      }),
    );
  };

  override connectedCallback() {
    super.connectedCallback();
    this.addEventListener('click', this.#onClick);
    this.addEventListener('keydown', this.#onKey);
  }

  override disconnectedCallback() {
    this.#stopPreview();
    this.removeEventListener('click', this.#onClick);
    this.removeEventListener('keydown', this.#onKey);
    super.disconnectedCallback();
  }

  protected override render() {
    const variant = this.#variant();
    const markStyle = this.markColor ? `background:${this.markColor};color:#fff` : '';
    const mark = this.mark || (this.heading ? this.heading.slice(0, 1) : '');
    if (variant === 'identity') {
      const tags = this.#tagList();
      return html`
        <article class="mai-feed-card mai-feed-card--identity" tabindex="0">
          <div class="mai-feed-top">
            <span class="mai-feed-mark" style=${markStyle || nothing}>
              ${this.markSrc ? html`<img src=${this.markSrc} alt="" decoding="async" />` : mark}
            </span>
            <span class="mai-feed-text">
              <strong title=${this.heading}>${this.heading}</strong>
              ${this.alias ? html`<span class="mai-feed-alias" title=${this.alias}>${this.alias}</span>` : nothing}
            </span>
            ${this.actionLabel
              ? html`<button type="button" class="mai-feed-action">${this.actionLabel}</button>`
              : nothing}
          </div>
          ${this.summary ? html`<p class="mai-feed-summary" title=${this.summary}>${this.summary}</p>` : nothing}
          ${tags.length
            ? html`<div class="mai-feed-tags">${tags.map((tag) => html`<mai-tag title=${tag}>${tag}</mai-tag>`)}</div>`
            : nothing}
        </article>
      `;
    }
    if (variant === 'compact') {
      const label = this.actionLabel || `添加 ${this.heading}`;
      return html`
        <article class="mai-feed-card mai-feed-card--compact" tabindex="0">
          <span class="mai-feed-mark" style=${markStyle || nothing}>${mark}</span>
          <span class="mai-feed-text">
            <strong>${this.heading}</strong>
            ${this.description ? html`<p class="mai-feed-desc">${this.description}</p>` : nothing}
          </span>
          <button type="button" class="mai-feed-action mai-feed-action--icon" aria-label=${label}>${PLUS}</button>
        </article>
      `;
    }
    return html`
      <article class="mai-feed-card mai-feed-card--cover" title="">
        <div class="mai-feed-cover" data-flip=${this.id || nothing} role="button" tabindex="0"
          @pointerenter=${this.#startPreview}
          @pointerleave=${this.#stopPreview}
          @click=${this.#stopPreview}
          aria-label=${this.heading ? `预览 ${this.heading}` : '预览'}>
          ${this.cover ? html`<img src=${this.cover} alt="" />` : nothing}
          <span class="mai-feed-fav"></span>
        </div>
        <button type="button" class="mai-feed-title">${this.heading}</button>
      </article>
    `;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    'mai-feed-item': MaiFeedItem;
  }
}
