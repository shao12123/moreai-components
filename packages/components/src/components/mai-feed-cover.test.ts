import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import {
  feedCoverMotionCandidates,
  probeFeedCoverMotion,
  type MaiFeedCover,
} from './mai-feed-cover';
import './mai-feed-cover';

interface ObserverRecord {
  callback: IntersectionObserverCallback;
  options: IntersectionObserverInit;
  targets: Element[];
  disconnected: boolean;
}

let observers: ObserverRecord[] = [];

class TestIntersectionObserver {
  root = null;
  rootMargin = '';
  thresholds: readonly number[] = [];

  constructor(
    private readonly callback: IntersectionObserverCallback,
    options?: IntersectionObserverInit,
  ) {
    this.record.options = options ?? {};
    const threshold = options?.threshold;
    this.thresholds = threshold == null ? [0] : Array.isArray(threshold) ? threshold : [threshold];
  }

  private record: ObserverRecord = {
    callback: (entries, observer) => this.callback(entries, observer),
    options: {},
    targets: [],
    disconnected: false,
  };

  observe(target: Element): void {
    this.record.targets.push(target);
    observers.push(this.record);
  }

  unobserve(): void {}

  disconnect(): void {
    this.record.disconnected = true;
  }

  takeRecords(): IntersectionObserverEntry[] {
    return [];
  }
}

function make(patch: Partial<MaiFeedCover> = {}): MaiFeedCover {
  const el = document.createElement('mai-feed-cover') as MaiFeedCover;
  el.id = 'tpl-1';
  Object.assign(el, { heading: 'Real Estate', cover: 'cover.png' }, patch);
  document.body.append(el);
  return el;
}

function activeObserver(el: Element): ObserverRecord | undefined {
  return [...observers].reverse().find((record) => !record.disconnected && record.targets.includes(el));
}

function intersect(el: Element, isIntersecting: boolean): void {
  const record = activeObserver(el);
  record?.callback(
    [{ isIntersecting, target: el } as IntersectionObserverEntry],
    {} as IntersectionObserver,
  );
}

function enter(el: Element): void {
  el.querySelector('.mai-feed-cover__frame')?.dispatchEvent(new Event('pointerenter'));
}

function leave(el: Element): void {
  el.querySelector('.mai-feed-cover__frame')?.dispatchEvent(new Event('pointerleave'));
}

function jsonResponse(status: number, contentType = 'text/plain', bytes: number[] = []): Response {
  return new Response(new Uint8Array(bytes), {
    status,
    headers: contentType ? { 'content-type': contentType } : undefined,
  });
}

const GIF_BYTES = [0x47, 0x49, 0x46, 0x38, 0x39, 0x61, 0x00, 0x00];

describe('mai-feed-cover', () => {
  beforeEach(() => {
    document.body.innerHTML = '';
    observers = [];
    vi.stubGlobal('IntersectionObserver', TestIntersectionObserver);
  });

  afterEach(() => {
    document.body.innerHTML = '';
    vi.useRealTimers();
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
  });

  it('heading 更新模板名，封面、收藏和详情操作不产生原生悬浮提示', async () => {
    const el = make({ favoritable: true, downloadable: true });
    el.setAttribute('heading', 'Spring');
    await el.updateComplete;
    expect(el.querySelector('.mai-feed-cover__title')?.textContent?.trim()).toBe('Spring');
    expect(el.querySelector('.mai-feed-cover__media')?.getAttribute('aria-label')).toContain('Spring');
    el.showDetail();
    await el.updateComplete;
    expect(el.querySelector('[title]:not([title=""])')).toBeNull();
  });

  it('旧 title 仍提供标题，但卡片不继承浏览器提示', async () => {
    const el = make();
    el.setAttribute('title', 'Spring');
    await el.updateComplete;
    expect(el.heading).toBe('Spring');
    expect(el.querySelector('article')?.getAttribute('title')).toBe('');
    expect(el.querySelector('.mai-feed-cover__title')?.textContent?.trim()).toBe('Spring');
    el.setAttribute('heading', 'Summer');
    el.setAttribute('title', 'Winter');
    await el.updateComplete;
    expect(el.heading).toBe('Summer');
    el.removeAttribute('heading');
    await el.updateComplete;
    expect(el.heading).toBe('Winter');
  });

  it('渲染封面、标题与角标，点标题冒泡 activate', async () => {
    const el = make({ badge: '演示数据' });
    await el.updateComplete;
    expect(el.querySelector('img.mai-feed-cover__img')?.getAttribute('src')).toBe('cover.png');
    expect(el.querySelector('.mai-feed-cover__title')?.textContent?.trim()).toBe('Real Estate');
    expect(el.querySelector('.mai-feed-cover__title')?.hasAttribute('title')).toBe(false);
    expect(el.querySelector('.mai-feed-cover__frame')?.hasAttribute('title')).toBe(false);
    expect(el.querySelector('.mai-feed-cover__badge')?.textContent?.trim()).toBe('演示数据');
    // 单张静图从顶部裁切（等价前端 object-top）。
    expect(el.querySelector('.mai-feed-cover__img')?.classList.contains('mai-feed-cover__img--top')).toBe(
      true,
    );

    let detail: { id?: string; title?: string } = {};
    el.addEventListener('activate', ((event: CustomEvent) => {
      detail = event.detail;
    }) as EventListener);
    el.querySelector<HTMLElement>('.mai-feed-cover__title')?.click();
    expect(detail).toEqual({ id: 'tpl-1', title: 'Real Estate' });
    el.querySelector<HTMLElement>('.mai-feed-cover__media')?.click();
    expect(detail).toEqual({ id: 'tpl-1', title: 'Real Estate' });
  });

  it('封面缺失、标题缺失都有兜底，但静态封面加载失败不换帧也不回退标题', async () => {
    const el = make({ cover: '', heading: '' });
    await el.updateComplete;
    expect(el.querySelector('.mai-feed-cover__img')).toBeNull();
    expect(el.querySelector('.mai-feed-cover__fallback')?.textContent?.trim()).toBe('未命名');

    el.heading = '无封面标题';
    await el.updateComplete;
    expect(el.querySelector('.mai-feed-cover__fallback')?.textContent?.trim()).toBe('无封面标题');
    expect(el.querySelector('.mai-feed-cover__title')?.textContent?.trim()).toBe('无封面标题');

    const failed = make({ cover: 'broken.png', slides: 'next.png' });
    await failed.updateComplete;
    failed.querySelector('img.mai-feed-cover__img')?.dispatchEvent(new Event('error'));
    await failed.updateComplete;
    expect(failed.querySelector('.mai-feed-cover__fallback')).toBeNull();
    expect(failed.querySelector('img.mai-feed-cover__img')?.getAttribute('src')).toBe('broken.png');
  });

  it('多图：仅悬停每 1.4s 平滑横滑，无圆点，离开复位，末页瞬时回首页', async () => {
    vi.useFakeTimers();
    const el = make({ slides: 'b.png, c.png, cover.png' });
    await el.updateComplete;
    const track = (): HTMLElement => el.querySelector<HTMLElement>('.mai-feed-cover__track')!;
    expect(track().style.transform).toBe('translateX(-0%)');
    expect(el.querySelector('.mai-feed-cover__dots')).toBeNull();
    expect(el.querySelector('.mai-feed-cover__dot')).toBeNull();

    // 不悬停时不会自动翻页。
    vi.advanceTimersByTime(3000);
    await el.updateComplete;
    expect(track().style.transform).toBe('translateX(-0%)');

    enter(el);
    await el.updateComplete;
    vi.advanceTimersByTime(1399);
    await el.updateComplete;
    expect(track().style.transform).toBe('translateX(-0%)');

    vi.advanceTimersByTime(1);
    await el.updateComplete;
    expect(track().style.transform).toBe('translateX(-100%)');
    expect(track().classList.contains('is-animating')).toBe(true);
    expect(el.querySelectorAll('.mai-feed-cover__slide').length).toBe(3);
    expect(el.querySelectorAll('.mai-feed-cover__img').length).toBe(3);
    expect(el.querySelector('.mai-feed-cover__dots')).toBeNull();

    vi.advanceTimersByTime(1400);
    await el.updateComplete;
    expect(track().style.transform).toBe('translateX(-200%)');

    // 从最后一页回到首页：瞬时归位（不加过渡）。
    vi.advanceTimersByTime(1400);
    await el.updateComplete;
    expect(track().style.transform).toBe('translateX(-0%)');
    expect(track().classList.contains('is-animating')).toBe(false);

    vi.advanceTimersByTime(1400);
    await el.updateComplete;
    expect(track().style.transform).toBe('translateX(-100%)');

    leave(el);
    await el.updateComplete;
    expect(track().style.transform).toBe('translateX(-0%)');
    vi.advanceTimersByTime(3000);
    await el.updateComplete;
    expect(track().style.transform).toBe('translateX(-0%)');
  });

  it('slides 可直接传 URL 数组：data: URI 里的逗号不会被拆成多帧', async () => {
    const page2 = 'data:image/svg+xml;charset=utf-8,%3Csvg%3E%3C/svg%3E';
    const page3 = 'data:image/svg+xml;charset=utf-8,%3Csvg%3E%3Crect/%3E%3C/svg%3E';
    const el = make({ slides: [page2, page3] });
    await el.updateComplete;
    const srcs = [...el.querySelectorAll('.mai-feed-cover__slide img')].map((img) =>
      img.getAttribute('src'),
    );
    expect(srcs).toEqual(['cover.png', page2, page3]);
  });

  it('detailPages 可直接传 URL 数组：data: URI 里的逗号不会被拆成多页', async () => {
    const page1 = 'data:image/svg+xml;charset=utf-8,%3Csvg%3E%3C/svg%3E';
    const page2 = 'data:image/svg+xml;charset=utf-8,%3Csvg%3E%3Crect/%3E%3C/svg%3E';
    const el = make({ detailPages: [page1, page2] });
    await el.updateComplete;
    el.showDetail();
    await el.updateComplete;
    expect(
      [...el.querySelectorAll('.mai-feed-detail__thumbs img')].map((img) => img.getAttribute('src')),
    ).toEqual([page1, page2]);
    expect(
      [...el.querySelectorAll('.mai-feed-detail__slide img')].map((img) => img.getAttribute('src')),
    ).toEqual([page1, page2]);
  });

  it('detail-disabled 不弹内置详情，但 activate 仍派发可取消事件，供外部详情接管', async () => {
    const el = make({ detailDisabled: true });
    await el.updateComplete;
    const activates: Array<{ detail: unknown; cancelable: boolean }> = [];
    let detailChanges = 0;
    el.addEventListener('activate', (event) => {
      activates.push({ detail: (event as CustomEvent).detail, cancelable: event.cancelable });
    });
    el.addEventListener('detail-open-change', () => {
      detailChanges += 1;
    });

    el.querySelector<HTMLButtonElement>('.mai-feed-cover__title')?.click();
    await el.updateComplete;
    expect(activates).toHaveLength(1);
    expect(activates[0]!.detail).toEqual({ id: 'tpl-1', title: 'Real Estate' });
    expect(activates[0]!.cancelable).toBe(true);
    expect(el.detailOpen).toBe(false);
    expect(el.querySelector('mai-dialog')).toBeNull();
    expect(detailChanges).toBe(0);

    el.querySelector<HTMLButtonElement>('.mai-feed-cover__media')?.click();
    await el.updateComplete;
    expect(activates).toHaveLength(2);
    expect(el.detailOpen).toBe(false);
    expect(el.querySelector('mai-dialog')).toBeNull();
  });

  it('未设置 detail-disabled 时，外部详情取消 activate 即可阻止内置详情', async () => {
    const el = make();
    await el.updateComplete;
    const activate = vi.fn((event: Event) => event.preventDefault());
    el.addEventListener('activate', activate);
    el.querySelector<HTMLButtonElement>('.mai-feed-cover__title')?.click();
    await el.updateComplete;
    expect(activate).toHaveBeenCalledTimes(1);
    expect(el.detailOpen).toBe(false);
    expect(el.querySelector('mai-dialog')).toBeNull();
  });

  it('键盘聚焦封面不触发翻页或动效，打开 / 收藏仍是可聚焦按钮', async () => {
    vi.useFakeTimers();
    const slides = make({ slides: 'b.png', favoritable: true });
    const motion = make({ id: 'tpl-2', motionSrc: 'anim.gif' });
    await slides.updateComplete;
    await motion.updateComplete;
    for (const el of [slides, motion]) {
      const media = el.querySelector<HTMLButtonElement>('.mai-feed-cover__media')!;
      media.dispatchEvent(new Event('focus'));
      media.dispatchEvent(new FocusEvent('focusin', { bubbles: true }));
      expect(media.tagName).toBe('BUTTON');
      expect(media.disabled).toBe(false);
      expect(el.querySelector<HTMLButtonElement>('.mai-feed-cover__title')?.tagName).toBe('BUTTON');
    }
    await slides.updateComplete;
    await motion.updateComplete;
    vi.advanceTimersByTime(3000);
    await slides.updateComplete;
    await motion.updateComplete;
    expect(slides.querySelector<HTMLElement>('.mai-feed-cover__track')?.style.transform).toBe(
      'translateX(-0%)',
    );
    expect(motion.querySelector('img.mai-feed-cover__motion')).toBeNull();
    expect(slides.querySelector<HTMLButtonElement>('.mai-feed-cover__fav')?.tagName).toBe('BUTTON');
  });

  it('收藏入口默认不出现，favoritable 后受控；键盘可聚焦触发', async () => {
    const el = make();
    await el.updateComplete;
    expect(el.querySelector('.mai-feed-cover__fav')).toBeNull();

    el.favoritable = true;
    await el.updateComplete;
    const fav = el.querySelector<HTMLButtonElement>('.mai-feed-cover__fav');
    expect(fav?.getAttribute('aria-label')).toBe('收藏');
    expect(fav?.getAttribute('aria-pressed')).toBe('false');
    expect(fav?.disabled).toBe(false);

    let favorited: boolean | undefined;
    let activated = 0;
    el.addEventListener('favorite', ((event: CustomEvent) => {
      favorited = event.detail.favorited;
    }) as EventListener);
    el.addEventListener('activate', () => {
      activated += 1;
    });
    fav?.click();
    expect(favorited).toBe(true);
    expect(activated).toBe(0);
    expect(el.favorited).toBe(false);

    el.favorited = true;
    await el.updateComplete;
    expect(el.querySelector('.mai-feed-cover__fav')?.getAttribute('aria-label')).toBe('取消收藏');
    expect(el.querySelector('.mai-feed-cover__fav')?.getAttribute('aria-pressed')).toBe('true');
  });

  it('动效默认 view：进入视口播放 GIF，离开停止；chat 阈值 0.55 且悬停上浮', async () => {
    const el = make({ motionSrc: 'anim.gif', favoritable: true });
    await el.updateComplete;
    expect(activeObserver(el)?.options.threshold).toBe(0.55);
    // 动效卡（创意 / 研究）不上浮，与前端 cardHoverLift 一致。
    expect(el.querySelector('article')?.classList.contains('mai-feed-cover--lift')).toBe(false);
    expect(el.querySelector('img.mai-feed-cover__motion')).toBeNull();
    expect(el.querySelector('img.mai-feed-cover__img')?.getAttribute('src')).toBe('cover.png');

    intersect(el, true);
    await el.updateComplete;
    expect(el.querySelector('img.mai-feed-cover__motion')?.getAttribute('src')).toBe('anim.gif');
    expect(el.querySelector('img.mai-feed-cover__img')?.getAttribute('src')).toBe('cover.png');

    intersect(el, false);
    await el.updateComplete;
    expect(el.querySelector('img.mai-feed-cover__motion')).toBeNull();
    expect(el.querySelector('img.mai-feed-cover__img')).not.toBeNull();
    // 同一元素不会重复 observe。
    expect(observers.filter((record) => record.targets.includes(el)).length).toBe(1);
  });

  it('motion="hover" 只在悬停时播放，视口变化不触发', async () => {
    const el = make({ motionSrc: 'anim.gif', motion: 'hover' });
    await el.updateComplete;
    intersect(el, true);
    await el.updateComplete;
    expect(el.querySelector('img.mai-feed-cover__motion')).toBeNull();

    enter(el);
    await el.updateComplete;
    expect(el.querySelector('img.mai-feed-cover__motion')?.getAttribute('src')).toBe('anim.gif');

    leave(el);
    await el.updateComplete;
    expect(el.querySelector('img.mai-feed-cover__motion')).toBeNull();
  });

  it('详情打开播放视频，后台卡片暂停；关闭后停止详情并恢复可见卡片', async () => {
    const el = make({ motionSrc: 'clip.mp4', slides: ['second.png'], favoritable: true, downloadable: true });
    await el.updateComplete;
    intersect(el, true); await el.updateComplete;
    const cardVideo = el.querySelector<HTMLVideoElement>('video.mai-feed-cover__motion')!;
    expect(cardVideo.paused).toBe(false);
    el.querySelector<HTMLButtonElement>('.mai-feed-cover__media')!.click();
    await el.updateComplete;
    const detail = el.querySelector<HTMLVideoElement>('video.mai-feed-detail__video')!;
    expect(detail.getAttribute('src')).toBe('clip.mp4');
    expect(detail.getAttribute('poster')).toBe('cover.png');
    expect(detail.muted).toBe(true);
    expect(detail.autoplay).toBe(true);
    expect(detail.loop).toBe(true);
    expect(detail.controls).toBe(false);
    expect(detail.hasAttribute('playsinline')).toBe(true);
    expect(detail.paused).toBe(false);
    expect(cardVideo.paused).toBe(true);
    expect(el.querySelector('.mai-feed-detail__thumbs')).toBeNull();
    const favorite = vi.fn();
    const download = vi.fn();
    el.addEventListener('favorite', favorite);
    el.addEventListener('download', download);
    const tools = el.querySelectorAll<HTMLButtonElement>('.mai-feed-detail__cover-tools button');
    expect(tools).toHaveLength(2);
    tools[0]!.click(); tools[1]!.click();
    expect(favorite.mock.calls[0][0].detail.favorited).toBe(true);
    expect(download).toHaveBeenCalledTimes(1);
    el.favorited = true; await el.updateComplete;
    expect(tools[0]!.getAttribute('aria-pressed')).toBe('true');
    expect(detail.paused).toBe(false);
    el.closeDetail(); await el.updateComplete;
    expect(detail.paused).toBe(true);
    expect(el.querySelector('.mai-feed-detail__video')).toBeNull();
    expect(cardVideo.paused).toBe(false);
    el.showDetail(); await el.updateComplete;
    const reopened = el.querySelector<HTMLVideoElement>('.mai-feed-detail__video')!;
    expect(reopened).not.toBe(detail);
    expect(reopened.paused).toBe(false);
    el.remove();
    expect(reopened.paused).toBe(true);
  });

  it('详情自动播放不依赖卡片悬停或封面，播放状态不会被无关属性更新重置', async () => {
    const el = make({ cover: '', motionSrc: 'first.webm', motion: 'hover' });
    await el.updateComplete;
    el.detailOpen = true; await el.updateComplete;
    const detail = el.querySelector<HTMLVideoElement>('.mai-feed-detail__video')!;
    expect(detail.paused).toBe(false);
    detail.pause();
    el.favorited = true; await el.updateComplete;
    expect(detail.paused).toBe(true);
    el.motionSrc = 'second.mp4'; await el.updateComplete;
    expect(detail.getAttribute('src')).toBe('second.mp4');
    expect(detail.paused).toBe(false);
    el.motionSrc = 'cover.gif'; await el.updateComplete;
    expect(detail.paused).toBe(true);
    expect(el.querySelector('.mai-feed-detail__video')).toBeNull();
    expect(el.querySelector('.mai-feed-detail__preview')?.getAttribute('src')).toBe('cover.gif');
  });

  it('详情视频自动播放被浏览器拒绝时保留播放器与封面，不产生未处理的异常', async () => {
    vi.spyOn(HTMLMediaElement.prototype, 'play').mockRejectedValue(new Error('NotAllowedError'));
    const el = make({ motionSrc: 'clip.mp4', motion: 'hover' });
    await el.updateComplete;
    el.showDetail(); await el.updateComplete;
    expect(el.querySelector<HTMLVideoElement>('.mai-feed-detail__video')?.getAttribute('poster')).toBe('cover.png');
  });

  it.each([
    { cover: 'cover.png', motionSrc: '' },
    { cover: 'cover.png', motionSrc: 'clip.mp4' },
    { cover: '', motionSrc: '' },
  ])('详情媒体区域保留演示数据标签，支持静图、视频和无封面：%o', async patch => {
    const el = make({ ...patch, badge: '演示数据' });
    await el.updateComplete;
    el.showDetail(); await el.updateComplete;
    expect(el.querySelector('.mai-feed-detail__media > .mai-feed-detail__badge')?.textContent).toBe('演示数据');
    expect(el.querySelector('.mai-feed-cover__badge')?.textContent).toBe('演示数据');
    el.badge = ''; await el.updateComplete;
    expect(el.querySelector('.mai-feed-detail__badge')).toBeNull();
  });

  it('数据详情使用独立完整分页，内置标签支持中英文', async () => {
    const el = make({ workType: 'data-analysis', cover: 'poster.png', detailPages: ['report.png', 'appendix.png'] });
    await el.updateComplete;
    el.showDetail(); await el.updateComplete;
    expect(Array.from(el.querySelectorAll('.mai-feed-detail__document img')).map(image => image.getAttribute('src'))).toEqual(['report.png', 'appendix.png']);
    expect(el.querySelector('.mai-feed-detail__thumbs')).toBeNull();
    expect(el.querySelector('.mai-feed-detail__badge')?.textContent).toBe('演示数据');
    el.locale = 'en-US'; await el.updateComplete;
    expect(el.querySelector('.mai-feed-detail__badge')?.textContent).toBe('Demo data');
    el.workType = 'doc-writing'; await el.updateComplete;
    expect(el.querySelector('.mai-feed-detail__badge')).toBeNull();
  });

  it('PPT 使用缩略图与键盘翻页，切换为仅预览只禁用使用按钮', async () => {
    const el = make({ workType: 'ppt-making', slides: ['second.png', 'third.png'], favoritable: true, downloadable: true });
    await el.updateComplete;
    el.showDetail(); await el.updateComplete;
    const dialog = el.querySelector('mai-dialog')!;
    await dialog.updateComplete;
    dialog.dispatchEvent(new KeyboardEvent('keydown', { key: 'End', bubbles: true }));
    await el.updateComplete;
    expect(el.querySelector('.mai-feed-detail__thumbs [aria-current="true"]')?.getAttribute('aria-label')).toBe('第 3 页');
    el.previewOnly = true; await el.updateComplete;
    await el.querySelector('mai-button')?.updateComplete;
    expect(el.querySelector<HTMLButtonElement>('.mai-feed-detail__actions button')?.disabled).toBe(true);
    const tools = Array.from(el.querySelectorAll<HTMLButtonElement>('.mai-feed-detail__cover-tools button'));
    expect(tools).toHaveLength(2);
    expect(tools.map(button => button.disabled)).toEqual([false, false]);
  });

  it('视频：进视口 play，离开 pause，并切换 is-playing', async () => {
    const play = vi.spyOn(HTMLMediaElement.prototype, 'play');
    const pause = vi.spyOn(HTMLMediaElement.prototype, 'pause');
    const el = make({ motionSrc: 'preview.mp4' });
    await el.updateComplete;
    const video = el.querySelector<HTMLVideoElement>('video.mai-feed-cover__motion');
    expect(video).not.toBeNull();
    expect(video?.getAttribute('poster')).toBe('cover.png');
    expect(video?.muted).toBe(true);
    expect(video?.loop).toBe(true);
    expect(video?.classList.contains('is-playing')).toBe(false);
    expect(play).not.toHaveBeenCalled();

    intersect(el, true);
    await el.updateComplete;
    expect(play).toHaveBeenCalledTimes(1);
    expect(video?.classList.contains('is-playing')).toBe(true);
    expect(video?.paused).toBe(false);

    intersect(el, false);
    await el.updateComplete;
    expect(pause).toHaveBeenCalled();
    expect(video?.classList.contains('is-playing')).toBe(false);
    expect(video?.paused).toBe(true);
    expect(el.querySelector('img.mai-feed-cover__img')?.getAttribute('src')).toBe('cover.png');
  });

  it('surface="inspire"：阈值 0.35、不上浮，切换 surface 会重建 observer', async () => {
    const el = make({ surface: 'inspire', heading: 'Real Estate' });
    await el.updateComplete;
    expect(el.querySelector('.mai-feed-cover__frame')?.hasAttribute('title')).toBe(false);
    expect(el.querySelector('.mai-feed-cover__media')?.getAttribute('aria-label')).toContain('Real Estate');
    expect(activeObserver(el)?.options.threshold).toBe(0.35);
    expect(el.querySelector('article')?.classList.contains('mai-feed-cover--lift')).toBe(false);
    expect(activeObserver(el)?.disconnected).toBe(false);

    el.surface = 'chat';
    await el.updateComplete;
    expect(activeObserver(el)?.options.threshold).toBe(0.55);
    expect(el.querySelector('article')?.classList.contains('mai-feed-cover--lift')).toBe(true);
    expect(observers.filter((record) => record.targets.includes(el)).length).toBe(2);
    expect(observers.filter((record) => record.targets.includes(el) && !record.disconnected).length).toBe(
      1,
    );

    el.surface = 'inspire';
    await el.updateComplete;
    expect(activeObserver(el)?.options.threshold).toBe(0.35);
    expect(el.querySelector('article')?.classList.contains('mai-feed-cover--lift')).toBe(false);
  });

  it('motion-auto 探测 GIF：先 cover.mp4 再 cover.gif，成功后进入视口自动播放', async () => {
    const fetchMock = vi.fn(async (input: RequestInfo | URL, _init?: RequestInit) => {
      const url = String(input);
      if (url.endsWith('cover.mp4')) return jsonResponse(404, 'text/plain');
      if (url.endsWith('cover.gif')) return jsonResponse(206, 'image/gif', GIF_BYTES);
      return jsonResponse(404, 'text/plain');
    });
    vi.stubGlobal('fetch', fetchMock);
    const el = make({ cover: 'covers/cover.jpg', motionAuto: true });
    await el.updateComplete;
    await vi.waitFor(() => expect(fetchMock).toHaveBeenCalledTimes(2));
    expect(fetchMock.mock.calls[0]?.[0]).toBe('covers/cover.mp4');
    expect(fetchMock.mock.calls[1]?.[0]).toBe('covers/cover.gif');
    expect(fetchMock.mock.calls[0]?.[1]).toEqual({ headers: { Range: 'bytes=0-15' } });
    expect(activeObserver(el)?.options.threshold).toBe(0.55);

    intersect(el, true);
    await el.updateComplete;
    expect(el.querySelector('img.mai-feed-cover__motion')?.getAttribute('src')).toBe(
      'covers/cover.gif',
    );
    expect(el.querySelector('article')?.classList.contains('mai-feed-cover--lift')).toBe(false);
    expect(el.querySelector('.mai-feed-cover__fallback')).toBeNull();
  });

  it('motion-auto 探测失败保留静帧；显式 motion-src 优先于自动探测', async () => {
    const fetchMock = vi.fn(async () => jsonResponse(404, 'text/plain'));
    vi.stubGlobal('fetch', fetchMock);
    const el = make({ cover: 'covers/cover.jpg', motionAuto: true });
    await el.updateComplete;
    await vi.waitFor(() => expect(fetchMock).toHaveBeenCalledTimes(2));
    intersect(el, true);
    await el.updateComplete;
    expect(el.querySelector('img.mai-feed-cover__motion')).toBeNull();
    expect(el.querySelector('img.mai-feed-cover__img')?.getAttribute('src')).toBe(
      'covers/cover.jpg',
    );
    expect(el.querySelector('.mai-feed-cover__fallback')).toBeNull();

    fetchMock.mockClear();
    const explicit = make({ cover: 'covers/cover.jpg', motionAuto: true, motionSrc: 'manual.gif' });
    await explicit.updateComplete;
    await Promise.resolve();
    expect(fetchMock).not.toHaveBeenCalled();
    intersect(explicit, true);
    await explicit.updateComplete;
    expect(explicit.querySelector('img.mai-feed-cover__motion')?.getAttribute('src')).toBe(
      'manual.gif',
    );
  });

  it('动效加载失败不回退标题，静帧仍在', async () => {
    const el = make({ motionSrc: 'anim.gif' });
    await el.updateComplete;
    intersect(el, true);
    await el.updateComplete;
    el.querySelector('img.mai-feed-cover__motion')?.dispatchEvent(new Event('error'));
    await el.updateComplete;
    expect(el.querySelector('.mai-feed-cover__fallback')).toBeNull();
    expect(el.querySelector('img.mai-feed-cover__img')?.getAttribute('src')).toBe('cover.png');
  });

  it('disabled 时媒体、收藏钮与标题都禁用（库扩展，默认 false）', async () => {
    const el = make({ favoritable: true });
    await el.updateComplete;
    expect(el.querySelector<HTMLButtonElement>('.mai-feed-cover__media')?.disabled).toBe(false);
    expect(el.querySelector<HTMLButtonElement>('.mai-feed-cover__title')?.disabled).toBe(false);

    el.disabled = true;
    await el.updateComplete;
    expect(el.querySelector<HTMLButtonElement>('.mai-feed-cover__media')?.disabled).toBe(true);
    expect(el.querySelector<HTMLButtonElement>('.mai-feed-cover__fav')?.disabled).toBe(true);
    expect(el.querySelector<HTMLButtonElement>('.mai-feed-cover__title')?.disabled).toBe(true);
  });
});

describe('封面动效探测工具', () => {
  afterEach(() => {
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
  });

  it('候选地址：显式 mp4 → cover 同名兄弟 → 显式 gif，去重并只保留动效地址', () => {
    expect(feedCoverMotionCandidates('covers/cover.jpg', ['clip.mp4', 'extra.gif'])).toEqual([
      'clip.mp4',
      'covers/cover.mp4',
      'covers/cover.gif',
      'extra.gif',
    ]);
    expect(feedCoverMotionCandidates('a/cover.jpg?token=1')).toEqual([
      'a/cover.mp4?token=1',
      'a/cover.gif?token=1',
    ]);
    expect(feedCoverMotionCandidates('a/other.png', ['b.gif'])).toEqual(['b.gif']);
    expect(feedCoverMotionCandidates('a/cover.gif')).toEqual(['a/cover.gif']);
    expect(feedCoverMotionCandidates('a/cover.mp4', ['a/cover.mp4'])).toEqual(['a/cover.mp4']);
    expect(feedCoverMotionCandidates('a/cover.webp')).toEqual([]);
  });

  it('探测：GIF 文件头、MP4 文件头、Content-Type、404 与异常', async () => {
    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce(jsonResponse(200, 'application/octet-stream', GIF_BYTES))
      .mockResolvedValueOnce(
        jsonResponse(206, 'application/octet-stream', [0, 0, 0, 0, 0x66, 0x74, 0x79, 0x70]),
      )
      .mockResolvedValueOnce(jsonResponse(200, 'video/mp4', []))
      .mockResolvedValueOnce(jsonResponse(404, 'text/plain', []))
      .mockRejectedValueOnce(new Error('network'))
      .mockResolvedValueOnce(jsonResponse(200, 'image/png', [0x89, 0x50, 0x4e, 0x47]));
    vi.stubGlobal('fetch', fetchMock);

    await expect(probeFeedCoverMotion('a.gif')).resolves.toBe(true);
    await expect(probeFeedCoverMotion('b.mp4')).resolves.toBe(true);
    await expect(probeFeedCoverMotion('c.mp4')).resolves.toBe(true);
    await expect(probeFeedCoverMotion('missing.gif')).resolves.toBe(false);
    await expect(probeFeedCoverMotion('network.gif')).resolves.toBe(false);
    await expect(probeFeedCoverMotion('still.png')).resolves.toBe(false);
    expect(fetchMock).toHaveBeenCalledWith('a.gif', { headers: { Range: 'bytes=0-15' } });
    await expect(probeFeedCoverMotion('   ')).resolves.toBe(false);
  });
});
