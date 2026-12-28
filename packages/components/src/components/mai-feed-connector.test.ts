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

  it('未连接：只有 24px 加号按钮，发 connect；点主内容发 activate', async () => {
    const el = make();
    await el.updateComplete;
    const connects = count(el, 'connect');
    const activates = count(el, 'activate');
    const btn = el.querySelector<HTMLButtonElement>('.mai-feed-connector__add');
    expect(btn?.getAttribute('aria-label')).toBe('连接');
    expect(btn?.getAttribute('title')).toBe('连接');
    expect(btn?.textContent?.trim()).toBe('');
    expect(btn?.querySelector('mai-icon')?.getAttribute('name')).toBe('jia');
    btn?.click();
    expect(connects()).toBe(1);
    expect(activates()).toBe(0);
    el.querySelector<HTMLButtonElement>('.mai-feed-connector__main')?.click();
    expect(activates()).toBe(1);
    expect(el.querySelector('.mai-feed-connector__title')?.textContent?.trim()).toBe('GitHub');
  });

  it('连接中 / 授权中：脉冲点 + 取消按钮，没有文字状态大按钮', async () => {
    const el = make({ state: 'connecting' });
    await el.updateComplete;
    const cancels = count(el, 'cancel');
    const pending = el.querySelector('.mai-feed-connector__pending');
    expect(pending?.hasAttribute('data-feed-connecting')).toBe(true);
    expect(pending?.querySelector('.mai-feed-connector__pulse')).not.toBeNull();
    expect(pending?.querySelector('.mai-feed-connector__cancel-spin')).not.toBeNull();
    expect(pending?.querySelector('.mai-feed-connector__cancel-x')).not.toBeNull();
    const status = el.querySelector<HTMLElement>('.mai-feed-connector__pendingstatus');
    expect(status?.getAttribute('aria-label')).toBe('连接中');
    expect(pending?.textContent?.trim()).toBe('');
    el.querySelector<HTMLButtonElement>('.mai-feed-connector__cancel')?.click();
    expect(cancels()).toBe(1);
    expect(el.querySelector('.mai-feed-connector__status')).toBeNull();
    expect(el.querySelector('.mai-feed-connector__chat')).toBeNull();
    expect(el.querySelector('.mai-feed-connector__reconnect')).toBeNull();

    el.state = 'authorizing';
    await el.updateComplete;
    expect(el.querySelector('.mai-feed-connector__pendingstatus')?.getAttribute('aria-label')).toBe(
      '授权中',
    );
    expect(el.querySelector('.mai-feed-connector__pending')).not.toBeNull();
  });

  it('cancellable=false：pending 只保留禁用的 loading 加号，不自造文字态', async () => {
    const el = make({ state: 'authorizing', cancellable: false });
    await el.updateComplete;
    const btn = el.querySelector<HTMLButtonElement>('.mai-feed-connector__add');
    expect(btn?.disabled).toBe(true);
    expect(btn?.getAttribute('aria-busy')).toBe('true');
    expect(btn?.querySelector('.is-spinning')?.getAttribute('name')).toBe('jiazai');
    expect(el.querySelector('.mai-feed-connector__cancel')).toBeNull();
    expect(el.textContent).not.toContain('授权中');
  });

  it('已连接：状态点看详情、聊天、状态颜色与可自定义状态文案', async () => {
    const el = make({ state: 'connected', statusLabel: 'GitHub 已授权 read:repo' });
    await el.updateComplete;
    const dot = el.querySelector<HTMLButtonElement>('.mai-feed-connector__status');
    expect(dot?.getAttribute('aria-label')).toBe('GitHub 已授权 read:repo');
    expect(dot?.getAttribute('title')).toBe('GitHub 已授权 read:repo');
    expect(dot?.getAttribute('data-connector-status')).toBe('saved');
    expect(dot?.querySelector('.mai-feed-statusdot')?.classList.contains('is-default')).toBe(true);

    const statuses = count(el, 'status');
    const chats = count(el, 'chat');
    dot?.click();
    expect(statuses()).toBe(1);
    el.querySelector<HTMLButtonElement>('.mai-feed-connector__chat')?.click();
    expect(chats()).toBe(1);
    expect(el.querySelector('.mai-feed-connector__chat mai-icon')?.getAttribute('name')).toBe(
      'jiantouyoushangxiao',
    );

    el.status = 'passed';
    el.statusLabel = '';
    await el.updateComplete;
    const passed = el.querySelector<HTMLButtonElement>('.mai-feed-connector__status');
    expect(passed?.getAttribute('data-connector-status')).toBe('passed');
    expect(passed?.getAttribute('aria-label')).toBe('检测已通过');
    expect(passed?.querySelector('.mai-feed-statusdot')?.classList.contains('is-passed')).toBe(true);

    el.status = 'probing';
    await el.updateComplete;
    expect(el.querySelector('.mai-feed-connector__status')?.getAttribute('aria-label')).toBe('检测中');
    expect(el.querySelector('.mai-feed-statusdot.is-pending')).not.toBeNull();

    el.status = 'failed';
    await el.updateComplete;
    expect(el.querySelector('.mai-feed-connector__status')?.getAttribute('aria-label')).toBe('检测失败');
    expect(el.querySelector('.mai-feed-statusdot.is-failed')).not.toBeNull();

    el.status = 'saved';
    el.statusLabel = '';
    el.chatDisabled = true;
    await el.updateComplete;
    expect(el.querySelector('.mai-feed-connector__status')?.getAttribute('aria-label')).toBe('已保存');
    const chat = el.querySelector<HTMLButtonElement>('.mai-feed-connector__chat');
    expect(chat?.disabled).toBe(true);
    const before = chats();
    chat?.click();
    expect(chats()).toBe(before);
  });

  it('connected / failed 的菜单按 hoverOnly 显示', async () => {
    const el = make({ state: 'connected' });
    el.innerHTML = '<button slot="menu" data-action="view">查看详情</button>';
    await el.updateComplete;
    expect(el.querySelector('.mai-feed-connector__actions .mai-feed-menu-anchor--hover')).not.toBeNull();
    el.state = 'failed';
    await el.updateComplete;
    expect(el.querySelector('.mai-feed-connector__actions .mai-feed-menu-anchor--hover')).not.toBeNull();
    expect(el.querySelector('.mai-feed-menu-anchor--hover [data-feed-menu-trigger]')?.getAttribute('aria-label')).toBe('更多操作');
  });

  it('失败可重连（图标按钮）、authExpired 显示重新授权，且不把错误提示当描述', async () => {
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
    const reconnect = el.querySelector<HTMLButtonElement>('.mai-feed-connector__reconnect');
    expect(reconnect?.getAttribute('aria-label')).toBe('重新连接 GitHub');
    expect(reconnect?.getAttribute('title')).toBe('重新连接 GitHub');
    expect(reconnect?.querySelector('mai-icon')?.getAttribute('name')).toBe('shuaxin');
    expect(el.querySelector('.mai-feed-connector__status')).toBeNull();
    expect(el.querySelector('.mai-feed-connector__chat')).toBeNull();
    const reconnects = count(el, 'reconnect');
    reconnect?.click();
    expect(reconnects()).toBe(1);

    el.authExpired = true;
    await el.updateComplete;
    expect(el.querySelector('.mai-feed-connector__reconnect')?.getAttribute('title')).toBe('重新授权');

    el.canConnect = false;
    await el.updateComplete;
    expect(el.querySelector<HTMLButtonElement>('.mai-feed-connector__reconnect')?.disabled).toBe(true);
    reconnect?.click();
    expect(reconnects()).toBe(1);
  });

  it('非法 state 回落 idle，非法 status 回落空，品牌图走 mark 回退', async () => {
    const el = make({ state: 'bogus' as MaiFeedConnector['state'], status: 'bogus' as MaiFeedConnector['status'] });
    await el.updateComplete;
    expect(el.state).toBe('idle');
    expect(el.status).toBe('');
    expect(el.querySelector('.mai-feed-icon--mark')?.textContent?.trim()).toBe('GH');
  });

  it('disabled / canConnect=false：idle 加号禁用，主内容仍可预览', async () => {
    const el = make();
    await el.updateComplete;
    let activates = 0;
    let connects = 0;
    el.addEventListener('activate', () => {
      activates += 1;
    });
    el.addEventListener('connect', () => {
      connects += 1;
    });
    el.disabled = true;
    await el.updateComplete;
    const btn = el.querySelector<HTMLButtonElement>('.mai-feed-connector__add');
    expect(btn?.disabled).toBe(true);
    expect(btn?.getAttribute('aria-disabled')).toBe('true');
    btn?.click();
    expect(connects).toBe(0);
    el.querySelector<HTMLButtonElement>('.mai-feed-connector__main')?.click();
    expect(activates).toBe(1);

    el.disabled = false;
    el.canConnect = false;
    await el.updateComplete;
    const again = el.querySelector<HTMLButtonElement>('.mai-feed-connector__add');
    expect(again?.disabled).toBe(true);
    expect(again?.getAttribute('aria-disabled')).toBe('true');
  });
});
