import { html } from 'lit';
import { customElement, property } from 'lit/decorators.js';
import { MaiElement } from '../mai-element';

/**
 * 底部居中轻提示。对齐灵感 / 市场 / Pricing 示意 Toast。
 *
 * <mai-toast></mai-toast>
 * toast.show('已收藏')
 *
 * 不做多队列堆叠、操作按钮、顶栏/四角定位变体。
 */
@customElement('mai-toast')
export class MaiToast extends MaiElement {
  @property()
  message = '';

  @property({ type: Boolean, reflect: true })
  open = false;

  #timer: ReturnType<typeof setTimeout> | null = null;

  protected override contentSelector(): string | null {
    return null;
  }

  /** 展示文案；默认 1600ms 后收起 */
  show(text: string, duration = 1600) {
    this.message = text;
    this.open = true;
    if (this.#timer) clearTimeout(this.#timer);
    this.#timer = setTimeout(() => {
      this.open = false;
      this.#timer = null;
    }, Math.max(0, duration));
  }

  hide() {
    if (this.#timer) {
      clearTimeout(this.#timer);
      this.#timer = null;
    }
    this.open = false;
  }

  override disconnectedCallback() {
    if (this.#timer) clearTimeout(this.#timer);
    super.disconnectedCallback();
  }

  protected override render() {
    return html`
      <div class="mai-toast__panel" role="status" aria-live="polite">${this.message}</div>
    `;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    'mai-toast': MaiToast;
  }
}
