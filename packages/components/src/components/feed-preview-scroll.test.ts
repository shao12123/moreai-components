import { afterEach, describe, expect, it, vi } from 'vitest';
import { documentPreviewZoom, playFeedPreviewScroll } from './feed-preview-scroll';

function fixture(complete = true, distance = 700) {
  const scroller = document.createElement('div');
  scroller.innerHTML = '<div style="opacity:0"><img></div>';
  document.body.append(scroller);
  const strip = scroller.firstElementChild as HTMLElement;
  const image = strip.querySelector('img')!;
  Object.defineProperties(scroller, { scrollHeight: { value: 500 + distance }, clientHeight: { value: 500 } });
  Object.defineProperties(image, { complete: { value: complete }, naturalWidth: { value: 800 }, naturalHeight: { value: 1600 }, clientWidth: { value: 800 } });
  image.decode = vi.fn().mockResolvedValue(undefined);
  let progress = 0;
  const cancel = vi.fn();
  const animation = { effect: { getComputedTiming: () => ({ progress }) }, cancel, onfinish: null as (() => void) | null };
  const animate = vi.fn(() => animation as unknown as Animation);
  strip.animate = animate;
  vi.spyOn(window, 'matchMedia').mockReturnValue({ matches: false } as MediaQueryList);
  return { scroller, strip, image, animation, animate, cancel, progress: (value: number) => { progress = value; } };
}
async function flush() { for (let i = 0; i < 6; i++) await Promise.resolve(); }
afterEach(() => { document.body.replaceChildren(); vi.restoreAllMocks(); });

describe('灵感文档和数据详情自动滚动', () => {
  it('数据报告解码后缓入缓出滚到底，完成后留在底部', async () => {
    const f = fixture();
    playFeedPreviewScroll(f.scroller, 'wide'); await flush();
    expect(f.animate).toHaveBeenCalledWith([
      { transform: 'translate3d(0,0,0)' }, { transform: 'translate3d(0,-700px,0)' },
    ], { duration: 8000, easing: 'ease-in-out', fill: 'forwards' });
    expect(f.image.style.width).toBe('100%');
    f.animation.onfinish?.();
    expect(f.scroller.scrollTop).toBe(700);
    expect(f.cancel).toHaveBeenCalled();
  });
  it.each(['document', 'wide'] as const)('%s 恢复慢起步后加速，短页不闪过、长页不拖延', async layout => {
    for (const [distance, duration] of [[10, 8000], [1200, 12000], [8000, 16000]]) {
      const f = fixture(true, distance);
      const playback = playFeedPreviewScroll(f.scroller, layout); await flush();
      expect(f.animate).toHaveBeenCalledWith([
        { transform: 'translate3d(0,0,0)' }, { transform: `translate3d(0,${-distance}px,0)` },
      ], { duration, easing: 'ease-in-out', fill: 'forwards' });
      playback.stop();
    }
  });
  it('用户滚动接管当前进度，不跳回顶部', async () => {
    const f = fixture();
    const playback = playFeedPreviewScroll(f.scroller, 'wide'); await flush();
    f.progress(0.4); playback.settle();
    expect(f.scroller.scrollTop).toBe(280);
    expect(f.cancel).toHaveBeenCalledTimes(1);
    playback.settle();
    expect(f.cancel).toHaveBeenCalledTimes(1);
  });
  it('图片未加载时接管仍展示后续内容，但不再自动滚动', async () => {
    const f = fixture(false);
    const playback = playFeedPreviewScroll(f.scroller, 'document');
    playback.settle();
    f.image.dispatchEvent(new Event('load')); await flush();
    expect(f.strip.style.opacity).toBe('1');
    expect(f.animate).not.toHaveBeenCalled();
  });
  it('关闭后取消等待，不会在图片晚到时重新启动', async () => {
    const f = fixture(false);
    const playback = playFeedPreviewScroll(f.scroller, 'wide');
    playback.stop(); f.image.dispatchEvent(new Event('load')); await flush();
    expect(f.animate).not.toHaveBeenCalled();
  });
  it('减少动态效果时不启动动画，直接保持到底部', async () => {
    const f = fixture();
    vi.mocked(window.matchMedia).mockReturnValue({ matches: true } as MediaQueryList);
    playFeedPreviewScroll(f.scroller, 'wide'); await flush();
    expect(f.animate).not.toHaveBeenCalled();
    expect(f.scroller.scrollTop).toBe(700);
  });
  it('仅装裱横图中的文档裁边，真实竖页保持原比例', () => {
    expect(documentPreviewZoom(800, 1400)).toBe(1);
    expect(documentPreviewZoom(1600, 900)).toBeCloseTo(2.514, 3);
    expect(documentPreviewZoom(4000, 500)).toBe(2.7);
  });
});
