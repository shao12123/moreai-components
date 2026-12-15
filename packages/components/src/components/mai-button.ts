import { html, nothing } from 'lit';
import { customElement, property } from 'lit/decorators.js';
import { MaiElement } from '../mai-element';

/** 库内命名；线上 CVA：primary→default，danger→destructive，其余同名或见注释 */
export type ButtonVariant =
  | 'primary'
  | 'secondary'
  | 'outline'
  | 'ghost'
  | 'danger'
  | 'brand-outline'
  | 'danger-outline'
  | 'link'
  | 'danger-ghost';

export type ButtonSize = 'md' | 'sm' | 'lg' | 'icon';
export type ButtonType = 'button' | 'submit' | 'reset';

const VARIANTS = new Set<ButtonVariant>([
  'primary',
  'secondary',
  'outline',
  'ghost',
  'danger',
  'brand-outline',
  'danger-outline',
  'link',
  'danger-ghost',
]);

const SIZES = new Set<ButtonSize>(['md', 'sm', 'lg', 'icon']);

/**
 * MOREAI 按钮。视觉对齐 css/base.css 的 .btn 与线上 button-variants（交集能力）。
 *
 * <mai-button>保存</mai-button>
 * <mai-button variant="outline" size="sm">取消</mai-button>
 * <mai-button variant="brand-outline">主色描边</mai-button>
 * <mai-button variant="danger" disabled>删除</mai-button>
 * <mai-button loading>加载</mai-button>
 * <mai-button variant="outline" size="icon" round aria-label="收藏"><mai-icon name="xingxing"></mai-icon></mai-button>
 *
 * 线上映射：primary→default，danger→destructive，danger-outline→destructive-outline，
 * danger-ghost→destructive-ghost，md→default size。
 *
 * 一张操作区只放一个 variant="primary"。危险操作用 danger，不要用品牌色代替。
 * loading 时左侧 spinner + 保留文案（对齐 Figma / 线上 loadingIndicator）。
 * `size="icon"` + `round`：正圆描边 icon 钮（36 / 槽内 12.6），对齐灵感预览侧栏。
 */
@customElement('mai-button')
export class MaiButton extends MaiElement {
  @property({ reflect: true })
  variant: ButtonVariant = 'primary';

  @property({ reflect: true })
  size: ButtonSize = 'md';

  /** 正圆外形；与 `size="icon"` 合用（灵感预览收藏/下载） */
  @property({ type: Boolean, reflect: true })
  round = false;

  @property({ type: Boolean, reflect: true })
  disabled = false;

  @property({ type: Boolean, reflect: true })
  loading = false;

  @property({ reflect: true })
  type: ButtonType = 'button';

  protected override contentSelector(): string | null {
    return '.mai-btn__content';
  }

  protected override render() {
    const variant = VARIANTS.has(this.variant) ? this.variant : 'primary';
    const size = SIZES.has(this.size) ? this.size : 'md';
    const classes = ['mai-btn', `mai-btn-${variant}`];
    if (size === 'sm') classes.push('mai-btn-sm');
    if (size === 'lg') classes.push('mai-btn-lg');
    if (size === 'icon') classes.push('mai-btn-icon');
    if (this.round) classes.push('mai-btn-round');
    const busy = this.disabled || this.loading;
    return html`
      <button
        class=${classes.join(' ')}
        type=${this.type}
        ?disabled=${busy}
        aria-busy=${this.loading ? 'true' : 'false'}
        data-loading=${this.loading ? 'true' : nothing}
      >
        ${this.loading ? html`<span class="mai-btn__spinner" aria-hidden="true"></span>` : nothing}
        <span class="mai-btn__content"></span>
      </button>
    `;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    'mai-button': MaiButton;
  }
}
