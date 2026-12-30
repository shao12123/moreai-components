import { beforeEach, describe, expect, it } from 'vitest';
import './mai-feeds';

describe('mai-feeds', () => {
  beforeEach(() => {
    document.body.innerHTML = '';
  });

  it('innerHTML 子节点不会被清掉', () => {
    const feeds = document.createElement('mai-feeds');
    feeds.setAttribute('preset', 'cover');
    document.body.append(feeds);
    feeds.innerHTML = '<mai-feed-cover id="a" title="A"></mai-feed-cover>';
    expect(feeds.querySelectorAll('mai-feed-cover').length).toBe(1);
  });

  it('默认 preset 是 cover，非法值回落 cover', () => {
    const feeds = document.createElement('mai-feeds');
    document.body.append(feeds);
    expect(feeds.getAttribute('preset')).toBe('cover');
    feeds.setAttribute('preset', 'expert');
    expect(feeds.preset).toBe('expert');
    feeds.setAttribute('preset', 'wat');
    expect(feeds.getAttribute('preset')).toBe('cover');
  });

  it('label 映射到 aria-label，去掉后同步移除', () => {
    const feeds = document.createElement('mai-feeds');
    feeds.setAttribute('label', '模板列表');
    document.body.append(feeds);
    expect(feeds.getAttribute('aria-label')).toBe('模板列表');
    feeds.setAttribute('label', '  ');
    expect(feeds.hasAttribute('aria-label')).toBe(false);
  });

  it('size 只作用于封面流：默认 lg，sm 可读写并同步属性，非法值回落 lg', () => {
    const feeds = document.createElement('mai-feeds');
    document.body.append(feeds);
    expect(feeds.size).toBe('lg');
    feeds.size = 'sm';
    expect(feeds.getAttribute('size')).toBe('sm');
    expect(feeds.size).toBe('sm');
    feeds.setAttribute('size', 'xl');
    expect(feeds.size).toBe('lg');
    expect(feeds.getAttribute('size')).toBe('lg');
    feeds.removeAttribute('size');
    expect(feeds.getAttribute('size')).toBe('lg');
    // size 不改变 preset，也不把封面流切换成旧 variant 架构。
    expect(feeds.preset).toBe('cover');
    expect(feeds.getAttribute('variant')).toBeNull();
  });

  it('封面流用小尺寸与默认大尺寸共存：size 挂在 mai-feeds 而不是子卡', () => {
    document.body.innerHTML = `
      <mai-feeds preset="cover" size="sm" id="home"></mai-feeds>
      <mai-feeds preset="cover" id="inspire"></mai-feeds>
    `;
    const home = document.querySelector('#home') as HTMLElement & { size: string };
    const inspire = document.querySelector('#inspire') as HTMLElement & { size: string };
    expect(home.size).toBe('sm');
    expect(inspire.size).toBe('lg');
    expect(inspire.getAttribute('size')).toBe('lg');
  });

  it('只保留 preset，不再认 variant', () => {
    const feeds = document.createElement('mai-feeds');
    feeds.setAttribute('variant', 'identity');
    document.body.append(feeds);
    expect(feeds.getAttribute('preset')).toBe('cover');
  });
});
