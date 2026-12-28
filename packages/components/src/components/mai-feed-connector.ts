import { html, nothing, type PropertyValues } from 'lit';
import { customElement, property, state } from 'lit/decorators.js';
import { MaiFeedCardBase } from './mai-feed-card-base';
import './mai-icon';

export type FeedConnectorState = 'idle' | 'connecting' | 'authorizing' | 'connected' | 'failed';

const CONNECTOR_STATES = new Set<FeedConnectorState>([
  'idle',
  'connecting',
  'authorizing',
  'connected',
  'failed',
]);

/**
 * 连接器卡（compact 规格）。展示未连接 / 连接中 / 授权中 / 已连接 / 失败五个状态。
 *
 * 连接中可取消；已连接显示状态点（点开详情发 status）与聊天；失败可重连；
 * 不可用或错误用 `notice` + `error` 单行提示，悬停看全文。
 */
@customElement('mai-feed-connector')
export class MaiFeedConnector extends MaiFeedCardBase {
  /** 展示状态。 */
  @property({ reflect: true })
  state: FeedConnectorState = 'idle';

  /** 描述（两行截断）。 */
  @property()
  description = '';

  /** 已连接状态点的读屏 / 悬停文案；不写用内置词条。 */
  @property({ attribute: 'status-label' })
  statusLabel = '';

  @state()
  private actionsWidth = 0;

  private actionsNode: HTMLElement | null = null;
  private actionsObserver: ResizeObserver | null = null;

  protected override willUpdate(changed: PropertyValues<this>): void {
    if (changed.has('state') && !CONNECTOR_STATES.has(this.state)) this.state = 'idle';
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
    this.emit('activate');
  };

  #onConnect = (): void => {
    this.emit('connect');
  };

  #onCancel = (): void => {
    this.emit('cancel');
  };

  #onChat = (): void => {
    this.emit('chat');
  };

  #onReconnect = (): void => {
    this.emit('reconnect');
  };

  #onStatus = (): void => {
    this.emit('status');
  };

  #renderActions() {
    const disabled = this.disabled ? true : nothing;
    switch (this.state) {
      case 'connecting': {
        const label = this.maiText('feed.connector.cancel', { title: this.heading });
        return html`<span class="mai-feed-connector__actions" data-feed-actions>
          <button
            type="button"
            class="mai-feed-actionbtn mai-feed-actionbtn--text mai-feed-connector__connecting"
            aria-label=${label}
            title=${label}
            ?disabled=${disabled}
            @click=${this.#onCancel}
          >
            <mai-icon name="jiazai" class="is-spinning"></mai-icon>
            <span>${this.maiText('feed.connector.connecting')}</span>
          </button>
        </span>`;
      }
      case 'authorizing': {
        const label = this.maiText('feed.connector.authorizing');
        return html`<span class="mai-feed-connector__actions" data-feed-actions>
          <button
            type="button"
            class="mai-feed-connector__status mai-feed-connector__status--label"
            aria-label=${label}
            title=${label}
            ?disabled=${disabled}
            @click=${this.#onStatus}
          >
            <span class="mai-feed-statusdot is-pending" aria-hidden="true"></span>
            <span>${label}</span>
          </button>
        </span>`;
      }
      case 'connected': {
        const statusLabel = this.statusLabel || this.maiText('feed.connector.connected');
        const chat = this.maiText('feed.connector.chat', { title: this.heading });
        return html`<span class="mai-feed-connector__actions" data-feed-actions>
          <button
            type="button"
            class="mai-feed-connector__status"
            aria-label=${statusLabel}
            title=${statusLabel}
            ?disabled=${disabled}
            @click=${this.#onStatus}
          >
            <span class="mai-feed-statusdot is-on" aria-hidden="true"></span>
          </button>
          <button
            type="button"
            class="mai-feed-actionbtn"
            aria-label=${chat}
            title=${chat}
            ?disabled=${disabled}
            @click=${this.#onChat}
          >
            <mai-icon name="xiaoxi"></mai-icon>
          </button>
          ${this.renderMenu()}
        </span>`;
      }
      case 'failed': {
        const label = this.maiText('feed.connector.reconnect', { title: this.heading });
        return html`<span class="mai-feed-connector__actions" data-feed-actions>
          <button
            type="button"
            class="mai-feed-actionbtn"
            aria-label=${label}
            title=${label}
            ?disabled=${disabled}
            @click=${this.#onReconnect}
          >
            <mai-icon name="shuaxin"></mai-icon>
          </button>
          ${this.renderMenu()}
        </span>`;
      }
      default: {
        const label = this.maiText('feed.connector.connect', { title: this.heading });
        return html`<span class="mai-feed-connector__actions" data-feed-actions>
          <button
            type="button"
            class="mai-feed-actionbtn mai-feed-actionbtn--text"
            aria-label=${label}
            title=${label}
            ?disabled=${disabled}
            @click=${this.#onConnect}
          >
            <mai-icon name="jia"></mai-icon>
            <span>${this.maiText('feed.connect')}</span>
          </button>
          ${this.renderMenu()}
        </span>`;
      }
    }
  }

  protected override render() {
    const title = this.heading;
    return html`
      <article class="mai-feed-card mai-feed-connector">
        <button
          type="button"
          class="mai-feed-connector__main"
          aria-label=${this.maiText('feed.preview', { title })}
          ?disabled=${this.disabled ? true : nothing}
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
    `;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    'mai-feed-connector': MaiFeedConnector;
  }
}
