import { beforeEach, describe, expect, it } from 'vitest';
import { MaiChip } from './mai-chip';
import './mai-chips';

describe('mai-chip', () => {
  beforeEach(() => {
    document.body.innerHTML = '';
  });

  it('投影文案并反射 selected', async () => {
    const el = document.createElement('mai-chip') as MaiChip;
    el.textContent = '全部';
    el.value = '';
    document.body.append(el);
    await el.updateComplete;
    expect(el.querySelector('.mai-chip__content')?.textContent?.trim()).toBe('全部');
    el.selected = true;
    await el.updateComplete;
    expect(el.querySelector('button')?.getAttribute('aria-pressed')).toBe('true');
  });

  it('mai-chips 允许脚本写入子节点', () => {
    const row = document.createElement('mai-chips');
    document.body.append(row);
    row.innerHTML = '<mai-chip selected>A</mai-chip><mai-chip>B</mai-chip>';
    expect(row.querySelectorAll('mai-chip').length).toBe(2);
  });
});
