import { html } from 'lit';
import { customElement, property } from 'lit/decorators.js';
import { MaiElement } from '../mai-element';

/**
 * 应用壳：渲染 `.app` 并投影作者子节点（侧栏 + 主区）。
 *
 * <mai-app-shell>
 *   <mai-toolbar state="expanded"></mai-toolbar>
 *   <main class="main">…</main>
 * </mai-app-shell>
 *
 * 不含对话分栏；Workbench 分栏放在主区槽位内。
 */
@customElement('mai-app-shell')
export class MaiAppShell extends MaiElement {
  /** Stable nodes for framework portals; use instead of authored children. */
  @property({ attribute: false }) toolbarContent?: HTMLElement;
  @property({ attribute: false }) mainContent?: HTMLElement;
  /** Fill a host with a definite height; scroll stays inside the shell. */
  @property({ type: Boolean, reflect: true }) contained = false;
  #managed: HTMLElement[] = [];
  protected override contentSelector(): string {
    return '.app';
  }

  protected override render() {
    return html`<div class=${this.contained ? 'app is-contained' : 'app'}></div>`;
  }

  protected override updated(): void {
    const app = this.querySelector('.app');
    if (!app) return;
    const nodes = [...new Set([this.toolbarContent, this.mainContent].filter((node): node is HTMLElement => Boolean(node)))];
    if (!nodes.length) {
      for (const node of this.#managed) if (node.parentNode === app) node.remove();
      this.#managed = [];super.updated();return;
    }
    for (const child of [...app.childNodes]) if (!nodes.includes(child as HTMLElement)) child.remove();
    nodes.forEach((node, index) => { if (app.childNodes[index] !== node) app.insertBefore(node, app.childNodes[index] ?? null); });
    this.#managed = nodes;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    'mai-app-shell': MaiAppShell;
  }
}
