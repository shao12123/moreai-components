import { html, nothing } from 'lit';
import { customElement, property, state } from 'lit/decorators.js';
import { MaiElement } from '../mai-element';
import './mai-icon';
import '../../../../js/composer-plus.js';

export type ComposerVariant = 'home' | 'chat';

const VARIANTS = new Set<ComposerVariant>(['home', 'chat']);

const MODE_KEYS: Array<[string, string]> = [
  ['工作助手', 'composer.mode.assistant'],
  ['文档写作', 'composer.mode.doc'],
  ['数据分析', 'composer.mode.data'],
  ['PPT 制作', 'composer.mode.ppt'],
  ['创意设计', 'composer.mode.design'],
  ['深度研究', 'composer.mode.research'],
  ['定时任务', 'composer.mode.schedule'],
];

const SPEED_KEYS: Array<[string, string]> = [
  ['快速', 'composer.speed.fast'],
  ['深度', 'composer.speed.deep'],
];

type PlusApi = {
  close: () => void;
  open: () => void;
};

type PlusGlobal = {
  initComposerPlus?: (
    root: Element,
    options?: { onSelect?: (key: string, item?: Element) => boolean | void },
  ) => PlusApi | null;
};

/** 列表 property 只接受字符串数组；未传或不是数组时返回 null，由调用方回退内置默认。 */
function customList(value: unknown): string[] | null {
  if (!Array.isArray(value)) return null;
  return value.filter((item): item is string => typeof item === 'string' && item.length > 0);
}

const PLUS_ICON = html`<mai-icon name="jia" size="sm"></mai-icon>`;
const SEND_ICON = html`<mai-icon name="shang-xiao" size="sm"></mai-icon>`;
const CLOSE_ICON = html`<mai-icon name="guanbi-xiao" size="sm"></mai-icon>`;
const SUGGEST_ICON = html`<mai-icon name="jiantouyoushangxiao" size="sm"></mai-icon>`;
const ZAP_ICON = html`<mai-icon name="shandian" size="sm"></mai-icon>`;

/**
 * MOREAI 对话输入。首页 `variant=home`（模式 Tab、积分、速度、建议词）；
 * 内页 `variant=chat`（figma 壳 + 加号 + 发送）。加号菜单挂 `js/composer-plus.js`。
 *
 * 图标走 `mai-icon`：`jia` / `shang-xiao` / `guanbi-xiao` / `jiantouyoushangxiao` / `shandian`。
 * 尺寸由宿主 CSS `font-size` 锁定。
 *
 * <mai-composer variant="home" credits-text="还剩 90 积分"></mai-composer>
 * <mai-composer variant="chat" placeholder="有什么想问的"></mai-composer>
 *
 * 列表参数通过 JS property 传字符串数组，不接受 HTML attribute 的 JSON 字符串：
 *
 * ```js
 * const composer = document.querySelector('mai-composer');
 * composer.modes = ['工作助手', '文档写作'];
 * composer.speeds = ['快速', '深度'];
 * composer.suggestions = ['帮我写一份方案']; // [] 隐藏建议词
 * ```
 *
 * 事件：`submit` / `input` / `change` / `mode-change` / `speed-change` / `plus-select` /
 * `credits-dismiss` / `upgrade` / `suggest`。
 * 不做灵感网格、提及编辑器、技能面板、流式停止。
 */
@customElement('mai-composer')
export class MaiComposer extends MaiElement {
  @property({ reflect: true })
  variant: ComposerVariant = 'chat';

  @property()
  placeholder = '';

  @property()
  value = '';

  @property({ type: Boolean, reflect: true })
  disabled = false;

  @property({ type: Boolean, attribute: 'has-attachments' })
  hasAttachments = false;

  @property({ reflect: true })
  mode = '工作助手';

  @property({ reflect: true })
  speed = '快速';

  @property({ attribute: 'credits-text' })
  creditsText = '还剩 90 积分';

  @property({ type: Boolean, attribute: 'credits-hidden', reflect: true })
  creditsHidden = false;

  /** 模式 Tab 列表；不传（undefined）时用内置七种模式，传 `[]` 隐藏全部模式 Tab */
  @property({ attribute: false })
  modes?: string[];

  /** 建议词列表；不传（undefined）时按当前模式用内置建议词，传 `[]` 隐藏 */
  @property({ attribute: false })
  suggestions?: string[];

  /** 速度列表；不传（undefined）时用内置快速 / 深度 */
  @property({ attribute: false })
  speeds?: string[];

  /** 宿主管理的稳定节点；框架可在节点内部渲染，组件不读写其子树。 */
  @property({ attribute: false })
  editorContent?: HTMLElement;

  @property({ attribute: false })
  toolsContent?: HTMLElement;

  /** 首页插在速度和发送之前；chat 插在发送之前。 */
  @property({ attribute: false })
  metaContent?: HTMLElement;

  @property({ attribute: false })
  suggestionsContent?: HTMLElement;

  /** undefined 沿用文字/附件判断；false/true 由宿主控制，disabled 始终优先。 */
  @property({ attribute: false })
  submitEnabled?: boolean;

  @state()
  private _speedOpen = false;

  #plusApi: PlusApi | null = null;

  protected override contentSelector(): string | null {
    return null;
  }

  protected override updated(): void {
    super.updated();
    const ta = this.editorContent ? null : this.querySelector('textarea');
    if (ta && ta.value !== this.value) ta.value = this.value;
    this.#bindPlus();
  }


  #builtinModes(): string[] {
    return MODE_KEYS.map(([, key]) => this.maiText(key));
  }

  #builtinSpeeds(): string[] {
    return SPEED_KEYS.map(([, key]) => this.maiText(key));
  }

  #speedList(): string[] {
    return customList(this.speeds) ?? this.#builtinSpeeds();
  }

  /** 默认模式不在当前语言列表里时，只用于高亮，不写回属性。 */
  #shownMode(): string {
    if (customList(this.modes) !== null) return this.mode;
    const legacy: Record<string, string> = { '制作 PPT': 'PPT 制作', 创作文档: '文档写作', 分析数据: '数据分析' };
    const hit = MODE_KEYS.find(([raw]) => raw === (legacy[this.mode] ?? this.mode));
    return hit ? this.maiText(hit[1]) : this.mode;
  }

  /** 默认速度不在当前语言列表里时，只用于高亮和按钮文案，不写回属性。 */
  #shownSpeed(): string {
    if (customList(this.speeds) !== null) return this.speed;
    const hit = SPEED_KEYS.find(([raw]) => raw === this.speed);
    return hit ? this.maiText(hit[1]) : this.speed;
  }

  #preset(): string | undefined {
    if (this.variant !== 'home' || customList(this.modes) !== null) return;
    const shown = this.#shownMode();
    const match = MODE_KEYS.find(([, key]) => this.maiText(key) === shown);
    return match?.[1].split('.').pop();
  }

  #suggestList(): string[] {
    const custom = customList(this.suggestions);
    if (custom !== null) return custom;
    const preset = this.#preset();
    return preset ? this.maiList('composer.examples.' + preset) : [];
  }

  #canSubmit(): boolean {
    return !this.disabled && (this.submitEnabled ?? (this.hasAttachments || this.value.trim().length > 0));
  }

  #placeholder(): string {
    if (this.hasAttribute('placeholder') || this.placeholder.trim()) return this.placeholder;
    const preset = this.#preset();
    return this.variant === 'home'
      ? this.maiText('composer.placeholder.' + (preset && preset !== 'assistant' ? preset : 'home'))
      : this.maiText('composer.placeholder.chat');
  }

  #emit(name: string, detail: Record<string, unknown>): void {
    this.dispatchEvent(
      new CustomEvent(name, {
        detail,
        bubbles: true,
        composed: true,
      }),
    );
  }

  #onInput(event: Event): void {
    const ta = event.target as HTMLTextAreaElement;
    this.value = ta.value;
    this.#emit('input', { value: this.value });
  }

  #onChange(event: Event): void {
    const ta = event.target as HTMLTextAreaElement;
    this.value = ta.value;
    this.#emit('change', { value: this.value });
  }

  #submit(): void {
    if (!this.#canSubmit()) return;
    this.#emit('submit', {
      value: this.value.trim(),
      mode: this.variant === 'home' ? this.mode : undefined,
      speed: this.variant === 'home' ? this.speed : undefined,
    });
  }

  #onKeydown(event: KeyboardEvent): void {
    if (event.defaultPrevented || event.isComposing || event.keyCode === 229) return;
    if (event.key === 'Enter' && !event.shiftKey) {
      event.preventDefault();
      this.#submit();
    }
  }

  #setMode(next: string): void {
    if (this.mode === next) return;
    this.mode = next;
    this.#emit('mode-change', { mode: next });
  }

  #setSpeed(next: string): void {
    this.speed = next;
    this._speedOpen = false;
    this.#emit('speed-change', { speed: next });
  }

  #bindPlus(): void {
    const root = this.querySelector('[data-composer-plus]');
    if (!root) return;
    if (root instanceof HTMLElement && root.dataset.composerPlusReady === '1') return;
    const api = (globalThis as unknown as PlusGlobal).initComposerPlus;
    if (!api) return;
    this.#plusApi = api(root, {
      onSelect: (key, item) => {
        this.#emit('plus-select', { key, item });
      },
    });
  }

  #closeMenus(): void {
    this.#plusApi?.close();
    this._speedOpen = false;
  }

  protected override render() {
    const variant = VARIANTS.has(this.variant) ? this.variant : 'chat';
    return variant === 'home' ? this.#renderHome() : this.#renderChat();
  }

  #renderHome() {
    const customModes = customList(this.modes);
    const modes = customModes ?? this.#builtinModes();
    const speeds = this.#speedList();
    const suggestions = this.#suggestList();
    const ready = this.#canSubmit();
    const shownMode = this.#shownMode();
    const activeMode = modes.includes(this.mode) ? this.mode : modes.includes(shownMode) ? shownMode : modes[0] || shownMode;
    const shownSpeed = this.#shownSpeed();
    const activeSpeed = speeds.includes(this.speed) ? this.speed : speeds.includes(shownSpeed) ? shownSpeed : speeds[0] || shownSpeed;
    const credits = this.maiCopy('composer.credits', this.creditsText, '还剩 90 积分', 'credits-text');

    return html`
      <section class="home-composer" aria-label=${this.maiText('composer.aria.root')}>
        <div class="home-modes" role="tablist" aria-label=${this.maiText('composer.aria.mode')}>
          ${modes.map(
            (item, index) => html`
              <button
                type="button"
                data-mode-key=${customModes ? nothing : MODE_KEYS[index][1].split('.').pop()}
                class="home-mode ${item === activeMode ? 'is-on' : ''}"
                role="tab"
                aria-selected=${item === activeMode ? 'true' : 'false'}
                ?disabled=${this.disabled}
                @click=${() => this.#setMode(item)}
              >
                ${item}
              </button>
            `,
          )}
        </div>
        <div class="home-panel">
          <div class="home-field">
            <slot name="top"></slot>
            ${this.editorContent ?? html`<textarea
              rows="2"
              aria-label=${this.maiText('composer.aria.message')}
              placeholder=${this.#placeholder()}
              .value=${this.value}
              ?disabled=${this.disabled}
              @input=${this.#onInput}
              @change=${this.#onChange}
              @keydown=${this.#onKeydown}
            ></textarea>`}
          </div>
          <div class="home-tools">
            ${this.toolsContent ?? html`<div class="home-plus" data-composer-plus data-composer-plus-manual>
              <button
                type="button"
                class="home-icon-btn composer-plus"
                aria-label=${this.maiText('composer.aria.add')}
                aria-expanded="false"
                aria-haspopup="menu"
                ?disabled=${this.disabled}
                @click=${() => {
                  this._speedOpen = false;
                }}
              >
                ${PLUS_ICON}
              </button>
            </div>`}
            <div class="home-meta">
              ${this.metaContent ?? nothing}
              ${this.creditsHidden || !this.creditsText.trim()
                ? nothing
                : html`
                    <span class="home-credits">
                      ${ZAP_ICON}
                      <span>${credits}</span>
                      <button
                        type="button"
                        class="home-linkish"
                        @click=${() => this.#emit('upgrade', {})}
                      >
                        ${this.maiText('composer.upgrade')}
                      </button>
                      <button
                        type="button"
                        class="home-icon-btn"
                        aria-label=${this.maiText('composer.aria.dismiss')}
                        @click=${() => {
                          this.creditsHidden = true;
                          this.#emit('credits-dismiss', {});
                        }}
                      >
                        ${CLOSE_ICON}
                      </button>
                    </span>
                  `}
              <div class="home-speed" @keydown=${(event: KeyboardEvent) => {
                if (event.key === 'Escape') {
                  this.#closeMenus();
                  this.querySelector<HTMLButtonElement>('.home-speed-btn')?.focus();
                }
              }}>
                <button
                  type="button"
                  class="home-speed-btn"
                  aria-expanded=${this._speedOpen ? 'true' : 'false'}
                  ?disabled=${this.disabled}
                  @click=${(event: Event) => {
                    event.stopPropagation();
                    this.#plusApi?.close();
                    this._speedOpen = !this._speedOpen;
                  }}
                >
                  ${activeSpeed}
                </button>
                <div class="home-menu home-speed-menu" role="menu" ?hidden=${!this._speedOpen}>
                  ${speeds.map(
                    (item) => html`
                      <button
                        type="button"
                        role="menuitem"
                        class=${item === activeSpeed ? 'is-on' : ''}
                        data-speed=${item}
                        @click=${() => this.#setSpeed(item)}
                      >
                        ${item}
                      </button>
                    `,
                  )}
                </div>
              </div>
              <button
                type="button"
                class="home-send ${ready ? '' : 'is-off'}"
                aria-label=${this.maiText('composer.aria.send')}
                ?disabled=${!ready}
                @click=${() => this.#submit()}
              >
                ${SEND_ICON}
              </button>
            </div>
          </div>
        </div>
      </section>
      ${this.suggestionsContent ?? (suggestions.length
        ? html`
            <ul class="home-suggest">
              ${suggestions.map(
                (label) => html`
                  <li>
                    <button
                      type="button"
                      ?disabled=${this.disabled}
                      @click=${() => {
                        this.value = label;
                        this.#emit('suggest', { value: label });
                        this.#emit('input', { value: label });
                      }}
                    >
                      ${label}${SUGGEST_ICON}
                    </button>
                  </li>
                `,
              )}
            </ul>
          `
        : nothing)}
    `;
  }

  #renderChat() {
    const ready = this.#canSubmit();
    return html`
      <form
        class="composer composer-figma"
        data-composer
        aria-label=${this.maiText('composer.aria.root')}
        @submit=${(event: Event) => {
          event.preventDefault();
          event.stopPropagation();
          this.#submit();
        }}
      >
        <slot name="top"></slot>
        ${this.editorContent ?? html`<textarea
          rows="2"
          data-composer-input
          aria-label=${this.maiText('composer.aria.message')}
          placeholder=${this.#placeholder()}
          .value=${this.value}
          ?disabled=${this.disabled}
          @input=${this.#onInput}
          @change=${this.#onChange}
          @keydown=${this.#onKeydown}
        ></textarea>`}
        <div class="composer-tools">
          ${this.toolsContent ?? html`<div class="composer-plus-wrap" data-composer-plus data-composer-plus-manual>
            <button
              type="button"
              class="composer-plus"
              aria-label=${this.maiText('composer.aria.addFiles')}
              aria-expanded="false"
              aria-haspopup="menu"
              ?disabled=${this.disabled}
            >
              ${PLUS_ICON}
            </button>
          </div>`}
          ${this.metaContent ?? html`<slot name="meta"></slot>`}
          <button
            class="composer-send"
            type="submit"
            aria-label=${this.maiText('composer.aria.sendMessage')}
            ?disabled=${!ready}
          >
            ${SEND_ICON}
          </button>
        </div>
      </form>
    `;
  }

  protected override firstUpdated(): void {
    document.addEventListener('click', this.#onDocClick);
  }

  #onDocClick = (event: MouseEvent): void => {
    if (!this._speedOpen) return;
    const path = event.composedPath();
    if (!path.includes(this)) this.#closeMenus();
    else {
      const speed = this.querySelector('.home-speed');
      if (speed && !path.includes(speed)) this._speedOpen = false;
    }
  };

  override disconnectedCallback(): void {
    document.removeEventListener('click', this.#onDocClick);
    this.#plusApi = null;
    const plus = this.querySelector('[data-composer-plus]');
    if (plus instanceof HTMLElement) delete plus.dataset.composerPlusReady;
    super.disconnectedCallback();
  }
}

declare global {
  interface HTMLElementTagNameMap {
    'mai-composer': MaiComposer;
  }
}
