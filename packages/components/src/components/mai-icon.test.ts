import { beforeEach, describe, expect, it } from 'vitest';
import { ICON_CATALOG } from '../icons/catalog';
import { ICON_COUNT, ICON_GLYPHS } from '../icons/glyphs';
import { MaiIcon } from './mai-icon';

function make(name = 'sousuo'): MaiIcon {
  const el = document.createElement('mai-icon');
  el.setAttribute('name', name);
  document.body.append(el);
  return el as MaiIcon;
}

function useHref(el: MaiIcon): string | null {
  return el.querySelector('use')?.getAttribute('href') ?? null;
}

describe('mai-icon', () => {
  beforeEach(() => {
    document.body.innerHTML = '';
  });

  it('用 svg + use 引用对应 symbol', async () => {
    const el = make();
    await el.updateComplete;
    const icon = el.querySelector('svg.mai-icon');
    expect(icon?.namespaceURI).toBe('http://www.w3.org/2000/svg');
    expect(el.querySelector('use')?.namespaceURI).toBe('http://www.w3.org/2000/svg');
    expect(icon?.getAttribute('aria-hidden')).toBe('true');
    expect(icon?.getAttribute('role')).toBeNull();
    expect(useHref(el)).toBe('#icon-sousuo');
    expect(document.getElementById('mai-icon-sprite')?.querySelector('#icon-sousuo')).toBeTruthy();
  });

  it('带 icon- 前缀也能对上', async () => {
    const el = make('icon-guanbi');
    await el.updateComplete;
    expect(useHref(el)).toBe('#icon-guanbi');
    expect(el.querySelector('svg.mai-icon')?.getAttribute('data-name')).toBe('guanbi');
  });

  it('不认识的名字不引用 symbol', async () => {
    const el = make('not-a-glyph');
    await el.updateComplete;
    expect(el.querySelector('use')).toBeNull();
  });

  it('有 label 时给读屏用，没有就隐藏', async () => {
    const el = make('sousuo');
    el.label = '搜索';
    await el.updateComplete;
    const icon = el.querySelector('svg.mai-icon');
    expect(icon?.getAttribute('role')).toBe('img');
    expect(icon?.getAttribute('aria-label')).toBe('搜索');
    expect(icon?.getAttribute('aria-hidden')).toBeNull();
  });

  it('换 name 会换引用', async () => {
    const el = make('sousuo');
    await el.updateComplete;
    el.name = 'guanbi';
    await el.updateComplete;
    expect(useHref(el)).toBe('#icon-guanbi');
  });

  it('清单里的每个类名都有 symbol，雪碧图只插一次', async () => {
    expect(Object.keys(ICON_GLYPHS)).toHaveLength(ICON_COUNT);
    expect(ICON_CATALOG).toHaveLength(ICON_COUNT);
    expect(ICON_CATALOG.some((item) => item.name === '项目历史' && item.fontClass === 'xiangmulishi')).toBe(true);
    expect(ICON_CATALOG.some((item) => item.name === '个性化' && item.fontClass === 'gexinghua')).toBe(true);
    expect(ICON_CATALOG.some((item) => item.name === '记忆' && item.fontClass === 'jiyi')).toBe(true);
    expect(ICON_COUNT).toBe(126);
    const first = make('sousuo');
    const second = make('guanbi');
    await first.updateComplete;
    await second.updateComplete;
    expect(document.querySelectorAll('#mai-icon-sprite')).toHaveLength(1);
    const sprite = document.getElementById('mai-icon-sprite');
    for (const name of Object.keys(ICON_GLYPHS)) {
      expect(sprite?.querySelector(`#icon-${CSS.escape(name)}`)).toBeTruthy();
    }
  });
});
