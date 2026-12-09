import { html, nothing } from 'lit';
import { customElement, property } from 'lit/decorators.js';
import { MaiElement } from '../mai-element';

/** 对齐线上 Input data-[status=…]；与 aria-invalid 错误同色 */
export type InputStatus = '' | 'error' | 'success' | 'warning';

const STATUSES = new Set<Exclude<InputStatus, ''>>(['error', 'success', 'warning']);

/**
 * MOREAI 单行输入。视觉对齐 css/base.css 的 .field 与线上 Input（moreai-electron）。
 *
 * <mai-input placeholder="输入供应商名称"></mai-input>
 * <mai-input label="名称" value="周报技能"></mai-input>
 * <mai-input invalid></mai-input>
 * <mai-input status="success" value="校验通过"></mai-input>
 * <mai-input status="warning" value="建议修改"></mai-input>
 * <mai-input disabled value="不可编辑"></mai-input>
 *
 * `label` 可选：有文案时组件内渲染标签；省略则只有控件。
 * 不做前缀后缀、密码壳、Select、三向标签。
 */
@customElement('mai-input')
export class MaiInput extends MaiElement {
  /** 可选字段标签；空字符串不渲染标签 */
  @property()
  label = '';

  @property({ reflect: true })
  type = 'text';

  @property()
  value = '';

  @property()
  placeholder = '';

  @property({ reflect: true })
  name = '';

  @property({ type: Boolean, reflect: true })
  disabled = false;

  /** 反射为 aria-invalid；与 status="error" 同色 */
  @property({ type: Boolean, reflect: true })
  invalid = false;

  @property({ reflect: true })
  status: InputStatus = '';

  protected override contentSelector(): string | null {
    return null;
  }

  #onInput = (event: Event) => {
    const target = event.target as HTMLInputElement;
    this.value = target.value;
  };

  #control(status: InputStatus, ariaInvalid: 'true' | typeof nothing) {
    return html`
      <input
        class="mai-field"
        type=${this.type || 'text'}
        .value=${this.value}
        placeholder=${this.placeholder || nothing}
        name=${this.name || nothing}
        ?disabled=${this.disabled}
        aria-invalid=${ariaInvalid}
        data-status=${status || nothing}
        @input=${this.#onInput}
      />
    `;
  }

  protected override render() {
    const status = STATUSES.has(this.status as Exclude<InputStatus, ''>) ? this.status : '';
    const ariaInvalid = this.invalid || status === 'error' ? 'true' : nothing;
    const control = this.#control(status, ariaInvalid);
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
    'mai-input': MaiInput;
  }
}
