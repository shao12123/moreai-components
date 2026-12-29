import { Window } from 'happy-dom';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { setLocale } from '../i18n';
import { MaiToast, toast, type MaiToastActionDetail } from './mai-toast';

function panels(el: MaiToast): HTMLElement[] {
  return Array.from(el.querySelectorAll<HTMLElement>('.mai-toast__panel'));
}

function texts(el: MaiToast): string[] {
  return panels(el).map((panel) => panel.querySelector('.mai-toast__content')?.textContent ?? '');
}

function managedHostsIn(doc: Document): MaiToast[] {
  return Array.from(doc.querySelectorAll<MaiToast>('mai-toast[data-mai-toast-managed]'));
}

function resetManagedConfig(): void {
  toast.configure({
    position: 'bottom-center',
    type: 'neutral',
    duration: 1600,
    closable: false,
    maxVisible: 3,
  });
}

describe('toast 模块级托管入口', () => {
  beforeEach(() => {
    document.body.innerHTML = '';
    vi.useFakeTimers();
    setLocale('zh-CN');
    resetManagedConfig();
  });

  afterEach(() => {
    setLocale('zh-CN');
    vi.unstubAllGlobals();
    vi.useRealTimers();
  });

  it('首次调用才在 body 懒创建无 id 的托管宿主', async () => {
    expect(document.querySelectorAll('mai-toast')).toHaveLength(0);

    const id = toast.show('收藏成功', 0);
    const host = toast.host();

    expect(host).toBeInstanceOf(MaiToast);
    expect(host?.parentElement).toBe(document.body);
    expect(host?.hasAttribute('id')).toBe(false);
    expect(host?.hasAttribute('data-mai-toast-managed')).toBe(true);
    expect(managedHostsIn(document)).toEqual([host]);
    expect(document.getElementById('mai-toast')).toBeNull();
    expect(id).toMatch(/^mai-toast-\d+$/);

    await host!.updateComplete;
    expect(host!.open).toBe(true);
    expect(texts(host!)).toEqual(['收藏成功']);
  });

  it('多次 show 共用一个托管宿主，且只产生一个托管实例', async () => {
    const firstId = toast.show('第一条', 0);
    const first = toast.host();
    const secondId = toast.show('第二条', 0);

    expect(secondId).not.toBe(firstId);
    expect(toast.host()).toBe(first);
    expect(managedHostsIn(document)).toEqual([first]);
    expect(document.body.querySelectorAll('mai-toast')).toHaveLength(1);
    await first!.updateComplete;
    expect(texts(first!)).toEqual(['第一条', '第二条']);
  });

  it('show 复用 duration / type / closable / content / action 选项', async () => {
    const host = toast.host();
    const seen: MaiToastActionDetail[] = [];
    host!.addEventListener('action', (event) => {
      seen.push((event as CustomEvent<MaiToastActionDetail>).detail);
    });

    toast.show('', {
      content: document.createElement('strong'),
      duration: 2000,
      type: 'info',
      closable: true,
      action: { label: '撤销', value: 'undo' },
    });
    await host!.updateComplete;
    const panel = panels(host!)[0]!;
    expect(panel.dataset.type).toBe('info');
    expect(panel.querySelector('.mai-toast__content strong')).not.toBeNull();
    expect(panel.querySelector('.mai-toast__close')).not.toBeNull();
    const action = panel.querySelector<HTMLButtonElement>('.mai-toast__action');
    expect(action?.textContent?.trim()).toBe('撤销');

    action!.click();
    await host!.updateComplete;
    expect(seen).toEqual([{ id: expect.any(String), message: '', action: { label: '撤销', value: 'undo' } }]);
    expect(panels(host!)).toHaveLength(0);
  });

  it('同一条目 id 只更新，不增加条目', async () => {
    const host = toast.host();
    expect(toast.show('同步中', { id: 'sync', duration: 1000, type: 'success' })).toBe('sync');
    await host!.updateComplete;

    expect(toast.show('同步完成', { id: 'sync', duration: 1000, type: 'warning' })).toBe('sync');
    await host!.updateComplete;
    expect(panels(host!)).toHaveLength(1);
    expect(texts(host!)).toEqual(['同步完成']);
    expect(panels(host!)[0]!.dataset.type).toBe('warning');
  });

  it('hide 支持关闭指定条目和全部条目', async () => {
    const host = toast.host();
    toast.show('保留', { id: 'keep', duration: 0 });
    toast.show('移除', { id: 'drop', duration: 0 });
    await host!.updateComplete;

    expect(toast.hide('missing')).toBe(false);
    expect(toast.hide('drop')).toBe(true);
    await host!.updateComplete;
    expect(texts(host!)).toEqual(['保留']);

    expect(toast.hide()).toBe(true);
    await host!.updateComplete;
    expect(panels(host!)).toHaveLength(0);
    expect(host!.open).toBe(false);
    expect(toast.hide()).toBe(false);
  });

  it('toast.show 的时长参数走同一套自动关闭逻辑', async () => {
    toast.show('计时', 1000);
    const host = toast.host()!;
    await host.updateComplete;
    await vi.advanceTimersByTimeAsync(999);
    expect(host.open).toBe(true);
    await vi.advanceTimersByTimeAsync(1);
    await host.updateComplete;
    expect(host.open).toBe(false);
    expect(panels(host)).toHaveLength(0);
  });

  it('configure 设置托管宿主默认值，后续条目沿用', async () => {
    const host = toast.host()!;
    expect(host.position).toBe('bottom-center');
    expect(host.maxVisible).toBe(3);

    toast.configure({ position: 'top-right', maxVisible: 2 });
    expect(host.position).toBe('top-right');
    expect(host.maxVisible).toBe(2);

    toast.configure({ duration: 500, type: 'success', closable: true });
    toast.show('一');
    toast.show('二');
    toast.show('三');
    await host.updateComplete;
    expect(texts(host)).toEqual(['二', '三']);
    expect(panels(host).map((panel) => panel.dataset.type)).toEqual(['success', 'success']);
    expect(host.querySelectorAll('.mai-toast__close')).toHaveLength(2);

    await vi.advanceTimersByTimeAsync(499);
    expect(texts(host)).toEqual(['二', '三']);
    await vi.advanceTimersByTimeAsync(1);
    await host.updateComplete;
    expect(host.open).toBe(false);
  });

  it('宿主被移除后 hide 安全返回 false，下一次调用重建并沿用配置', async () => {
    toast.configure({ position: 'top-right', maxVisible: 2 });
    toast.show('第一条', 0);
    const first = toast.host()!;
    await first.updateComplete;
    first.remove();
    expect(first.isConnected).toBe(false);
    expect(toast.hide()).toBe(false);

    toast.show('重建后', 0);
    const second = toast.host()!;
    expect(second).not.toBe(first);
    expect(second.isConnected).toBe(true);
    expect(second.parentElement).toBe(document.body);
    expect(second.position).toBe('top-right');
    expect(second.maxVisible).toBe(2);
    expect(managedHostsIn(document)).toEqual([second]);

    await second.updateComplete;
    expect(texts(second)).toEqual(['重建后']);
  });

  it('独立 document 各自拥有一个托管宿主，互不影响', async () => {
    const otherDoc = document.implementation.createHTMLDocument('other');
    const scoped = toast.in(otherDoc);
    expect(toast.in(otherDoc)).toBe(scoped);

    scoped.configure({ position: 'top-left' });
    scoped.show('另一个文档', 0);
    scoped.show('另一个文档第二条', 0);
    const otherHost = scoped.host();
    expect(otherHost.ownerDocument).toBe(otherDoc);
    expect(otherHost.parentElement).toBe(otherDoc.body);
    expect(otherHost.isConnected).toBe(true);
    expect(otherHost.position).toBe('top-left');
    expect(managedHostsIn(otherDoc)).toEqual([otherHost]);
    expect(managedHostsIn(document)).toHaveLength(0);

    await otherHost.updateComplete;
    expect(texts(otherHost)).toEqual(['另一个文档', '另一个文档第二条']);

    toast.show('主文档', 0);
    const mainHost = toast.host()!;
    expect(mainHost).not.toBe(otherHost);
    expect(mainHost.ownerDocument).toBe(document);
    expect(mainHost.position).toBe('bottom-center');
    expect(managedHostsIn(document)).toEqual([mainHost]);

    await mainHost.updateComplete;
    expect(texts(mainHost)).toEqual(['主文档']);
    expect(scoped.hide('missing')).toBe(false);
    expect(toast.hide()).toBe(true);
    await mainHost.updateComplete;
    expect(panels(mainHost)).toHaveLength(0);
    expect(panels(otherHost)).toHaveLength(2);
  });

  it('独立窗口（另一套自定义元素注册表）也能创建并重建托管宿主', async () => {
    const otherWindow = new Window({ url: 'https://example.test/' });
    try {
      const otherDoc = otherWindow.document as unknown as Document;
      const scoped = toast.in(otherDoc);
      scoped.show('跨窗口', 0);
      const host = scoped.host();
      expect(host.ownerDocument).toBe(otherDoc);
      expect(host.parentElement).toBe(otherDoc.body);
      expect(host.isConnected).toBe(true);
      await host.updateComplete;
      expect(host.querySelector('.mai-toast__content')?.textContent).toBe('跨窗口');

      host.remove();
      scoped.show('跨窗口重建', 0);
      const rebuilt = scoped.host();
      expect(rebuilt).not.toBe(host);
      expect(rebuilt.isConnected).toBe(true);
      await rebuilt.updateComplete;
      expect(rebuilt.querySelector('.mai-toast__content')?.textContent).toBe('跨窗口重建');
    } finally {
      await otherWindow.happyDOM.close();
    }
  });

  it('显式多实例与托管宿主互相独立', async () => {
    const manualA = document.createElement('mai-toast') as MaiToast;
    const manualB = document.createElement('mai-toast') as MaiToast;
    manualA.position = 'top-left';
    manualB.position = 'top-right';
    document.body.append(manualA, manualB);
    await Promise.all([manualA.updateComplete, manualB.updateComplete]);

    toast.show('托管', 0);
    const managed = toast.host()!;
    manualA.show('手动 A', 0);
    manualB.show('手动 B', 0);
    await Promise.all([managed.updateComplete, manualA.updateComplete, manualB.updateComplete]);

    expect(document.querySelectorAll('mai-toast')).toHaveLength(3);
    expect(managed).not.toBe(manualA);
    expect(managed).not.toBe(manualB);
    expect(texts(managed)).toEqual(['托管']);
    expect(texts(manualA)).toEqual(['手动 A']);
    expect(texts(manualB)).toEqual(['手动 B']);

    expect(toast.hide()).toBe(true);
    await managed.updateComplete;
    expect(panels(managed)).toHaveLength(0);
    expect(texts(manualA)).toEqual(['手动 A']);
    expect(texts(manualB)).toEqual(['手动 B']);

    expect(manualA.hide()).toBe(true);
    await manualA.updateComplete;
    expect(panels(manualA)).toHaveLength(0);
    expect(texts(manualB)).toEqual(['手动 B']);
  });

  it('没有 document 的环境安全空操作', () => {
    vi.stubGlobal('document', undefined);
    expect(toast.show('SSR')).toBe('');
    expect(toast.hide()).toBe(false);
    expect(() => toast.configure({ position: 'top-right' })).not.toThrow();
    expect(toast.host()).toBeNull();
  });

  it('主入口和组件入口导出同一个 toast', async () => {
    const register = await import('../register');
    expect(register.toast).toBe(toast);
    expect(register.MaiToast).toBe(MaiToast);
  });
});
