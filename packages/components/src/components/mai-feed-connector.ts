import { html, nothing, type PropertyValues, type TemplateResult } from 'lit';
import { customElement, property, state } from 'lit/decorators.js';
import { MaiFeedCardBase } from './mai-feed-card-base';
import './mai-icon';

export type FeedConnectorState = 'idle' | 'connecting' | 'authorizing' | 'connected' | 'failed';
export type FeedConnectorStatus = '' | 'saved' | 'probing' | 'passed' | 'failed';

const CONNECTOR_STATES = new Set<FeedConnectorState>([
  'idle',
  'connecting',
  'authorizing',
  'connected',
  'failed',
]);

const CONNECTOR_STATUSES = new Set<FeedConnectorStatus>([
  '',
  'saved',
  'probing',
  'passed',
  'failed',
]);

/**
 * 连接器卡，对齐前端 MarketConnectorCard（overlay，圆角 16、p20、图 48 圆角 10）。
 *
 * - idle：只有 24px 加号按钮（tooltip 连接）；disabled / canConnect=false 时禁用。
 * - connecting / authorizing：统一的 pending 分支（脉冲点 + 24px 取消按钮，
 *   hover / focus 时 spinner 变 x）；cancellable=false（前端 Form 类型）时只保留
 *   禁用的 loading 加号按钮，不自造文字态。authorizing 用状态文案区分。
 * - connected：hoverOnly 菜单 + 24px 状态点按钮（点开详情，发 status）+ 24px
 *   箭头外跳图标 chat（chatDisabled 可禁用；对应前端 jiantouyoushangxiao）。
 * - failed：hoverOnly 菜单 + 独立 24px 重连按钮（shuaxin，bg skill-action，
 *   禁用条件同前端）；不再渲染状态点 / chat。
 *
 * `status` 对应前端的连接检测状态（saved / probing / passed / failed）：决定状态点颜色
 * 与 data-connector-status；`authExpired` 只影响重连的 tooltip 文案（重新授权）。
 * 所有状态受控，点击只发意图：connect / cancel / chat / reconnect / status / activate / menu-select。
 */
@customElement('mai-feed-connector')
export class MaiFeedConnector extends MaiFeedCardBase {
  /** 展示状态。 */
  @property({ reflect: true })
  state: FeedConnectorState = 'idle';

  /** 描述（单行 12/16，最大宽 246）。 */
  @property()
  description = '';

  /** 状态点的读屏 / 悬停文案；不写按 state 与 status 取内置词条。 */
  @property({ attribute: 'status-label' })
  statusLabel = '';

  /** 连接检测状态（前端 connector.status）；决定状态点颜色与 data-connector-status。 */
  @property({ reflect: true })
  status: FeedConnectorStatus = '';

  /** 是否可发起连接 / 重连（前端 connector.canConnect）。 */
  @property({ type: Boolean, attribute: 'can-connect', reflect: true })
  canConnect = true;

  /** 不可聊天（前端 canChat = false）：chat 按钮禁用。 */
  @property({ type: Boolean, attribute: 'chat-disabled', reflect: true })
  chatDisabled = false;

  /** 凭据过期（前端 connector.authExpired）：重连按钮的 tooltip 显示「重新授权」。 */
  @property({ type: Boolean, attribute: 'auth-expired', reflect: true })
  authExpired = false;

  /** pending 时是否提供取消（前端连接器类型不是 Form 时才有；false 只显示禁用的 loading 加号）。 */
  @property({ type: Boolean, reflect: true })
  cancellable = true;

  @state()
  private actionsWidth = 0;

  private actionsNode: HTMLElement | null = null;
  private actionsObserver: ResizeObserver | null = null;

  protected override willUpdate(changed: PropertyValues<this>): void {
    if (changed.has('state') && !CONNECTOR_STATES.has(this.state)) this.state = 'idle';
    if (changed.has('status') && !CONNECTOR_STATUSES.has(this.status)) this.status = '';
  }

  protected override updated(): void {
    super.updated();
    this.#observeActions();
  }

  override disconnectedCallback(): void {
    this.actionsObserver?.disconnect();
    this.actionsObserver = null;
    this.actionsNode = null;
    super.disconnectedCallback();
  }

  #observeActions(): void {
    const node = this.querySelector<HTMLElement>('[data-feed-actions]');
    if (node === this.actionsNode) {
      if (node) this.#measureActions();
      return;
    }
    this.actionsObserver?.disconnect();
    this.actionsObserver = null;
    this.actionsNode = node;
    if (!node) {
      if (this.actionsWidth !== 0) this.actionsWidth = 0;
      return;
    }
    this.#measureActions();
    if (typeof ResizeObserver === 'function') {
      this.actionsObserver = new ResizeObserver(() => this.#measureActions());
      this.actionsObserver.observe(node);
    }
  }

  #measureActions = (): void => {
    const node = this.querySelector<HTMLElement>('[data-feed-actions]');
    if (!node) return;
    const width = Math.ceil(node.getBoundingClientRect().width);
    if (width !== this.actionsWidth) this.actionsWidth = width;
  };

  #onMainClick = (): void => {
    this.activateDetail();
  };

  #onConnect = (): void => {
    if (this.disabled || !this.canConnect) return;
    this.emit('connect');
  };

  #onCancel = (): void => {
    this.emit('cancel');
  };

  #onChat = (): void => {
    if (this.chatDisabled) return;
    this.emit('chat');
  };

  #onReconnect = (): void => {
    if (this.disabled || !this.canConnect) return;
    this.emit('reconnect');
  };

  #onStatus = (): void => {
    this.emit('status');
    if (!this.detailDisabled) this.showDetail();
  };

  /** 当前状态点的语义词（前端 connector.status ?? 'saved'；authorizing 单独一档）。 */
  #statusKey(): string {
    if (this.state === 'authorizing' || this.state === 'connecting') return 'authorizing';
    if (this.state === 'failed') return 'failed';
    return this.status || 'saved';
  }

  #statusText(): string {
    const key = this.#statusKey();
    switch (key) {
      case 'authorizing':
        return this.state === 'authorizing'
          ? this.maiText('feed.connector.authorizing')
          : this.maiText('feed.connector.connecting');
      case 'probing':
        return this.maiText('feed.connector.status.probing');
      case 'passed':
        return this.maiText('feed.connector.status.passed');
      case 'failed':
        return this.maiText('feed.connector.status.failed');
      case 'saved':
        return this.maiText('feed.connector.status.saved');
      default:
        return this.maiText('feed.connector.connected');
    }
  }

  #dotClass(): string {
    const key = this.#statusKey();
    if (key === 'authorizing' || key === 'probing') return 'is-pending';
    if (key === 'passed') return 'is-passed';
    if (key === 'failed') return 'is-failed';
    return 'is-default';
  }

  #renderAddButton(pending: boolean): TemplateResult {
    const label = this.maiText('feed.connect');
    const busy = pending || this.state === 'connecting' || this.state === 'authorizing';
    const blocked = this.disabled || !this.canConnect || busy;
    return html`<button
      type="button"
      class="mai-feed-actionbtn mai-feed-connector__add${busy ? ' is-busy' : ''}"
      data-feed-add
      aria-label=${label}
      title=${label}
      aria-disabled=${blocked ? 'true' : nothing}
      ?disabled=${blocked}
      aria-busy=${busy ? 'true' : nothing}
      @click=${this.#onConnect}
    >
      <mai-icon name=${busy ? 'jiazai' : 'jia'} class=${busy ? 'is-spinning' : nothing}></mai-icon>
    </button>`;
  }

  #renderPending(): TemplateResult {
    const label = this.#statusText();
    const cancelLabel = this.maiText('feed.connector.cancel', { title: this.heading });
    return html`<span class="mai-feed-connector__pending" data-feed-connecting>
      <span
        class="mai-feed-connector__pendingstatus"
        role="status"
        tabindex="0"
        aria-label=${label}
        title=${label}
      >
        <span class="mai-feed-connector__pulse" aria-hidden="true"></span>
      </span>
      <button
        type="button"
        class="mai-feed-connector__cancel"
        data-feed-cancel
        aria-label=${cancelLabel}
        title=${cancelLabel}
        @click=${this.#onCancel}
      >
        <mai-icon name="jiazai" class="mai-feed-connector__cancel-spin is-spinning"></mai-icon>
        <mai-icon name="guanbi-xiao" class="mai-feed-connector__cancel-x"></mai-icon>
      </button>
    </span>`;
  }

  #renderConnected(): TemplateResult {
    const statusText = this.statusLabel || this.#statusText();
    const chat = this.maiText('feed.connector.chat', { title: this.heading });
    return html`<span class="mai-feed-connector__added" data-feed-added role="status" aria-label=${statusText}>
      <button
        type="button"
        class="mai-feed-connector__status"
        data-feed-status
        data-connector-status=${this.#statusKey()}
        aria-label=${statusText}
        title=${statusText}
        @click=${this.#onStatus}
      >
        <span class="mai-feed-statusdot ${this.#dotClass()}" aria-hidden="true"></span>
      </button>
      <button
        type="button"
        class="mai-feed-actionbtn mai-feed-connector__chat"
        data-feed-chat
        aria-label=${chat}
        title=${chat}
        ?disabled=${this.chatDisabled}
        @click=${this.#onChat}
      >
        <mai-icon name="jiantouyoushangxiao"></mai-icon>
      </button>
    </span>`;
  }

  #renderFailed(): TemplateResult {
    const label = this.maiText('feed.connector.reconnect', { title: this.heading });
    const hint = this.authExpired ? this.maiText('feed.connector.reauthorize') : label;
    return html`<button
      type="button"
      class="mai-feed-actionbtn mai-feed-connector__reconnect"
      data-feed-reconnect
      aria-label=${label}
      title=${hint}
      ?disabled=${this.disabled || !this.canConnect}
      @click=${this.#onReconnect}
    >
      <mai-icon name="shuaxin"></mai-icon>
    </button>`;
  }

  #renderActions(): TemplateResult {
    const state = this.state;
    const pending = state === 'connecting' || state === 'authorizing';
    const added = state === 'connected' || state === 'failed';
    return html`<span class="mai-feed-connector__actions" data-feed-actions>
      ${added ? this.renderMenu({ hoverOnly: true, triggerDisabled: false }) : nothing}
      ${pending && this.cancellable
        ? this.#renderPending()
        : pending
          ? this.#renderAddButton(true)
          : state === 'connected'
            ? this.#renderConnected()
            : state === 'failed'
              ? this.#renderFailed()
              : this.#renderAddButton(false)}
    </span>`;
  }

  private renderCardDetail() {
    const pending = this.state === 'connecting' || this.state === 'authorizing';
    const connected = this.state === 'connected';
    const failed = this.state === 'failed';
    const label = pending ? this.#statusText() : connected ? this.maiText('feed.detail.chat')
      : failed ? this.maiText('feed.connector.reconnect', { title: this.heading }) : this.maiText('feed.connect');
    return this.renderDetail({
      layout: 'connector',
      heading: this.maiText('feed.connector.connect', { title: this.heading }),
      description: this.description,
      status: this.state !== 'idle' ? this.statusLabel || this.#statusText() : '',
      examplesDisabled: pending || this.disabled || (connected ? this.chatDisabled : !this.canConnect),
      content: html`<span class="mai-feed-detail__agent">
        <svg viewBox="0 0 48 48" fill="none" aria-hidden="true">
          <rect width="48" height="48" rx="12" fill="var(--text-color-primary)"/>
          <path d="M24 12c6.6 0 12 5.4 12 12v2.2c0 1.2-.7 2.3-1.8 2.8L30 31.2v2.3c0 1.1-.9 2-2 2h-8c-1.1 0-2-.9-2-2v-2.3l-4.2-2.2c-1.1-.5-1.8-1.6-1.8-2.8V24c0-6.6 5.4-12 12-12Z" fill="var(--bg-color-container)"/>
          <circle cx="19.5" cy="23.5" r="2" fill="var(--text-color-primary)"/>
          <circle cx="28.5" cy="23.5" r="2" fill="var(--text-color-primary)"/>
        </svg></span><span class="mai-feed-detail__dots">•••</span>${this.renderIcon('lianjie', false)}`,
      actions: html`${this.detailAction(label, connected ? this.#onChat : failed ? this.#onReconnect : this.#onConnect,
        pending || (connected ? this.chatDisabled : this.disabled || !this.canConnect))}
        ${pending && this.cancellable ? this.detailAction(this.maiText('feed.connector.cancel', { title: this.heading }), this.#onCancel, false) : nothing}`,
    });
  }

  protected override render() {
    const title = this.heading;
    return html`
      <article class="mai-feed-card mai-feed-connector">
        <button
          type="button"
          class="mai-feed-connector__main"
          aria-label=${this.maiText('feed.preview', { title })}
          style="--mai-feed-connector-actions-width:${this.actionsWidth}px"
          @click=${this.#onMainClick}
        >
          ${this.renderIcon('lianjie')}
          <span class="mai-feed-connector__id">
            <strong class="mai-feed-connector__title" title=${title}>${title}</strong>
            ${this.notice
              ? this.renderNotice()
              : this.description
                ? html`<span class="mai-feed-connector__desc" title=${this.description}
                    >${this.description}</span
                  >`
                : nothing}
          </span>
        </button>
        ${this.#renderActions()}
      </article>
      ${this.renderCardDetail()}
    `;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    'mai-feed-connector': MaiFeedConnector;
  }
}
