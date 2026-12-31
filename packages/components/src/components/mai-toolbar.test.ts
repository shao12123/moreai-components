import { afterEach, describe, expect, it, vi } from 'vitest';
import { MaiToolbar } from './mai-toolbar';

async function mount() {
  const el = document.createElement('mai-toolbar') as MaiToolbar;
  el.data = {organization:{id:'org',name:'Workspace'}, navigation:[],user:{id:'user',name:'Reader'}};
  document.body.append(el);await el.updateComplete;return el;
}
afterEach(() => { document.body.innerHTML = '';vi.restoreAllMocks(); });

describe('toolbar empty defaults and shared resources', () => {
  it('has no mode, fixture data, navigation or storage side effects by default', async () => {
    const read = vi.spyOn(Storage.prototype, 'getItem'),write = vi.spyOn(Storage.prototype, 'setItem');
    const el = document.createElement('mai-toolbar') as MaiToolbar;document.body.append(el);await el.updateComplete;
    expect(MaiToolbar.observedAttributes).not.toContain('mode');expect('mode' in el).toBe(false);
    expect(el.querySelectorAll('[data-toolbar-request="navigate"]')).toHaveLength(0);
    for (const fixture of ['aqua空间','Tourists','UI测试','99999','俄罗斯方块']) expect(el.innerHTML).not.toContain(fixture);
    expect(el.querySelectorAll('a[href], [data-destination], [data-demo-action]')).toHaveLength(0);
    expect(read).not.toHaveBeenCalled();expect(write).not.toHaveBeenCalled();
    el.data = {navigation:[{id:'supplied',label:'Supplied'}]};await el.updateComplete;
    el.data = undefined;await el.updateComplete;
    expect(el.querySelectorAll('[data-toolbar-request="navigate"]')).toHaveLength(0);
  });
  it('bundles chrome icons and decorative assets without page scripts', async () => {
    const el = await mount();expect(el.querySelector('[data-sidebar-ready="1"]')).toBeTruthy();
    expect([...el.querySelectorAll('img')].every(image => image.src.startsWith('data:image/svg+xml,'))).toBe(true);
    for (const use of el.querySelectorAll('use')) expect(document.getElementById(use.getAttribute('href')!.slice(1))).toBeTruthy();
    el.querySelector<HTMLButtonElement>('[data-sidebar-collapse]')!.click();expect(el.state).toBe('collapsed');
    el.querySelector<HTMLButtonElement>('[data-sidebar-org]')!.click();expect(el.state).toBe('expanded');
    await mount();const ids=[...document.querySelectorAll('#mai-toolbar-icons symbol')].map(symbol=>symbol.id);expect(new Set(ids).size).toBe(ids.length);
  });
});
describe('toolbar responsive layouts', () => {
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

});
