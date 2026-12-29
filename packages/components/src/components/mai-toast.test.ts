import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { setLocale } from '../i18n';
import { MaiToast, type MaiToastActionDetail, type MaiToastDismissDetail } from './mai-toast';

function panels(el: MaiToast): HTMLElement[] {
  return Array.from(el.querySelectorAll<HTMLElement>('.mai-toast__panel'));
}

function texts(el: MaiToast): string[] {
  return panels(el).map((panel) => panel.querySelector('.mai-toast__content')?.textContent ?? '');
}

async function mount(props: Partial<MaiToast> = {}): Promise<MaiToast> {
  const el = document.createElement('mai-toast') as MaiToast;
  Object.assign(el, props);
  document.body.append(el);
  await el.updateComplete;
  return el;
}

describe('mai-toast', () => {
  beforeEach(() => {
    document.body.innerHTML = '';
    vi.useFakeTimers();
    setLocale('zh-CN');
  });

  afterEach(() => {
    setLocale('zh-CN');
    delete (document as { hidden?: boolean }).hidden;
    vi.useRealTimers();
  });

  it('show 打开并在时长后关闭', async () => {
    const el = await mount();
    el.show('收藏成功', 1000);
    await el.updateComplete;
    expect(el.open).toBe(true);
    expect(el.message).toBe('收藏成功');
    expect(el.querySelector('.mai-toast__panel')?.textContent?.trim()).toBe('收藏成功');
    vi.advanceTimersByTime(1000);
    await el.updateComplete;
    expect(el.open).toBe(false);
    expect(panels(el)).toHaveLength(0);
  });

  it('hide 立即关闭', async () => {
    const el = await mount();
    el.show('x', 5000);
    await el.updateComplete;
    expect(el.hide()).toBe(true);
    await el.updateComplete;
    expect(el.open).toBe(false);
    expect(panels(el)).toHaveLength(0);
    expect(el.hide()).toBe(false);
  });

  it('默认 1.6s 自动收起', async () => {
    const el = await mount();
    el.show('默认定时');
    await el.updateComplete;
    await vi.advanceTimersByTimeAsync(1599);
    expect(el.open).toBe(true);
    await vi.advanceTimersByTimeAsync(1);
    await el.updateComplete;
    expect(el.open).toBe(false);
  });

  it('并发错峰 show 堆叠展示，各自计时不误关新消息', async () => {
    const el = await mount();
    const dismissed: MaiToastDismissDetail[] = [];
    el.addEventListener('dismiss', (event) => dismissed.push((event as CustomEvent<MaiToastDismissDetail>).detail));
    el.show('第一条', 1000);
    await vi.advanceTimersByTimeAsync(300);
    el.show('第二条', 1000);
    await el.updateComplete;
    expect(texts(el)).toEqual(['第一条', '第二条']);
    await vi.advanceTimersByTimeAsync(700);
    await el.updateComplete;
    expect(texts(el)).toEqual(['第二条']);
    expect(el.open).toBe(true);
    expect(el.message).toBe('第二条');
    await vi.advanceTimersByTimeAsync(300);
    await el.updateComplete;
    expect(el.open).toBe(false);
    expect(dismissed.map((item) => item.reason)).toEqual(['timeout', 'timeout']);
  });

  it('同 id 更新内容与选项并重置旧 timer，不产生重复条目', async () => {
    const el = await mount();
    const dismissed: MaiToastDismissDetail[] = [];
    const openChanges: boolean[] = [];
    el.addEventListener('dismiss', (event) => dismissed.push((event as CustomEvent<MaiToastDismissDetail>).detail));
    el.addEventListener('open-change', (event) => openChanges.push((event as CustomEvent<{ open: boolean }>).detail.open));

    el.show('旧内容', { id: 'sync', duration: 1000, type: 'info' });
    await el.updateComplete;
    await vi.advanceTimersByTimeAsync(600);
    expect(el.show('新内容', { id: 'sync', duration: 1000, type: 'success', action: '撤销', closable: true })).toBe(
      'sync',
    );
    await el.updateComplete;
    expect(panels(el)).toHaveLength(1);
    expect(texts(el)).toEqual(['新内容']);
    expect(panels(el)[0]!.dataset.type).toBe('success');
    expect(panels(el)[0]!.querySelector('.mai-toast__action')?.textContent?.trim()).toBe('撤销');
    expect(panels(el)[0]!.querySelector('.mai-toast__close')).not.toBeNull();
    expect(openChanges).toEqual([true]);

    // 旧 timer 在 t=1000 触发；更新后新 timer 到 t=1600 才触发。
    await vi.advanceTimersByTimeAsync(999);
    await el.updateComplete;
    expect(el.open).toBe(true);
    expect(dismissed).toHaveLength(0);
    await vi.advanceTimersByTimeAsync(1);
    await el.updateComplete;
    expect(el.open).toBe(false);
    expect(dismissed).toEqual([expect.objectContaining({ id: 'sync', message: '新内容', reason: 'timeout' })]);
  });

  it('hide(id) 只关闭指定条，hide() 关闭全部', async () => {
    const el = await mount();
    const reasons: string[] = [];
    el.addEventListener('dismiss', (event) => reasons.push((event as CustomEvent<MaiToastDismissDetail>).detail.reason));
    const first = el.show('a', 0);
    el.show('b', 0);
    await el.updateComplete;
    expect(el.hide(first)).toBe(true);
    await el.updateComplete;
    expect(texts(el)).toEqual(['b']);
    expect(el.open).toBe(true);
    expect(el.hide('missing')).toBe(false);
    expect(el.hide()).toBe(true);
    await el.updateComplete;
    expect(el.open).toBe(false);
    expect(reasons).toEqual(['api', 'api']);
  });

  it('duration 0 / 负数 / Infinity 常驻，NaN 与非法值回退宿主默认', async () => {
    const el = await mount();
    el.show('zero', 0);
    el.show('negative', -100);
    el.show('infinity', Infinity);
    await el.updateComplete;
    await vi.advanceTimersByTimeAsync(60_000);
    await el.updateComplete;
    expect(texts(el)).toEqual(['zero', 'negative', 'infinity']);
    el.hide();
    await el.updateComplete;

    el.show('nan', Number.NaN);
    el.show('string', '500' as unknown as number);
    await el.updateComplete;
    await vi.advanceTimersByTimeAsync(1599);
    await el.updateComplete;
    expect(texts(el)).toEqual(['nan', 'string']);
    await vi.advanceTimersByTimeAsync(1);
    await el.updateComplete;
    expect(el.open).toBe(false);
  });

  it('宿主 duration 作为默认值，单条 duration 可覆盖', async () => {
    const el = await mount({ duration: 1000 });
    el.show('宿主默认');
    await el.updateComplete;
    await vi.advanceTimersByTimeAsync(999);
    expect(el.open).toBe(true);
    await vi.advanceTimersByTimeAsync(1);
    await el.updateComplete;
    expect(el.open).toBe(false);

    el.show('单条覆盖', 300);
    await el.updateComplete;
    await vi.advanceTimersByTimeAsync(300);
    await el.updateComplete;
    expect(el.open).toBe(false);
  });

  it('空文案且无 content 时不创建提示', async () => {
    const el = await mount();
    expect(el.show('')).toBe('');
    expect(el.show(null as unknown as string)).toBe('');
    expect(el.show('   ')).toBe('');
    await el.updateComplete;
    expect(panels(el)).toHaveLength(0);
    expect(el.open).toBe(false);
  });

  it('message 直接赋值更新最新一条，不新增条目', async () => {
    const el = await mount();
    el.show('a', 0);
    el.show('b', 0);
    await el.updateComplete;
    el.message = 'B2';
    await el.updateComplete;
    expect(texts(el)).toEqual(['a', 'B2']);
    expect(panels(el)).toHaveLength(2);
  });

  it('open=false 关闭全部，open=true 用 message 弹出', async () => {
    const el = await mount();
    const openChanges: boolean[] = [];
    const dismisses: MaiToastDismissDetail[] = [];
    el.addEventListener('open-change', (event) => openChanges.push((event as CustomEvent<{ open: boolean }>).detail.open));
    el.addEventListener('dismiss', (event) =>
      dismisses.push((event as CustomEvent<MaiToastDismissDetail>).detail),
    );
    el.show('a', 0);
    el.show('b', 0);
    await el.updateComplete;
    el.open = false;
    await el.updateComplete;
    expect(panels(el)).toHaveLength(0);
    expect(dismisses.map((item) => item.reason)).toEqual(['api', 'api']);
    expect(openChanges).toEqual([true, false]);

    el.message = '属性驱动';
    el.duration = 500;
    el.open = true;
    await el.updateComplete;
    expect(texts(el)).toEqual(['属性驱动']);
    expect(el.open).toBe(true);
    await vi.advanceTimersByTimeAsync(500);
    await el.updateComplete;
    expect(el.open).toBe(false);
    expect(openChanges).toEqual([true, false, true, false]);
  });

  it('属性驱动 open=true 但 message 为空时回落到关闭且不报错', async () => {
    const el = await mount();
    const changes: boolean[] = [];
    el.addEventListener('open-change', (event) => changes.push((event as CustomEvent<{ open: boolean }>).detail.open));
    el.open = true;
    await el.updateComplete;
    expect(el.open).toBe(false);
    expect(panels(el)).toHaveLength(0);
    expect(changes).toEqual([]);
  });

  it('max-visible 超出淘汰最早一条，调小上限立即收敛，非法值回退 3', async () => {
    const el = await mount({ maxVisible: 2 });
    const dismissed: MaiToastDismissDetail[] = [];
    el.addEventListener('dismiss', (event) => dismissed.push((event as CustomEvent<MaiToastDismissDetail>).detail));
    el.show('a', 0);
    el.show('b', 0);
    el.show('c', 0);
    await el.updateComplete;
    expect(texts(el)).toEqual(['b', 'c']);
    expect(dismissed).toEqual([expect.objectContaining({ message: 'a', reason: 'overflow' })]);
    expect(el.open).toBe(true);
    expect(el.message).toBe('c');

    el.maxVisible = 1;
    await el.updateComplete;
    expect(texts(el)).toEqual(['c']);
    expect(dismissed[1]).toMatchObject({ message: 'b', reason: 'overflow' });

    el.maxVisible = 0;
    await el.updateComplete;
    expect(el.maxVisible).toBe(3);
    el.maxVisible = Number.NaN;
    await el.updateComplete;
    expect(el.maxVisible).toBe(3);
  });

  it('position / type 合法值生效，非法值回退；error 使用 alert', async () => {
    const el = await mount();
    el.show('默认', { duration: 0 });
    await el.updateComplete;
    expect(panels(el)[0]!.getAttribute('role')).toBe('status');
    expect(panels(el)[0]!.getAttribute('aria-live')).toBe('polite');

    el.show('出错', { duration: 0, type: 'error' });
    await el.updateComplete;
    expect(panels(el)[1]!.dataset.type).toBe('error');
    expect(panels(el)[1]!.getAttribute('role')).toBe('alert');
    expect(panels(el)[1]!.getAttribute('aria-live')).toBe('assertive');
    expect(panels(el)[1]!.className).toContain('mai-toast__panel');

    el.position = 'top-left';
    el.type = 'success';
    await el.updateComplete;
    expect(el.getAttribute('position')).toBe('top-left');
    expect(el.getAttribute('type')).toBe('success');
    expect(el.querySelector('.mai-toast__region')?.getAttribute('role')).toBe('region');

    el.position = 'center' as never;
    el.type = 'fatal' as never;
    await el.updateComplete;
    expect(el.position).toBe('bottom-center');
    expect(el.type).toBe('neutral');
  });

  it('宿主 type 默认应用于新条，单条 type 可覆盖', async () => {
    const el = await mount({ type: 'warning' });
    el.show('宿主类型', 0);
    el.show('单条成功', { duration: 0, type: 'success' });
    el.show('单条 info', { duration: 0, type: 'info' });
    await el.updateComplete;
    expect(panels(el).map((panel) => panel.dataset.type)).toEqual(['warning', 'success', 'info']);
  });

  it('多个实例互不干扰', async () => {
    const a = await mount();
    const b = await mount();
    const dismissedA: string[] = [];
    const dismissedB: string[] = [];
    a.addEventListener('dismiss', (event) => dismissedA.push((event as CustomEvent<MaiToastDismissDetail>).detail.message));
    b.addEventListener('dismiss', (event) => dismissedB.push((event as CustomEvent<MaiToastDismissDetail>).detail.message));
    a.show('A1', 1000);
    b.show('B1', 500);
    await a.updateComplete;
    await b.updateComplete;
    await vi.advanceTimersByTimeAsync(500);
    await a.updateComplete;
    await b.updateComplete;
    expect(a.open).toBe(true);
    expect(b.open).toBe(false);
    expect(dismissedA).toEqual([]);
    expect(dismissedB).toEqual(['B1']);
    a.show('A2', 0);
    await a.updateComplete;
    a.hide();
    await a.updateComplete;
    expect(a.open).toBe(false);
    b.show('B2', 0);
    await b.updateComplete;
    expect(b.open).toBe(true);
  });

  it('宿主断开时暂停计时，重连后从剩余时间继续且不丢条目', async () => {
    const el = await mount();
    const dismissed: MaiToastDismissDetail[] = [];
    el.addEventListener('dismiss', (event) => dismissed.push((event as CustomEvent<MaiToastDismissDetail>).detail));
    el.show('重连', 1000);
    await el.updateComplete;
    await vi.advanceTimersByTimeAsync(400);
    el.remove();
    await vi.advanceTimersByTimeAsync(5000);
    expect(dismissed).toHaveLength(0);
    expect(el.open).toBe(true);
    document.body.append(el);
    await el.updateComplete;
    await vi.advanceTimersByTimeAsync(599);
    expect(el.open).toBe(true);
    await vi.advanceTimersByTimeAsync(1);
    await el.updateComplete;
    expect(el.open).toBe(false);
    expect(dismissed).toEqual([expect.objectContaining({ reason: 'timeout' })]);
  });

  it('快速 hide 后重新 show 同文案，旧 timer 不会误关新提示', async () => {
    const el = await mount();
    const reasons: string[] = [];
    el.addEventListener('dismiss', (event) => reasons.push((event as CustomEvent<MaiToastDismissDetail>).detail.reason));
    el.show('同文案', 500);
    await el.updateComplete;
    el.hide();
    el.show('同文案', 5000);
    await el.updateComplete;
    await vi.advanceTimersByTimeAsync(500);
    await el.updateComplete;
    expect(el.open).toBe(true);
    expect(panels(el)).toHaveLength(1);
    await vi.advanceTimersByTimeAsync(4499);
    await el.updateComplete;
    expect(el.open).toBe(true);
    await vi.advanceTimersByTimeAsync(1);
    await el.updateComplete;
    expect(el.open).toBe(false);
    expect(reasons).toEqual(['api', 'timeout']);
  });

  it('action 点击派发 action 事件并默认关闭；preventDefault 时保持打开', async () => {
    const el = await mount();
    const actions: MaiToastActionDetail[] = [];
    const dismissed: MaiToastDismissDetail[] = [];
    const onAction = (event: Event) => actions.push((event as CustomEvent<MaiToastActionDetail>).detail);
    el.addEventListener('action', onAction);
    el.addEventListener('dismiss', (event) => dismissed.push((event as CustomEvent<MaiToastDismissDetail>).detail));

    const id = el.show('已删除', { duration: 0, action: { label: '撤销', value: 'undo' } });
    await el.updateComplete;
    panels(el)[0]!.querySelector<HTMLButtonElement>('.mai-toast__action')!.click();
    await el.updateComplete;
    expect(actions).toEqual([{ id, message: '已删除', action: { label: '撤销', value: 'undo' } }]);
    expect(dismissed).toEqual([expect.objectContaining({ id, message: '已删除', reason: 'action' })]);
    expect(el.open).toBe(false);

    el.addEventListener('action', (event) => event.preventDefault());
    el.show('保留', { duration: 0, action: '重试' });
    await el.updateComplete;
    panels(el)[0]!.querySelector<HTMLButtonElement>('.mai-toast__action')!.click();
    await el.updateComplete;
    expect(actions[1]!.action.label).toBe('重试');
    expect(actions[1]!.action.value).toBeUndefined();
    expect(el.open).toBe(true);
    expect(dismissed).toHaveLength(1);
    el.hide();
  });

  it('closable 支持宿主默认与单条覆盖，关闭按钮带本地化 aria-label', async () => {
    const el = await mount({ closable: true });
    const dismissed: MaiToastDismissDetail[] = [];
    el.addEventListener('dismiss', (event) => dismissed.push((event as CustomEvent<MaiToastDismissDetail>).detail));
    el.show('可关闭', 0);
    await el.updateComplete;
    const region = el.querySelector('.mai-toast__region')!;
    const close = panels(el)[0]!.querySelector<HTMLButtonElement>('.mai-toast__close')!;
    expect(region.getAttribute('aria-label')).toBe('通知');
    expect(close.getAttribute('aria-label')).toBe('关闭提示');

    setLocale('en-US');
    await el.updateComplete;
    expect(region.getAttribute('aria-label')).toBe('Notifications');
    expect(panels(el)[0]!.querySelector<HTMLButtonElement>('.mai-toast__close')!.getAttribute('aria-label')).toBe(
      'Dismiss notification',
    );

    el.show('不显示关闭钮', { duration: 0, closable: false });
    await el.updateComplete;
    expect(panels(el)[1]!.querySelector('.mai-toast__close')).toBeNull();

    panels(el)[0]!.querySelector<HTMLButtonElement>('.mai-toast__close')!.click();
    await el.updateComplete;
    expect(dismissed).toEqual([expect.objectContaining({ message: '可关闭', reason: 'close' })]);
    expect(texts(el)).toEqual(['不显示关闭钮']);
  });

  it('悬停暂停计时，移出后从剩余时间继续', async () => {
    const el = await mount();
    el.show('悬停', 1000);
    await el.updateComplete;
    await vi.advanceTimersByTimeAsync(400);
    const panel = panels(el)[0]!;
    panel.dispatchEvent(new Event('pointerenter'));
    await vi.advanceTimersByTimeAsync(5000);
    expect(el.open).toBe(true);
    panel.dispatchEvent(new Event('pointerleave'));
    await vi.advanceTimersByTimeAsync(599);
    expect(el.open).toBe(true);
    await vi.advanceTimersByTimeAsync(1);
    await el.updateComplete;
    expect(el.open).toBe(false);
  });

  it('聚焦暂停计时，失焦后继续；Escape 关闭当前提示并归还焦点', async () => {
    const el = await mount();
    const dismissed: MaiToastDismissDetail[] = [];
    el.addEventListener('dismiss', (event) => dismissed.push((event as CustomEvent<MaiToastDismissDetail>).detail));
    const trigger = document.createElement('button');
    trigger.textContent = 'trigger';
    document.body.append(trigger);

    el.show('聚焦', { duration: 1000, action: '撤销' });
    await el.updateComplete;
    await vi.advanceTimersByTimeAsync(400);
    const action = panels(el)[0]!.querySelector<HTMLButtonElement>('.mai-toast__action')!;
    action.focus();
    action.dispatchEvent(new FocusEvent('focusin', { bubbles: true, relatedTarget: trigger }));
    await vi.advanceTimersByTimeAsync(5000);
    expect(el.open).toBe(true);
    action.dispatchEvent(new FocusEvent('focusout', { bubbles: true, relatedTarget: null }));
    await vi.advanceTimersByTimeAsync(599);
    expect(el.open).toBe(true);
    action.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    await el.updateComplete;
    expect(el.open).toBe(false);
    expect(dismissed).toEqual([expect.objectContaining({ reason: 'close' })]);
    expect(document.activeElement).toBe(trigger);
  });

  it('页面隐藏时暂停计时，重新可见后继续；隐藏期间 show 不启动计时', async () => {
    let hidden = false;
    Object.defineProperty(document, 'hidden', { configurable: true, get: () => hidden });
    const el = await mount();
    el.show('可见计时', 1000);
    await el.updateComplete;
    await vi.advanceTimersByTimeAsync(400);

    hidden = true;
    document.dispatchEvent(new Event('visibilitychange'));
    await vi.advanceTimersByTimeAsync(5000);
    expect(el.open).toBe(true);
    hidden = false;
    document.dispatchEvent(new Event('visibilitychange'));
    await vi.advanceTimersByTimeAsync(599);
    expect(el.open).toBe(true);
    await vi.advanceTimersByTimeAsync(1);
    await el.updateComplete;
    expect(el.open).toBe(false);

    hidden = true;
    document.dispatchEvent(new Event('visibilitychange'));
    el.show('隐藏中弹出', 1000);
    await el.updateComplete;
    await vi.advanceTimersByTimeAsync(5000);
    expect(el.open).toBe(true);
    hidden = false;
    document.dispatchEvent(new Event('visibilitychange'));
    await vi.advanceTimersByTimeAsync(1000);
    await el.updateComplete;
    expect(el.open).toBe(false);
  });

  it('content 支持传入 Node，空文案可更新同一 id，自定义控件可键盘关闭', async () => {
    const el = await mount();
    const content = document.createElement('div');
    content.innerHTML = '<strong>富内容</strong><button type="button" class="inner">详情</button>';
    el.show('', { id: 'rich', content, duration: 0 });
    await el.updateComplete;
    expect(panels(el)).toHaveLength(1);
    expect(panels(el)[0]!.querySelector('.mai-toast__content')!.contains(content)).toBe(true);
    expect(panels(el)[0]!.textContent).toContain('富内容');
    expect(el.message).toBe('');

    const next = document.createElement('span');
    next.textContent = '替换后的富内容';
    el.show('更新', { id: 'rich', content: next, duration: 0 });
    await el.updateComplete;
    expect(panels(el)).toHaveLength(1);
    expect(content.isConnected).toBe(false);
    expect(panels(el)[0]!.querySelector('.mai-toast__content')!.contains(next)).toBe(true);
    expect(el.message).toBe('更新');

    next.innerHTML = '<button type="button" class="inner">详情</button>';
    const button = next.querySelector<HTMLButtonElement>('button')!;
    button.focus();
    button.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    await el.updateComplete;
    expect(el.open).toBe(false);
    expect(panels(el)).toHaveLength(0);
  });

  it('事件 detail 包含 id / message / action，dismiss 仅触发一次', async () => {
    const el = await mount();
    const dismisses: MaiToastDismissDetail[] = [];
    el.addEventListener('dismiss', (event) => dismisses.push((event as CustomEvent<MaiToastDismissDetail>).detail));
    const id = el.show('只触发一次', { duration: 100, action: '好的', closable: true });
    await el.updateComplete;
    await vi.advanceTimersByTimeAsync(100);
    await el.updateComplete;
    await vi.advanceTimersByTimeAsync(10_000);
    await el.updateComplete;
    expect(dismisses).toEqual([{ id, message: '只触发一次', reason: 'timeout' }]);
  });

  it('open-change 仅在开闭状态切换时触发', async () => {
    const el = await mount();
    const changes: boolean[] = [];
    el.addEventListener('open-change', (event) => changes.push((event as CustomEvent<{ open: boolean }>).detail.open));
    const a = el.show('a', 0);
    const b = el.show('b', 0);
    await el.updateComplete;
    el.hide(a);
    await el.updateComplete;
    expect(changes).toEqual([true]);
    el.hide(b);
    await el.updateComplete;
    expect(changes).toEqual([true, false]);
    el.show('c', 0);
    await el.updateComplete;
    el.open = false;
    await el.updateComplete;
    expect(changes).toEqual([true, false, true, false]);
  });
});
