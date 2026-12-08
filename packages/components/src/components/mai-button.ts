import { html, nothing } from 'lit';
import { customElement, property } from 'lit/decorators.js';
import { MaiElement } from '../mai-element';

export type ButtonVariant = 'primary' | 'secondary' | 'outline' | 'ghost' | 'danger';
export type ButtonSize = 'md' | 'sm';
export type ButtonType = 'button' | 'submit' | 'reset';

const VARIANTS = new Set<ButtonVariant>(['primary', 'secondary', 'outline', 'ghost', 'danger']);

/**
 * MOREAI 按钮。视觉对齐 css/base.css 的 .btn，颜色只走 tokens。
 *
 * <mai-button>保存</mai-button>
 * <mai-button variant="outline" size="sm">取消</mai-button>
 * <mai-button variant="danger" disabled>删除</mai-button>
 * <mai-button loading>保存中</mai-button>
 *
 * 一张操作区只放一个 variant="primary"。危险操作用 danger，不要用品牌色代替。
 */
@customElement('mai-button')
export class MaiButton extends MaiElement {
  @property({ reflect: true })
  variant: ButtonVariant = 'primary';

  @property({ reflect: true })
  size: ButtonSize = 'md';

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
    const classes = ['mai-btn', `mai-btn-${variant}`];
    if (this.size === 'sm') classes.push('mai-btn-sm');
    const busy = this.disabled || this.loading;
    return html`
      <button
        class=${classes.join(' ')}
        type=${this.type}
        ?disabled=${busy}
        aria-busy=${this.loading ? 'true' : 'false'}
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
