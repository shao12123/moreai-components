import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { MaiToast } from './mai-toast';

describe('mai-toast', () => {
  beforeEach(() => {
    document.body.innerHTML = '';
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('show 打开并在时长后关闭', async () => {
    const el = document.createElement('mai-toast') as MaiToast;
    document.body.append(el);
    await el.updateComplete;
    el.show('收藏成功', 1000);
    await el.updateComplete;
    expect(el.open).toBe(true);
    expect(el.message).toBe('收藏成功');
    expect(el.querySelector('.mai-toast__panel')?.textContent).toBe('收藏成功');
    vi.advanceTimersByTime(1000);
    await el.updateComplete;
    expect(el.open).toBe(false);
  });

  it('hide 立即关闭', async () => {
    const el = document.createElement('mai-toast') as MaiToast;
    document.body.append(el);
    el.show('x', 5000);
    await el.updateComplete;
    el.hide();
    await el.updateComplete;
    expect(el.open).toBe(false);
  });
});
