import { t } from './i18n';
import { Schema, Fragment, type Node as PMNode } from 'prosemirror-model';
import { EditorState, TextSelection, type Transaction } from 'prosemirror-state';
import { EditorView, type NodeView } from 'prosemirror-view';
import { history, undo, redo, closeHistory } from 'prosemirror-history';
import { keymap } from 'prosemirror-keymap';
import { createComposerAttachment, type ComposerAttachment } from './composer-attachment';

export interface ComposerMention {
  id: string; label: string; value?: string;
  kind?: 'skill' | 'connector' | 'file' | 'mention';
  icon?: string; iconUrl?: string; iconText?: string;
  group?: string; description?: string; disabled?: boolean;
}
export interface ComposerMentionIconView { element: HTMLElement; destroy?: () => void; }
export type ComposerMentionIconRenderer = (mention: ComposerMention) => ComposerMentionIconView;
export interface ComposerEditorSnapshot {
  value: string; attachmentIds: string[]; attachments: ComposerAttachment[]; mentionIds: string[];
  selectionStart: number; selectionEnd: number;
}
export interface ComposerEditor {
  readonly element: HTMLElement;
  readonly value: string;
  readonly selectionStart: number;
  readonly selectionEnd: number;
  readonly selectionDirection: 'forward' | 'backward';
  focus(): void;
  setSelectionRange(start: number, end: number, direction?: 'forward' | 'backward' | 'none'): void;
  replaceValue(value: string, caret?: number): void;
  caretCoordinates(offset: number): { top: number; left: number };
  snapshot(): ComposerEditorSnapshot;
  insertAttachment(item: ComposerAttachment): void;
  undo(): boolean;
  redo(): boolean;
}
export interface RichEditorOptions {
  value: string; attachments: readonly ComposerAttachment[]; mentions: readonly ComposerMention[];
  renderMentionIcon?: ComposerMentionIconRenderer;
  disabled: boolean; placeholder: string; locale?: string; trigger: '@' | '/';
  onChange: (snapshot: ComposerEditorSnapshot) => void;
  onSelection: (snapshot: ComposerEditorSnapshot) => void;
  onSubmit: (event: KeyboardEvent) => boolean;
  onMention: (mention: ComposerMention) => boolean;
  onQuery: (query: string) => void;
  onFiles: (files: File[], source: 'paste' | 'drop') => void;
}
const TOKEN = '\uFFFC';
const schema = new Schema({ nodes: {
  doc: { content: 'inline*', whitespace: 'pre' }, text: { group: 'inline' },
  attachment: { inline: true, group: 'inline', atom: true, selectable: false, draggable: true,
    attrs: { id: {} }, leafText: () => TOKEN, toDOM: node => ['span', { 'data-composer-file-chip': node.attrs.id }] },
  mention: { inline: true, group: 'inline', atom: true, selectable: false,
    attrs: { id: {}, text: {}, label: {} }, leafText: node => String(node.attrs.text),
    toDOM: node => ['span', { 'data-composer-mention': node.attrs.id }, node.attrs.label] },
} });

/** 复用首页的 ProseMirror 编辑模型；不依赖 React、业务 store 或上传服务。 */
export class ComposerRichEditor {
  readonly view: EditorView;
  readonly popup: HTMLDivElement;
  private options: RichEditorOptions;
  private cache = new Map<string, ComposerAttachment>();
  private mentionAliases = new Map<string, ComposerMention>();
  private refresh = new Set<() => void>();
  private query: { from: number; to: number; text: string } | null = null;
  private candidates: ComposerMention[] = [];
  private active = 0;
  private candidateSignature = '';
  private candidateRenderer?: ComposerMentionIconRenderer;
  private candidateIcons: ComposerMentionIconView[] = [];
  private composing = false;
  private disposed = false;
  private pending: RichEditorOptions | null = null;
  private popupId = `mai-composer-mentions-${++popupCounter}`;

  constructor(mount: HTMLElement, options: RichEditorOptions) {
    this.options = options;
    options.attachments.forEach(item => this.cache.set(item.id, item));
    options.mentions.forEach(item => this.mentionAliases.set(item.label, item));
    this.popup = document.createElement('div'); this.popup.className = 'mai-composer-mentions';
    this.popup.id = this.popupId; this.popup.role = 'listbox'; this.popup.hidden = true;
    if (typeof this.popup.showPopover === 'function') this.popup.popover = 'manual';
    mount.after(this.popup);
    this.view = new EditorView(mount, {
      state: EditorState.create({ doc: schema.node('doc', null, this.parse(options.value, options.attachments.map(item => item.id))), plugins: [history(), keymap({
        'Mod-z': undo, 'Shift-Mod-z': redo, 'Mod-y': redo,
        'Mod-a': (state, dispatch) => { dispatch?.(state.tr.setSelection(TextSelection.create(state.doc, 0, state.doc.content.size))); return true; },
        Backspace: (state, dispatch) => this.deleteAtom(-1, state, dispatch),
        Delete: (state, dispatch) => this.deleteAtom(1, state, dispatch),
      })] }),
      editable: () => !this.options.disabled,
      attributes: state => ({ role: 'textbox', 'aria-multiline': 'true', 'aria-label': this.options.placeholder,
        'aria-disabled': String(this.options.disabled), 'data-placeholder': this.options.placeholder,
        'data-empty': String(state.doc.content.size === 0), class: 'mai-composer-editor' }),
      nodeViews: {
        attachment: (node, view, getPos) => this.attachmentView(node, view, getPos),
        mention: (node, view, getPos) => this.mentionView(node, view, getPos),
      },
      dispatchTransaction: tr => this.dispatch(tr),
      handleKeyDown: (_view, event) => {
        if (event.isComposing || event.keyCode === 229 || this.composing) return false;
        if (this.query) {
          if (['ArrowDown', 'ArrowUp'].includes(event.key) && this.candidates.length) {
            event.preventDefault(); this.active = (this.active + (event.key === 'ArrowDown' ? 1 : -1) + this.candidates.length) % this.candidates.length; this.renderCandidates(); return true;
          }
          if (event.key === 'Escape') { event.preventDefault(); this.closeCandidates(); return true; }
          if (event.key === 'Enter' && this.candidates.length) { event.preventDefault(); const item = this.candidates[this.active]; if (item) this.pickMention(item); return true; }
        }
        this.options.onSubmit(event); return event.defaultPrevented;
      },
      handlePaste: (_view, event) => {
        if (event.defaultPrevented) return true;
        const files = Array.from(event.clipboardData?.files || []);
        if (files.length) { if (!this.options.disabled) this.options.onFiles(files, 'paste'); return true; }
        const text = event.clipboardData?.getData('text/plain');
        if (text !== undefined) { if (!this.options.disabled) this.view.dispatch(this.view.state.tr.insertText(text.replaceAll(TOKEN, '')).scrollIntoView()); return true; }
        return false;
      },
      handleDrop: (_view, event) => {
        if (event.defaultPrevented) return true;
        const files = Array.from(event.dataTransfer?.files || []);
        if (!files.length) return false;
        if (!this.options.disabled) this.options.onFiles(files, 'drop'); return true;
      },
      clipboardTextSerializer: slice => slice.content.textBetween(0, slice.content.size, '', node => node.type.name === 'attachment' ? this.cache.get(node.attrs.id)?.label || '' : String(node.attrs.text || '')),
      handleDOMEvents: {
        compositionstart: () => { this.composing = true; this.closeCandidates(); return false; },
        compositionend: () => { this.composing = false; queueMicrotask(() => { if (this.disposed) return; if (this.pending) { const pending = this.pending; this.pending = null; this.sync({ ...pending, value: this.value }); } this.detectMention(); }); return false; },
        blur: () => { this.closeCandidates(); return false; },
        focus: () => { this.detectMention(); return false; },
      },
    });
    this.view.dom.setAttribute('data-composer-rich-editor', '');
    document.addEventListener('scroll', this.positionCandidates, true);
    window.addEventListener('resize', this.positionCandidates);
  }

  private parse(value: string, ids: readonly string[]): Fragment {
    const result: PMNode[] = [], queue = [...ids]; let text = '';
    const flush = () => { if (text) result.push(schema.text(text)); text = ''; };
    const mentions = [...this.mentionAliases.values(), ...this.options.mentions].flatMap(item => [item.label, item.value?.replace(/^@/, '')].filter((label): label is string => Boolean(label)).map(label => ({ item, label }))).sort((a, b) => b.label.length - a.label.length);
    for (let i = 0; i < value.length;) {
      if (value[i] === TOKEN) { flush(); const id = queue.shift(); if (id && this.cache.has(id)) result.push(schema.nodes.attachment.create({ id })); i++; continue; }
      const match = value[i] === '@' ? mentions.find(({ label }) => value.slice(i + 1, i + 1 + label.length).toLowerCase() === label.toLowerCase()) : undefined;
      if (match) { flush(); const raw = value.slice(i, i + match.label.length + 1); result.push(schema.nodes.mention.create({ id: match.item.id, text: raw, label: match.item.label })); i += raw.length; }
      else text += value[i++];
    }
    flush();
    const missing = queue.filter(id => this.cache.has(id)).map(id => schema.nodes.attachment.create({ id }));
    return Fragment.fromArray([...missing, ...result]);
  }
  private offset(position: number) { return this.view.state.doc.textBetween(0, position, '').length; }
  private position(offset: number) {
    let position = 0;
    for (let i = 0; i < this.view.state.doc.childCount && offset > 0; i++) {
      const node = this.view.state.doc.child(i); const length = node.isText ? node.nodeSize : node.type.name === 'attachment' ? 1 : String(node.attrs.text).length;
      position += node.isText ? Math.min(offset, node.nodeSize) : node.nodeSize; offset -= length;
    }
    return position;
  }
  get element() { return this.view.dom; }
  get value() { return this.view.state.doc.textContent; }
  get selectionStart() { return this.offset(this.view.state.selection.from); }
  get selectionEnd() { return this.offset(this.view.state.selection.to); }
  get selectionDirection(): 'forward' | 'backward' { return this.view.state.selection.anchor > this.view.state.selection.head ? 'backward' : 'forward'; }
  focus() { this.view.focus(); }
  setSelectionRange(start: number, end: number, direction?: 'forward' | 'backward' | 'none') {
    const a = this.position(start), b = this.position(end);
    this.view.dispatch(this.view.state.tr.setSelection(TextSelection.create(this.view.state.doc, direction === 'backward' ? b : a, direction === 'backward' ? a : b)));
  }
  caretCoordinates(offset: number) { const p = this.view.coordsAtPos(this.position(offset)), box = this.view.dom.getBoundingClientRect(); return { top: p.top - box.top, left: p.left - box.left }; }
  snapshot(): ComposerEditorSnapshot {
    const attachmentIds: string[] = [], mentionIds: string[] = [];
    this.view.state.doc.forEach(node => { if (node.type.name === 'attachment') attachmentIds.push(node.attrs.id); if (node.type.name === 'mention') mentionIds.push(node.attrs.id); });
    return { value: this.value, attachmentIds, attachments: attachmentIds.flatMap(id => this.cache.get(id) || []), mentionIds, selectionStart: this.selectionStart, selectionEnd: this.selectionEnd };
  }
  private dispatch(tr: Transaction) {
    this.view.updateState(this.view.state.apply(tr));
    if (tr.docChanged && !tr.getMeta('silent')) this.options.onChange(this.snapshot());
    this.options.onSelection(this.snapshot()); this.detectMention();
  }
  sync(options: RichEditorOptions) {
    this.options = options; options.attachments.forEach(item => this.cache.set(item.id, item));
    options.mentions.forEach(item => this.mentionAliases.set(item.label, item));
    this.view.setProps({}); this.refresh.forEach(fn => fn());
    if (this.view.composing || this.composing) { this.pending = options; return; }
    const old = this.snapshot(), available = new Set(options.attachments.map(item => item.id));
    const ids = [...old.attachmentIds.filter(id => available.has(id)), ...options.attachments.map(item => item.id).filter(id => !old.attachmentIds.includes(id))];
    const content = this.parse(options.value, ids);
    if (!this.view.state.doc.content.eq(content)) {
      const tr = closeHistory(this.view.state.tr).replaceWith(0, this.view.state.doc.content.size, content).setMeta('addToHistory', ids.some(id => !old.attachmentIds.includes(id))).setMeta('silent', true);
      this.view.updateState(this.view.state.apply(tr));
      const start = this.position(Math.min(old.selectionStart, this.value.length)), end = this.position(Math.min(old.selectionEnd, this.value.length));
      this.view.updateState(this.view.state.apply(this.view.state.tr.setSelection(TextSelection.create(this.view.state.doc, start, end))));
      // Newly supplied references are real edits so the host receives matching text tokens.
      if (ids.some(id => !old.attachmentIds.includes(id)) && !options.disabled) {
        let end = 0; for (let i = 0; i < this.view.state.doc.childCount && this.view.state.doc.child(i).type.name === 'attachment'; i++) end++;
        this.view.updateState(this.view.state.apply(this.view.state.tr.setSelection(TextSelection.create(this.view.state.doc, end)))); this.focus();
      }
      if (this.value !== options.value) this.options.onChange(this.snapshot());
    }
    this.detectMention();
  }
  replaceValue(value: string, caret = value.length) {
    if (this.options.disabled) return;
    const content = this.parse(value, this.snapshot().attachmentIds);
    this.view.dispatch(closeHistory(this.view.state.tr).replaceWith(0, this.view.state.doc.content.size, content));
    this.setSelectionRange(caret, caret);
  }
  insertAttachment(item: ComposerAttachment) {
    if (this.options.disabled || this.snapshot().attachmentIds.includes(item.id)) return;
    this.cache.set(item.id, item);
    this.view.dispatch(closeHistory(this.view.state.tr).replaceSelectionWith(schema.nodes.attachment.create({ id: item.id })).scrollIntoView()); this.focus();
  }
  undo() { return !this.options.disabled && undo(this.view.state, this.view.dispatch); }
  redo() { return !this.options.disabled && redo(this.view.state, this.view.dispatch); }
  private deleteAtom(direction: number, state: EditorState, dispatch?: (tr: Transaction) => void) {
    if (this.options.disabled || !state.selection.empty) return false;
    const node = direction < 0 ? state.selection.$from.nodeBefore : state.selection.$from.nodeAfter;
    if (!node || node.isText) return false;
    const from = state.selection.from + (direction < 0 ? -node.nodeSize : 0);
    dispatch?.(closeHistory(state.tr).delete(from, from + node.nodeSize)); return true;
  }
  private attachmentView(node: PMNode, view: EditorView, getPos: () => number | undefined): NodeView {
    let current = node;
    const dom = document.createElement('span'); dom.className = 'mai-composer-attachment-anchor'; dom.dataset.composerFileChip = node.attrs.id;
    const item = () => this.cache.get(current.attrs.id) || { id: current.attrs.id, label: current.attrs.id };
    const chip = createComposerAttachment(item(), { disabled: this.options.disabled, locale: this.options.locale }); dom.append(chip.element);
    const update = () => chip.update(item(), { disabled: this.options.disabled, locale: this.options.locale }); this.refresh.add(update);
    dom.addEventListener('attachment-remove', event => { event.stopPropagation(); if (this.options.disabled) return; const pos = getPos(); if (pos !== undefined) view.dispatch(closeHistory(view.state.tr).delete(pos, pos + current.nodeSize).scrollIntoView()); view.focus(); });
    dom.addEventListener('mousedown', event => { if (event.button || this.options.disabled || (event.target as Element).closest('button')) return; const pos = getPos(); if (pos === undefined) return; const box = dom.getBoundingClientRect(); event.preventDefault(); const at = pos + (event.clientX > box.left + box.width / 2 ? 1 : 0); view.dispatch(view.state.tr.setSelection(TextSelection.create(view.state.doc, at))); view.focus(); });
    return { dom, ignoreMutation: () => true, stopEvent: event => (event.target as Element).closest('button') !== null,
      update: next => { if (next.type !== current.type || next.attrs.id !== current.attrs.id) return false; current = next; update(); return true; },
      destroy: () => { this.refresh.delete(update); chip.destroy(); } };
  }
  private mentionView(node: PMNode, view: EditorView, getPos: () => number | undefined): NodeView {
    const dom = document.createElement('span'); dom.className = 'mai-composer-mention'; dom.dataset.composerMention = node.attrs.id;
    const remove = document.createElement('button'); remove.type = 'button';
    remove.className = 'mai-composer-mention-remove'; remove.dataset.composerRemove = '';
    const closeIcon = document.createElement('mai-icon'); closeIcon.setAttribute('name', 'guanbi-xiao'); closeIcon.setAttribute('size', 'sm'); remove.append(closeIcon);
    remove.addEventListener('mousedown', event => event.preventDefault());
    remove.addEventListener('click', event => {
      event.stopPropagation(); if (this.options.disabled) return;
      const start = getPos(); if (start === undefined) return;
      const end = start + node.nodeSize;
      const trailingSpace = view.state.doc.nodeAt(end)?.text?.startsWith(' ') ? 1 : 0;
      view.dispatch(closeHistory(view.state.tr).delete(start, end + trailingSpace).scrollIntoView()); view.focus();
    });
    let icons: ComposerMentionIconView[] = [];
    let identity = '';
    let renderer: ComposerMentionIconRenderer | undefined;
    const refresh = () => {
      remove.disabled = this.options.disabled; remove.hidden = this.options.disabled;
      const removeLabel = t('composer.mention.remove', undefined, this.options.locale);
      remove.setAttribute('aria-label', removeLabel); remove.title = removeLabel;
      const item = this.options.mentions.find(item => item.id === node.attrs.id) || [...this.mentionAliases.values()].find(item => item.id === node.attrs.id);
      const next = JSON.stringify(item);
      if (next === identity && renderer === this.options.renderMentionIcon) return;
      icons.forEach(view => view.destroy?.()); icons = []; identity = next; renderer = this.options.renderMentionIcon;
      const label = document.createElement('span'); label.textContent = node.attrs.label;
      dom.replaceChildren(...(item ? [this.mentionIcon(item, icons), label, remove] : [label, remove]));
    };
    refresh(); this.refresh.add(refresh);
    dom.addEventListener('mousedown', event => { if (this.options.disabled || (event.target instanceof Element && event.target.closest('button'))) return; const pos = getPos(); if (pos === undefined) return; event.preventDefault(); const box = dom.getBoundingClientRect(); view.dispatch(view.state.tr.setSelection(TextSelection.create(view.state.doc, pos + (event.clientX > box.left + box.width / 2 ? 1 : 0)))); view.focus(); });
    return { dom, ignoreMutation: () => true, stopEvent: event => event.target instanceof Element && Boolean(event.target.closest('button')), destroy: () => { this.refresh.delete(refresh); icons.forEach(view => view.destroy?.()); } };
  }
  private detectMention() {
    if (this.disposed || this.composing || this.view.composing || this.options.disabled || !this.view.hasFocus() || !this.view.state.selection.empty) { this.closeCandidates(); return; }
    const before = this.value.slice(0, this.selectionStart), trigger = this.options.trigger;
    const index = before.lastIndexOf(trigger), query = before.slice(index + 1);
    if (index < 0 || (trigger === '/' && (before.includes(TOKEN, index) || (index > 0 && !/[\s，。！？、：；（【「\u4e00-\u9fff\uFFFC]/u.test(before[index - 1])))) || /\s/.test(query)) { this.closeCandidates(); return; }
    const previous = this.view.state.selection.$from.nodeBefore;
    if (previous?.type.name === 'mention' && index >= this.selectionStart - String(previous.attrs.text).length) { this.closeCandidates(); return; }
    if (this.query?.text !== query || this.query.from !== index) { this.active = 0; this.options.onQuery(query); }
    this.query = { from: index, to: this.selectionStart, text: query };
    this.candidates = this.options.mentions.filter(item => !item.disabled && `${item.label} ${item.value || ''}`.toLowerCase().includes(query.toLowerCase())).slice(0, 30);
    this.active = Math.min(this.active, Math.max(0, this.candidates.length - 1)); this.renderCandidates();
  }
  private mentionIcon(item: ComposerMention, views: ComposerMentionIconView[]): HTMLElement {
    const icon = document.createElement('span');
    icon.className = 'mai-composer-resource-icon'; icon.setAttribute('aria-hidden', 'true');
    if (this.options.renderMentionIcon) { const view = this.options.renderMentionIcon(item); views.push(view); icon.append(view.element); return icon; }
    const fallback = () => {
      if (item.iconText) icon.textContent = item.iconText;
      else {
        const glyph = document.createElement('mai-icon');
        glyph.setAttribute('name', item.icon || ({ skill: 'jineng', connector: 'lianjie', file: 'wendang', mention: 'yonghu' }[item.kind || 'mention']));
        glyph.setAttribute('size', 'sm'); icon.replaceChildren(glyph);
      }
    };
    if (item.iconUrl && /^(https?:|blob:|data:image\/)/i.test(item.iconUrl)) {
      const image = document.createElement('img'); image.alt = ''; image.src = item.iconUrl; image.draggable = false;
      image.addEventListener('error', () => { image.remove(); fallback(); }, { once: true }); icon.append(image);
    } else fallback();
    return icon;
  }
  private clearCandidateViews() {
    this.candidateIcons.forEach(view => view.destroy?.()); this.candidateIcons = [];
    this.popup.replaceChildren(); this.candidateSignature = '';
  }
  private renderCandidates() {
    const signature = JSON.stringify(this.candidates);
    if (signature !== this.candidateSignature || this.candidateRenderer !== this.options.renderMentionIcon) {
      this.clearCandidateViews(); this.candidateSignature = signature; this.candidateRenderer = this.options.renderMentionIcon;
      this.candidates.forEach((item, i) => {
        if (item.group && item.group !== this.candidates[i - 1]?.group) {
          const heading = document.createElement('div'); heading.className = 'mai-composer-candidate-group'; heading.textContent = item.group;
          this.popup.append(heading);
        }
        const row = document.createElement('button'); row.type = 'button'; row.role = 'option'; row.dataset.kind = item.kind || 'mention';
        row.id = `${this.popupId}-${i}`; row.tabIndex = -1;
        const label = document.createElement('span'); label.className = 'mai-composer-candidate-label'; label.textContent = item.label;
        row.title = item.description ? `${item.label} — ${item.description}` : item.label;
        row.append(this.mentionIcon(item, this.candidateIcons), label);
        if (item.description && item.kind === 'file') {
          const description = document.createElement('span'); description.className = 'mai-composer-candidate-description'; description.textContent = item.description; row.append(description);
        }
        row.addEventListener('mousedown', e => { e.preventDefault(); this.pickMention(item); });
        // Keyboard and assistive activation may emit click without mousedown.
        row.addEventListener('click', () => this.pickMention(item)); this.popup.append(row);
      });
    }
    const rows = Array.from(this.popup.querySelectorAll<HTMLElement>('[role=option]'));
    rows.forEach((row, index) => row.setAttribute('aria-selected', String(index === this.active)));
    if (!this.candidates.length) { this.closeCandidates(false); return; }
    this.popup.hidden = false;
    if (this.popup.showPopover && !this.popup.matches(':popover-open')) this.popup.showPopover();
    this.view.dom.setAttribute('aria-controls', this.popupId); this.view.dom.setAttribute('aria-expanded', 'true'); this.view.dom.setAttribute('aria-activedescendant', `${this.popupId}-${this.active}`); this.positionCandidates();
    rows[this.active]?.scrollIntoView?.({ block: 'nearest' });
  }
  private pickMention(item: ComposerMention) {
    if (!this.query || this.options.disabled || !this.options.onMention(item)) return;
    const { from, to } = this.query; this.closeCandidates();
    const node = schema.nodes.mention.create({ id: item.id, label: item.label, text: `@${item.label}` });
    this.view.dispatch(closeHistory(this.view.state.tr).replaceWith(this.position(from), this.position(to), [node, schema.text(' ')]).scrollIntoView()); this.focus();
  }
  private positionCandidates = () => {
    if (this.popup.hidden || !this.query) return;
    const box = this.view.coordsAtPos(this.position(this.query.from));
    const rect = this.popup.getBoundingClientRect();
    const above = box.top - rect.height - 6;
    const top = above >= 8 ? above : box.top + 22 + 6;
    this.popup.style.left = `${Math.max(8, Math.min(box.left, innerWidth - rect.width - 8))}px`;
    this.popup.style.top = `${Math.max(8, Math.min(top, innerHeight - rect.height - 8))}px`;
  };
  private closeCandidates(clear = true) {
    if (clear) { this.query = null; this.clearCandidateViews(); }
    if (this.popup.hidePopover && this.popup.matches(':popover-open')) this.popup.hidePopover();
    this.popup.hidden = true;
    this.view?.dom.setAttribute('aria-expanded', 'false'); this.view?.dom.removeAttribute('aria-activedescendant'); this.view?.dom.removeAttribute('aria-controls');
  }
  destroy() { this.disposed = true; this.closeCandidates(); document.removeEventListener('scroll', this.positionCandidates, true); window.removeEventListener('resize', this.positionCandidates); this.view.destroy(); this.popup.remove(); this.cache.clear(); this.mentionAliases.clear(); }
}
let popupCounter = 0;
