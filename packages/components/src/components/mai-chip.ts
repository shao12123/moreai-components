import { html } from 'lit';
import { customElement, property } from 'lit/decorators.js';
import { MaiElement } from '../mai-element';

export interface ChipSelectDetail {
  value: string;
  label: string;
}

/**
 * 筛选 Chip。常与 `mai-chips` 横滑行一起用。
 *
 * <mai-chips>
 *   <mai-chip selected value="">全部</mai-chip>
 *   <mai-chip value="office">办公协作</mai-chip>
 * </mai-chips>
 *
 * 用户激活时冒泡 select（detail: { value, label }）；选中状态仍由宿主控制。
 * 不做可关闭、多选组状态机、图标前缀 API（图标可写在子节点）。
 */
@customElement('mai-chip')
export class MaiChip extends MaiElement {
  @property({ reflect: true })
  value = '';

  @property({ type: Boolean, reflect: true })
  selected = false;

  @property({ type: Boolean, reflect: true })
  disabled = false;

  protected override contentSelector(): string | null {
    return '.mai-chip__content';
  }

  #select(event: MouseEvent): void {
    if (this.disabled || event.defaultPrevented) return;
    this.dispatchEvent(new CustomEvent<ChipSelectDetail>('select', {
      detail: { value: this.value, label: (this.querySelector('.mai-chip__content')?.textContent ?? '').trim() },
      bubbles: true,
      composed: true,
    }));
  }

  protected override render() {
    return html`
      <button
        class="mai-chip-btn"
        type="button"
        ?disabled=${this.disabled}
        aria-pressed=${this.selected ? 'true' : 'false'}
        @click=${this.#select}
      >
        <span class="mai-chip__content"></span>
      </button>
    `;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    'mai-chip': MaiChip;
  }
}
