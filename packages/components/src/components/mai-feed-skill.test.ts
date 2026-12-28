import { beforeEach, describe, expect, it } from 'vitest';
import type { MaiFeedSkill } from './mai-feed-skill';
import './mai-feed-skill';

function make(patch: Partial<MaiFeedSkill> = {}): MaiFeedSkill {
  const el = document.createElement('mai-feed-skill') as MaiFeedSkill;
  el.id = 'pdf';
  Object.assign(
    el,
    {
      heading: 'PDF 处理',
      description: '合并、拆分、压缩与转换 PDF。',
      mark: 'PDF',
    },
    patch,
  );
  document.body.append(el);
  return el;
}

describe('mai-feed-skill', () => {
  beforeEach(() => {
    document.body.innerHTML = '';
  });

  it('未安装：安装按钮发 install，并带可读的 aria-label', async () => {
    const el = make();
    await el.updateComplete;
    const btn = el.querySelector<HTMLButtonElement>('.mai-feed-actionbtn--text');
    expect(btn?.getAttribute('aria-label')).toBe('安装 PDF 处理');
    expect(btn?.textContent).toContain('安装');
    let installs = 0;
    el.addEventListener('install', () => {
      installs += 1;
    });
    btn?.click();
    expect(installs).toBe(1);
    expect(el.state).toBe('available');
  });

  it('安装中：显示进度，再点是取消发 cancel', async () => {
    const el = make({ state: 'installing' });
    await el.updateComplete;
    const btn = el.querySelector<HTMLButtonElement>('.mai-feed-skill__installing');
    expect(btn?.textContent).toContain('安装中');
    expect(btn?.querySelector('.is-spinning')).not.toBeNull();
    let cancels = 0;
    el.addEventListener('cancel', () => {
      cancels += 1;
    });
    btn?.click();
    expect(cancels).toBe(1);
    expect(el.querySelector('.mai-feed-skill__pin')).toBeNull();
  });

  it('已安装：绿点 + 聊天 + 启用开关 + 置顶', async () => {
    const el = make({ state: 'installed', pinnable: true });
    await el.updateComplete;
    expect(el.querySelector('.mai-feed-skill__dot')?.getAttribute('aria-label')).toBe('已安装');
    expect(el.querySelector('.mai-feed-skill__pin')?.getAttribute('aria-pressed')).toBe('false');
    expect(el.querySelector<HTMLButtonElement>('.mai-feed-actionbtn:not(.mai-feed-skill__pin)')?.getAttribute('aria-label')).toBe(
      '使用 PDF 处理 聊天',
    );
    const sw = el.querySelector<HTMLButtonElement>('.mai-feed-switch');
    expect(sw?.getAttribute('role')).toBe('switch');
    expect(sw?.getAttribute('aria-checked')).toBe('true');

    let toggled: boolean | undefined;
    el.addEventListener('toggle', ((event: CustomEvent) => {
      toggled = event.detail.enabled;
    }) as EventListener);
    sw?.click();
    expect(toggled).toBe(false);
    expect(el.state).toBe('installed');

    let chat = 0;
    el.addEventListener('chat', () => {
      chat += 1;
    });
    el.querySelector<HTMLButtonElement>('.mai-feed-actionbtn:not(.mai-feed-skill__pin)')?.click();
    expect(chat).toBe(1);

    let pinned: boolean | undefined;
    el.addEventListener('pin', ((event: CustomEvent) => {
      pinned = event.detail.pinned;
    }) as EventListener);
    el.querySelector<HTMLButtonElement>('.mai-feed-skill__pin')?.click();
    expect(pinned).toBe(true);
    expect(el.pinned).toBe(false);
  });

  it('停用：开关为关、整卡 disabled 态但不丢入口', async () => {
    const el = make({ state: 'disabled', pinned: true, selected: true });
    await el.updateComplete;
    expect(el.querySelector('.mai-feed-skill__dot')).not.toBeNull();
    expect(el.querySelector('.mai-feed-switch')?.getAttribute('aria-checked')).toBe('false');
    let toggled: boolean | undefined;
    el.addEventListener('toggle', ((event: CustomEvent) => {
      toggled = event.detail.enabled;
    }) as EventListener);
    el.querySelector<HTMLButtonElement>('.mai-feed-switch')?.click();
    expect(toggled).toBe(true);
  });

  it('选择模式：勾选框可读、整卡发 select、隐藏动作区', async () => {
    const el = make({ selectable: true, selected: false });
    await el.updateComplete;
    expect(el.querySelector('.mai-feed-skill__check')).not.toBeNull();
    expect(el.querySelector('.mai-feed-skill__actions')).toBeNull();
    expect(el.querySelector('.mai-feed-skill__main')?.getAttribute('aria-pressed')).toBe('false');
    expect(el.querySelector('.mai-feed-skill__main')?.getAttribute('aria-label')).toBe('选择 PDF 处理');
    let selected: boolean | undefined;
    el.addEventListener('select', ((event: CustomEvent) => {
      selected = event.detail.selected;
    }) as EventListener);
    el.querySelector<HTMLButtonElement>('.mai-feed-skill__main')?.click();
    expect(selected).toBe(true);

    el.selected = true;
    await el.updateComplete;
    expect(el.querySelector('.mai-feed-skill__check')?.classList.contains('is-checked')).toBe(true);
    expect(el.querySelector('.mai-feed-skill__main')?.getAttribute('aria-pressed')).toBe('true');
  });

  it('非法 state 回落 available，品牌图缺失走 mark', async () => {
    const el = make({ state: 'bogus' as MaiFeedSkill['state'] });
    await el.updateComplete;
    expect(el.state).toBe('available');
    expect(el.querySelector('.mai-feed-icon--mark')?.textContent?.trim()).toBe('PDF');
  });
});
