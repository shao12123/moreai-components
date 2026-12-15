import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { MaiErrorCard } from './mai-error-card';

function make(attrs: Record<string, string> = {}): MaiErrorCard {
  const el = document.createElement('mai-error-card') as MaiErrorCard;
  for (const [key, value] of Object.entries(attrs)) el.setAttribute(key, value);
  document.body.append(el);
  return el;
}

describe('mai-error-card', () => {
  beforeEach(() => {
    document.body.innerHTML = '';
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('failed：错误 tone + 重试 + 关闭', async () => {
    const el = make({ state: 'failed', message: '生成失败，请重试。' });
    await el.updateComplete;
    expect(el.querySelector('.net-card.failed')).toBeTruthy();
    expect(el.querySelector('.net-main span')?.textContent?.trim()).toBe('生成失败，请重试。');
    expect(el.querySelector('.act-primary')?.textContent?.trim()).toBe('重试');
    expect(el.querySelector('.net-x')).toBeTruthy();
  });

  it('reconnecting：可跟 status，仍有重试', async () => {
    const el = make({
      state: 'reconnecting',
      message: '正在恢复…',
      status: '第 2 / 5 次重连',
    });
    await el.updateComplete;
    expect(el.querySelector('.net-card.failed')).toBeNull();
    expect(el.querySelector('.net-card.recovered')).toBeNull();
    expect(el.querySelector('.net-status')?.textContent?.trim()).toBe('第 2 / 5 次重连');
    expect(el.querySelector('.act-primary')).toBeTruthy();
  });

  it('recovered：绿勾、无重试，约 1s 后 dismiss', async () => {
    const el = make({ state: 'recovered', message: '网络已恢复' });
    await el.updateComplete;
    expect(el.querySelector('.net-card.recovered')).toBeTruthy();
    expect(el.querySelector('.act-primary')).toBeNull();

    const onDismiss = vi.fn();
    el.addEventListener('dismiss', onDismiss);
    vi.advanceTimersByTime(1000);
    await el.updateComplete;
    expect(onDismiss).toHaveBeenCalledTimes(1);
    expect(el.open).toBe(false);
    expect(el.querySelector('.net-wrap')).toBeNull();
  });

  it('点重试派发 retry', async () => {
    const el = make({ message: '失败' });
    await el.updateComplete;
    const onRetry = vi.fn();
    el.addEventListener('retry', onRetry);
    el.querySelector('.act-primary')?.dispatchEvent(new MouseEvent('click', { bubbles: true }));
    expect(onRetry).toHaveBeenCalledTimes(1);
  });

  it('点 × 派发 dismiss 并关卡；preventDefault 可拦住', async () => {
    const el = make({ message: '失败' });
    await el.updateComplete;
    el.addEventListener('dismiss', (e) => e.preventDefault());
    el.querySelector('.net-x')?.dispatchEvent(new MouseEvent('click', { bubbles: true }));
    await el.updateComplete;
    expect(el.open).toBe(true);
    expect(el.querySelector('.net-wrap')).toBeTruthy();

    const el2 = make({ message: '失败2' });
    await el2.updateComplete;
    el2.querySelector('.net-x')?.dispatchEvent(new MouseEvent('click', { bubbles: true }));
    await el2.updateComplete;
    expect(el2.open).toBe(false);
  });
});
