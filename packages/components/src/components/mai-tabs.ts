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
 * <mai-tabs label="专家·技能·连接器" dense>
 *   <mai-tab value="experts" selected>专家</mai-tab>
 * </mai-tabs>
 * <mai-tabs appearance="line">…</mai-tabs>
 * <mai-tabs appearance="segmented">…</mai-tabs>
 *
 * 点击项会同步 `selected`，并冒泡可取消的 `change`（`detail.value`）。
 * 页面若用 `data-*` + `closest` 自己管状态，也可只改 DOM，不必听 `change`。
 * `dense`：更紧的间距（技能市场顶栏）。
 * `appearance`：`default` 顶栏 / `line` 文案行（专家类型）/ `segmented` 灰底白滑块（排序、月年）。
 */
@customElement('mai-tabs')
export class MaiTabs extends MaiElement {
  /** 透传到 role=tablist 的 aria-label */
  @property()
  label = '';

  /** 紧凑间距（市场顶栏） */
  @property({ type: Boolean, reflect: true })
  dense = false;

  /** 外观：default | line | segmented */
  @property({ reflect: true })
  appearance: TabsAppearance = 'default';

  override willUpdate(changed: PropertyValues) {
    if (changed.has('appearance') && !APPEARANCES.has(this.appearance)) {
      this.appearance = 'default';
    }
  }

  protected override contentSelector(): string | null {
    return '.mai-tabs__list';
  }

  #onClick = (event: Event) => {
    const tab = (event.target as Element | null)?.closest?.('mai-tab') as MaiTab | null;
    if (!tab || !this.contains(tab) || tab.disabled) return;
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

  /** 按 value 选中；找不到则全部不选 */
  select(value: string) {
    const tabs = Array.from(this.querySelectorAll('mai-tab')) as MaiTab[];
    const match = tabs.find((t) => t.value === value) ?? null;
    tabs.forEach((t) => {
      t.selected = t === match;
    });
  }

  override connectedCallback() {
    super.connectedCallback();
    this.addEventListener('click', this.#onClick);
  }

  override disconnectedCallback() {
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
