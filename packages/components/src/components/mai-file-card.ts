import { html, nothing } from 'lit';
import { customElement, property } from 'lit/decorators.js';
import { MaiElement } from '../mai-element';
import { composerAttachmentTemplate } from '../composer-attachment';
import './mai-icon';

export type FileCardType = 'md' | 'docx' | 'pdf' | 'png' | 'xlsx' | 'pptx' | 'ppt';
export type FileCardVariant = 'artifact' | 'attach';

const TYPES = new Set<FileCardType>(['md', 'docx', 'pdf', 'png', 'xlsx', 'pptx', 'ppt']);
const ATTACH_ICONS: Record<FileCardType, string> = {
  md: 'wendang-md', docx: 'wendang', pdf: 'wendang-pdf', png: 'tupian',
  xlsx: 'wendang-xlsx', pptx: 'wendang-PPT', ppt: 'wendang-PPT',
};

/**
 * MOREAI 文件卡。产物卡使用 file-card.css，attach 复用输入框附件。
 *
 * <mai-file-card name="deck.pptx" meta="10 pages" type="pptx" icon-src="assets/file-type/pptx.svg"></mai-file-card>
 * <mai-file-card name="附件.docx" type="docx" variant="attach"></mai-file-card>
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
    const type = TYPES.has(this.type) ? this.type : 'md';
    const label = this.name || this.maiText('fileCard.name');
    const tabIndex = this.disabled ? -1 : 0;
    if (this.variant === 'attach') {
      return html`<span
        class="file-card--attach mai-composer-attachment-node"
        role="group"
        tabindex=${tabIndex}
        aria-label=${label}
        aria-disabled=${this.disabled ? 'true' : nothing}
        @click=${this.#onCardClick}
        @keydown=${this.#onCardKeydown}
        @attachment-remove=${this.#onRemove}
      >${composerAttachmentTemplate(
        { id: this.id || label, label, icon: ATTACH_ICONS[type] },
        { disabled: this.disabled, locale: this.locale || undefined, iconSrc: this.iconSrc },
      )}</span>`;
    }

    const classes = ['file-card'];
    if (this.selected) classes.push('is-selected');
    if (this.disabled) classes.push('is-disabled');

    return html`
      <div
        class=${classes.join(' ')}
        role="button"
        tabindex=${tabIndex}
        aria-label=${label}
        aria-pressed=${this.disabled ? nothing : String(this.selected)}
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
          ${this.meta ? html`<small>${this.meta}</small>` : nothing}
        </span>
        <span class="file-card-rail">
          <button
            type="button"
            class="file-card-dl"
            aria-label=${this.maiText('fileCard.download')}
            tabindex=${this.disabled ? -1 : 0}
            @click=${this.#onDownload}
          >
            <mai-icon name="xiazai" size="sm"></mai-icon>
          </button>
        </span>
      </div>
    `;
  }

  #isActionTarget(target: EventTarget | null): boolean {
    if (!(target instanceof Element)) return false;
    return Boolean(target.closest('.file-card-dl, [data-composer-remove]'));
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

  #onRemove = (e: Event): void => {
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
