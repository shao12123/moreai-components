import { beforeEach, describe, expect, it } from 'vitest';
import { MaiToolbar } from './mai-toolbar';

const MIN_TOOLBAR = `<aside class="sidebar" data-sidebar data-state="expanded">
  <button type="button" data-sidebar-collapse></button>
  <button type="button" data-sidebar-expand hidden></button>
  <button type="button" data-sidebar-org aria-label="组织"></button>
</aside>`;

describe('mai-toolbar', () => {
  beforeEach(() => {
    document.body.innerHTML = '';
    window.MoreAIPartialSources = {
      toolbar: MIN_TOOLBAR,
    };
    delete window.MoreAIPartials;
  });

  it('从 MoreAIPartialSources 注入侧栏并 init', async () => {
    const el = document.createElement('mai-toolbar') as MaiToolbar;
    el.setAttribute('state', 'expanded');
    document.body.append(el);
    await el.updateComplete;
    await new Promise((r) => setTimeout(r, 0));

    const sidebar = el.querySelector<HTMLElement>('[data-sidebar]');
    expect(sidebar).toBeTruthy();
    expect(sidebar?.dataset.sidebarReady).toBe('1');
    expect(sidebar?.classList.contains('is-collapsed')).toBe(false);
    expect(el.getAttribute('state')).toBe('expanded');
  });

  it('state=collapsed 同步 is-collapsed', async () => {
    const el = document.createElement('mai-toolbar') as MaiToolbar;
    el.setAttribute('state', 'collapsed');
    document.body.append(el);
    await el.updateComplete;
    await new Promise((r) => setTimeout(r, 0));

    const sidebar = el.querySelector<HTMLElement>('[data-sidebar]');
    expect(sidebar?.classList.contains('is-collapsed')).toBe(true);
    expect(sidebar?.getAttribute('data-state')).toBe('collapsed');
    const expand = sidebar?.querySelector<HTMLElement>('[data-sidebar-expand]');
    const collapse = sidebar?.querySelector<HTMLElement>('[data-sidebar-collapse]');
    expect(expand?.hidden).toBe(false);
    expect(collapse?.hidden).toBe(true);
  });

  it('已有 data-sidebar 子节点时不再注入 partial', async () => {
    const el = document.createElement('mai-toolbar') as MaiToolbar;
    const aside = document.createElement('aside');
    aside.className = 'sidebar';
    aside.setAttribute('data-sidebar', '');
    aside.innerHTML =
      '<button data-sidebar-collapse></button><button data-sidebar-expand hidden></button><button data-sidebar-org></button>';
    el.append(aside);
    document.body.append(el);
    await el.updateComplete;
    await new Promise((r) => setTimeout(r, 0));

    expect(el.querySelectorAll('[data-sidebar]').length).toBe(1);
    expect(el.querySelector('[data-sidebar]')).toBe(aside);
    expect(aside.dataset.sidebarReady).toBe('1');
  });

  it('切换 state 后更新收起态', async () => {
    const el = document.createElement('mai-toolbar') as MaiToolbar;
    el.state = 'expanded';
    document.body.append(el);
    await el.updateComplete;
    await new Promise((r) => setTimeout(r, 0));

    el.state = 'collapsed';
    await el.updateComplete;

    const sidebar = el.querySelector<HTMLElement>('[data-sidebar]');
    expect(sidebar?.classList.contains('is-collapsed')).toBe(true);
  });
});