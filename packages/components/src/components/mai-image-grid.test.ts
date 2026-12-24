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
});
