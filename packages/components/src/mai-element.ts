import { LitElement, type PropertyValues } from 'lit';
import { property } from 'lit/decorators.js';
import { subscribeLocale, t, tList, type MaiMessageParams } from './i18n';

/**
 * light DOM 基类。样式来自 @moreai/ui/ui.css，页面 CSS 可直接覆盖。
 *
 * 作者写在标签里的子节点会在首次渲染前暂存，并在每次渲染后挂回
 * contentSelector()。这样属性变化触发的重渲染不会把文案清掉。
 *
 * `locale` 为空时跟随 `setLocale`；有值时只覆盖这一实例。语言切换会让已连接的实例重渲染。
 */
export abstract class MaiElement extends LitElement {
  /** 单实例语言。空字符串继承全局。支持 zh-CN / zh / en-US / en，非法值按 zh-CN。 */
  @property({
    reflect: true,
    converter: {
      fromAttribute: (value: string | null) => value ?? '',
      toAttribute: (value: string) => (value ? value : null),
    },
  })
  locale = '';

  #authored: Node[] = [];
  #localeUnsub: (() => void) | null = null;

  protected override createRenderRoot(): HTMLElement | DocumentFragment {
    return this;
  }

  override connectedCallback(): void {
    super.connectedCallback();
    if (!this.#localeUnsub) {
      this.#localeUnsub = subscribeLocale(() => {
        if (this.locale.trim()) return;
        this.requestUpdate();
      });
    }
  }

  override disconnectedCallback(): void {
    this.#localeUnsub?.();
    this.#localeUnsub = null;
    super.disconnectedCallback();
  }

  /** 当前实例语言下的内置文案。 */
  protected maiText(key: string, params?: MaiMessageParams): string {
    const override = this.locale.trim();
    return t(key, params, override || undefined);
  }

  /** 当前实例语言下的内置数组文案。 */
  protected maiList(key: string): string[] {
    const override = this.locale.trim();
    return tList(key, override || undefined);
  }

  /**
   * 无 attribute 且值仍是内置默认时走词条；调用方写了 attribute，或改过属性值，则原样使用。
   */
  protected maiCopy(key: string, value: string, builtin: string, attr: string): string {
    if (this.hasAttribute(attr)) return value;
    if (value !== builtin) return value;
    return this.maiText(key);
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

  /**
   * 替换投影槽内容，并刷新暂存的作者节点。
   * 供演示脚本动态换 icon（如灵感预览收藏/下载），避免直接改 host.innerHTML 拆掉内部按钮。
   */
  replaceProjectedHtml(html: string) {
    const selector = this.contentSelector();
    if (!selector) return;
    const target = this.querySelector(selector);
    if (!target) return;
    target.innerHTML = html;
    this.#authored = Array.from(target.childNodes);
  }
}
