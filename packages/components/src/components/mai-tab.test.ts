import { beforeEach, describe, expect, it } from 'vitest';
import { MaiTab } from './mai-tab';
import { MaiTabs } from './mai-tabs';

describe('mai-tabs / mai-tab', () => {
  beforeEach(() => {
    document.body.innerHTML = '';
  });

  it('投影文案并反射 selected', async () => {
    const tab = document.createElement('mai-tab') as MaiTab;
    tab.value = 'ppt';
    tab.textContent = 'PPT';
    document.body.append(tab);
    await tab.updateComplete;
    expect(tab.querySelector('.mai-tab__content')?.textContent?.trim()).toBe('PPT');
    tab.selected = true;
    await tab.updateComplete;
    expect(tab.getAttribute('selected')).not.toBeNull();
    expect(tab.querySelector('button')?.getAttribute('aria-selected')).toBe('true');
  });

  it('点击项同步 selected 并触发 change', async () => {
    const tabs = document.createElement('mai-tabs') as MaiTabs;
    tabs.innerHTML = '<mai-tab value="a">A</mai-tab><mai-tab value="b" selected>B</mai-tab>';
    document.body.append(tabs);
    await tabs.updateComplete;
    const a = tabs.querySelector('mai-tab[value="a"]') as MaiTab;
    const b = tabs.querySelector('mai-tab[value="b"]') as MaiTab;
    await a.updateComplete;
    await b.updateComplete;
    let value = '';
    tabs.addEventListener('change', ((e: CustomEvent) => {
      value = e.detail.value;
    }) as EventListener);
    a.querySelector('button')?.click();
    await a.updateComplete;
    await b.updateComplete;
    expect(a.selected).toBe(true);
    expect(b.selected).toBe(false);
    expect(value).toBe('a');
    expect(tabs.value).toBe('a');
  });

  it('value 属性与 JS 属性可驱动选中项，并保持可取消的 change', async () => {
    const tabs = document.createElement('mai-tabs') as MaiTabs;
    tabs.setAttribute('value', 'b');
    tabs.innerHTML = '<mai-tab value="a" selected>A</mai-tab><mai-tab value="b">B</mai-tab><mai-tab value="c">C</mai-tab>';
    document.body.append(tabs);
    await tabs.updateComplete;
    const a = tabs.querySelector('mai-tab[value="a"]') as MaiTab;
    const b = tabs.querySelector('mai-tab[value="b"]') as MaiTab;
    const c = tabs.querySelector('mai-tab[value="c"]') as MaiTab;
    await Promise.all([a.updateComplete, b.updateComplete, c.updateComplete]);
    expect(a.selected).toBe(false);
    expect(b.selected).toBe(true);
    expect(c.selected).toBe(false);
    expect(tabs.getAttribute('value')).toBe('b');
    expect(b.querySelector('button')?.getAttribute('aria-selected')).toBe('true');

    // 父级写回新值：选中态跟随，value 属性同步反射。
    tabs.value = 'c';
    await tabs.updateComplete;
    await Promise.all([a.updateComplete, b.updateComplete, c.updateComplete]);
    expect(tabs.getAttribute('value')).toBe('c');
    expect(a.selected).toBe(false);
    expect(b.selected).toBe(false);
    expect(c.selected).toBe(true);

    // 点击仍发可取消的 change，并把点击值反映到 value，供父级写回或拒绝。
    let changed = '';
    let cancelable = false;
    tabs.addEventListener('change', ((event: CustomEvent) => {
      changed = event.detail.value;
      cancelable = event.cancelable;
      event.preventDefault();
    }) as EventListener);
    a.querySelector('button')?.click();
    await tabs.updateComplete;
    await Promise.all([a.updateComplete, b.updateComplete, c.updateComplete]);
    expect(changed).toBe('a');
    expect(cancelable).toBe(true);
    expect(tabs.value).toBe('a');
    expect(a.selected).toBe(true);
    expect(c.selected).toBe(false);

    // 父级不接受点击结果时，把旧值写回即可恢复选中。
    tabs.value = 'c';
    await tabs.updateComplete;
    await Promise.all([a.updateComplete, b.updateComplete, c.updateComplete]);
    expect(a.selected).toBe(false);
    expect(c.selected).toBe(true);
  });

  it('不传 value 的旧用法保持原行为：selected 子项有效，点击同步并触发 change', async () => {
    const tabs = document.createElement('mai-tabs') as MaiTabs;
    tabs.innerHTML = '<mai-tab value="a">A</mai-tab><mai-tab value="b" selected>B</mai-tab>';
    document.body.append(tabs);
    await tabs.updateComplete;
    const a = tabs.querySelector('mai-tab[value="a"]') as MaiTab;
    const b = tabs.querySelector('mai-tab[value="b"]') as MaiTab;
    await Promise.all([a.updateComplete, b.updateComplete]);
    expect(a.selected).toBe(false);
    expect(b.selected).toBe(true);
    let changed = '';
    tabs.addEventListener('change', ((e: CustomEvent) => {
      changed = e.detail.value;
    }) as EventListener);
    a.querySelector('button')?.click();
    await tabs.updateComplete;
    await Promise.all([a.updateComplete, b.updateComplete]);
    expect(a.selected).toBe(true);
    expect(b.selected).toBe(false);
    expect(changed).toBe('a');
  });

  it('受控模式下替换子项后仍按 value 选中对应项', async () => {
    const tabs = document.createElement('mai-tabs') as MaiTabs;
    tabs.innerHTML = '<mai-tab value="a">A</mai-tab><mai-tab value="b">B</mai-tab>';
    tabs.value = 'b';
    document.body.append(tabs);
    await tabs.updateComplete;
    await Promise.resolve();
    tabs.innerHTML = '<mai-tab value="a">A</mai-tab><mai-tab value="b">B</mai-tab><mai-tab value="c">C</mai-tab>';
    await Promise.resolve();
    await tabs.updateComplete;
    const b = tabs.querySelector('mai-tab[value="b"]') as MaiTab;
    const c = tabs.querySelector('mai-tab[value="c"]') as MaiTab;
    await Promise.all([b.updateComplete, c.updateComplete]);
    expect(b.selected).toBe(true);
    expect(c.selected).toBe(false);
  });

  it('appearance 反射 line / segmented', async () => {
    const tabs = document.createElement('mai-tabs') as MaiTabs;
    tabs.appearance = 'segmented';
    document.body.append(tabs);
    await tabs.updateComplete;
    expect(tabs.getAttribute('appearance')).toBe('segmented');
    tabs.appearance = 'line';
    await tabs.updateComplete;
    expect(tabs.getAttribute('appearance')).toBe('line');
  });
});
