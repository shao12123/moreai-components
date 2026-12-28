import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { MaiFeedCover } from './mai-feed-cover';
import './mai-feed-cover';

function make(patch: Partial<MaiFeedCover> = {}): MaiFeedCover {
  const el = document.createElement('mai-feed-cover') as MaiFeedCover;
  el.id = 'tpl-1';
  Object.assign(el, { heading: 'Real Estate', cover: 'cover.png' }, patch);
  document.body.append(el);
  return el;
}

describe('mai-feed-cover', () => {
  beforeEach(() => {
    document.body.innerHTML = '';
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('渲染封面、标题与角标，点标题冒泡 activate', async () => {
    const el = make({ badge: '精选' });
    await el.updateComplete;
    expect(el.querySelector('img.mai-feed-cover__img')?.getAttribute('src')).toBe('cover.png');
    expect(el.querySelector('.mai-feed-cover__title')?.textContent?.trim()).toBe('Real Estate');
    expect(el.querySelector('.mai-feed-cover__badge')?.textContent?.trim()).toBe('精选');
    expect(el.querySelector('.mai-feed-cover__badge')?.getAttribute('aria-hidden')).toBeNull();

    let detail: { id?: string; title?: string } = {};
    el.addEventListener('activate', ((event: CustomEvent) => {
      detail = event.detail;
    }) as EventListener);
    el.querySelector<HTMLElement>('.mai-feed-cover__title')?.click();
    expect(detail).toEqual({ id: 'tpl-1', title: 'Real Estate' });
  });

  it('封面缺失、标题缺失都有兜底', async () => {
    const el = make({ cover: '', heading: '' });
    await el.updateComplete;
    expect(el.querySelector('.mai-feed-cover__img')).toBeNull();
    expect(el.querySelector('.mai-feed-cover__fallback')?.textContent?.trim()).toBe('未命名');

    el.heading = '无封面标题';
    await el.updateComplete;
    expect(el.querySelector('.mai-feed-cover__fallback')?.textContent?.trim()).toBe('无封面标题');
    expect(el.querySelector('.mai-feed-cover__title')?.textContent?.trim()).toBe('无封面标题');
  });

  it('收藏入口默认不出现，favoritable 后受控', async () => {
    const el = make();
    await el.updateComplete;
    expect(el.querySelector('.mai-feed-cover__fav')).toBeNull();

    el.favoritable = true;
    await el.updateComplete;
    const fav = el.querySelector<HTMLButtonElement>('.mai-feed-cover__fav');
    expect(fav?.getAttribute('aria-label')).toBe('收藏');
    expect(fav?.getAttribute('aria-pressed')).toBe('false');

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

  it('多图悬停逐张翻页，离开重置', async () => {
    vi.useFakeTimers();
    const el = make({ slides: 'b.png, c.png, cover.png' });
    await el.updateComplete;
    const media = el.querySelector<HTMLElement>('.mai-feed-cover__media');
    expect(el.querySelector('.mai-feed-cover__dots')).toBeNull();
    expect(el.querySelector('img')?.getAttribute('src')).toBe('cover.png');

    media?.dispatchEvent(new Event('pointerenter'));
    await el.updateComplete;
    expect(el.querySelectorAll('.mai-feed-cover__dot').length).toBe(3);

    vi.advanceTimersByTime(1500);
    await el.updateComplete;
    expect(el.querySelector('img')?.getAttribute('src')).toBe('b.png');
    expect(el.querySelectorAll('.mai-feed-cover__dot')[1]?.classList.contains('is-on')).toBe(true);

    media?.dispatchEvent(new Event('pointerleave'));
    await el.updateComplete;
    expect(el.querySelector('img')?.getAttribute('src')).toBe('cover.png');
    expect(el.querySelector('.mai-feed-cover__dots')).toBeNull();
  });

  it('动图悬停播放，替代静图', async () => {
    const el = make({ motionSrc: 'anim.webp' });
    await el.updateComplete;
    expect(el.querySelector('img.mai-feed-cover__motion')).toBeNull();
    el.querySelector('.mai-feed-cover__media')?.dispatchEvent(new Event('pointerenter'));
    await el.updateComplete;
    expect(el.querySelector('img.mai-feed-cover__motion')?.getAttribute('src')).toBe('anim.webp');
    expect(el.querySelector('.mai-feed-cover__img')).toBeNull();
  });

  it('disabled 时媒体与收藏钮都禁用', async () => {
    const el = make({ favoritable: true, disabled: true });
    await el.updateComplete;
    expect(el.querySelector<HTMLButtonElement>('.mai-feed-cover__media')?.disabled).toBe(true);
    expect(el.querySelector<HTMLButtonElement>('.mai-feed-cover__fav')?.disabled).toBe(true);
    expect(el.querySelector<HTMLButtonElement>('.mai-feed-cover__title')?.disabled).toBe(true);
  });
});
