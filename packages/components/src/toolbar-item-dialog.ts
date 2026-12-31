import './components/mai-dialog';
import './components/mai-input';
import { findToolbarItem, toolbarItemActions, type ToolbarBuiltinAction, type ToolbarData, type ToolbarItemRef, type ToolbarRenameDetail, type ToolbarDeleteDetail } from './toolbar-data';

type DialogHost = HTMLElement & { data?: ToolbarData; locale: string };
type Translate = (key: string, fallback: string) => string;
export interface ToolbarItemDialog { close(): void; refresh(): void; }

/** Component-owned confirmation UI; callers retain ownership of data and persistence. */
export function openToolbarItemDialog(host: DialogHost, action: ToolbarBuiltinAction, ref: ToolbarItemRef, text: Translate, anchor: HTMLElement): ToolbarItemDialog | undefined {
  const item = findToolbarItem(host.data, ref);
  const permitted = () => {
    const current = findToolbarItem(host.data, ref);
    return current && !current.disabled && toolbarItemActions(current, text).some(entry => entry.builtin === action && !entry.disabled) ? current : undefined;
  };
  if (!item || !permitted()) return;
  const previousLabel = item.label;
  const project = ref.section === 'projects' && !ref.projectId;
  const dialog = document.createElement('mai-dialog');
  dialog.dataset.toolbarItemDialog = action;
  dialog.danger = action === 'delete';
  const field = action === 'rename' ? document.createElement('mai-input') : undefined;
  if (field) { field.value = previousLabel; dialog.append(field); }
  else { const label = document.createElement('strong'); label.textContent = previousLabel; dialog.append(label); }
  let closed = false;
  function close() {
    if (closed) return;
    closed = true; dialog.remove();
    if (host.isConnected) {
      const replacement = [...host.querySelectorAll<HTMLElement>('[data-toolbar-request="navigate"]')].find(node =>
        node.dataset.toolbarId === ref.id && node.dataset.toolbarSection === ref.section && node.dataset.toolbarProject === ref.projectId);
      let target = anchor.isConnected ? anchor : replacement ?? host.querySelector<HTMLElement>('[data-sidebar-org]');
      const sheet = target?.closest<HTMLDialogElement>('.sidebar-sheet');
      if (sheet && !sheet.open) target = host.querySelector<HTMLElement>('[data-mobile-nav]');
      target?.focus({ preventScroll: true });
    }
  }
  function refresh() {
    if (closed) return;
    const current = permitted();
    if (!current || current.label !== previousLabel) { close(); return; }
    dialog.locale = host.locale;
    dialog.heading = text(`toolbar.${action}${project ? 'Project' : 'Session'}`, action === 'rename' ? (project ? '重命名项目' : '重命名会话') : (project ? '删除项目' : '删除会话'));
    dialog.description = action === 'delete' ? text(project ? 'toolbar.deleteProjectPrompt' : 'toolbar.deleteSessionPrompt', project ? '确认删除此项目？' : '确认删除此会话？') : '';
    dialog.cancelLabel = text('toolbar.cancel', '取消');
    dialog.confirmLabel = text(action === 'rename' ? 'toolbar.save' : 'toolbar.delete', action === 'rename' ? '保存' : '删除');
    if (field) field.label = text('toolbar.name', '名称');
    void dialog.updateComplete.then(() => {
      const submit = dialog.querySelector<HTMLElementTagNameMap['mai-button']>('mai-button[type="submit"]');
      if (submit) submit.disabled = Boolean(field && (!field.value.trim() || field.value.trim() === previousLabel));
    });
  }
  field?.addEventListener('input', event => { event.stopPropagation(); refresh(); });
  dialog.addEventListener('keydown', event => {
    if (event.key === 'Enter' && event.isComposing) { event.preventDefault(); event.stopPropagation(); }
  });
  dialog.addEventListener('submit', event => {
    event.preventDefault(); event.stopPropagation();
    if (closed) return;
    const current = permitted();
    if (!current || current.label !== previousLabel) { close(); return; }
    const label = field?.value.trim();
    if (field && (!label || label === previousLabel)) return;
    const detail: ToolbarRenameDetail | ToolbarDeleteDetail = action === 'rename'
      ? { ...ref, previousLabel, label: label! } : { ...ref, label: previousLabel };
    const accepted = host.dispatchEvent(new CustomEvent(action, { detail, bubbles: true, composed: true, cancelable: true }));
    if (accepted) close();
  });
  dialog.addEventListener('open-change', event => {
    event.stopPropagation();
    if (!(event as CustomEvent).detail.open) close();
  });
  host.append(dialog); refresh(); dialog.show();
  void dialog.updateComplete.then(async () => {
    if (!field || closed) return;
    await field.updateComplete;
    field.querySelector('input')?.focus(); field.querySelector('input')?.select();
  });
  return { close, refresh };
}
