import { html, nothing, type PropertyValues } from 'lit';
import { customElement, property } from 'lit/decorators.js';
import { MaiElement } from '../mai-element';
import './mai-button';
import './mai-icon';

export type DialogSize = 'sm' | 'md' | 'lg';

const SIZES = new Set<DialogSize>(['sm', 'md', 'lg']);

/**
 * MOREAI 对话框。内部是原生 `<dialog class="dialog">`，视觉对齐 css/base.css 与线上 DialogContent。
 *
 * <mai-dialog heading="确认提交" description="提交后将同步到工作区。" cancel-label="取消" confirm-label="确认"></mai-dialog>
 * <mai-dialog heading="删除" danger cancel-label="取消" confirm-label="删除"></mai-dialog>
 * <mai-dialog heading="无关闭" no-close confirm-label="知道了">…</mai-dialog>
 *
 * `open` 控制 showModal / close。点关闭、取消、Escape、method=dialog 提交会关。
 * 可取消的 `open-change`（`detail.open` 为下一态）：未 preventDefault 则组件写 `open`。
 * 自定义页脚：子节点 `slot="actions"`。默认页脚用 cancel-label / confirm-label（可空）。
 * 不做主题图标、分割线、全屏、红皮肤壳。
 */
@customElement('mai-dialog')
export class MaiDialog extends MaiElement {
  @property()
  heading = '';

  @property()
  description = '';

  @property({ reflect: true })
  size: DialogSize = 'sm';

  /** 有则隐藏关闭钮，对齐线上 showCloseButton=false */
  @property({ type: Boolean, attribute: 'no-close', reflect: true })
  noClose = false;

  @property({ type: Boolean, reflect: true })
  open = false;

  @property({ attribute: 'cancel-label' })
  cancelLabel = '';

  @property({ attribute: 'confirm-label' })
  confirmLabel = '';

  /** 确认钮用 danger，不是红主题壳 */
  @property({ type: Boolean, reflect: true })
  danger = false;

  #bodyNodes: Node[] = [];
  #actionNodes: Node[] = [];
  #syncing = false;

  protected override contentSelector(): string | null {
    return null;
  }

  show(): void {
    this.#requestOpen(true);
  }

  showModal(): void {
    this.show();
  }

  close(): void {
    this.#requestOpen(false);
  }

  protected override update(changed: PropertyValues<this>): void {
    if (!this.hasUpdated) {
      for (const node of Array.from(this.childNodes)) {
        if (node.nodeType === Node.ELEMENT_NODE && (node as Element).getAttribute('slot') === 'actions') {
          this.#actionNodes.push(node);
          continue;
        }
        if (node.nodeType === Node.TEXT_NODE && !(node.textContent || '').trim()) continue;
        this.#bodyNodes.push(node);
      }
    }
    super.update(changed);
  }

  protected override updated(): void {
    const body = this.querySelector('.mai-dialog__body');
    const actions = this.querySelector('.mai-dialog__actions');
    if (body) {
      for (const node of this.#bodyNodes) {
        if (node.parentNode !== body) body.append(node);
      }
    }
    if (actions) {
      for (const node of this.#actionNodes) {
        if (node.parentNode !== actions) actions.append(node);
      }
    }
    this.#syncDialogOpen();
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

  #syncDialogOpen(): void {
    const dlg = this.querySelector<HTMLDialogElement>('dialog.dialog');
    if (!dlg || this.#syncing) return;
    this.#syncing = true;
    try {
      if (this.open && !dlg.open) dlg.showModal();
      else if (!this.open && dlg.open) dlg.close();
    } finally {
      this.#syncing = false;
    }
  }

  #onDialogClose = (): void => {
    if (this.#syncing) return;
    if (this.open) this.open = false;
    this.dispatchEvent(
      new CustomEvent('open-change', {
        detail: { open: false },
        bubbles: true,
        composed: true,
      }),
    );
  };

  #onCloseClick = (event: Event): void => {
    event.preventDefault();
    this.#requestOpen(false);
  };

  #onCancelClick = (event: Event): void => {
    event.preventDefault();
    this.#requestOpen(false);
  };

  #onHostClick = (event: Event): void => {
    const t = event.target as Element | null;
    if (!t || !t.closest) return;
    if (t.closest('[data-mai-dialog-close], [data-close-dialog]')) {
      event.preventDefault();
      this.#requestOpen(false);
    }
  };

  protected override render() {
    const size = SIZES.has(this.size) ? this.size : 'sm';
    const sizeClass = size === 'sm' ? 'dialog--sm' : size === 'md' ? 'dialog--md' : 'dialog--lg';
    const hasCustomActions = this.#actionNodes.length > 0;
    const cancel = this.cancelLabel.trim();
    const confirm = this.confirmLabel.trim();
    const hasDefaultActions = !hasCustomActions && (cancel || confirm);
    const showFooter = hasCustomActions || hasDefaultActions;
    const desc = this.description.trim();
    const title = this.heading.trim() || this.maiText('dialog.title');

    return html`
      <dialog class="dialog ${sizeClass}" @close=${this.#onDialogClose} @click=${this.#onHostClick}>
        <form class="dialog-card" method="dialog">
          <header class="dialog-head">
            <h2 class="text-titleMedium">${title}</h2>
            ${this.noClose
              ? nothing
              : html`
                  <button
                    type="button"
                    class="mai-dialog__close"
                    aria-label=${this.maiText('dialog.close')}
                    @click=${this.#onCloseClick}
                  >
                    <mai-icon name="guanbi-xiao" size="sm"></mai-icon>
                  </button>
                `}
          </header>
          ${desc ? html`<p class="dialog-desc">${desc}</p>` : nothing}
          <div class="mai-dialog__body"></div>
          ${showFooter
            ? html`
                <footer class="dialog-actions mai-dialog__actions">
                  ${hasCustomActions
                    ? nothing
                    : html`
                        ${cancel
                          ? html`<mai-button variant="outline" type="button" @click=${this.#onCancelClick}
                              >${cancel}</mai-button
                            >`
                          : nothing}
                        ${confirm
                          ? html`<mai-button
                              variant=${this.danger ? 'danger' : 'primary'}
                              type="submit"
                              >${confirm}</mai-button
                            >`
                          : nothing}
                      `}
                </footer>
              `
            : nothing}
        </form>
      </dialog>
    `;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    'mai-dialog': MaiDialog;
  }
}
