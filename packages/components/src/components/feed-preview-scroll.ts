/**
 * 内部文档预览滚动，移植前端 document-scroll-motion / documentPreviewZoom。
 * 图片解码后用内容层位移缓入缓出滚到底；用户接管时把进度折回原生滚动。
 * 不注册公共组件，也不依赖 React 或页面脚本。
 */
export interface FeedPreviewScroll {
  stop(): void;
  settle(): void;
}

export function documentPreviewZoom(width: number, height: number): number {
  if (width <= 0 || height <= 0 || width / height <= 1.08) return 1;
  return Math.min(2.7, Math.max(1, (width / height) * Math.SQRT2));
}

export function playFeedPreviewScroll(scroller: HTMLElement, layout: 'document' | 'wide'): FeedPreviewScroll {
  const strip = scroller.firstElementChild as HTMLElement | null;
  const abort = new AbortController();
  let stopped = false;
  let settled = false;
  let takenOver = false;
  let animation: Animation | null = null;
  let distance = 0;
  const stop = () => {
    stopped = true;
    abort.abort();
    animation?.cancel();
    animation = null;
    if (strip) strip.style.transform = '';
  };
  const settle = () => {
    if (settled) return;
    settled = true;
    takenOver = true;
    const raw = animation?.effect?.getComputedTiming().progress;
    const progress = typeof raw === 'number' && Number.isFinite(raw) ? Math.max(0, Math.min(1, raw)) : 0;
    animation?.cancel();
    animation = null;
    if (strip) strip.style.transform = '';
    if (distance > 0) scroller.scrollTop = distance * progress;
  };
  scroller.scrollTop = 0;
  void (async () => {
    if (!strip) return;
    const images = Array.from(strip.querySelectorAll('img'));
    await Promise.all(images.map(async image => {
      if (!image.complete) await new Promise<void>(resolve => {
        image.addEventListener('load', () => resolve(), { once: true, signal: abort.signal });
        image.addEventListener('error', () => resolve(), { once: true, signal: abort.signal });
        abort.signal.addEventListener('abort', () => resolve(), { once: true });
      });
      if (stopped || !image.naturalWidth || typeof image.decode !== 'function') return;
      try { await image.decode(); } catch { /* 破图仍允许其余页面预览。 */ }
    }));
    if (stopped || !scroller.isConnected) return;
    const first = images[0];
    const zoom = layout === 'document' && first ? documentPreviewZoom(first.naturalWidth, first.naturalHeight) : 1;
    for (const image of images) {
      image.style.width = `${zoom * 100}%`;
      image.style.marginLeft = `${-(zoom - 1) * 50}%`;
      if (image.naturalWidth > 0) image.height = Math.round(image.naturalHeight / image.naturalWidth * (image.clientWidth || image.naturalWidth));
    }
    strip.style.opacity = '1';
    distance = Math.max(0, scroller.scrollHeight - scroller.clientHeight);
    if (takenOver) return;
    if (distance <= 8) return;
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) {
      scroller.scrollTop = distance;
      settled = true;
      return;
    }
    if (typeof strip.animate !== 'function') return;
    animation = strip.animate([
      { transform: 'translate3d(0,0,0)' },
      { transform: `translate3d(0,${-distance}px,0)` },
    // 恢复原预览节奏：慢起步后加速，短页至少 8s，长页最多 16s。
    ], { duration: Math.min(16000, Math.max(8000, Math.round(distance * 10))), easing: 'ease-in-out', fill: 'forwards' });
    animation.onfinish = () => {
      if (stopped) return;
      stop();
      settled = true;
      scroller.scrollTop = distance;
    };
  })();
  return { stop, settle };
}
