import { html, nothing, type PropertyValues } from 'lit';
import { customElement, property } from 'lit/decorators.js';
import { MaiElement } from '../mai-element';
import type { MaiTab } from './mai-tab';
import './mai-tab';

export type TabsAppearance = 'default' | 'line' | 'segmented';

const APPEARANCES = new Set<TabsAppearance>(['default', 'line', 'segmented']);

/**
 * 顶栏 Tab 列表。子节点为 `mai-tab`。
 *
 * <mai-tabs label="专家·技能·连接器">
 *   <mai-tab value="experts" selected>专家</mai-tab>
 * </mai-tabs>
 * <mai-tabs appearance="line">…</mai-tabs>
 * <mai-tabs appearance="segmented">…</mai-tabs>
 *
 * `value`：当前选中项的 value，可由父级写回（属性或 JS 属性）驱动选中；
 * 不传 `value` 时保持旧用法，点击直接同步子项 `selected`。
 * 点击项会同步 `selected` / `value`，并冒泡可取消的 `change`（`detail.value`）。
 * 页面若用 `data-*` + `closest` 自己管状态，也可只改 DOM，不必听 `change`。
 * `dense`：更紧的间距。
 * `appearance`：`default` 顶栏 / `line` 宽间距文案行/ `segmented` 二级玻璃胶囊（排序、分类）。
 */
@customElement('mai-tabs')
export class MaiTabs extends MaiElement {
  /** 透传到 role=tablist 的 aria-label */
  @property()
  label = '';

  /** 紧凑间距 */
  @property({ type: Boolean, reflect: true })
  dense = false;

  /** 外观：default | line | segmented */
  @property({ reflect: true })
  appearance: TabsAppearance = 'default';

  /**
   * 当前选中项的 value。父级写回该属性即可同步选中态；
   * 初始不带 value 且未设置过时按旧行为处理（不清空子项 selected）。
   */
  @property({ reflect: true })
  value = '';

  /** 是否已进入受控模式：显式传过 value（属性或非空 JS 属性）。 */
  #valueDriven = false;
  #childObserver: MutationObserver | null = null;

  override willUpdate(changed: PropertyValues) {
    if (changed.has('appearance') && !APPEARANCES.has(this.appearance)) {
      this.appearance = 'default';
    }
    if (changed.has('value')) {
      // 初始 value 为默认空串且没有 value 属性时，不干预旧用法的 selected。
      if (this.value !== '' || this.hasAttribute('value') || this.#valueDriven) {
        this.#valueDriven = true;
        this.#applyValue(this.value);
      }
    }
  }

  protected override contentSelector(): string | null {
    return '.mai-tabs__list';
  }

  #onClick = (event: Event) => {
    const tab = (event.target as Element | null)?.closest?.('mai-tab') as MaiTab | null;
    if (!tab || !this.contains(tab) || tab.disabled) return;
    this.value = tab.value || '';
    this.querySelectorAll('mai-tab').forEach((el) => {
      (el as MaiTab).selected = el === tab;
    });
    this.dispatchEvent(
      new CustomEvent('change', {
        detail: { value: tab.value || '' },
        bubbles: true,
        cancelable: true,
      }),
    );
  };

  #applyValue(value: string) {
    const tabs = Array.from(this.querySelectorAll('mai-tab')) as MaiTab[];
    const match = tabs.find((t) => t.value === value) ?? null;
    tabs.forEach((t) => {
      t.selected = t === match;
    });
  }

  /** 按 value 选中；找不到则全部不选 */
  select(value: string) {
    this.value = value;
    this.#applyValue(value);
  }

  override connectedCallback() {
    super.connectedCallback();
    this.addEventListener('click', this.#onClick);
    this.#childObserver = new MutationObserver(() => {
      if (this.#valueDriven) this.#applyValue(this.value);
    });
    this.#childObserver.observe(this, { childList: true, subtree: true });
  }

  override disconnectedCallback() {
    this.#childObserver?.disconnect();
    this.#childObserver = null;
    this.removeEventListener('click', this.#onClick);
    super.disconnectedCallback();
  }

  protected override render() {
    const label = this.label.trim();
    return html`
      <div class="mai-tabs__list" role="tablist" aria-label=${label || nothing}></div>
    `;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    'mai-tabs': MaiTabs;
  }
}
