import './components/mai-icon';

export type ToolbarSection = 'navigation' | 'projects' | 'recent' | 'account' | 'organization' | 'promotion';
export interface ToolbarAction { id: string; label: string; icon?: string; disabled?: boolean; value?: string; options?: readonly { id: string; label: string; disabled?: boolean }[]; }
export type ToolbarBuiltinAction = 'rename' | 'delete';
export interface ToolbarBuiltinActionConfig { builtin: ToolbarBuiltinAction; disabled?: boolean; }
export type ToolbarItemAction = ToolbarAction | ToolbarBuiltinAction | ToolbarBuiltinActionConfig;
export interface ToolbarItem { id: string; label: string; icon?: string; href?: string; disabled?: boolean; badge?: string | number; actions?: readonly ToolbarItemAction[]; }
export interface ToolbarNavItem extends ToolbarItem { children?: readonly ToolbarItem[]; defaultId?: string; }
export interface ToolbarShortcut { id: string; label: string; icon: string; disabled?: boolean; }
export interface ToolbarProject extends ToolbarItem { children?: readonly ToolbarItem[]; quickActions?: readonly ToolbarShortcut[]; }
export interface ToolbarCollection<T extends ToolbarItem = ToolbarItem> {
  items: readonly T[]; label?: string; total?: number; loading?: boolean; hasMore?: boolean;
  previewCount?: number; expanded?: boolean; stickyHeader?: boolean; headerActions?: readonly ToolbarShortcut[];
}
export interface ToolbarData {
  organization?: { id: string; name: string; avatarUrl?: string };
  navigation: readonly ToolbarNavItem[];
  projects?: ToolbarCollection<ToolbarProject> & { createEnabled?: boolean };
  recent?: ToolbarCollection;
  user?: { id: string; name: string; avatarUrl?: string; plan?: string; credits?: string | number; upgradeLabel?: string; purchaseLabel?: string; actions?: readonly ToolbarAction[] };
  promotion?: { label: string; action?: string };
  calendar?: boolean;
}
export interface ToolbarNavigateDetail { id: string; section: 'navigation' | 'projects' | 'recent'; href?: string; projectId?: string; }
export interface ToolbarActionDetail { action: string; section: ToolbarSection; id?: string; value?: string; projectId?: string; anchor?: HTMLElement; }
export interface ToolbarStateChangeDetail { state: 'expanded' | 'collapsed'; reason: 'user' | 'responsive'; }
export interface ToolbarGroupChangeDetail { id: string; expanded: boolean; expandedGroups: readonly string[]; }
export interface ToolbarCollectionChangeDetail { section: 'projects' | 'recent'; expanded: boolean; }
export interface ToolbarItemRef { id: string; section: 'projects' | 'recent'; projectId?: string; }
export interface ToolbarRenameDetail extends ToolbarItemRef { label: string; previousLabel: string; }
export interface ToolbarDeleteDetail extends ToolbarItemRef { label: string; }

type Translate = (key: string, fallback: string) => string;
/** Input order is menu order. An explicit empty array hides the menu. */
export function toolbarItemActions(item: ToolbarItem, text: Translate): (ToolbarAction & { builtin?: ToolbarBuiltinAction })[] {
  const seen = new Set<ToolbarBuiltinAction>();
  return (item.actions ?? ['rename', 'delete']).flatMap(action => {
    if (typeof action !== 'string' && !('builtin' in action)) return [action];
    const builtin = typeof action === 'string' ? action : action.builtin;
    if ((builtin !== 'rename' && builtin !== 'delete') || seen.has(builtin)) return [];
    seen.add(builtin);
    return [{ id: builtin, builtin, icon: builtin === 'rename' ? 'qianbi' : 'shanchu1', label: text(`toolbar.${builtin}`, builtin === 'rename' ? '重命名' : '删除'), disabled: typeof action !== 'string' && action.disabled }];
  });
}
export function findToolbarItem(data: ToolbarData | undefined, ref: ToolbarItemRef): ToolbarItem | undefined {
  if (ref.section === 'recent') return data?.recent?.items.find(item => item.id === ref.id);
  const project = data?.projects?.items.find(item => item.id === (ref.projectId ?? ref.id));
  if (!ref.projectId) return project;
  const child = project?.children?.find(item => item.id === ref.id);
  return child && { ...child, disabled: project?.disabled || child.disabled };
}
type Options = { activeId: string; expandedGroups?: readonly string[]; expandedCollections?: ReadonlySet<string>; headerContent?: HTMLElement; footerContent?: HTMLElement; text: Translate };
const element = <K extends keyof HTMLElementTagNameMap>(tag: K, className: string, text?: string) => {
  const node = document.createElement(tag); node.className = className; if (text !== undefined) node.textContent = text; return node;
};
function glyph(name: string) { const node = element('mai-icon', 'nav-glyph'); node.name = name; node.size = 'sm'; return node; }
function appendBadge(parent: HTMLElement, value: ToolbarItem['badge']) {
  if (value === undefined || (typeof value === 'number' && (!Number.isFinite(value) || value <= 0)) || String(value).trim() === '') return;
  const label = typeof value === 'number' && value > 99 ? '99+' : String(value);
  const badge = element('span', 'nav-count', label); badge.setAttribute('aria-label', String(value)); parent.append(badge);
}
function setText(root: Element, selector: string, text: string) { const node = root.querySelector(selector); if (node) node.textContent = text; }
function imageUrl(value?: string): string | null {
  if (!value) return null;
  try { const url = new URL(value, document.baseURI); return /^(https?:|blob:)$/.test(url.protocol) || value.startsWith('data:image/') ? value : null; } catch { return null; }
}
function avatar(root: Element, selector: string, url?: string) {
  const src = imageUrl(url);
  root.querySelectorAll<HTMLElement>(selector).forEach(node => {
    if (!node.dataset.fallbackMarkup) node.dataset.fallbackMarkup = node.innerHTML;
    node.innerHTML = node.dataset.fallbackMarkup;
    if (src) { const img = document.createElement('img'); img.src = src; img.alt = ''; img.style.cssText = 'width:100%;height:100%;object-fit:cover;border-radius:inherit'; node.replaceChildren(img); }
  });
}
function request(node: HTMLElement, kind: 'navigate' | 'action', id: string, section: ToolbarSection, extra?: string) {
  node.dataset.toolbarRequest = kind; node.dataset.toolbarId = id; node.dataset.toolbarSection = section;
  if (extra !== undefined) node.dataset.toolbarValue = extra;
}
function itemButton(item: ToolbarItem, section: ToolbarNavigateDetail['section'], nested = false, projectId?: string) {
  const button = element('button', `nav-item${nested ? ' nav-sub' : ''}`); button.type = 'button'; button.disabled = Boolean(item.disabled);
  button.classList.toggle('is-disabled', button.disabled); button.dataset.navId = item.id;
  request(button, 'navigate', item.id, section); if (item.href) button.dataset.toolbarHref = item.href;
  if (projectId) button.dataset.toolbarProject = projectId;
  if (item.icon) button.append(glyph(item.icon));
  button.append(element('span', 'nav-text', item.label));
  appendBadge(button, item.badge);
  return button;
}
function actionButton(action: ToolbarAction, section: ToolbarSection, id?: string) {
  const button = element('button', 'user-menu-sub-item'); button.type = 'button'; button.disabled = Boolean(action.disabled);
  request(button, 'action', action.id, section); if (id !== undefined) button.dataset.toolbarOwner = id;
  if (action.icon) button.append(glyph(action.icon)); button.append(element('span', '', action.label)); return button;
}
function shortcutButton(action: ToolbarShortcut, section: 'projects' | 'recent', owner?: string, disabled = false) {
  const button = actionButton({ ...action, disabled: disabled || action.disabled }, section, owner);
  button.className = 'nav-add'; button.replaceChildren(glyph(action.icon)); button.setAttribute('aria-label', action.label);
  button.dataset.toolbarShortcut = ''; return button;
}
function withActions(item: ToolbarProject, button: HTMLElement, section: 'projects' | 'recent', text: Translate) {
  const actions = toolbarItemActions(item, text);
  const project = section === 'projects' && !button.dataset.toolbarProject;
  const shortcuts = project ? item.quickActions ?? [] : [];
  if (!actions.length && !shortcuts.length) return button;
  const row = element('div', project ? '' : 'nav-recent-entry');
  if (project) row.dataset.projectEntry = item.id;
  const more = element('button', 'nav-add'); more.type = 'button'; more.disabled = Boolean(item.disabled); more.dataset.toolbarMore = ''; more.dataset.toolbarLabel = item.label;
  more.setAttribute('aria-label', `${text('toolbar.more', '更多操作')} · ${item.label}`); more.setAttribute('aria-haspopup', 'menu'); more.setAttribute('aria-expanded', 'false'); more.append(glyph('gengduo'));
  const menu = element('div', `sidebar-recent-menu${project ? ' project-actions' : ''}`); menu.setAttribute('popover', 'auto'); menu.setAttribute('role', 'menu'); menu.hidden = true;
  for (const action of actions) { const node = actionButton({ ...action, disabled: item.disabled || action.disabled }, section, item.id); node.setAttribute('role', 'menuitem'); if (action.builtin) node.dataset.toolbarBuiltin = action.builtin; if (button.dataset.toolbarProject) node.dataset.toolbarProject = button.dataset.toolbarProject; menu.append(node); }
  menu.addEventListener('toggle', event => { const open = (event as ToggleEvent).newState === 'open'; more.setAttribute('aria-expanded', String(open)); if (!open) menu.hidden = true; });
  menu.addEventListener('keydown', event => {
    const items = [...menu.querySelectorAll<HTMLButtonElement>('button:not(:disabled)')];
    const index = items.indexOf(document.activeElement as HTMLButtonElement);
    const next = event.key === 'Home' ? 0 : event.key === 'End' ? items.length - 1
      : event.key === 'ArrowDown' ? (index + 1) % items.length
      : event.key === 'ArrowUp' ? (index - 1 + items.length) % items.length : -1;
    if (next >= 0) { event.preventDefault(); items[next]?.focus(); }
    if (event.key === 'Escape') { event.preventDefault(); event.stopPropagation(); menu.hidePopover(); more.focus(); }
  });
  row.append(button);
  for (const shortcut of shortcuts) row.append(shortcutButton(shortcut, section, item.id, item.disabled));
  const rename = actions.find(action => action.builtin === 'rename');
  if (project && rename) {
    const edit = actionButton({ ...rename, disabled: item.disabled || rename.disabled }, section, item.id);
    edit.className = 'nav-add'; edit.dataset.toolbarBuiltin = 'rename'; edit.dataset.toolbarRenameTrigger = ''; edit.dataset.toolbarLabel = item.label;
    edit.setAttribute('aria-label', `${text('toolbar.rename', '重命名')} · ${item.label}`);
    edit.innerHTML = '<svg width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2 14l3-1 9-9-2-2-9 9-1 3ZM10 4l2 2"/></svg>';
    row.append(edit);
  }
  if (actions.length) row.append(more, menu); return row;
}
export function syncToolbarSelection(sidebar: HTMLElement, activeId: string) {
  sidebar.querySelectorAll<HTMLElement>('[data-toolbar-request="navigate"]').forEach(node => {
    const active = node.dataset.toolbarId === activeId;
    node.classList.toggle('is-active', active);
    if (active) node.setAttribute('aria-current', 'page'); else node.removeAttribute('aria-current');
  });
  const calendar = sidebar.querySelector('.nav-calendar');
  calendar?.classList.toggle('is-active', activeId === 'calendar');
  if (activeId === 'calendar') calendar?.setAttribute('aria-current', 'page'); else calendar?.removeAttribute('aria-current');
  for (const source of ['projects', 'history']) {
    const active = !!sidebar.querySelector(`[data-flyout-source="${source}"] [aria-current="page"]`);
    sidebar.querySelector(`[data-collapsed-flyout="${source}"]`)?.classList.toggle('is-active', active);
  }
}
export function syncToolbarGroups(sidebar: HTMLElement, expanded?: readonly string[]) {
  if (!expanded) return;
  const ids = new Set(expanded);
  sidebar.querySelectorAll<HTMLElement>('[data-toolbar-group]').forEach(group => {
    const open = ids.has(group.dataset.toolbarGroup!); group.classList.toggle('is-closed', !open);
    group.querySelectorAll('[data-nav-group-toggle]').forEach(button => button.setAttribute('aria-expanded', String(open)));
    group.querySelector('.nav-chevron')?.classList.toggle('is-open', open);
  });
}
/** Hydrate the shared toolbar skeleton; no routing, persistence or API calls live here. */
export function renderToolbarData(sidebar: HTMLElement, data: ToolbarData, options: Options) {
  const { text } = options;
  let header = sidebar.querySelector<HTMLElement>('[data-toolbar-header]');
  if (!header) { header = element('div', 'toolbar-header-content'); header.dataset.toolbarHeader = ''; sidebar.prepend(header); }
  header.hidden = !options.headerContent;
  if (options.headerContent && header.firstChild !== options.headerContent) header.replaceChildren(options.headerContent);
  if (!options.headerContent) header.replaceChildren();
  const previous = new Map([...sidebar.querySelectorAll<HTMLElement>('[data-toolbar-group]')].map(group => [group.dataset.toolbarGroup!, !group.classList.contains('is-closed')]));
  const focusedNode = sidebar.contains(document.activeElement) ? document.activeElement as HTMLElement : undefined;
  const focusKeys = ['toolbarId', 'toolbarSection', 'toolbarOwner', 'toolbarProject', 'toolbarValue'] as const;
  const focused = focusedNode?.dataset.toolbarId ? focusKeys.map(key => focusedNode.dataset[key]) : undefined;
  const nav = sidebar.querySelector('nav')!; const scroll = nav.scrollTop;
  // Preserve source markup as reusable prototypes, including the same SVG disclosure icons.
  const templates = (sidebar as HTMLElement & { toolbarTemplates?: Record<string, HTMLElement> }).toolbarTemplates ??= {
    group: sidebar.querySelector<HTMLElement>('.sidebar-nav-primary [data-nav-group]')!.cloneNode(true) as HTMLElement,
    submenu: sidebar.querySelector<HTMLElement>('[data-user-submenu]')!.cloneNode(true) as HTMLElement,
  };
  const org = sidebar.querySelector<HTMLButtonElement>('[data-sidebar-org]')!;
  if (data.organization) org.dataset.toolbarRequest = 'action'; else delete org.dataset.toolbarRequest; org.dataset.toolbarId = 'organization-switch'; org.dataset.toolbarSection = 'organization';
  org.dataset.toolbarOwner = data.organization?.id ?? ''; org.disabled = false;
  setText(sidebar, '.sidebar-org-name', data.organization?.name ?? '');
  setText(sidebar, '.sidebar-mark', data.organization?.name.slice(0, 1) ?? '');
  const orgLogo = imageUrl(data.organization?.avatarUrl);
  if (orgLogo) { const img = document.createElement('img'); img.src = orgLogo; img.alt = ''; img.style.cssText = 'width:100%;height:100%;object-fit:cover'; sidebar.querySelector('.sidebar-mark')!.replaceChildren(img); }
  const primary = sidebar.querySelector('.sidebar-nav-primary')!; primary.replaceChildren();
  for (const item of data.navigation) {
    if (!item.children) { primary.append(itemButton(item, 'navigation')); continue; }
    const group = templates.group.cloneNode(true) as HTMLElement; group.removeAttribute('data-nav-group-ready'); group.dataset.section = item.id; group.dataset.toolbarGroup = item.id;
    const main = group.querySelector<HTMLButtonElement>('.nav-parent-main')!; main.removeAttribute('data-nav-default'); main.disabled = Boolean(item.disabled); main.replaceChildren();
    if (item.icon) main.append(glyph(item.icon)); main.append(element('span', 'nav-text', item.label));
    appendBadge(main, item.badge);
    if (item.defaultId) { request(main, 'navigate', item.defaultId, 'navigation'); const target = item.children.find(child => child.id === item.defaultId); if (target?.href) main.dataset.toolbarHref = target.href; main.disabled ||= Boolean(target?.disabled); }
    else main.setAttribute('data-nav-group-toggle', '');
    const toggle = group.querySelector<HTMLButtonElement>('.nav-disclosure')!; toggle.disabled = Boolean(item.disabled); toggle.setAttribute('aria-label', item.label);
    const body = group.querySelector('.nav-group-body')!; body.replaceChildren(...item.children.map(child => itemButton({ ...child, disabled: item.disabled || child.disabled }, 'navigation', true)));
    const open = previous.get(item.id) ?? item.children.some(child => child.id === options.activeId);
    group.classList.toggle('is-closed', !open); primary.append(group);
  }
  function collection(section: 'projects' | 'recent', value?: ToolbarCollection<ToolbarProject> & { createEnabled?: boolean }) {
    value ??= { items: [] };
    const source = section === 'projects' ? 'projects' : 'history';
    const group = sidebar.querySelector<HTMLElement>(`[data-flyout-source="${source}"]`)!;
    const trigger = sidebar.querySelector<HTMLElement>(`[data-collapsed-flyout="${source}"]`)!;
    group.hidden = trigger.hidden = false; group.dataset.toolbarGroup = section;
    group.classList.toggle('is-closed', previous.get(section) === false);
    group.classList.toggle('has-sticky-header', Boolean(value.stickyHeader));
    const label = value?.label ?? text(`sidebar.${section === 'projects' ? 'projects' : 'recent'}`, section === 'projects' ? '项目列表' : '最近');
    setText(group, section === 'projects' ? '[data-project-count]' : '[data-recent-count]', `${label}(${value?.total ?? value?.items.length ?? 0})`);
    const create = group.querySelector<HTMLButtonElement>('[data-project-add]');
    if (create) { create.hidden = !value?.createEnabled; create.setAttribute('aria-label', text('toolbar.createProject', '新建项目')); request(create, 'action', 'project-create', 'projects'); }
    group.querySelectorAll('[data-toolbar-header-action]').forEach(node => node.remove());
    let heading = group.querySelector<HTMLElement>('.nav-section-head, .nav-label')!;
    if (heading.matches('button')) {
      const wrapper = element('div', 'nav-section-head'); heading.replaceWith(wrapper); wrapper.append(heading);
      heading.classList.add('toolbar-collection-label'); heading = wrapper;
    }
    heading.classList.add('toolbar-collection-heading');
    for (const action of value.headerActions ?? []) {
      const control = shortcutButton(action, section); control.dataset.toolbarHeaderAction = '';
      if (create) heading.insertBefore(control, create);
      else heading.append(control);
    }
    const body = group.querySelector<HTMLElement>('.nav-group-body')!; body.replaceChildren(); group.setAttribute('aria-busy', String(Boolean(value?.loading)));
    if (!value) return;
    if (value.loading || !value.items.length) { const placeholder = element('div', 'nav-project-empty', text(value.loading ? 'toolbar.loading' : 'sidebar.empty', value.loading ? '加载中…' : '暂无内容')); placeholder.dataset.toolbarText = value.loading ? 'loading' : 'empty'; if (value.loading) placeholder.setAttribute('role', 'status'); body.append(placeholder); }
    const limit = value.previewCount !== undefined && Number.isFinite(value.previewCount) && value.previewCount > 0 ? Math.max(1, Math.floor(value.previewCount)) : undefined;
    const expanded = value.expanded ?? Boolean(options.expandedCollections?.has(section));
    group.dataset.collectionExpanded = String(expanded);
    const visible = limit && !expanded ? value.items.slice(0, limit) : value.items;
    if (!value.loading) for (const item of visible) {
      const button = itemButton({ ...item, icon: item.icon || (section === 'projects' ? 'wenjian2' : undefined) }, section, true);
      if (section === 'projects') button.setAttribute('data-project', '');
      body.append(withActions(item, button, section, text));
      if (item.children) {
        const children = element('div', ''); children.dataset.projectChats = '';
        for (const child of item.children) children.append(withActions({ ...child, disabled: item.disabled || child.disabled }, itemButton({ ...child, disabled: item.disabled || child.disabled }, section, true, item.id), section, text));
        if (!item.children.length) { children.dataset.toolbarText = 'empty'; children.textContent = text('sidebar.empty', '暂无内容'); }
        body.append(children);
      }
    }
    const canToggle = limit !== undefined && value.items.length > limit;
    if (value.hasMore && !value.loading && (!canToggle || expanded)) { const more = element('button', 'nav-item nav-sub', text('toolbar.loadMore', '查看更多')); more.type = 'button'; request(more, 'action', `${section}-more`, section); body.append(more); }
    if (canToggle && !value.loading) {
      const toggle = element('button', 'nav-item nav-sub toolbar-collection-toggle'); toggle.type = 'button';
      toggle.dataset.toolbarCollectionToggle = section; toggle.dataset.expandCollection = String(!expanded); toggle.dataset.hiddenCount = String(value.items.length - limit!);
      toggle.textContent = expanded ? text('toolbar.collapseList', '收起列表') : `${text('toolbar.expandMore', '展开更多')} (${value.items.length - limit!})`;
      toggle.setAttribute('aria-expanded', String(expanded)); body.append(toggle);
    }
  }
  collection('projects', data.projects); collection('recent', data.recent);
  const user = data.user; const account = sidebar.querySelector<HTMLElement>('[data-user-menu]')!; account.hidden = false;
  const accountName = user?.name || text('sidebar.account', '个人中心');
  setText(account, '.sidebar-user-meta b', accountName); setText(account, '.user-menu-name', accountName); avatar(account, '.sidebar-user-avatar', user?.avatarUrl);
  const stats = account.querySelectorAll<HTMLElement>('.user-menu-stat');
  if (stats[0]) { stats[0].hidden = user?.plan === undefined; setText(stats[0], 'span', text('toolbar.plan', '套餐')); setText(stats[0], 'strong', user?.plan ?? ''); }
  if (stats[1]) { stats[1].hidden = user?.credits === undefined; setText(stats[1], 'span', text('toolbar.credits', '积分余额')); setText(stats[1], 'strong', String(user?.credits ?? '')); }
  const upgrade = account.querySelector<HTMLButtonElement>('[data-pricing-open]')!; upgrade.hidden = !user?.upgradeLabel; upgrade.textContent = user?.upgradeLabel ?? ''; request(upgrade, 'action', 'upgrade', 'account');
  const purchase = account.querySelector<HTMLButtonElement>('[data-pricing-buy]')!; purchase.hidden = !user?.purchaseLabel; purchase.textContent = user?.purchaseLabel ?? ''; request(purchase, 'action', 'buy-credits', 'account');
  account.querySelector<HTMLElement>('.user-menu-plan')!.hidden = !user || (user.plan === undefined && user.credits === undefined && !user.upgradeLabel && !user.purchaseLabel);
  const menu = account.querySelector('.user-menu-list')!; menu.replaceChildren();
  for (const action of user?.actions ?? []) {
    if (!action.options) { const button = actionButton(action, 'account'); button.className = 'user-menu-item'; button.setAttribute('role', 'menuitem'); menu.append(button); continue; }
    const row = templates.submenu.cloneNode(true) as HTMLElement; row.removeAttribute('data-toolbar-submenu-ready');
    row.replaceChildren(); row.setAttribute('aria-disabled', String(Boolean(action.disabled))); if (action.icon) row.append(glyph(action.icon)); row.append(element('span', '', action.label));
    const selected = action.options.find(option => option.id === action.value); const meta = element('span', 'user-menu-item-meta'); meta.append(element('span', '', selected?.label ?? '')); meta.append(glyph('you')); row.append(meta);
    const list = element('div', 'user-menu-sub'); list.setAttribute('role', 'menu');
    for (const option of action.options) {
      const button = actionButton({ ...action, icon: undefined, label: option.label, disabled: action.disabled || option.disabled }, 'account');
      const checked = option.id === action.value;
      button.dataset.toolbarValue = option.id;
      button.setAttribute('role', 'menuitemradio');
      button.setAttribute('aria-checked', String(checked));
      button.classList.toggle('is-on', checked);
      const checkmark = templates.submenu.querySelector('.user-menu-sub-item.is-on svg');
      if (checked && checkmark) button.append(checkmark.cloneNode(true));
      list.append(button);
    }
    row.append(list); menu.append(row);
  }
  const promotion = sidebar.querySelector<HTMLElement>('.home-upgrade-wrap')!; promotion.hidden = !data.promotion && !options.footerContent;
  let footer = promotion.querySelector<HTMLElement>('[data-toolbar-footer]');
  if (!footer) { footer = element('div', ''); footer.dataset.toolbarFooter = ''; promotion.append(footer); }
  if (options.footerContent && footer.firstChild !== options.footerContent) footer.replaceChildren(options.footerContent);
  if (!options.footerContent) footer.replaceChildren();
  footer.hidden = !options.footerContent;
  promotion.querySelector<HTMLElement>('.home-upgrade-glow')!.hidden = Boolean(options.footerContent);
  const promote = promotion.querySelector<HTMLElement>('.home-upgrade')!; promote.hidden = Boolean(options.footerContent); promote.removeAttribute('data-destination'); request(promote, 'action', data.promotion?.action || 'upgrade', 'promotion'); setText(promote, ':scope > span', data.promotion?.label ?? '');
  const calendar = sidebar.querySelector<HTMLButtonElement>('.nav-calendar')!; calendar.hidden = !data.calendar; calendar.removeAttribute('data-demo-action'); request(calendar, 'action', 'calendar', 'account');
  syncToolbarText(sidebar, data, text); syncToolbarSelection(sidebar, options.activeId); syncToolbarGroups(sidebar, options.expandedGroups); nav.scrollTop = scroll;
  if (focused) [...sidebar.querySelectorAll<HTMLElement>('[data-toolbar-id]')].find(node => focusKeys.every((key, index) => node.dataset[key] === focused[index]))?.focus({ preventScroll: true });
}


export function syncToolbarText(sidebar: HTMLElement, data: ToolbarData, text: Translate) {
  sidebar.querySelectorAll<HTMLElement>('[data-toolbar-collection-toggle]').forEach(node => {
    node.textContent = node.dataset.expandCollection === 'true' ? `${text('toolbar.expandMore', '展开更多')} (${node.dataset.hiddenCount})` : text('toolbar.collapseList', '收起列表');
  });
  if (!data.user?.name) {
    setText(sidebar, '.sidebar-user-meta b', text('sidebar.account', '个人中心'));
    setText(sidebar, '.user-menu-name', text('sidebar.account', '个人中心'));
  }
  sidebar.querySelectorAll<HTMLElement>('[data-toolbar-builtin]').forEach(node => {
    setText(node, ':scope > span', text(`toolbar.${node.dataset.toolbarBuiltin}`, node.dataset.toolbarBuiltin === 'rename' ? '重命名' : '删除'));
  });
  for (const section of ['projects', 'recent'] as const) {
    const value = data[section] ?? { items: [] }, key = section === 'projects' ? 'projects' : 'history';
    const group = sidebar.querySelector(`[data-flyout-source="${key}"]`);
    if (group && value) {
      const label = value.label ?? text(`sidebar.${section}`, section === 'projects' ? '项目列表' : '最近');
      setText(group, section === 'projects' ? '[data-project-count]' : '[data-recent-count]', `${label}(${value.total ?? value.items.length})`);
    }
  }
  sidebar.querySelectorAll<HTMLElement>('[data-toolbar-text]').forEach(node => {
    const loading = node.dataset.toolbarText === 'loading'; node.textContent = text(loading ? 'toolbar.loading' : 'sidebar.empty', loading ? '加载中…' : '暂无内容');
  });
  sidebar.querySelectorAll<HTMLElement>('[data-toolbar-more]').forEach(node => node.setAttribute('aria-label', `${text('toolbar.more', '更多操作')} · ${node.dataset.toolbarLabel}`));
  sidebar.querySelectorAll<HTMLElement>('[data-toolbar-rename-trigger]').forEach(node => node.setAttribute('aria-label', `${text('toolbar.rename', '重命名')} · ${node.dataset.toolbarLabel}`));
  const create = sidebar.querySelector('[data-project-add]'); create?.setAttribute('aria-label', text('toolbar.createProject', '新建项目'));
  sidebar.querySelectorAll<HTMLElement>('[data-toolbar-id="projects-more"], [data-toolbar-id="recent-more"]').forEach(node => { node.textContent = text('toolbar.loadMore', '查看更多'); });
  const stats = sidebar.querySelectorAll('.user-menu-stat'); if (stats[0]) setText(stats[0], 'span', text('toolbar.plan', '套餐')); if (stats[1]) setText(stats[1], 'span', text('toolbar.credits', '积分余额'));
  sidebar.querySelector('.nav-calendar')?.setAttribute('aria-label', text('toolbar.calendar', '日历'));
}
