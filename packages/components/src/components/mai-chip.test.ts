import { beforeEach, describe, expect, it, vi } from 'vitest';
import { MaiChip, type ChipSelectDetail } from './mai-chip';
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


describe('mai-chip select event', () => {
  beforeEach(() => { document.body.innerHTML = ''; });
  async function mount() {
    const row = document.createElement('mai-chips');
    row.innerHTML = '<mai-chip value="" selected>全部</mai-chip><mai-chip value="office"><span><svg aria-hidden="true"><path /></svg>办公协作</span></mai-chip><mai-chip value="blocked" disabled>禁用</mai-chip>';
    document.body.append(row);
    const chips = [...row.querySelectorAll('mai-chip')];
    await Promise.all(chips.map(chip => chip.updateComplete));
    return { row, chips };
  }
  it('nested content activates once with a stable chip target and a directly usable payload', async () => {
    const { row, chips } = await mount();
    const listener = vi.fn(); row.addEventListener('select', listener);
    const click = vi.fn(); row.addEventListener('click', click);
    chips[1]!.querySelector('path')!.dispatchEvent(new MouseEvent('click', { bubbles: true }));
    expect(listener).toHaveBeenCalledTimes(1);
    const event = listener.mock.calls[0]![0] as CustomEvent<ChipSelectDetail>;
    expect(event.target).toBe(chips[1]);
    expect(event.detail).toEqual({ value: 'office', label: '办公协作' });
    expect(event.bubbles).toBe(true); expect(event.composed).toBe(true);
    expect(click).toHaveBeenCalledTimes(1);
    expect(chips.map(chip => chip.selected)).toEqual([true, false, false]);
  });
  it('keeps the empty value, supports repeated activation and does not emit for property updates', async () => {
    const { row, chips } = await mount(); const listener = vi.fn();row.addEventListener('select', listener);
    chips[0]!.querySelector('button')!.click(); chips[0]!.querySelector('button')!.click();
    expect(listener).toHaveBeenCalledTimes(2);
    expect((listener.mock.calls[0]![0] as CustomEvent<ChipSelectDetail>).detail).toEqual({ value: '', label: '全部' });
    chips[1]!.selected = true; await chips[1]!.updateComplete;
    expect(listener).toHaveBeenCalledTimes(2);
  });
  it('does not emit for disabled items, including before the next render', async () => {
    const { row, chips } = await mount(); const listener = vi.fn();row.addEventListener('select', listener);
    chips[2]!.querySelector('button')!.click();
    chips[1]!.disabled = true; chips[1]!.querySelector('button')!.click();
    expect(listener).not.toHaveBeenCalled();
  });
  it('lets a row manage single selection directly from the custom event', async () => {
    const { row, chips } = await mount();
    row.addEventListener('select', event => chips.forEach(chip => { chip.selected = chip === event.target; }));
    chips[1]!.querySelector('button')!.click();
    await Promise.all(chips.map(chip => chip.updateComplete));
    expect(chips.map(chip => chip.selected)).toEqual([false, true, false]);
    expect(chips[1]!.querySelector('button')!.getAttribute('aria-pressed')).toBe('true');
  });
  it('supports standalone chips and reads the current label after content changes', async () => {
    const chip = document.createElement('mai-chip');chip.textContent='原文';chip.value='one';document.body.append(chip);await chip.updateComplete;
    const listener=vi.fn();chip.addEventListener('select',listener);
    chip.querySelector('.mai-chip__content')!.textContent='Translated label';
    chip.querySelector('button')!.click();
    expect((listener.mock.calls[0]![0] as CustomEvent<ChipSelectDetail>).detail).toEqual({value:'one',label:'Translated label'});
  });
});
