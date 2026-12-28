import { beforeEach, describe, expect, it } from 'vitest';
import type { MaiFeedConnector } from './mai-feed-connector';
import './mai-feed-connector';

function make(patch: Partial<MaiFeedConnector> = {}): MaiFeedConnector {
  const el = document.createElement('mai-feed-connector') as MaiFeedConnector;
  el.id = 'github';
  Object.assign(
    el,
    {
      heading: 'GitHub',
      description: '读取仓库、Issue 与 PR。',
      mark: 'GH',
    },
    patch,
  );
  document.body.append(el);
  return el;
}

function count(el: Element, name: string): () => number {
  let total = 0;
  el.addEventListener(name, () => {
    total += 1;
  });
  return () => total;
}

describe('mai-feed-connector', () => {
  beforeEach(() => {
    document.body.innerHTML = '';
  });

  it('未连接：连接按钮发 connect，点卡片本体发 activate', async () => {
    const el = make();
    await el.updateComplete;
    const connects = count(el, 'connect');
    const activates = count(el, 'activate');
    const btn = el.querySelector<HTMLButtonElement>('.mai-feed-connector__actions .mai-feed-actionbtn--text');
    expect(btn?.getAttribute('aria-label')).toBe('连接 GitHub');
    btn?.click();
    expect(connects()).toBe(1);
    expect(activates()).toBe(0);
    el.querySelector<HTMLButtonElement>('.mai-feed-connector__main')?.click();
    expect(activates()).toBe(1);
    expect(el.querySelector('.mai-feed-connector__title')?.textContent?.trim()).toBe('GitHub');
  });

  it('连接中可取消，授权中只显示状态', async () => {
    const el = make({ state: 'connecting' });
    await el.updateComplete;
    const cancels = count(el, 'cancel');
    const btn = el.querySelector<HTMLButtonElement>('.mai-feed-connector__connecting');
    expect(btn?.textContent).toContain('连接中');
    btn?.click();
    expect(cancels()).toBe(1);
    expect(el.querySelector('.mai-feed-connector__status')).toBeNull();

    el.state = 'authorizing';
    await el.updateComplete;
    const status = el.querySelector<HTMLButtonElement>('.mai-feed-connector__status--label');
    expect(status?.textContent).toContain('授权中');
    expect(status?.querySelector('.mai-feed-statusdot')?.classList.contains('is-pending')).toBe(true);
    const statuses = count(el, 'status');
    status?.click();
    expect(statuses()).toBe(1);
  });

  it('已连接：状态点看详情、聊天、可自定义状态文案', async () => {
    const el = make({ state: 'connected', statusLabel: 'GitHub 已授权 read:repo' });
    await el.updateComplete;
    const dot = el.querySelector<HTMLButtonElement>('.mai-feed-connector__status');
    expect(dot?.getAttribute('aria-label')).toBe('GitHub 已授权 read:repo');
    expect(dot?.getAttribute('title')).toBe('GitHub 已授权 read:repo');
    expect(dot?.querySelector('.mai-feed-statusdot')?.classList.contains('is-on')).toBe(true);

    const statuses = count(el, 'status');
    const chats = count(el, 'chat');
    dot?.click();
    expect(statuses()).toBe(1);
    el.querySelector<HTMLButtonElement>('.mai-feed-connector__actions .mai-feed-actionbtn')?.click();
    expect(chats()).toBe(1);
  });

  it('失败可重连，且不把错误提示当描述', async () => {
    const el = make({
      state: 'failed',
      error: true,
      notice: '授权已过期，请重新连接后再试；如果仍然失败，请联系管理员。',
    });
    await el.updateComplete;
    expect(el.hasAttribute('error')).toBe(true);
    const notice = el.querySelector('.mai-feed-notice');
    expect(notice?.textContent?.trim()).toContain('授权已过期');
    expect(notice?.getAttribute('title')).toBe('授权已过期，请重新连接后再试；如果仍然失败，请联系管理员。');
    expect(el.querySelector('.mai-feed-connector__desc')).toBeNull();
    const reconnects = count(el, 'reconnect');
    el.querySelector<HTMLButtonElement>('.mai-feed-connector__actions .mai-feed-actionbtn')?.click();
    expect(reconnects()).toBe(1);
  });

  it('非法 state 回落 idle，品牌图走 mark 回退', async () => {
    const el = make({ state: 'bogus' as MaiFeedConnector['state'] });
    await el.updateComplete;
    expect(el.state).toBe('idle');
    expect(el.querySelector('.mai-feed-icon--mark')?.textContent?.trim()).toBe('GH');
  });

  it('disabled 时操作按钮全部禁用', async () => {
    const el = make({ state: 'connected', disabled: true });
    await el.updateComplete;
    el.querySelectorAll<HTMLButtonElement>('button').forEach((btn) => {
      expect(btn.disabled).toBe(true);
    });
  });
});
