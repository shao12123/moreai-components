import { html, type PropertyValues } from 'lit';
import { customElement, property } from 'lit/decorators.js';
import { MaiElement } from '../mai-element';
import '../../../../js/chat-stage.js';

type ChatStageApi = {
  stage: HTMLElement;
  isOpen: () => boolean;
  setOpen: (open: boolean) => void;
  setPanelWidth: (width: number | null) => void;
};

type ChatStageGlobal = {
  mount: (root: Element | null, opts?: { bindToggles?: boolean; escape?: boolean; open?: boolean }) => ChatStageApi | null;
  setOpen: (stage: Element | null, open: boolean) => void;
  isOpen: (stage: Element | null) => boolean;
};

function chatStageGlobal(): ChatStageGlobal | undefined {
  return (globalThis as { MoreAIChatStage?: ChatStageGlobal }).MoreAIChatStage;
}

const OPEN_PANEL_SVG = html`<svg width="14" height="14" viewBox="0 0 14 14" fill="none" aria-hidden="true">
  <path
    d="M11.375 1.167c.805 0 1.458.653 1.458 1.458v8.75c0 .805-.653 1.458-1.458 1.458h-8.75c-.805 0-1.458-.653-1.458-1.458v-8.75c0-.805.653-1.458 1.458-1.458h8.75ZM2.625 2.333a.292.292 0 0 0-.292.292v8.75c0 .161.131.292.292.292h8.75a.292.292 0 0 0 .292-.292v-8.75a.292.292 0 0 0-.292-.292h-8.75ZM9.917 3.5c.322 0 .583.261.583.583v5.834a.583.583 0 1 1-1.167 0V4.083c0-.322.261-.583.583-.583Z"
    fill="currentColor"
  />
</svg>`;

const PANEL_FAVICON_SVG = html`<svg width="12" height="12" viewBox="0 0 12 12" fill="none">
  <rect x="1" y="1.5" width="10" height="9" rx="1.5" stroke="currentColor" stroke-width="1.2" />
  <circle cx="4" cy="4.5" r="1" fill="currentColor" />
  <path d="M1.8 9.2 4.2 6.4l1.6 1.6 2-2.4 2.4 3.6H1.8Z" fill="currentColor" />
</svg>`;

const PANEL_CLOSE_SVG = html`<svg width="14" height="14" viewBox="0 0 14 14" fill="none" aria-hidden="true">
  <path
    d="M9.504 3.671a.583.583 0 0 1 .825.825L7.825 7l2.504 2.504a.583.583 0 1 1-.825.825L7 7.825 4.496 10.329a.583.583 0 1 1-.825-.825L6.175 7 3.671 4.496a.583.583 0 0 1 .825-.825L7 6.175l2.504-2.504Z"
    fill="currentColor"
  />
</svg>`;

const PANEL_COLLAPSE_SVG = html`<svg width="14" height="14" viewBox="0 0 14 14" fill="none" aria-hidden="true">
  <path
    d="M11.375 1.167c.805 0 1.458.653 1.458 1.458v8.75c0 .805-.653 1.458-1.458 1.458h-8.75c-.805 0-1.458-.653-1.458-1.458v-8.75c0-.805.653-1.458 1.458-1.458h8.75ZM2.625 2.333a.292.292 0 0 0-.292.292v8.75c0 .161.131.292.292.292h8.75a.292.292 0 0 0 .292-.292v-8.75a.292.292 0 0 0-.292-.292h-8.75ZM4.083 3.5c.322 0 .584.261.584.583v5.834a.583.583 0 1 1-1.167 0V4.083c0-.322.261-.583.583-.583Z"
    fill="currentColor"
    fill-opacity=".6"
  />
</svg>`;

/**
 * MOREAI 工作台分栏（对话列 + 产物列）。对齐 css/chat-stage.css + js/chat-stage.js。
 *
 * <mai-chat-stage heading="对话列" panel-title="Preview">…</mai-chat-stage>
 * 默认子节点进对话列主体；slot="panel" 进产物列 .img-preview-body。
 *
 * `open` + `show()` / `close()`；可取消 `open-change`（detail.open）。内部仍走 MoreAIChatStage.mount / setOpen。
 */
@customElement('mai-chat-stage')
export class MaiChatStage extends MaiElement {
  @property({ type: Boolean, reflect: true })
  open = false;

  @property()
  heading = '对话列';

  @property({ attribute: 'panel-title' })
  panelTitle = 'Preview';

  #mainNodes: Node[] = [];
  #panelNodes: Node[] = [];
  #mountDone = false;
  #syncing = false;
  #stageEl: HTMLElement | null = null;

  protected override contentSelector(): string | null {
    return null;
  }

  show(): void {
    this.#requestOpen(true);
  }

  close(): void {
    this.#requestOpen(false);
  }

  #requestOpen(next: boolean): void {
    if (this.open === next) return;
    const ev = new CustomEvent('open-change', {
      detail: { open: next },
      cancelable: true,
      bubbles: true,
      composed: true,
    });
    this.dispatchEvent(ev);
    if (!ev.defaultPrevented) this.open = next;
  }

  #onStageToggle = (event: Event): void => {
    if (this.#syncing) return;
    const ce = event as CustomEvent<{ open?: boolean }>;
    const next = !!ce.detail?.open;
    if (next === this.open) return;
    this.#syncing = true;
    try {
      this.open = next;
    } finally {
      this.#syncing = false;
    }
    this.dispatchEvent(
      new CustomEvent('open-change', {
        detail: { open: next },
        bubbles: true,
        composed: true,
      }),
    );
  };

  override connectedCallback(): void {
    super.connectedCallback();
    this.addEventListener('moreai-chat-stage', this.#onStageToggle);
  }

  override disconnectedCallback(): void {
    this.removeEventListener('moreai-chat-stage', this.#onStageToggle);
    this.#stageEl = null;
    this.#mountDone = false;
    super.disconnectedCallback();
  }

  protected override update(changed: PropertyValues<this>): void {
    if (!this.hasUpdated) {
      for (const node of Array.from(this.childNodes)) {
        if (node.nodeType === Node.ELEMENT_NODE && (node as Element).getAttribute('slot') === 'panel') {
          this.#panelNodes.push(node);
          continue;
        }
        if (node.nodeType === Node.TEXT_NODE && !(node.textContent || '').trim()) continue;
        this.#mainNodes.push(node);
      }
    }
    super.update(changed);
  }

  protected override updated(): void {
    const main = this.querySelector('.mai-chat-stage__main');
    const panel = this.querySelector('.mai-chat-stage__panel');
    if (main) {
      for (const node of this.#mainNodes) {
        if (node.parentNode !== main) main.append(node);
      }
    }
    if (panel) {
      for (const node of this.#panelNodes) {
        if (node.parentNode !== panel) panel.append(node);
      }
    }

    const stage = this.querySelector<HTMLElement>('[data-chat-stage]');
    if (stage) this.#stageEl = stage;

    const api = chatStageGlobal();
    if (stage && api && !this.#mountDone) {
      api.mount(this, { bindToggles: true, open: this.open });
      this.#mountDone = true;
    } else if (this.#mountDone) {
      this.#syncStageOpen();
    }
  }

  #syncStageOpen(): void {
    const api = chatStageGlobal();
    const stage = this.#stageEl ?? this.querySelector('[data-chat-stage]');
    if (!api || !stage) return;
    if (api.isOpen(stage) === this.open) return;
    this.#syncing = true;
    try {
      api.setOpen(stage, this.open);
    } finally {
      this.#syncing = false;
    }
  }

  protected override render() {
    const title = this.maiCopy('chatStage.heading', this.heading, '对话列', 'heading');
    const panelTab = this.maiCopy('chatStage.panelTitle', this.panelTitle, 'Preview', 'panel-title');
    const openAttr = this.open ? 'true' : 'false';

    return html`
      <div class="chat-workspace">
        <div class="chat-stage" data-chat-stage>
          <div class="chat-stage-split" data-stage-split data-open=${openAttr}>
            <main class="main chat-main chat-pane-card">
              <header class="chat-head">
                <h1>${title}</h1>
                <button
                  type="button"
                  class="chat-open-panel"
                  data-open-stage
                  aria-label=${this.maiText('chatStage.openPanel')}
                  title=${this.maiText('chatStage.openPanel')}
                  ?hidden=${this.open}
                >
                  ${OPEN_PANEL_SVG}
                </button>
              </header>
              <div class="mai-chat-stage__main"></div>
            </main>
            <aside
              class="img-preview chat-stage-panel"
              data-stage-panel
              aria-label=${this.maiText('chatStage.panel')}
              ?hidden=${!this.open}
            >
              <div class="img-preview-bar">
                <div class="img-preview-tab">
                  <span class="img-preview-tab-main">
                    <i class="img-preview-favicon" aria-hidden="true">${PANEL_FAVICON_SVG}</i>
                    <span class="img-preview-title">${panelTab}</span>
                  </span>
                  <button class="img-preview-close" type="button" data-stage-close aria-label=${this.maiText('chatStage.closePanel')}>
                    ${PANEL_CLOSE_SVG}
                  </button>
                </div>
                <div class="img-preview-tools">
                  <button class="img-preview-tool" type="button" data-stage-close aria-label=${this.maiText('chatStage.collapse')}>
                    ${PANEL_COLLAPSE_SVG}
                  </button>
                </div>
              </div>
              <div class="img-preview-body mai-chat-stage__panel"></div>
            </aside>
            <div
              class="chat-stage-handle"
              data-stage-handle
              ?hidden=${!this.open}
              role="separator"
              aria-orientation="vertical"
              aria-label=${this.maiText('chatStage.resize')}
              aria-valuemin="340"
            >
              <span class="chat-stage-handle-line" aria-hidden="true"></span>
            </div>
          </div>
        </div>
      </div>
    `;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    'mai-chat-stage': MaiChatStage;
  }
}