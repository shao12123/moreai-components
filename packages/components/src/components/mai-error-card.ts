import { html, nothing } from 'lit';
import { customElement, property } from 'lit/decorators.js';
import { MaiElement } from '../mai-element';
import './mai-icon';

export type ErrorCardState = 'failed' | 'reconnecting' | 'recovered';

const STATES = new Set<ErrorCardState>(['failed', 'reconnecting', 'recovered']);
const RECOVERED_MS = 1000;

const FAIL_TONE = html`<svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true">
  <circle cx="8" cy="8" r="7.33" fill="currentColor" />
  <path
    d="M5.2 5.2l5.6 5.6M10.8 5.2l-5.6 5.6"
    stroke="#fff"
    stroke-width="1.4"
    stroke-linecap="round"
  />
</svg>`;

const OK_TONE = html`<svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true">
  <circle cx="8" cy="8" r="7.33" fill="var(--err-ok)" />
  <path
    d="M5.1 8.1 7.1 10.1 10.9 6.1"
    fill="none"
    stroke="#fff"
    stroke-width="1.4"
    stroke-linecap="round"
    stroke-linejoin="round"
  />
</svg>`;

/**
 * MOREAI 错误卡。对齐 css/error-card.css 的 `.net-wrap` / `.net-card` 与 chatdemo「生成异常与恢复」。
 *
 * <mai-error-card state="failed" message="网络中断，生成失败。请检查网络后重试。"></mai-error-card>
 * <mai-error-card state="reconnecting" message="…" status="第 2 / 5 次重连"></mai-error-card>
 * <mai-error-card state="recovered" message="网络已恢复，从第 3 节接着写。"></mai-error-card>
 *
 * `state`：failed（默认，带「重试」）/ reconnecting（可跟 status）/ recovered（绿勾，约 1s 自动收起）。
 * 点「重试」派发 `retry`；点 × 或 recovered 自动收起派发可取消的 `dismiss`（未 preventDefault 则 `open=false`）。
 * 主钮必须是 `.act-primary`「重试」，不用 `mai-button` / 描边「重新生成」。
 * **不含** `.msg-notice` +「继续生成」（用户停止 / 达上限，旁系）。
 */
@customElement('mai-error-card')
export class MaiErrorCard extends MaiElement {
  @property({ reflect: true })
  state: ErrorCardState = 'failed';

  @property()
  message = '';

  /** 重连中等副文案，渲染为 `.net-status` */
  @property()
  status = '';

  @property({ attribute: 'retry-label' })
  retryLabel = '重试';

  /** false 时整卡隐藏（对齐 `.net-wrap.is-dismissed`） */
  @property({ type: Boolean, reflect: true })
  open = true;

  #recoverTimer: ReturnType<typeof setTimeout> | null = null;

  protected override contentSelector(): string | null {
    return null;
  }

  override disconnectedCallback(): void {
    this.#clearRecoverTimer();
    super.disconnectedCallback();
  }

  protected override updated(): void {
    super.updated();
    this.#syncRecoverTimer();
  }

  protected override render() {
    if (!this.open) {
      return nothing;
    }

    const state = STATES.has(this.state) ? this.state : 'failed';
    const recovered = state === 'recovered';
    const showRetry = state !== 'recovered';
    const cardClass = ['net-card'];
    if (state === 'failed') cardClass.push('failed');
    if (recovered) cardClass.push('recovered');

    return html`
      <div class="net-wrap">
        <div class=${cardClass.join(' ')} role="status">
          <p class="net-main">
            <i class="msg-tone" aria-hidden="true">${recovered ? OK_TONE : FAIL_TONE}</i>
            <span>${this.message}</span>
          </p>
          <div class="net-actions">
            ${showRetry
              ? html`<button type="button" class="act-primary" @click=${this.#onRetry}>
                  ${this.maiCopy('errorCard.retry', this.retryLabel, '重试', 'retry-label') ||
                this.maiText('errorCard.retry')}
                </button>`
              : nothing}
            <button type="button" class="net-x" aria-label=${this.maiText('errorCard.close')} @click=${this.#onClose}>
              <mai-icon name="guanbi-xiao" size="sm"></mai-icon>
            </button>
          </div>
        </div>
        ${this.status ? html`<p class="net-status">${this.status}</p>` : nothing}
      </div>
    `;
  }

  #clearRecoverTimer(): void {
    if (this.#recoverTimer != null) {
      clearTimeout(this.#recoverTimer);
      this.#recoverTimer = null;
    }
  }

  #syncRecoverTimer(): void {
    if (!this.open || this.state !== 'recovered') {
      this.#clearRecoverTimer();
      return;
    }
    if (this.#recoverTimer != null) return;
    this.#recoverTimer = setTimeout(() => {
      this.#recoverTimer = null;
      this.#requestDismiss();
    }, RECOVERED_MS);
  }

  #requestDismiss(): void {
    const ok = this.dispatchEvent(
      new CustomEvent('dismiss', {
        bubbles: true,
        composed: true,
        cancelable: true,
      }),
    );
    if (ok) this.open = false;
  }

  #onRetry = (e: MouseEvent): void => {
    e.stopPropagation();
    this.dispatchEvent(new CustomEvent('retry', { bubbles: true, composed: true }));
  };

  #onClose = (e: MouseEvent): void => {
    e.stopPropagation();
    this.#requestDismiss();
  };
}

declare global {
  interface HTMLElementTagNameMap {
    'mai-error-card': MaiErrorCard;
  }
}
