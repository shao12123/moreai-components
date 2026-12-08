import { html } from 'lit';
import { customElement, property } from 'lit/decorators.js';
import { MaiElement } from '../mai-element';

export type TagVariant = 'neutral' | 'brand' | 'success' | 'warning' | 'error';

const VARIANTS = new Set<TagVariant>(['neutral', 'brand', 'success', 'warning', 'error']);

/**
 * MOREAI 标签。视觉对齐 css/base.css 的 .tag，颜色只走 tokens。
 *
 * <mai-tag>默认</mai-tag>
 * <mai-tag variant="brand">品牌</mai-tag>
 * <mai-tag variant="success">已添加</mai-tag>
 * <mai-tag variant="warning">待确认</mai-tag>
 * <mai-tag variant="error">失败</mai-tag>
 *
 * 贴在设置行标题、市场卡状态、列表元信息等短状态旁。不要把标签色用到正文上。
 */
@customElement('mai-tag')
export class MaiTag extends MaiElement {
  @property({ reflect: true })
  variant: TagVariant = 'neutral';

  protected override contentSelector(): string | null {
    return '.mai-tag__content';
  }

  protected override render() {
    const variant = VARIANTS.has(this.variant) ? this.variant : 'neutral';
    const classes = ['mai-tag'];
    if (variant !== 'neutral') classes.push(`mai-tag-${variant}`);
    return html`<span class=${classes.join(' ')}><span class="mai-tag__content"></span></span>`;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    'mai-tag': MaiTag;
  }
}
