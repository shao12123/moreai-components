import { html } from 'lit';
import { customElement } from 'lit/decorators.js';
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
  protected override contentSelector(): string {
    return '.app';
  }

  protected override render() {
    return html`<div class="app"></div>`;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    'mai-app-shell': MaiAppShell;
  }
}