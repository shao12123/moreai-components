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

  it('只保留 preset，不再认 variant', () => {
    const feeds = document.createElement('mai-feeds');
    feeds.setAttribute('variant', 'identity');
    document.body.append(feeds);
    expect(feeds.getAttribute('preset')).toBe('cover');
  });
});
