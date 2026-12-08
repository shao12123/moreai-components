import { nothing, svg } from 'lit';
import { customElement, property } from 'lit/decorators.js';
import { MaiElement } from '../mai-element';
import { ICON_GLYPHS } from '../icons/glyphs';
import { ensureIconSprite } from '../icons/sprite';

export type IconSize = 'sm' | 'md' | 'lg';

/**
 * iconfont 图标。内部是 svg + use，引用同一份 symbol。
 * name 用字形类名，不要带 icon- 前缀；带了也会去掉。
 *
 * <mai-icon name="sousuo"></mai-icon>
 * <mai-icon name="guanbi" size="sm" label="关闭"></mai-icon>
 *
 * 单色图标继承当前文字色。不认识的 name 不引用 symbol。
 */
@customElement('mai-icon')
export class MaiIcon extends MaiElement {
  @property({ reflect: true })
  name = '';

  @property({ reflect: true })
  size: IconSize = 'md';

  @property({ reflect: true })
  label = '';

  override connectedCallback(): void {
    ensureIconSprite(this.ownerDocument);
    super.connectedCallback();
  }

  protected override contentSelector(): string | null {
    return null;
  }

  protected override render() {
    const name = iconName(this.name);
    const known = Boolean(name && Object.prototype.hasOwnProperty.call(ICON_GLYPHS, name));
    const labelled = this.label.trim().length > 0;
    const href = known ? `#icon-${name}` : '';
    return svg`
      <svg
        class="mai-icon"
        data-name=${name || nothing}
        role=${labelled ? 'img' : nothing}
        aria-label=${labelled ? this.label : nothing}
        aria-hidden=${labelled ? nothing : 'true'}
        focusable="false"
      >
        ${known ? svg`<use href=${href} xlink:href=${href}></use>` : nothing}
      </svg>
    `;
  }
}

export function iconName(value: string): string {
  const trimmed = value.trim();
  return trimmed.startsWith('icon-') ? trimmed.slice('icon-'.length) : trimmed;
}

declare global {
  interface HTMLElementTagNameMap {
    'mai-icon': MaiIcon;
  }
}
