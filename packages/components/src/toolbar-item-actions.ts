import './components/mai-dialog';
import { findToolbarItem, toolbarItemActions, type ToolbarBuiltinAction, type ToolbarData, type ToolbarItemRef, type ToolbarRenameDetail, type ToolbarDeleteDetail } from './toolbar-data';

type ItemHost = HTMLElement & { data?: ToolbarData; locale: string };
type Translate = (key: string, fallback: string) => string;
export interface ToolbarItemInteraction { close(): void; refresh(): void; beforeRender?(): void; }

function permitted(host: ItemHost, action: ToolbarBuiltinAction, ref: ToolbarItemRef, text: Translate) {
  const item = findToolbarItem(host.data, ref);
  return item && !item.disabled && toolbarItemActions(item, text).some(entry => entry.builtin === action && !entry.disabled) ? item : undefined;
}
function itemButton(host: ItemHost, ref: ToolbarItemRef) {
  return [...host.querySelectorAll<HTMLElement>('[data-toolbar-request="navigate"]')].find(node =>
    node.dataset.toolbarId === ref.id && node.dataset.toolbarSection === ref.section && node.dataset.toolbarProject === ref.projectId);
}
function restoreFocus(host: ItemHost, ref: ToolbarItemRef, anchor?: HTMLElement) {
  if (!host.isConnected) return;
  let target = anchor?.isConnected ? anchor : itemButton(host, ref) ?? host.querySelector<HTMLElement>('[data-sidebar-org]');
  const sheet = target?.closest<HTMLDialogElement>('.sidebar-sheet');
  if (sheet && !sheet.open) target = host.querySelector<HTMLElement>('[data-mobile-nav]');
  target?.focus({ preventScroll: true });
}

/** Matches the frontend's row editor: Enter/blur commit, Escape cancels. */
export function openToolbarInlineRename(host: ItemHost, ref: ToolbarItemRef, text: Translate): ToolbarItemInteraction | undefined {
  const item = permitted(host, 'rename', ref, text);
  if (!item) return;
  const previousLabel = item.label;
  const input = document.createElement('input');
  input.type = 'text'; input.className = 'nav-project-name'; input.dataset.toolbarRenameInput = '';
  input.value = previousLabel;
  let row: HTMLElement | null = null;
  let closed = false, suspended = false, wasFocused = false, submitting = false, composing = false;
  function close(focus = true) {
    if (closed) return;
    closed = true; row?.classList.remove('is-renaming'); input.remove();
    if (focus) restoreFocus(host, ref);
  }
  function refresh() {
    if (closed) return;
    const current = permitted(host, 'rename', ref, text);
    const next = itemButton(host, ref)?.closest<HTMLElement>('[data-project-entry], .nav-recent-entry');
    if (!current || current.label !== previousLabel || !next || next.closest('.is-collapsed, [data-nav-group].is-closed')) { close(false); return; }
    input.setAttribute('aria-label', text(ref.section === 'projects' && !ref.projectId ? 'toolbar.renameProject' : 'toolbar.renameSession', ref.section === 'projects' && !ref.projectId ? '重命名项目' : '重命名会话'));
    if (row !== next) {
      const start = input.selectionStart, end = input.selectionEnd;
      suspended = true; row?.classList.remove('is-renaming'); row = next; row.classList.add('is-renaming'); row.append(input);
      if (wasFocused) { input.focus({ preventScroll: true }); input.setSelectionRange(start, end); }
    }
    suspended = false;
  }
  function commit(focus: boolean) {
    if (closed || suspended || submitting || composing) return;
    const current = permitted(host, 'rename', ref, text);
    const label = input.value.trim();
    if (!current || current.label !== previousLabel || !label || label === previousLabel) { close(focus); return; }
    submitting = true;
    const detail: ToolbarRenameDetail = { ...ref, previousLabel, label };
    const accepted = host.dispatchEvent(new CustomEvent('rename', { detail, bubbles: true, composed: true, cancelable: true }));
    submitting = false;
    if (accepted) close(focus);
    else queueMicrotask(() => { if (!closed && input.isConnected) input.focus({ preventScroll: true }); });
  }
  input.addEventListener('keydown', event => {
    event.stopPropagation();
    if (event.isComposing || composing) return;
    if (event.key === 'Enter') { event.preventDefault(); commit(true); }
    if (event.key === 'Escape') { event.preventDefault(); close(); }
  });
  input.addEventListener('blur', () => commit(false));
  input.addEventListener('compositionstart', () => { composing = true; });
  input.addEventListener('compositionend', () => { composing = false; queueMicrotask(() => { if (document.activeElement !== input) commit(false); }); });
  input.addEventListener('click', event => event.stopPropagation());
  refresh();
  if (closed) return;
  input.focus({ preventScroll: true }); input.select();
  return {
    close,
    refresh,
    beforeRender() { if (!closed) { wasFocused = document.activeElement === input; suspended = true; } },
  };
}

/** Only deletion uses a confirmation dialog; the caller owns persistence. */
export function openToolbarDeleteDialog(host: ItemHost, ref: ToolbarItemRef, text: Translate, anchor: HTMLElement): ToolbarItemInteraction | undefined {
  const item = permitted(host, 'delete', ref, text);
  if (!item) return;
  const previousLabel = item.label;
  const project = ref.section === 'projects' && !ref.projectId;
  const dialog = document.createElement('mai-dialog');
  dialog.dataset.toolbarItemDialog = 'delete'; dialog.danger = true;
  const label = document.createElement('strong'); label.textContent = previousLabel; dialog.append(label);
  let closed = false;
  function close() {
    if (closed) return;
    closed = true; dialog.remove(); restoreFocus(host, ref, anchor);
  }
  function refresh() {
    if (closed) return;
    const current = permitted(host, 'delete', ref, text);
    if (!current || current.label !== previousLabel) { close(); return; }
    dialog.locale = host.locale;
    dialog.heading = text(project ? 'toolbar.deleteProject' : 'toolbar.deleteSession', project ? '删除项目' : '删除会话');
    dialog.description = text(project ? 'toolbar.deleteProjectPrompt' : 'toolbar.deleteSessionPrompt', project ? '确认删除此项目？' : '确认删除此会话？');
    dialog.cancelLabel = text('toolbar.cancel', '取消'); dialog.confirmLabel = text('toolbar.delete', '删除');
  }
  dialog.addEventListener('submit', event => {
    event.preventDefault(); event.stopPropagation();
    if (closed) return;
    const current = permitted(host, 'delete', ref, text);
    if (!current || current.label !== previousLabel) { close(); return; }
    const detail: ToolbarDeleteDetail = { ...ref, label: previousLabel };
    if (host.dispatchEvent(new CustomEvent('delete', { detail, bubbles: true, composed: true, cancelable: true }))) close();
  });
  dialog.addEventListener('open-change', event => { event.stopPropagation(); if (!(event as CustomEvent).detail.open) close(); });
  host.append(dialog); refresh(); dialog.show();
  return { close, refresh };
}
