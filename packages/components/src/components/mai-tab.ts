import { html } from 'lit';
import { customElement, property } from 'lit/decorators.js';
import { MaiElement } from '../mai-element';

/**
 * 顶栏 Tab 项。放在 `mai-tabs` 内；文案与可选图标写在标签子节点。
 *
 * <mai-tabs>
 *   <mai-tab value="ppt" selected>
 *     <mai-icon name="wendang-PPT" size="sm"></mai-icon>PPT演示
 *   </mai-tab>
 *   <mai-tab value="favorites">
 *     <mai-icon name="xingxing" size="sm"></mai-icon>收藏
 *   </mai-tab>
 * </mai-tabs>
 *
 * 图标可选：写在子节点即可（`mai-icon` 或 SVG）。不做下划线指示条、数量徽标、竖排。
 */
@customElement('mai-tab')
export class MaiTab extends MaiElement {
  @property({ reflect: true })
  value = '';

  @property({ type: Boolean, reflect: true })
  selected = false;

  @property({ type: Boolean, reflect: true })
  disabled = false;

  protected override contentSelector(): string | null {
    return '.mai-tab__content';
  }

  protected override render() {
    return html`
      <button
        class="mai-tab-btn"
        type="button"
        role="tab"
        ?disabled=${this.disabled}
        aria-selected=${this.selected ? 'true' : 'false'}
        tabindex=${this.selected ? 0 : -1}
      >
        <span class="mai-tab__content"></span>
      </button>
    `;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    'mai-tab': MaiTab;
  }
}
