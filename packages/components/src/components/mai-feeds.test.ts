import { beforeEach, describe, expect, it } from 'vitest';
import './mai-feeds';
import { MaiFeedItem } from './mai-feed-item';

describe('mai-feeds', () => {
  beforeEach(() => {
    document.body.innerHTML = '';
  });

  it('innerHTML 子节点不会被清掉', () => {
    const feeds = document.createElement('mai-feeds');
    feeds.setAttribute('variant', 'cover');
    document.body.append(feeds);
    feeds.innerHTML = '<mai-feed-item id="a" title="A"></mai-feed-item>';
    expect(feeds.querySelectorAll('mai-feed-item').length).toBe(1);
  });

  it('cover 渲染封面与标题，点击冒泡 activate', async () => {
    const feeds = document.createElement('mai-feeds');
    feeds.setAttribute('variant', 'cover');
    document.body.append(feeds);
    const item = document.createElement('mai-feed-item') as MaiFeedItem;
    item.id = 'tpl-1';
    item.heading = 'Real Estate';
    item.cover = 'cover.png';
    item.innerHTML = '<button slot="fav" type="button">收藏</button>';
    feeds.append(item);
    await item.updateComplete;
    expect(item.querySelector('.mai-feed-cover img')?.getAttribute('src')).toBe('cover.png');
    expect(item.querySelector('.mai-feed-title')?.textContent).toBe('Real Estate');
    expect(item.querySelector('.mai-feed-fav button')?.textContent).toBe('收藏');
    let id = '';
    feeds.addEventListener('activate', ((event: CustomEvent) => {
      id = event.detail.id;
    }) as EventListener);
    item.querySelector('.mai-feed-title')?.dispatchEvent(new MouseEvent('click', { bubbles: true }));
    expect(id).toBe('tpl-1');
  });

  it('小尺寸只展示封面，大尺寸悬停预览同一模板，离开和移除后停止', async () => {
    const feeds = document.createElement('mai-feeds');
    const item = document.createElement('mai-feed-item');
    item.cover = 'cover.png';
    item.previews = [item.cover, 'page2.png', 'page3.png'];
    feeds.append(item);
    document.body.append(feeds);
    await item.updateComplete;
    expect(feeds.size).toBe('lg');
    const cover = item.querySelector('.mai-feed-cover')!;
    const enter = () => cover.dispatchEvent(new PointerEvent('pointerenter'));
    feeds.size = 'sm';
    enter();
    expect(cover.querySelector('.mai-feed-preview')).toBeNull();
    feeds.size = 'lg';
    enter();
    expect(Array.from(cover.querySelectorAll('.mai-feed-preview img'), img => img.getAttribute('src'))).toEqual(item.previews);
    cover.dispatchEvent(new PointerEvent('pointerleave'));
    expect(cover.querySelector('.mai-feed-preview')).toBeNull();
    enter();
    item.remove();
    expect(cover.querySelector('.mai-feed-preview')).toBeNull();
  });

  it('identity 优先显示资源头像，清除地址后仍能显示字标', async () => {
    const feeds = document.createElement('mai-feeds');
    feeds.setAttribute('variant', 'identity');
    feeds.innerHTML = '<mai-feed-item mark="站" mark-src="expert.webp" summary="网站部署"></mai-feed-item>';
    document.body.append(feeds);
    const item = feeds.querySelector('mai-feed-item') as MaiFeedItem;
    await item.updateComplete;
    expect(item.querySelector('.mai-feed-mark img')?.getAttribute('src')).toBe('expert.webp');
    expect(item.querySelector('.mai-feed-summary')?.getAttribute('title')).toBe('网站部署');
    item.markSrc = '';
    await item.updateComplete;
    expect(item.querySelector('.mai-feed-mark img')).toBeNull();
    expect(item.querySelector('.mai-feed-mark')?.textContent?.trim()).toBe('站');
  });

  it('identity 渲染标签与召唤，动作不触发 activate', async () => {
    const feeds = document.createElement('mai-feeds');
    feeds.setAttribute('variant', 'identity');
    document.body.append(feeds);
    const item = document.createElement('mai-feed-item') as MaiFeedItem;
    item.id = 'web';
    item.heading = '网站开发';
    item.alias = 'web-deploy';
    item.summary = '部署上线';
    item.tags = '网站开发,部署工具';
    item.actionLabel = '召唤';
    item.mark = '站';
    item.markColor = '#0a59f7';
    feeds.append(item);
    await item.updateComplete;
    expect(item.querySelectorAll('mai-tag').length).toBe(2);
    expect(item.querySelector('.mai-feed-action')?.textContent).toBe('召唤');
    let action = 0;
    let activate = 0;
    feeds.addEventListener('action', () => {
      action += 1;
    });
    feeds.addEventListener('activate', () => {
      activate += 1;
    });
    item.querySelector('.mai-feed-action')?.dispatchEvent(new MouseEvent('click', { bubbles: true }));
    expect(action).toBe(1);
    expect(activate).toBe(0);
  });

  it('compact 渲染加号', async () => {
    const feeds = document.createElement('mai-feeds');
    feeds.setAttribute('variant', 'compact');
    document.body.append(feeds);
    const item = document.createElement('mai-feed-item') as MaiFeedItem;
    item.id = 'skill';
    item.heading = '周报';
    item.description = '整理进展';
    item.actionLabel = '安装 周报';
    feeds.append(item);
    await item.updateComplete;
    expect(item.querySelector('.mai-feed-action--icon')?.getAttribute('aria-label')).toBe('安装 周报');
    expect(item.querySelector('.mai-feed-desc')?.textContent).toBe('整理进展');
  });
});
