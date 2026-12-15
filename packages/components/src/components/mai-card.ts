import { html } from 'lit';
import { customElement, property } from 'lit/decorators.js';
import { MaiElement } from '../mai-element';

/**
 * MOREAI 卡片。对齐 css/base.css 的 `.card` / `.card-pad`。
 *
 * <mai-card>…</mai-card>
 * <mai-card padded>…</mai-card>
 *
 * 只做交互/成组内容容器。最多两层；禁止卡片套卡片再套卡片。
 * 市场等专用卡另见对应成品页，不在本标签扩变体。
 */
@customElement('mai-card')
export class MaiCard extends MaiElement {
  /** 对齐 `.card-pad`；默认开 */
  @property({ type: Boolean, reflect: true })
  padded = true;

  protected override contentSelector(): string | null {
    return '.mai-card';
  }

  protected override render() {
    const classes = ['mai-card'];
    if (this.padded) classes.push('mai-card--pad');
    return html`<article class=${classes.join(' ')}></article>`;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    'mai-card': MaiCard;
  }
}
