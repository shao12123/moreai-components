import { beforeEach, describe, expect, it } from 'vitest';
import { MaiImageGrid, type ImageGridItem } from './mai-image-grid';

function make(images: Array<{ src: string; alt?: string }>): MaiImageGrid {
  const el = document.createElement('mai-image-grid') as MaiImageGrid;
  el.images = images;
  document.body.append(el);
  return el;
}

function pics(count: number) {
  return Array.from({ length: count }, (_, index) => ({
    src: `pic-${index + 1}.png`,
    alt: `图 ${index + 1}`,
  }));
}

describe('mai-image-grid', () => {
  beforeEach(() => {
    document.body.innerHTML = '';
  });

  it('不足 4 张时全部展示，不出现 +N 和收起', async () => {
    const el = make(pics(2));
    await el.updateComplete;
    expect(el.querySelectorAll('.image-grid-tile')).toHaveLength(2);
    expect(el.querySelector('.image-grid-more')).toBeNull();
    expect(el.querySelector('.image-grid-collapse')).toBeNull();
  });

  it('超过 4 张时默认收起，第 4 张显示隐藏张数', async () => {
    const el = make(pics(5));
    await el.updateComplete;
    expect(el.querySelectorAll('.image-grid-head .image-grid-tile')).toHaveLength(4);
    expect(el.querySelectorAll('.image-grid-extra .image-grid-tile')).toHaveLength(1);
    expect(el.querySelector('.image-grid')?.classList.contains('is-collapsed')).toBe(true);
    expect(el.querySelector('.image-grid-more-count')?.textContent).toBe('+1');
    expect(el.querySelector('.image-grid-collapse')).toBeNull();
  });

  it('点 +N 展开全部，收起钮文案在前、图标在后', async () => {
    const el = make(pics(8));
    await el.updateComplete;
    const more = el.querySelector<HTMLButtonElement>('.image-grid-more');
    more?.click();
    await el.updateComplete;
    expect(el.collapsed).toBe(false);
    expect(el.querySelector('.image-grid')?.classList.contains('is-collapsed')).toBe(false);
    expect(el.querySelectorAll('.image-grid-tile')).toHaveLength(8);
    expect(el.querySelector('.image-grid-more-wrap')?.getAttribute('aria-hidden')).toBe('false');
    const collapse = el.querySelector('.image-grid-collapse');
    expect(collapse?.querySelector('.think-thumbs-toggle-label')?.textContent).toBe('收起图片');
    expect(collapse?.lastElementChild?.classList.contains('think-thumbs-toggle-ico')).toBe(true);
    await new Promise((resolve) => window.setTimeout(resolve, 560));
    await el.updateComplete;
    collapse?.dispatchEvent(new MouseEvent('click', { bubbles: true }));
    await el.updateComplete;
    expect(el.collapsed).toBe(true);
    expect(el.querySelector('.image-grid')?.classList.contains('is-collapsed')).toBe(true);
    expect(el.querySelectorAll('.image-grid-head .image-grid-tile')).toHaveLength(4);
    expect(el.querySelector('.image-grid-more-count')?.textContent).toBe('+4');
  });

  it('JS property 传对象数组能正常渲染', async () => {
    const el = document.createElement('mai-image-grid') as MaiImageGrid;
    el.images = [
      { src: 'a.png', alt: 'A' },
      { src: 'b.png', name: 'B' },
    ];
    document.body.append(el);
    await el.updateComplete;
    expect(el.images).toHaveLength(2);
    const imgs = el.querySelectorAll('img');
    expect(imgs).toHaveLength(2);
    expect(imgs[0]?.getAttribute('src')).toBe('a.png');
    expect(imgs[0]?.getAttribute('alt')).toBe('A');
    expect(imgs[1]?.getAttribute('alt')).toBe('B');
  });

  it('HTML attribute 的 images 字符串不再解析', async () => {
    const el = document.createElement('mai-image-grid') as MaiImageGrid;
    el.setAttribute('images', '[{"src":"a.png","alt":"A"},{"src":"b.png"}]');
    document.body.append(el);
    await el.updateComplete;
    expect(el.images).toHaveLength(0);
    expect(el.querySelectorAll('img')).toHaveLength(0);
  });

  it('property 误传 JSON 字符串时按空数组容错', async () => {
    const el = document.createElement('mai-image-grid') as MaiImageGrid;
    el.images = '[{"src":"a.png","alt":"A"}]' as unknown as ImageGridItem[];
    document.body.append(el);
    await el.updateComplete;
    expect(el.images).toHaveLength(0);
    expect(el.querySelectorAll('img')).toHaveLength(0);
  });

  it('数组里的 URL 字符串项仍受支持', async () => {
    const el = document.createElement('mai-image-grid') as MaiImageGrid;
    el.images = ['a.png', { src: 'b.png', alt: 'B' }];
    document.body.append(el);
    await el.updateComplete;
    expect(el.images).toEqual([{ src: 'a.png' }, { src: 'b.png', alt: 'B' }]);
    expect(el.querySelectorAll('img')).toHaveLength(2);
  });

  it('每张图都是可聚焦的按钮，aria-label 依次取 alt / name / i18n 默认标签', async () => {
    const el = document.createElement('mai-image-grid') as MaiImageGrid;
    el.images = [
      { src: 'a.png', alt: 'A' },
      { src: 'b.png', name: 'B' },
      { src: 'c.png' },
    ];
    document.body.append(el);
    await el.updateComplete;
    const buttons = Array.from(el.querySelectorAll<HTMLButtonElement>('.image-grid-image'));
    expect(buttons).toHaveLength(3);
    expect(buttons.every((button) => button.tagName === 'BUTTON' && button.type === 'button')).toBe(true);
    expect(buttons.map((button) => button.getAttribute('aria-label'))).toEqual(['A', 'B', '图片 3']);
    expect(buttons.every((button) => button.tabIndex === 0 && !button.disabled)).toBe(true);
    buttons[2]?.focus();
    expect(document.activeElement).toBe(buttons[2]);
    el.locale = 'en-US';
    await el.updateComplete;
    expect(el.querySelectorAll('.image-grid-image')[2]?.getAttribute('aria-label')).toBe('Image 3');
  });

  it('点普通图片派发 image-click：index / 规范化 item / bubbles / composed', async () => {
    const el = document.createElement('mai-image-grid') as MaiImageGrid;
    el.images = ['a.png', { src: 'b.png', alt: 'B' }, { src: 'c.png', name: 'C' }];
    document.body.append(el);
    await el.updateComplete;
    const events: CustomEvent[] = [];
    document.body.addEventListener('image-click', (event) => events.push(event as CustomEvent));
    const buttons = el.querySelectorAll<HTMLButtonElement>('.image-grid-image');
    buttons[1]?.querySelector('img')?.click();
    expect(events).toHaveLength(1);
    expect(events[0]?.detail).toEqual({ index: 1, item: { src: 'b.png', alt: 'B' } });
    expect(events[0]?.bubbles).toBe(true);
    expect(events[0]?.composed).toBe(true);
    (buttons[2] as HTMLButtonElement).click();
    expect(events).toHaveLength(2);
    expect(events[1]?.detail).toEqual({ index: 2, item: { src: 'c.png', name: 'C' } });
    (buttons[0] as HTMLButtonElement).click();
    expect(events[2]?.detail).toEqual({ index: 0, item: { src: 'a.png' } });
  });

  it('键盘 Enter / Space 触发 image-click', async () => {
    const el = make(pics(2));
    await el.updateComplete;
    const events: CustomEvent[] = [];
    el.addEventListener('image-click', (event) => events.push(event as CustomEvent));
    const button = el.querySelectorAll<HTMLButtonElement>('.image-grid-image')[1] as HTMLButtonElement;
    button.focus();
    expect(document.activeElement).toBe(button);
    button.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true, cancelable: true }));
    expect(events).toHaveLength(1);
    expect(events[0]?.detail).toEqual({ index: 1, item: { src: 'pic-2.png', alt: '图 2' } });
    button.dispatchEvent(new KeyboardEvent('keydown', { key: ' ', bubbles: true, cancelable: true }));
    expect(events).toHaveLength(2);
    expect(events[1]?.detail).toEqual({ index: 1, item: { src: 'pic-2.png', alt: '图 2' } });
  });

  it('点第 4 张上的 +N 只展开，不派发 image-click', async () => {
    const el = make(pics(8));
    await el.updateComplete;
    const events: CustomEvent[] = [];
    el.addEventListener('image-click', (event) => events.push(event as CustomEvent));
    const fourth = el.querySelectorAll<HTMLButtonElement>('.image-grid-head .image-grid-image')[3] as HTMLButtonElement;
    expect(fourth.disabled).toBe(true);
    fourth.click();
    expect(events).toHaveLength(0);
    (el.querySelector('.image-grid-more') as HTMLButtonElement).click();
    await el.updateComplete;
    expect(el.collapsed).toBe(false);
    expect(events).toHaveLength(0);
    expect(el.querySelectorAll('.image-grid-extra .image-grid-image')).toHaveLength(4);
  });

  it('展开后第 4 张与后续图片都可点，index 仍按完整 images 计', async () => {
    const el = make(pics(8));
    await el.updateComplete;
    (el.querySelector('.image-grid-more') as HTMLButtonElement).click();
    await el.updateComplete;
    const events: CustomEvent[] = [];
    el.addEventListener('image-click', (event) => events.push(event as CustomEvent));
    const buttons = Array.from(el.querySelectorAll<HTMLButtonElement>('.image-grid-image'));
    expect(buttons).toHaveLength(8);
    expect(buttons.every((button) => !button.disabled && button.tabIndex === 0)).toBe(true);
    buttons[3]?.click();
    buttons[4]?.click();
    buttons[7]?.click();
    expect(events.map((event) => event.detail)).toEqual([
      { index: 3, item: { src: 'pic-4.png', alt: '图 4' } },
      { index: 4, item: { src: 'pic-5.png', alt: '图 5' } },
      { index: 7, item: { src: 'pic-8.png', alt: '图 8' } },
    ]);
  });

  it('收起后隐藏图片不可聚焦、不可触发；再次展开 index 不变', async () => {
    const el = make(pics(6));
    el.collapsed = false;
    await el.updateComplete;
    const events: CustomEvent[] = [];
    el.addEventListener('image-click', (event) => events.push(event as CustomEvent));
    const wrap = el.querySelector('.image-grid-more-wrap') as HTMLElement;
    const expanded = el.querySelectorAll<HTMLButtonElement>('.image-grid-extra .image-grid-image');
    expect(wrap.getAttribute('aria-hidden')).toBe('false');
    expect(wrap.hasAttribute('inert')).toBe(false);
    (expanded[1] as HTMLButtonElement).click();
    expect(events.map((event) => event.detail.index)).toEqual([5]);

    el.collapsed = true;
    await el.updateComplete;
    expect(el.querySelector('.image-grid')?.classList.contains('is-collapsed')).toBe(true);
    expect(wrap.getAttribute('aria-hidden')).toBe('true');
    expect(wrap.hasAttribute('inert')).toBe(true);
    const hidden = Array.from(el.querySelectorAll<HTMLButtonElement>('.image-grid-extra .image-grid-image'));
    expect(hidden.every((button) => button.disabled && button.tabIndex === -1)).toBe(true);
    hidden[0]?.focus();
    expect(document.activeElement).not.toBe(hidden[0]);
    hidden[0]?.click();
    expect(events).toHaveLength(1);

    el.collapsed = false;
    await el.updateComplete;
    (el.querySelectorAll<HTMLButtonElement>('.image-grid-extra .image-grid-image')[0] as HTMLButtonElement).click();
    expect(events.map((event) => event.detail.index)).toEqual([5, 4]);
  });

  it('没有 image-click 监听器时点击图片仍正常', async () => {
    const el = make(pics(2));
    await el.updateComplete;
    const button = el.querySelector<HTMLButtonElement>('.image-grid-image');
    expect(() => button?.click()).not.toThrow();
    expect(el.isConnected).toBe(true);
    expect(el.collapsed).toBe(true);
  });
});
