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
