import { html, nothing } from 'lit';
import { customElement, property } from 'lit/decorators.js';
import { MaiElement } from '../mai-element';

/**
 * 带搜索图标与可选清除钮的搜索壳。对齐灵感 / 市场顶栏搜索，不是表单 `mai-input`。
 *
 * <mai-search placeholder="搜索模板"></mai-search>
 * <mai-search placeholder="搜索技能" clearable></mai-search>
 *
 * `clearable` 默认 true：有内容时显示清除。不做前后缀插槽、下拉建议。
 */
@customElement('mai-search')
export class MaiSearch extends MaiElement {
  @property()
  value = '';

  @property()
  placeholder = '';

  @property({ reflect: true })
  name = '';

  @property({ type: Boolean, reflect: true })
  clearable = true;

  @property({ type: Boolean, reflect: true })
  disabled = false;

  protected override contentSelector(): string | null {
    return null;
  }

  #onInput = (event: Event) => {
    const target = event.target as HTMLInputElement;
    this.value = target.value;
  };

  #onClear = (event: Event) => {
    event.preventDefault();
    event.stopPropagation();
    if (this.disabled) return;
    this.value = '';
    this.dispatchEvent(new Event('input', { bubbles: true, composed: true }));
    this.dispatchEvent(new CustomEvent('clear', { bubbles: true }));
    this.focus();
  };

  override focus(options?: FocusOptions) {
    this.querySelector('input')?.focus(options);
  }

  protected override updated() {
    const input = this.querySelector('input');
    if (input && input.value !== this.value) input.value = this.value;
    this.classList.toggle('is-filled', Boolean(this.value.trim()));
  }

  protected override render() {
    const showClear = this.clearable && Boolean(this.value.trim()) && !this.disabled;
    return html`
      <span class="mai-search__ico" aria-hidden="true">
        <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5">
          <circle cx="7" cy="7" r="4.5" />
          <path d="M10.5 10.5 14 14" stroke-linecap="round" />
        </svg>
      </span>
      <input
        class="mai-search__field"
        type="search"
        .value=${this.value}
        placeholder=${this.placeholder || nothing}
        name=${this.name || nothing}
        aria-label=${this.placeholder || nothing}
        ?disabled=${this.disabled}
        @input=${this.#onInput}
      />
      ${this.clearable
        ? html`
            <button
              type="button"
              class="mai-search__clear"
              aria-label=${this.maiText('search.clear')}
              ?hidden=${!showClear}
              @click=${this.#onClear}
            >
              <svg viewBox="0 0 16 16" fill="none" aria-hidden="true">
                <path
                  d="M4 4l8 8M12 4l-8 8"
                  stroke="currentColor"
                  stroke-width="1.5"
                  stroke-linecap="round"
                />
              </svg>
            </button>
          `
        : nothing}
    `;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    'mai-search': MaiSearch;
  }
}
