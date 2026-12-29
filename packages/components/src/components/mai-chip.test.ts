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

  it('selected 属性与 JS 属性可由页面按业务状态写回', async () => {
    const el = document.createElement('mai-chip') as MaiChip;
    el.value = 'office';
    el.textContent = '办公协作';
    el.setAttribute('selected', '');
    document.body.append(el);
    await el.updateComplete;
    expect(el.selected).toBe(true);
    expect(el.getAttribute('selected')).not.toBeNull();
    expect(el.querySelector('button')?.getAttribute('aria-pressed')).toBe('true');

    el.removeAttribute('selected');
    await el.updateComplete;
    expect(el.selected).toBe(false);
    expect(el.getAttribute('selected')).toBeNull();
    expect(el.querySelector('button')?.getAttribute('aria-pressed')).toBe('false');

    el.selected = true;
    await el.updateComplete;
    expect(el.getAttribute('selected')).not.toBeNull();
    expect(el.querySelector('button')?.getAttribute('aria-pressed')).toBe('true');
  });

  it('页面可在 mai-chips 上监听冒泡 click 并写回单选状态', async () => {
    const row = document.createElement('mai-chips');
    row.innerHTML =
      '<mai-chip value="all" selected>全部</mai-chip><mai-chip value="office">办公协作</mai-chip>';
    document.body.append(row);
    const chips = Array.from(row.querySelectorAll('mai-chip')) as MaiChip[];
    await Promise.all(chips.map((chip) => chip.updateComplete));

    row.addEventListener('click', (event) => {
      const chip = (event.target as Element | null)?.closest?.('mai-chip') as MaiChip | null;
      if (!chip || chip.disabled) return;
      chips.forEach((item) => {
        item.selected = item === chip;
      });
    });

    chips[1]!.querySelector('button')?.click();
    await Promise.all(chips.map((chip) => chip.updateComplete));
    expect(chips[0]!.selected).toBe(false);
    expect(chips[1]!.selected).toBe(true);
    expect(chips[1]!.querySelector('button')?.getAttribute('aria-pressed')).toBe('true');

    chips[0]!.querySelector('button')?.click();
    await Promise.all(chips.map((chip) => chip.updateComplete));
    expect(chips[0]!.selected).toBe(true);
    expect(chips[1]!.selected).toBe(false);
  });

  it('禁用的 chip 不派发点击', async () => {
    const el = document.createElement('mai-chip') as MaiChip;
    el.textContent = '禁用';
    el.disabled = true;
    document.body.append(el);
    await el.updateComplete;
    let clicked = false;
    el.addEventListener('click', () => {
      clicked = true;
    });
    el.querySelector('button')?.click();
    expect(clicked).toBe(false);
    expect(el.selected).toBe(false);
  });
});
