import { html, nothing, svg, type TemplateResult } from 'lit';
import { customElement, property, state } from 'lit/decorators.js';
import { MaiElement } from '../mai-element';

export type ImageGridItem = {
  src: string;
  alt?: string;
  name?: string;
};

const COLLAPSED_COUNT = 4;
const MOTION_MS = 500;
const MOTION_PAD_MS = 40;

const COLLAPSE_ICON = svg`<svg class="is-collapse" width="12" height="12" viewBox="0 0 12 12" fill="none" aria-hidden="true">
  <path
    d="M5.685 7.1125C5.78092 7.03453 5.90232 6.99485 6.02578 7.00113C6.14923 7.00741 6.26598 7.0592 6.3535 7.1465L8.8535 9.6465C8.94458 9.7408 8.99498 9.8671 8.99384 9.9982C8.9927 10.1293 8.94011 10.2547 8.84741 10.3474C8.75471 10.4401 8.6293 10.4927 8.4982 10.4938C8.3671 10.495 8.2408 10.4446 8.1465 10.3535L6 8.207L3.8535 10.3535C3.7592 10.4446 3.6329 10.495 3.5018 10.4938C3.3707 10.4927 3.24529 10.4401 3.15259 10.3474C3.05989 10.2547 3.0073 10.1293 3.00616 9.9982C3.00502 9.8671 3.05542 9.7408 3.1465 9.6465L5.6465 7.1465L5.6845 7.1125H5.685ZM8.1465 1.6465C8.19262 1.59874 8.2478 1.56065 8.3088 1.53445C8.3698 1.50824 8.43541 1.49445 8.5018 1.49387C8.56819 1.4933 8.63403 1.50595 8.69548 1.53109C8.75692 1.55623 8.81275 1.59336 8.8597 1.6403C8.90664 1.68725 8.94377 1.74307 8.96891 1.80452C8.99405 1.86597 9.0067 1.93181 9.00613 1.9982C9.00555 2.06459 8.99175 2.1302 8.96555 2.1912C8.93935 2.2522 8.90125 2.30738 8.8535 2.3535L6.3535 4.8535C6.25974 4.94724 6.13258 4.99989 6 4.99989C5.86742 4.99989 5.74026 4.94724 5.6465 4.8535L3.1465 2.3535C3.09874 2.30738 3.06065 2.2522 3.03445 2.1912C3.00824 2.1302 2.99445 2.06459 2.99387 1.9982C2.9933 1.93181 3.00595 1.86597 3.03109 1.80452C3.05623 1.74307 3.09336 1.68725 3.1403 1.6403C3.18725 1.59336 3.24307 1.55623 3.30452 1.53109C3.36597 1.50595 3.43181 1.49387 3.4982 1.49387C3.56459 1.49445 3.6302 1.50824 3.6912 1.53445C3.7522 1.56065 3.80738 1.59874 3.8535 1.6465L6 3.793L8.1465 1.6465Z"
    fill="currentColor"
  />
</svg>`;

function imagesFromList(data: unknown): ImageGridItem[] {
  if (!Array.isArray(data)) return [];
  const images: ImageGridItem[] = [];
  for (const item of data) {
    if (typeof item === 'string' && item) {
      images.push({ src: item });
      continue;
    }
    if (!item || typeof item !== 'object') continue;
    const row = item as Record<string, unknown>;
    if (typeof row.src !== 'string' || !row.src) continue;
    const image: ImageGridItem = { src: row.src };
    if (typeof row.alt === 'string' && row.alt) image.alt = row.alt;
    if (typeof row.name === 'string' && row.name) image.name = row.name;
    images.push(image);
  }
  return images;
}

function parseImages(value: string | null): ImageGridItem[] {
  if (!value) return [];
  try {
    return imagesFromList(JSON.parse(value) as unknown);
  } catch {
    return [];
  }
}

function prefersReducedMotion(): boolean {
  return typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches === true;
}

/**
 * 对话图片宫格。一行最多 4 张，格子随容器宽度均分；不足 4 张时单张尺寸不变。
 * 超过 4 张时默认收起，第 4 张显示隐藏张数，点开后向下展开，底部收起钮对齐 thinking 缩略图开合。
 * 开合高度动画对齐 thinking 缩略图：多出来的行在裁切区里用 grid-template-rows 拉开或收起。
 *
 * <mai-image-grid images='[{"src":"a.png","alt":"图 1"},{"src":"b.png"}]'></mai-image-grid>
 *
 * 点 +N 派发 `expand`；点收起派发 `collapse`。`collapsed` 可从外部写回。
 */
@customElement('mai-image-grid')
export class MaiImageGrid extends MaiElement {
  #assignedImages: ImageGridItem[] = [];
  #motionTimer = 0;
  #motionGen = 0;
  #motionArmed = false;

  @property({
    attribute: 'images',
    converter: {
      fromAttribute: parseImages,
    },
  })
  get images(): ImageGridItem[] {
    return this.#assignedImages;
  }

  set images(value: ImageGridItem[] | string[] | null | undefined) {
    const old = this.#assignedImages;
    this.#assignedImages = imagesFromList(value);
    this.requestUpdate('images', old);
  }

  @property({ type: Boolean, reflect: true })
  collapsed = true;

  @state()
  private animating = false;

  protected override contentSelector(): string | null {
    return null;
  }

  override disconnectedCallback(): void {
    this.#clearMotion();
    super.disconnectedCallback();
  }

  #label(item: ImageGridItem, index: number): string {
    return item.alt || item.name || this.maiText('imageGrid.image', { n: index + 1 });
  }

  #clearMotion(): void {
    this.#motionGen += 1;
    this.#motionArmed = false;
    if (this.#motionTimer) {
      window.clearTimeout(this.#motionTimer);
      this.#motionTimer = 0;
    }
  }

  #endMotion(gen: number): void {
    if (gen !== this.#motionGen) return;
    this.#clearMotion();
    this.animating = false;
  }

  #armMotion(): void {
    if (this.#motionTimer) window.clearTimeout(this.#motionTimer);
    const gen = this.#motionGen + 1;
    this.#motionGen = gen;
    this.#motionArmed = true;
    const more = this.querySelector('.image-grid-more-wrap');
    const finish = () => this.#endMotion(gen);
    if (more) {
      const onEnd = (event: Event) => {
        if (event.target !== more) return;
        more.removeEventListener('transitionend', onEnd);
        finish();
      };
      more.addEventListener('transitionend', onEnd);
    }
    this.#motionTimer = window.setTimeout(finish, MOTION_MS + MOTION_PAD_MS);
  }

  #setCollapsed(next: boolean): void {
    if (this.collapsed === next || this.animating) return;
    const overflow = this.#assignedImages.length > COLLAPSED_COUNT;
    this.collapsed = next;
    this.dispatchEvent(
      new CustomEvent(next ? 'collapse' : 'expand', {
        bubbles: true,
        composed: true,
        detail: { collapsed: next, hidden: Math.max(0, this.#assignedImages.length - COLLAPSED_COUNT) },
      }),
    );
    if (!overflow || prefersReducedMotion()) {
      this.animating = false;
      return;
    }
    this.animating = true;
  }

  protected override updated(): void {
    super.updated();
    if (this.animating && !this.#motionArmed) this.#armMotion();
    if (!this.animating) this.#motionArmed = false;
  }

  #renderTile(item: ImageGridItem, index: number, more: boolean): TemplateResult {
    const hidden = Math.max(0, this.#assignedImages.length - COLLAPSED_COUNT);
    return html`
      <div class="image-grid-tile ${more ? 'is-more' : ''}">
        <img src=${item.src} alt=${this.#label(item, index)} />
        ${more
          ? html`<button
              type="button"
              class="image-grid-more"
              aria-label=${this.maiText('imageGrid.expand', { n: hidden })}
              @click=${() => this.#setCollapsed(false)}
            >
              <span class="image-grid-more-count">+${hidden}</span>
              <span class="image-grid-more-label">${this.maiText('imageGrid.viewAll')}</span>
            </button>`
          : nothing}
      </div>
    `;
  }

  protected override render() {
    const images = this.#assignedImages;
    const overflow = images.length > COLLAPSED_COUNT;
    const collapsed = overflow && this.collapsed;
    const head = overflow ? images.slice(0, COLLAPSED_COUNT) : images;
    const extra = overflow ? images.slice(COLLAPSED_COUNT) : [];
    const showCollapse = overflow && (!collapsed || this.animating);

    return html`
      <div class="image-grid ${collapsed ? 'is-collapsed' : ''} ${this.animating ? 'is-animating' : ''}">
        <div class="image-grid-viewport">
          <div class="image-grid-tiles image-grid-head">
            ${head.map((item, index) =>
              this.#renderTile(item, index, collapsed && index === COLLAPSED_COUNT - 1),
            )}
          </div>
          ${overflow
            ? html`<div class="image-grid-more-wrap" aria-hidden=${collapsed && !this.animating ? 'true' : 'false'}>
                <div class="image-grid-clip">
                  <div class="image-grid-tiles image-grid-extra">
                    ${extra.map((item, index) => this.#renderTile(item, index + COLLAPSED_COUNT, false))}
                  </div>
                  <i class="image-grid-fade" aria-hidden="true"></i>
                </div>
              </div>`
            : nothing}
        </div>
        ${showCollapse
          ? html`<button
              type="button"
              class="think-thumbs-toggle image-grid-collapse"
              aria-expanded=${collapsed ? 'false' : 'true'}
              @click=${() => this.#setCollapsed(true)}
            >
              <span class="think-thumbs-toggle-label">${this.maiText('imageGrid.collapse')}</span>
              <span class="think-thumbs-toggle-ico" aria-hidden="true">${COLLAPSE_ICON}</span>
            </button>`
          : nothing}
      </div>
    `;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    'mai-image-grid': MaiImageGrid;
  }
}
