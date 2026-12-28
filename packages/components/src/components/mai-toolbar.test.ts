/// <reference types="vite/client" />
import toolbar from '../../../../partials/toolbar.html?raw';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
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

describe('整页共用侧栏', () => {
  afterEach(() => {
    delete document.body.dataset.demoNav;
    document.body.innerHTML = '';
    sessionStorage.removeItem('moreai.demo.projects');
  });

  async function mount() {
    window.MoreAIPartialSources = { toolbar };
    document.body.dataset.demoNav = 'market';
    const el = document.createElement('mai-toolbar') as MaiToolbar;
    document.body.append(el);
    await el.updateComplete;
    return el;
  }

  it('按当前页面展开应用分组，箭头开合不切换选中项', async () => {
    const el = await mount();
    const group = el.querySelector<HTMLElement>('[data-section="apps"]')!;
    const arrow = group.querySelector<HTMLButtonElement>('.nav-disclosure')!;
    expect(el.querySelectorAll('.sidebar-nav-primary > *')).toHaveLength(6);
    expect(arrow.getAttribute('aria-expanded')).toBe('true');
    arrow.click();
    expect(group.classList.contains('is-closed')).toBe(true);
    expect(el.querySelector('[aria-current="page"]')?.getAttribute('data-nav-id')).toBe('market');
    group.querySelector<HTMLButtonElement>('.nav-parent-main')!.click();
    expect(arrow.getAttribute('aria-expanded')).toBe('true');
  });

  it('任务文字打开默认子项，收起侧栏后项目可在浮层访问', async () => {
    const el = await mount();
    el.querySelector<HTMLButtonElement>('[data-nav-default="my-tasks"]')!.click();
    expect(el.querySelector('[aria-current="page"]')?.getAttribute('data-nav-id')).toBe('my-tasks');
    el.querySelector<HTMLButtonElement>('[data-project-add]')!.click();
    const input = el.querySelector<HTMLInputElement>('.nav-project-name')!;
    input.value = '新增项目';
    input.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter' }));
    el.querySelector<HTMLButtonElement>('[data-sidebar-collapse]')!.click();
    expect(el.state).toBe('collapsed');
    el.querySelector<HTMLButtonElement>('[data-collapsed-flyout="projects"]')!.click();
    expect(document.querySelector('.sidebar-flyout.is-open button')?.textContent).toBe('新增项目');
    expect(el.querySelector('.sidebar-user .nav-calendar')).toBeTruthy();
  });
});
