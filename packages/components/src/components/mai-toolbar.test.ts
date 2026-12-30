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

  it('平板默认收起，允许手动展开，返回桌面后恢复原状态', async () => {
    const width = window.innerWidth;
    const { happyDOM } = window as unknown as import("happy-dom").Window;
    try {
      happyDOM.setWindowSize({ width: 1024 });
      const el = await mount();
      const bar = el.querySelector<HTMLElement>('[data-sidebar]')!;
      happyDOM.setWindowSize({ width: 1023 });
      expect(bar.classList.contains('is-collapsed')).toBe(true);
      happyDOM.setWindowSize({ width: 640 });
      expect(el.querySelector('[data-mobile-nav]')).toBeNull();
      el.querySelector<HTMLButtonElement>('[data-sidebar-org]')!.click();
      expect(el.state).toBe('expanded');
      happyDOM.setWindowSize({ width: 559 });
      expect(el.querySelector('[data-mobile-nav]')).toBeTruthy();
      happyDOM.setWindowSize({ width: 560 });
      expect(el.state).toBe('collapsed');
      happyDOM.setWindowSize({ width: 1024 });
      expect(el.state).toBe('expanded');
    } finally {
      happyDOM.setWindowSize({ width });
    }
  });

  it('小屏沿用同一份导航和账户，回到桌面保留收起状态', async () => {
    const width = window.innerWidth;
    const { happyDOM } = window as unknown as import("happy-dom").Window;
    try {
      happyDOM.setWindowSize({ width: 1024 });
      const el = await mount();
      const nav = el.querySelector('nav');
      const menu = el.querySelector('.user-menu');
      el.querySelector<HTMLButtonElement>('[data-sidebar-collapse]')!.click();
      happyDOM.setWindowSize({ width: 559 });
      expect(el.querySelector('.sidebar-sheet nav')).toBe(nav);
      expect(el.querySelector('.sidebar-sheet .user-menu')).toBe(menu);
      expect(el.querySelector('.sidebar.is-collapsed')).toBeNull();
      el.querySelector<HTMLButtonElement>('[data-mobile-nav]')!.click();
      expect(el.querySelector('dialog[open] nav')).toBe(nav);
      happyDOM.setWindowSize({ width: 1024 });
      expect(el.querySelector('.sidebar-sheet')).toBeNull();
      expect(el.querySelector('.sidebar.is-collapsed > nav')).toBe(nav);
      expect(el.querySelector('.sidebar-user > .nav-calendar')).toBeTruthy();
      expect(el.state).toBe('collapsed');
    } finally {
      happyDOM.setWindowSize({ width });
    }
  });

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

  it('项目分组的加号位于标题和独立折叠按钮之间，两个开关同步', async () => {
    const el = await mount();
    const buttons = el.querySelectorAll<HTMLButtonElement>('.nav-section-head > button');
    expect(buttons).toHaveLength(3);
    expect(buttons[1].hasAttribute('data-project-add')).toBe(true);
    buttons[2].click();
    expect(buttons[0].getAttribute('aria-expanded')).toBe('false');
    buttons[0].click();
    expect(buttons[2].getAttribute('aria-expanded')).toBe('true');
  });

  it('项目默认展开首项，点击项目可展开空状态，子会话与最近列表一致', async () => {
    const el = await mount();
    const [first, second] = el.querySelectorAll<HTMLButtonElement>('[data-project]');
    expect(first.getAttribute('aria-expanded')).toBe('true');
    expect(second.getAttribute('aria-expanded')).toBe('false');
    expect(el.querySelectorAll('[data-project-chats] a').length).toBe(2);
    second.click();
    expect(second.getAttribute('aria-expanded')).toBe('true');
    expect(el.querySelectorAll('[data-project-chats]')[1].textContent).toBe('还没有对话');
    expect(el.querySelectorAll('[data-project-chat]').length).toBe(2);
  });

  it('保留旧演示项目并让重命名、删除不影响其他项目的 ID', async () => {
    sessionStorage.setItem('moreai.demo.projects', JSON.stringify(['旧项目']));
    const el = await mount();
    // happy-dom does not implement the HTML popover methods.
    const menu = el.querySelector<HTMLElement>('.project-actions')!;
    menu.showPopover = () => { menu.hidden = false; };
    menu.hidePopover = () => { menu.hidden = true; };
    const row = () => el.querySelector<HTMLElement>('[data-project-entry="2"]')!;
    const open = (action: string) => {
      row().querySelector<HTMLButtonElement>('[aria-haspopup]')!.click();
      el.querySelector<HTMLButtonElement>(`[data-project-action="${action}"]`)!.click();
      return document.querySelector<HTMLDialogElement>('dialog[open]')!;
    };
    expect(row().textContent).toContain('旧项目');
    const rename = open('rename');
    const input = rename.querySelector('input')!;
    input.value = '新名称';
    input.dispatchEvent(new Event('input'));
    rename.querySelector<HTMLButtonElement>('[type=submit]')!.click();
    expect(row().textContent).toContain('新名称');
    open('delete').querySelector<HTMLButtonElement>('[type=submit]')!.click();
    expect(row()).toBeNull();
    expect(el.querySelector('[data-project-entry="0"]')?.textContent).toContain('UI测试');
    expect(el.querySelector('[data-project-count]')?.textContent).toBe('项目列表(2)');
  });

  it('任务文字打开默认子项，收起侧栏后项目可在浮层访问', async () => {
    const el = await mount();
    el.querySelector<HTMLButtonElement>('[data-nav-default="my-tasks"]')!.click();
    expect(el.querySelector('[aria-current="page"]')?.getAttribute('data-nav-id')).toBe('my-tasks');
    el.querySelector<HTMLButtonElement>('[data-project-add]')!.click();
    const dialog = document.querySelector<HTMLDialogElement>('.sidebar-project-dialog')!;
    const input = dialog.querySelector<HTMLInputElement>('.nav-project-name')!;
    const submit = dialog.querySelector<HTMLButtonElement>('[type=submit]')!;
    expect(submit.disabled).toBe(true);
    input.value = '新增项目';
    input.dispatchEvent(new Event('input'));
    expect(submit.disabled).toBe(false);
    submit.click();
    el.querySelector<HTMLButtonElement>('[data-sidebar-collapse]')!.click();
    expect(el.state).toBe('collapsed');
    el.querySelector<HTMLButtonElement>('[data-collapsed-flyout="projects"]')!.click();
    expect(document.querySelector('.sidebar-flyout.is-open button')?.textContent).toBe('新增项目');
    expect(el.querySelector('.sidebar-user .nav-calendar')).toBeTruthy();
  });
});


describe('mai-toolbar bundled resources', () => {
  beforeEach(() => { document.body.innerHTML = ''; delete window.MoreAIPartialSources; delete window.MoreAIPartials; });
  afterEach(() => { document.body.innerHTML = ''; });
  it('renders working controls, icons and inline images without page resources', async () => {
    const toolbar = document.createElement('mai-toolbar') as MaiToolbar;
    document.body.append(toolbar);
    await toolbar.updateComplete;
    expect(toolbar.querySelector('[data-sidebar]')?.getAttribute('data-sidebar-ready')).toBe('1');
    const images = [...toolbar.querySelectorAll('img')];
    expect(images.length).toBeGreaterThan(0);
    expect(images.every(image => image.src.startsWith('data:image/svg+xml,'))).toBe(true);
    for (const use of toolbar.querySelectorAll('use')) {
      const id = use.getAttribute('href')?.slice(1);
      expect(id && document.getElementById(id)).toBeTruthy();
    }
    toolbar.querySelector<HTMLButtonElement>('[data-sidebar-collapse]')!.click();
    expect(toolbar.state).toBe('collapsed');
    toolbar.querySelector<HTMLButtonElement>('[data-sidebar-org]')!.click();
    expect(toolbar.state).toBe('expanded');
    const second = document.createElement('mai-toolbar'); document.body.append(second); await second.updateComplete;
    const ids = [...document.querySelectorAll('#mai-toolbar-icons symbol')].map(symbol => symbol.id);
    expect(new Set(ids).size).toBe(ids.length);
    expect(document.querySelectorAll('#mai-toolbar-icons')).toHaveLength(1);
  });
  it('resolves navigation against the document base for embedded consumers', async () => {
    const base = document.createElement('base'); base.href = 'https://example.org/workspace/'; document.head.append(base);
    try {
      const toolbar = document.createElement('mai-toolbar'); document.body.append(toolbar); await toolbar.updateComplete;
      expect(toolbar.querySelector<HTMLAnchorElement>('[data-nav-id="assistant-home"]')!.href).toBe('https://example.org/workspace/demos/assistant-home/index.html?v=nav-gray4-1');
    } finally { base.remove(); }
  });
  it('adds missing symbols when the page already supplies one toolbar icon', async () => {
    document.body.innerHTML = '<svg><symbol id="icon-AIzhushou"></symbol></svg>';
    const toolbar = document.createElement('mai-toolbar'); document.body.append(toolbar); await toolbar.updateComplete;
    expect(document.querySelectorAll('#icon-AIzhushou')).toHaveLength(1);
    expect(document.getElementById('icon-wenjian2')).toBeTruthy();
  });
});
