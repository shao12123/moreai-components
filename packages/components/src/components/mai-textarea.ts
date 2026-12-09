import { html, nothing } from 'lit';
import { customElement, property } from 'lit/decorators.js';
import { MaiElement } from '../mai-element';

/**
 * MOREAI 多行文本域。视觉对齐 css/base.css 的 .textarea 与线上 Textarea（moreai-electron）。
 *
 * <mai-textarea placeholder="这段说明会出现在卡片上"></mai-textarea>
 * <mai-textarea label="说明" placeholder="这段说明会出现在卡片上"></mai-textarea>
 * <mai-textarea invalid placeholder="不能为空"></mai-textarea>
 * <mai-textarea disabled value="不可编辑"></mai-textarea>
 *
 * `label` 可选：有文案时组件内渲染标签；省略则只有控件。
 * 线上 Textarea 仅 aria-invalid，不提供 success / warning status。
 */
@customElement('mai-textarea')
export class MaiTextarea extends MaiElement {
  /** 可选字段标签；空字符串不渲染标签 */
  @property()
  label = '';

  @property()
  value = '';

  @property()
  placeholder = '';

  @property({ reflect: true })
  name = '';

  @property({ type: Number, reflect: true })
  rows = 3;

  @property({ type: Boolean, reflect: true })
  disabled = false;

  @property({ type: Boolean, reflect: true })
  invalid = false;

  protected override contentSelector(): string | null {
    return null;
  }

  #onInput = (event: Event) => {
    const target = event.target as HTMLTextAreaElement;
    this.value = target.value;
  };

  #control() {
    return html`
      <textarea
        class="mai-textarea"
        .value=${this.value}
        placeholder=${this.placeholder || nothing}
        name=${this.name || nothing}
        .rows=${this.rows > 0 ? this.rows : 3}
        ?disabled=${this.disabled}
        aria-invalid=${this.invalid ? 'true' : nothing}
        @input=${this.#onInput}
      ></textarea>
    `;
  }

  protected override render() {
    const control = this.#control();
    const labelText = this.label.trim();
    if (!labelText) return control;
    return html`
      <label class="mai-field-label">
        <span class="mai-field-label__text">${labelText}</span>
        ${control}
      </label>
    `;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    'mai-textarea': MaiTextarea;
  }
}
