import { html, nothing } from 'lit';
import { customElement, property } from 'lit/decorators.js';
import { MaiElement } from '../mai-element';
import './mai-icon';

export type FileCardType = 'md' | 'docx' | 'pdf' | 'png' | 'xlsx' | 'pptx' | 'ppt';
export type FileCardVariant = 'artifact' | 'attach';

const TYPES = new Set<FileCardType>(['md', 'docx', 'pdf', 'png', 'xlsx', 'pptx', 'ppt']);
const VARIANTS = new Set<FileCardVariant>(['artifact', 'attach']);

/**
 * MOREAI 文件卡。对齐 css/file-card.css 的 `.file-card`（产物卡 / 输入区 attach）。
 *
 * <mai-file-card name="deck.pptx" meta="10 pages" type="pptx" icon-src="assets/file-type/pptx.svg"></mai-file-card>
 * <mai-file-card name="附件.docx" type="docx" icon-src="…" variant="attach"></mai-file-card>
 * <mai-file-card name="…" selected disabled></mai-file-card>
 *
 * 点卡：`activate`（`detail.selected`）；下载：`download`；attach 关闭：`remove`（兼 `file-card:remove`）。
 * 图标轨用 `mai-icon`（`xiazai` / `guanbi-xiao`）。类型色走 `.file-card-icon-*`；`icon-src` 指向 `assets/file-type/*.svg`。
 * 不做自定义操作轨、进度条、多文件组。
 */
@customElement('mai-file-card')
export class MaiFileCard extends MaiElement {
  @property()
  name = '';

  @property()
  meta = '';

  @property({ reflect: true })
  type: FileCardType = 'md';

  @property({ attribute: 'icon-src' })
  iconSrc = '';

  @property({ reflect: true })
  variant: FileCardVariant = 'artifact';

  @property({ type: Boolean, reflect: true })
  selected = false;

  @property({ type: Boolean, reflect: true })
  disabled = false;

  /** 产物卡默认可选中；attach 忽略。设 false 时点卡只派发 activate，不翻转 selected。 */
  @property({ type: Boolean })
  selectable = true;

  protected override contentSelector(): string | null {
    return null;
  }

  protected override render() {
    const variant = VARIANTS.has(this.variant) ? this.variant : 'artifact';
    const type = TYPES.has(this.type) ? this.type : 'md';
    const attach = variant === 'attach';
    const classes = ['file-card'];
    if (attach) classes.push('file-card--attach');
    if (this.selected && !attach) classes.push('is-selected');
    if (this.disabled) classes.push('is-disabled');

    const label = this.name || this.maiText('fileCard.name');
    const role = attach ? 'group' : 'button';
    const tabIndex = this.disabled ? -1 : 0;

    return html`
      <div
        class=${classes.join(' ')}
        role=${role}
        tabindex=${tabIndex}
        aria-label=${label}
        aria-pressed=${attach || this.disabled ? nothing : String(this.selected)}
        aria-disabled=${this.disabled ? 'true' : nothing}
        @click=${this.#onCardClick}
        @keydown=${this.#onCardKeydown}
      >
        <span class="file-card-icon file-card-icon-${type}" aria-hidden="true">
          ${this.iconSrc
            ? html`<img src=${this.iconSrc} alt="" />`
            : nothing}
        </span>
        <span class="file-card-copy">
          <strong>${this.name}</strong>
          ${!attach && this.meta ? html`<small>${this.meta}</small>` : nothing}
        </span>
        <span class="file-card-rail">
          ${attach
            ? html`<button
                type="button"
                class="file-card-remove"
                aria-label=${this.maiText('fileCard.remove')}
                tabindex=${this.disabled ? -1 : 0}
                @click=${this.#onRemove}
              >
                <mai-icon name="guanbi-xiao" size="sm"></mai-icon>
              </button>`
            : html`<button
                type="button"
                class="file-card-dl"
                aria-label=${this.maiText('fileCard.download')}
                tabindex=${this.disabled ? -1 : 0}
                @click=${this.#onDownload}
              >
                <mai-icon name="xiazai" size="sm"></mai-icon>
              </button>`}
        </span>
      </div>
    `;
  }

  #isActionTarget(target: EventTarget | null): boolean {
    if (!(target instanceof Element)) return false;
    return Boolean(target.closest('.file-card-dl, .file-card-remove'));
  }

  #activate(): void {
    if (this.disabled) return;
    const attach = this.variant === 'attach';
    if (!attach && this.selectable) {
      this.selected = !this.selected;
    }
    this.dispatchEvent(
      new CustomEvent('activate', {
        bubbles: true,
        composed: true,
        detail: { selected: this.selected },
      }),
    );
  }

  #onCardClick = (e: MouseEvent): void => {
    if (this.#isActionTarget(e.target)) return;
    this.#activate();
  };

  #onCardKeydown = (e: KeyboardEvent): void => {
    if (e.key !== 'Enter' && e.key !== ' ') return;
    if (this.#isActionTarget(e.target)) return;
    e.preventDefault();
    this.#activate();
  };

  #onDownload = (e: MouseEvent): void => {
    e.stopPropagation();
    if (this.disabled) return;
    this.dispatchEvent(new CustomEvent('download', { bubbles: true, composed: true }));
  };

  #onRemove = (e: MouseEvent): void => {
    e.stopPropagation();
    if (this.disabled) return;
    const detail = { card: this };
    this.dispatchEvent(new CustomEvent('remove', { bubbles: true, composed: true, detail }));
    this.dispatchEvent(new CustomEvent('file-card:remove', { bubbles: true, composed: true, detail }));
  };
}

declare global {
  interface HTMLElementTagNameMap {
    'mai-file-card': MaiFileCard;
  }
}
