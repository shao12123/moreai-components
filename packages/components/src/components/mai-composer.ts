import { html, nothing } from 'lit';
import { customElement, property, state } from 'lit/decorators.js';
import { repeat } from 'lit/directives/repeat.js';
import { composerAttachmentTemplate, type ComposerAttachment } from '../composer-attachment';
export { createComposerAttachment, type ComposerAttachment, type ComposerAttachmentOptions } from '../composer-attachment';
import { ComposerRichEditor, type ComposerMention, type ComposerEditorSnapshot, type ComposerEditor, type ComposerMentionIconRenderer } from '../composer-rich-editor';
export type { ComposerMention, ComposerEditorSnapshot, ComposerEditor, ComposerMentionIconRenderer, ComposerMentionIconView } from '../composer-rich-editor';
import { MaiElement } from '../mai-element';
import './mai-icon';
import '../../../../js/composer-plus.js';

export type ComposerVariant = 'home' | 'chat';
export interface ComposerSuggestion { label: string; value: string; }

export interface ComposerProject { id: string; label: string; disabled?: boolean; }
export type ComposerSendState = 'idle' | 'sending' | 'blocked';
let nextProjectMenuId = 0;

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
  destroy: () => void;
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
 * 列表参数通过 JS property 传数组，不接受 HTML attribute 的 JSON 字符串；建议词也支持 {label,value}：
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
 * 支持内置富文本、标签混排与资源候选；不做灵感网格、业务技能面板、流式停止。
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

  /** 建议词支持字符串或 {label,value}；省略用内置列表，[] 隐藏。 */
  @property({ attribute: false })
  suggestions?: readonly (string | ComposerSuggestion)[];

  /** 速度列表；不传（undefined）时用内置快速 / 深度 */
  @property({ attribute: false })
  speeds?: string[];

  @property({ attribute: 'editor-mode', reflect: true }) editorMode: 'plain' | 'rich' = 'plain';
  @property({ attribute: false }) mentions: readonly ComposerMention[] = [];
  @property({ attribute: false }) renderMentionIcon?: ComposerMentionIconRenderer;
  @property({ attribute: 'mention-trigger' }) mentionTrigger: '@' | '/' = '/';
  #rich: ComposerRichEditor | null = null;
  get editor(): ComposerEditor | null { return this.#rich; }
  insertAttachment(item: ComposerAttachment) { this.#rich?.insertAttachment(item); }
  undo() { return this.#rich?.undo() ?? false; }
  redo() { return this.#rich?.redo() ?? false; }

  /** 宿主管理的工具节点；框架可在节点内部渲染，组件不读写其子树。 */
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

  /** undefined 隐藏项目入口；空数组仍允许选择默认项目和新建。选择由宿主写回。 */
  @property({ attribute: false }) projects?: readonly ComposerProject[];
  @property({ attribute: false }) projectId: string | null = null;
  @property({ type: Boolean, attribute: 'project-create-enabled' }) projectCreateEnabled = false;
  @property({ attribute: false }) attachments: readonly ComposerAttachment[] = [];
  @property({ attribute: 'send-state', reflect: true }) sendState: ComposerSendState = 'idle';
  @property({ attribute: 'send-disabled-reason' }) sendDisabledReason = '';
  @state() private _projectOpen = false;
  #projectMenuId = `mai-composer-project-${++nextProjectMenuId}`;

  @state() private _hoveredSuggestion?: string;
  @state() private _focusedSuggestion?: string;

  @state()
  private _speedOpen = false;

  #plusApi: PlusApi | null = null;

  protected override contentSelector(): string | null {
    return null;
  }

  protected override willUpdate(): void {
    const suggestions = this.#suggestList();
    if (this.disabled || !suggestions.some(item => item.value === this._hoveredSuggestion)) this._hoveredSuggestion = undefined;
    if (this.disabled || !suggestions.some(item => item.value === this._focusedSuggestion)) this._focusedSuggestion = undefined;
    if (this.disabled || this.projects === undefined) this.#closeProjectMenu();
  }

  protected override updated(): void {
    super.updated();
    this.#syncRichEditor();
    const ta = this.editorMode === 'rich' ? null : this.querySelector('textarea');
    if (ta && ta.value !== this.value) ta.value = this.value;
    this.#bindPlus();
    if (this._projectOpen) this.#positionProjectMenu();
  }


  #syncRichEditor() {
    const mount = this.querySelector<HTMLElement>('[data-composer-editor-mount]');
    if (this.editorMode !== 'rich' || !mount) { this.#rich?.destroy(); this.#rich = null; return; }
    if (this.#rich && this.#rich.element.parentElement !== mount) { this.#rich.destroy(); this.#rich = null; }
    const options = {
      value: this.value, attachments: this.attachments, mentions: this.mentions, renderMentionIcon: this.renderMentionIcon, disabled: this.disabled,
      placeholder: this.#placeholder(), locale: this.locale || undefined, trigger: this.mentionTrigger,
      onChange: (snapshot: ComposerEditorSnapshot) => {
        this.value = snapshot.value; this.attachments = snapshot.attachments;
        this.#emit('editor-change', { ...snapshot }); this.#emit('input', { value: snapshot.value });
      },
      onSelection: (snapshot: ComposerEditorSnapshot) => this.#emit('selection-change', { value: snapshot.value, start: snapshot.selectionStart, end: snapshot.selectionEnd }),
      onSubmit: (event: KeyboardEvent) => this.handleEditorKeydown(event),
      onMention: (mention: ComposerMention) => this.dispatchEvent(new CustomEvent('mention-select', { detail: { mention }, bubbles: true, composed: true, cancelable: true })),
      onQuery: (query: string) => this.#emit('mention-query', { query }),
      onFiles: (files: File[], source: 'paste' | 'drop') => this.#emit('files-add', { files, source }),
    };
    if (!this.#rich) {
      this.#rich = new ComposerRichEditor(mount, options);
      this.#emit('editor-ready', {});
      const snapshot = this.#rich.snapshot();
      if (snapshot.value !== this.value) options.onChange(snapshot);
    } else this.#rich.sync(options);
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

  #suggestList(): ComposerSuggestion[] {
    if (Array.isArray(this.suggestions)) {
      return this.suggestions.flatMap(item => {
        if (typeof item === 'string') return item.length ? [{ label: item, value: item }] : [];
        return item && typeof item.label === 'string' && item.label.length && typeof item.value === 'string' && item.value.length ? [item] : [];
      });
    }
    const preset = this.#preset();
    return preset ? this.maiList('composer.examples.' + preset).map(value => ({ label: value, value })) : [];
  }

  async #applySuggestion(value: string) {
    if (this.disabled) return;
    this._hoveredSuggestion = this._focusedSuggestion = undefined;
    if (this.#rich) this.#rich.replaceValue(value);
    else { this.value = value; this.#emit('input', { value }); }
    this.#emit('suggest', { value });
    await this.updateComplete;
    if (!this.isConnected || this.disabled) return;
    if (this.#rich) {
      const end = this.#rich.value.length;
      this.#rich.focus(); this.#rich.setSelectionRange(end, end);
    } else {
      const textarea = this.querySelector('textarea');
      textarea?.focus(); textarea?.setSelectionRange(textarea.value.length, textarea.value.length);
    }
  }

  #canSubmit(): boolean {
    return !this.disabled && this.sendState === 'idle' && (this.submitEnabled ?? (this.hasAttachments || this.attachments.length > 0 || this.value.trim().length > 0));
  }

  #placeholder(): string {
    const preview = this._hoveredSuggestion ?? this._focusedSuggestion;
    if (!this.disabled && !this.value.trim() && !this.hasAttachments && !this.attachments.length && preview !== undefined) return preview;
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
    this.handleEditorKeydown(event);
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
    if (!root || !this.isConnected) return;
    if (root instanceof HTMLElement && root.dataset.composerPlusReady === '1') return;
    const api = (globalThis as unknown as PlusGlobal).initComposerPlus;
    if (!api) return;
    this.#plusApi?.destroy();
    this.#plusApi = api(root, {
      onSelect: (key, item) => {
        this.#emit('plus-select', { key, item });
      },
    });
  }

  #closeMenus(): void {
    this.#closeProjectMenu();
    this.#plusApi?.close();
    this._speedOpen = false;
  }

  #projectMenu() { return this.querySelector<HTMLElement>('[data-composer-project-menu]'); }
  #projectTrigger() { return this.querySelector<HTMLButtonElement>('[data-composer-project-trigger]'); }

  #positionProjectMenu = () => {
    const menu = this.#projectMenu(), trigger = this.#projectTrigger();
    if (!this._projectOpen || !menu || !trigger) return;
    const rect = trigger.getBoundingClientRect();
    const above = rect.top >= menu.offsetHeight + 20 || rect.top > innerHeight - rect.bottom;
    menu.style.maxHeight = `min(320px, 42vh, ${Math.max(40, (above ? rect.top : innerHeight - rect.bottom) - 20)}px)`;
    menu.style.left = `${Math.max(12, Math.min(rect.right - menu.offsetWidth, innerWidth - menu.offsetWidth - 12))}px`;
    menu.style.top = `${Math.max(12, above ? rect.top - menu.offsetHeight - 8 : rect.bottom + 8)}px`;
  };

  async #openProjectMenu() {
    if (this.disabled || this.projects === undefined) return;
    this.#closeMenus();
    this._projectOpen = true;
    await this.updateComplete;
    if (!this.isConnected || !this._projectOpen || this.disabled) return;
    const menu = this.#projectMenu();
    if (!menu) return;
    if (typeof menu.showPopover === 'function') menu.showPopover();
    this.#positionProjectMenu();
    window.addEventListener('resize', this.#positionProjectMenu);
    document.addEventListener('scroll', this.#positionProjectMenu, true);
    (menu.querySelector<HTMLButtonElement>('[aria-checked="true"]:not(:disabled)') || menu.querySelector<HTMLButtonElement>('button:not(:disabled)'))?.focus({ preventScroll: true });
  }

  #closeProjectMenu(restoreFocus = false) {
    const menu = this.#projectMenu();
    if (this._projectOpen && typeof menu?.hidePopover === 'function') menu.hidePopover();
    this._projectOpen = false;
    window.removeEventListener('resize', this.#positionProjectMenu);
    document.removeEventListener('scroll', this.#positionProjectMenu, true);
    if (restoreFocus) this.#projectTrigger()?.focus({ preventScroll: true });
  }

  #projectKeydown(event: KeyboardEvent) {
    if (event.key === 'Escape') { event.preventDefault(); event.stopPropagation(); this.#closeProjectMenu(true); return; }
    if (event.key === 'Tab') { this.#closeProjectMenu(); return; }
    if (!['ArrowDown', 'ArrowUp', 'Home', 'End'].includes(event.key)) return;
    event.preventDefault();
    const buttons = Array.from(this.#projectMenu()?.querySelectorAll<HTMLButtonElement>('button:not(:disabled)') || []);
    if (!buttons.length) return;
    const index = buttons.indexOf(document.activeElement as HTMLButtonElement);
    const next = event.key === 'Home' ? 0 : event.key === 'End' ? buttons.length - 1
      : (index + (event.key === 'ArrowDown' ? 1 : -1) + buttons.length) % buttons.length;
    buttons[next].focus();
  }

  #renderProjects() {
    if (this.projects === undefined) return nothing;
    const selected = this.projects.find(item => item.id === this.projectId);
    const choose = (id: string | null) => {
      if (this.disabled || this.projects?.find(item => item.id === id)?.disabled) return;
      this.#closeProjectMenu(true);
      this.#emit('project-change', { projectId: id });
    };
    return html`<div class="mai-composer-project">
      <button type="button" class="mai-composer-project-trigger ${selected ? 'is-selected' : ''}" data-composer-project-trigger
        ?disabled=${this.disabled}
        aria-haspopup="menu" aria-expanded=${String(this._projectOpen)} aria-controls=${this.#projectMenuId}
        @click=${() => this._projectOpen ? this.#closeProjectMenu() : this.#openProjectMenu()}
        @keydown=${(e: KeyboardEvent) => { if (['ArrowDown', 'ArrowUp'].includes(e.key)) { e.preventDefault(); void this.#openProjectMenu(); } }}>
        <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.25" aria-hidden="true"><path d="M1.5 4a1 1 0 0 1 1-1H6l1.5 1.5h6a1 1 0 0 1 1 1v7a1 1 0 0 1-1 1h-11a1 1 0 0 1-1-1Z"/></svg>
        <span>${selected?.label || this.maiText('composer.project.select')}</span>
      </button>
      <div id=${this.#projectMenuId} class="mai-composer-project-menu" data-composer-project-menu popover=${typeof HTMLElement.prototype.showPopover === 'function' ? 'manual' : nothing}
        role="menu" aria-label=${this.maiText('composer.project.select')} ?hidden=${!this._projectOpen}
        @keydown=${this.#projectKeydown}>
        <button type="button" role="menuitemradio" tabindex="-1" aria-checked=${String(this.projectId === null)}
          ?disabled=${this.disabled} @click=${() => choose(null)}>${this.maiText('composer.project.default')}</button>
        ${this.projects.length ? this.projects.map(item => html`<button type="button" role="menuitemradio" tabindex="-1"
          aria-checked=${String(item.id === this.projectId)} ?disabled=${this.disabled || item.disabled}
          @click=${() => choose(item.id)}><span>${item.label}</span></button>`) : html`<span class="mai-composer-project-empty">${this.maiText('composer.project.empty')}</span>`}
        ${this.projectCreateEnabled ? html`<hr/><button type="button" role="menuitem" tabindex="-1" ?disabled=${this.disabled}
          @click=${() => { if (this.disabled) return; this.#closeProjectMenu(true); this.#emit('project-create', {}); }}>
          ${PLUS_ICON}<span>${this.maiText('composer.project.create')}</span></button>` : nothing}
      </div>
    </div>`;
  }

  #renderAttachments() {
    if (this.editorMode === 'rich' || !this.attachments.length) return nothing;
    return html`<div class="mai-composer-attachments">${repeat(this.attachments, item => item.id,
      item => html`<span class="mai-composer-attachment-node">${composerAttachmentTemplate(item, { disabled: this.disabled, locale: this.locale || undefined })}</span>`)}</div>`;
  }

  /** 外部编辑器复用与内置发送按钮一致的状态判定和事件。 */
  requestSubmit(): boolean {
    if (!this.#canSubmit()) return false;
    this.#submit();
    return true;
  }

  /** 宿主先处理提及候选；已消费事件、输入法选词和 Shift+Enter 不触发发送。 */
  handleEditorKeydown(event: KeyboardEvent): boolean {
    if (event.defaultPrevented || event.isComposing || event.keyCode === 229 || event.key !== 'Enter' || event.shiftKey) return false;
    event.preventDefault();
    return this.requestSubmit();
  }

  #sendLabel() {
    return this.sendState === 'sending' ? this.maiText('composer.sending')
      : this.sendState === 'blocked' ? this.sendDisabledReason || this.maiText('composer.blocked') : this.maiText(this.variant === 'chat' ? 'composer.aria.sendMessage' : 'composer.aria.send');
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
            ${this.#renderAttachments()}
            ${this.editorMode === 'rich' ? html`<div data-composer-editor-mount></div>` : html`<textarea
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
              ${this.#renderProjects()}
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
                    this.#closeProjectMenu();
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
                aria-label=${this.#sendLabel()} aria-busy=${String(this.sendState === 'sending')}
                ?disabled=${!ready}
                @click=${() => this.#submit()}
              >
                ${this.sendState === 'sending' ? html`<mai-icon class="mai-composer-spin" name="jiazai" size="sm"></mai-icon>` : SEND_ICON}
              </button>
            </div>
          </div>
        </div>
      </section>
      ${this.suggestionsContent ?? (suggestions.length
        ? html`
            <ul class="home-suggest">
              ${suggestions.map(
                (item) => html`
                  <li>
                    <button type="button" ?disabled=${this.disabled}
                      @mouseenter=${() => { if (!this.disabled) this._hoveredSuggestion = item.value; }}
                      @mouseleave=${() => { this._hoveredSuggestion = undefined; }}
                      @focus=${() => { if (!this.disabled) this._focusedSuggestion = item.value; }}
                      @blur=${() => { this._focusedSuggestion = undefined; }}
                      @click=${() => this.#applySuggestion(item.value)}>
                      ${item.label}${SUGGEST_ICON}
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
            ${this.#renderAttachments()}
        ${this.editorMode === 'rich' ? html`<div data-composer-editor-mount></div>` : html`<textarea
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
          ${this.#renderProjects()}
          <button
            class="composer-send"
            type="submit"
            aria-label=${this.#sendLabel()} aria-busy=${String(this.sendState === 'sending')}
            ?disabled=${!ready}
          >
            ${this.sendState === 'sending' ? html`<mai-icon class="mai-composer-spin" name="jiazai" size="sm"></mai-icon>` : SEND_ICON}
          </button>
        </div>
      </form>
    `;
  }

  override connectedCallback(): void {
    super.connectedCallback();
    // A layout host may move an already-rendered composer while projecting its children.
    if (this.hasUpdated) this.requestUpdate();
    document.addEventListener('click', this.#onDocClick);
    if (this.hasUpdated) this.#bindPlus();
  }

  #onDocClick = (event: MouseEvent): void => {
    if (this._projectOpen && !event.composedPath().some(node => node instanceof Element && node.classList.contains('mai-composer-project') && this.contains(node))) this.#closeProjectMenu();
    if (!this._speedOpen) return;
    const path = event.composedPath();
    if (!path.includes(this)) this.#closeMenus();
    else {
      const speed = this.querySelector('.home-speed');
      if (speed && !path.includes(speed)) this._speedOpen = false;
    }
  };

  override disconnectedCallback(): void {
    this.#rich?.destroy(); this.#rich = null;
    this.#closeProjectMenu();
    document.removeEventListener('click', this.#onDocClick);
    this.#plusApi?.destroy();
    this.#plusApi = null;
    super.disconnectedCallback();
  }
}

declare global {
  interface HTMLElementTagNameMap {
    'mai-composer': MaiComposer;
  }
}
