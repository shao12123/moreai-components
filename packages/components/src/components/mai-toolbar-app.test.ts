import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { MaiToolbar, type ToolbarData } from './mai-toolbar';

function data(): ToolbarData {
  return {
    organization: { id: 'org-1', name: '团队空间' },
    navigation: [{ id: 'home', label: '首页', icon: 'AIzhushou', href: '/dashboard' }, { id: 'tools', label: '工具', icon: 'gaishu', children: [{ id: 'docs', label: '文档', href: '/docs' }, { id: 'blocked', label: '禁用', disabled: true }] }],
    projects: { createEnabled: true, items: [{ id: 'p1', label: '项目一', actions: [{ id: 'rename', label: '重命名' }, { id: 'delete', label: '删除', disabled: true }], children: [{ id: 's1', label: '项目会话' }] }] },
    recent: { items: [{ id: 's1', label: '最近会话', actions: [{ id: 'rename', label: '重命名' }] }], hasMore: true },
    user: { id: 'u1', name: '测试用户', plan: 'Pro', credits: 0, upgradeLabel: '升级', purchaseLabel: '购买', actions: [{ id: 'settings', label: '设置' }, { id: 'language', label: '语言', value: 'zh', options: [{ id: 'zh', label: '中文' }, { id: 'en', label: 'English' }] }] },
    promotion: { label: '升级到 Pro' }, calendar: true,
  };
}
async function mount(model: ToolbarData | undefined = data()) {
  const host = document.createElement('mai-toolbar') as MaiToolbar; host.data = model; host.activeId = 'home'; document.body.append(host); await host.updateComplete; return host;
}
const button = (host: Element, id: string) => [...host.querySelectorAll<HTMLButtonElement>('[data-toolbar-id]')].find(node => node.dataset.toolbarId === id)!;

describe('mai-toolbar application API', () => {
  beforeEach(() => { document.body.innerHTML = ''; Reflect.deleteProperty(window, 'MoreAIPartialSources'); Reflect.deleteProperty(window, 'MoreAIPartials'); });
  afterEach(() => { document.body.innerHTML = ''; vi.restoreAllMocks(); });

  it('renders caller data without reading/writing demo stores or exposing fixture content', async () => {
    const read = vi.spyOn(Storage.prototype, 'getItem'), write = vi.spyOn(Storage.prototype, 'setItem');
    const model = data(); Object.freeze(model.projects!.items); Object.freeze(model.navigation); Object.freeze(model);
    const host = await mount(model);
    expect(host.textContent).toContain('团队空间'); expect(host.textContent).toContain('测试用户'); expect(host.textContent).not.toContain('Tourists'); expect(host.textContent).not.toContain('UI测试');
    expect(read).not.toHaveBeenCalled(); expect(write).not.toHaveBeenCalled();
    expect(host.querySelector('a[href]')).toBeNull();
    expect(host.querySelector('[data-nav-id="home"]')!.getAttribute('aria-current')).toBe('page');
    expect(host.querySelectorAll('.user-menu-stat strong')[1]!.textContent).toBe('0');
    expect(model.navigation[0]!.label).toBe('首页');
  });

  it('emits navigation requests while selection stays controlled by the host', async () => {
    const host = await mount(); const navigate = vi.fn(); host.addEventListener('navigate', navigate);
    button(host, 'docs').click();
    expect(navigate).toHaveBeenCalledTimes(1);
    const event = navigate.mock.calls[0]![0] as CustomEvent;
    expect(event.detail).toEqual({ id: 'docs', section: 'navigation', href: '/docs' }); expect(event.bubbles && event.composed && event.cancelable).toBe(true);
    expect(host.activeId).toBe('home');
    const node = button(host, 'docs'); host.activeId = 'docs'; await host.updateComplete;
    expect(button(host, 'docs')).toBe(node); expect(node.getAttribute('aria-current')).toBe('page');
    button(host, 'blocked').click(); expect(navigate).toHaveBeenCalledTimes(1);
  });

  it('emits project/account requests without opening demo dialogs or mutating supplied lists', async () => {
    const host = await mount(); const action = vi.fn(); host.addEventListener('action', action);
    button(host, 'project-create').click(); button(host, 'rename').click(); button(host, 'settings').click();
    expect(action.mock.calls.map(([e]) => { const { anchor: _anchor, ...detail } = (e as CustomEvent).detail; return detail; })).toEqual([
      { action: 'project-create', section: 'projects' }, { action: 'rename', section: 'projects', id: 'p1' }, { action: 'settings', section: 'account' },
    ]);
    expect(document.querySelector('.sidebar-project-dialog')).toBeNull(); expect(host.data?.projects?.items).toHaveLength(1);
    button(host, 'delete').click(); expect(action).toHaveBeenCalledTimes(3);
    [...host.querySelectorAll<HTMLButtonElement>('[data-toolbar-id="language"]')].find(node => node.dataset.toolbarValue === 'en')!.click();
    expect((action.mock.calls[3]![0] as CustomEvent).detail).toMatchObject({ action: 'language', section: 'account', value: 'en' });
    expect(host.data?.user?.actions?.[1]?.value).toBe('zh');
    expect(host.querySelector('[data-toolbar-value="zh"] svg')).not.toBeNull();
    expect(host.querySelector('[data-toolbar-value="en"] svg')).toBeNull();
  });

  it('supports delayed data, empty collections and loading states', async () => {
    const host = document.createElement('mai-toolbar') as MaiToolbar; document.body.append(host); await host.updateComplete;
    expect(host.textContent).not.toContain('Tourists'); expect(host.querySelectorAll('[data-toolbar-request="navigate"]')).toHaveLength(0);
    host.data = { navigation: [], projects: { items: [], loading: true }, recent: { items: [] } }; await host.updateComplete;
    expect(host.querySelector('[data-flyout-source="projects"]')!.getAttribute('aria-busy')).toBe('true'); expect(host.textContent).toContain('加载中');
    host.data = data(); await host.updateComplete; expect(button(host, 'home')).toBeTruthy();
    expect(host.querySelector('[data-flyout-source="projects"]')!.getAttribute('aria-busy')).toBe('false');
    expect(button(host, 'recent-more')).toBeTruthy();
  });

  it('reports only user state changes and preserves group state through data refresh', async () => {
    const host = await mount(); const stableNav = button(host, 'home'); host.locale = 'en-US'; await host.updateComplete; expect(button(host, 'home')).toBe(stableNav); const states = vi.fn(), groups = vi.fn(); host.addEventListener('state-change', states); host.addEventListener('group-change', groups);
    host.querySelector<HTMLButtonElement>('[data-sidebar-collapse]')!.click(); await host.updateComplete;
    expect((states.mock.calls[0]![0] as CustomEvent).detail).toEqual({ state: 'collapsed', reason: 'user' });
    host.state = 'expanded'; await host.updateComplete; expect(states).toHaveBeenCalledTimes(1);
    host.querySelector<HTMLButtonElement>('[data-toolbar-group="tools"] .nav-disclosure')!.click();
    expect((groups.mock.calls[0]![0] as CustomEvent).detail.id).toBe('tools');
    host.data = { ...data(), user: { id: 'u1', name: '改名' } }; await host.updateComplete;
    expect(host.querySelector('[data-toolbar-group="tools"]')!.classList.contains('is-closed')).toBe(false);
    host.expandedGroups = []; await host.updateComplete;
    expect(host.querySelector('[data-toolbar-group="tools"]')!.classList.contains('is-closed')).toBe(true);
  });

  it('cancels default panel closing and never duplicates listeners after remount', async () => {
    const host = await mount(); const action = vi.fn((event: Event) => event.preventDefault()); host.addEventListener('action', action);
    host.querySelector<HTMLButtonElement>('[data-user-menu-trigger]')!.click();
    button(host, 'settings').click(); expect(host.querySelector('[data-user-menu]')!.classList.contains('is-open')).toBe(true);
    host.closePanels(); expect(host.querySelector('[data-user-menu]')!.classList.contains('is-open')).toBe(false);
    host.remove(); document.body.append(host); await host.updateComplete; button(host, 'settings').click(); expect(action).toHaveBeenCalledTimes(2);
  });

  it('preserves a frontend-owned footer and ignores legacy partial overrides ', async () => {
    Object.assign(window, { MoreAIPartialSources: { toolbar: '<aside data-sidebar>Wrong fixture</aside>' } });
    const host = await mount();
    const footer = document.createElement('div'); const input = document.createElement('input'); input.value = 'host state';footer.append(input);
    host.footerContent = footer;await host.updateComplete;
    host.data = { ...data(), user: { id: 'u1', name: '刷新' } };await host.updateComplete;
    expect(host.querySelector('[data-toolbar-footer]')?.firstChild).toBe(footer);
    expect(footer.firstChild).toBe(input);expect(input.value).toBe('host state');
    expect(host.textContent).not.toContain('Wrong fixture');
    host.footerContent = undefined;await host.updateComplete;
    expect(host.querySelector<HTMLElement>('.home-upgrade')!.hidden).toBe(false);
  });

  it('keeps two instances isolated and updates foreign-language content as text', async () => {
    const one = await mount(), two = await mount(); const nav = vi.fn();two.addEventListener('navigate', nav);
    one.data = { ...data(), navigation: [{ id: 'safe', label: '<img src=x onerror=alert(1)>' }] }; one.locale = 'en-US'; await one.updateComplete;
    expect(one.querySelector('.sidebar-nav-primary img')).toBeNull(); expect(one.textContent).toContain('<img src=x');
    button(one, 'safe').click(); expect(nav).not.toHaveBeenCalled(); expect(two.activeId).toBe('home');
    expect(button(one, 'project-create').getAttribute('aria-label')).toBe('New project');
  });
});
