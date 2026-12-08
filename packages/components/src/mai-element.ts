import { LitElement, type PropertyValues } from 'lit';

/**
 * light DOM 基类。样式来自 @moreai/ui/ui.css，页面 CSS 可直接覆盖。
 *
 * 作者写在标签里的子节点会在首次渲染前暂存，并在每次渲染后挂回
 * contentSelector()。这样属性变化触发的重渲染不会把文案清掉。
 */
export abstract class MaiElement extends LitElement {
  #authored: Node[] = [];

  protected override createRenderRoot(): HTMLElement | DocumentFragment {
    return this;
  }

  /** 子节点挂载点。返回 null 表示组件不接收作者子节点。 */
  protected contentSelector(): string | null {
    return null;
  }

  protected override update(changed: PropertyValues<this>): void {
    if (!this.hasUpdated) this.#authored = Array.from(this.childNodes);
    super.update(changed);
  }

  protected override updated(): void {
    const selector = this.contentSelector();
    if (!selector) return;
    const target = this.querySelector(selector);
    if (!target) return;
    for (const node of this.#authored) {
      if (node.parentNode !== target) target.append(node);
    }
  }
}
