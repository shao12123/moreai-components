import { beforeEach, describe, expect, it } from 'vitest';
import { MaiSearch } from './mai-search';

describe('mai-search', () => {
  beforeEach(() => {
    document.body.innerHTML = '';
  });

  it('输入同步 value 并显示清除', async () => {
    const el = document.createElement('mai-search') as MaiSearch;
    el.placeholder = '搜索';
    document.body.append(el);
    await el.updateComplete;
    const input = el.querySelector('input') as HTMLInputElement;
    input.value = 'hello';
    input.dispatchEvent(new Event('input', { bubbles: true }));
    await el.updateComplete;
    expect(el.value).toBe('hello');
    expect(el.classList.contains('is-filled')).toBe(true);
    expect(el.querySelector('.mai-search__clear')?.hasAttribute('hidden')).toBe(false);
  });

  it('value 属性与 JS 属性可初始化并写回内部输入框', async () => {
    const el = document.createElement('mai-search') as MaiSearch;
    el.setAttribute('value', 'initial');
    document.body.append(el);
    await el.updateComplete;
    const input = el.querySelector('input') as HTMLInputElement;
    expect(el.value).toBe('initial');
    expect(input.value).toBe('initial');
    expect(el.classList.contains('is-filled')).toBe(true);
    expect(el.querySelector('.mai-search__clear')?.hasAttribute('hidden')).toBe(false);

    el.value = 'updated';
    await el.updateComplete;
    expect(input.value).toBe('updated');

    el.value = '';
    await el.updateComplete;
    expect(input.value).toBe('');
    expect(el.classList.contains('is-filled')).toBe(false);
    expect(el.querySelector('.mai-search__clear')?.hasAttribute('hidden')).toBe(true);
  });

  it('受控桥接：输入和 clear 事件后父级写回 value 能同步内部输入框', async () => {
    const el = document.createElement('mai-search') as MaiSearch;
    document.body.append(el);
    await el.updateComplete;
    const input = el.querySelector('input') as HTMLInputElement;
    let lastValue = '';
    el.addEventListener('input', () => {
      lastValue = el.value;
    });

    input.value = 'ab';
    input.dispatchEvent(new Event('input', { bubbles: true }));
    await el.updateComplete;
    expect(lastValue).toBe('ab');
    expect(el.value).toBe('ab');

    // 模拟父级拒绝这次输入，把旧值写回。
    el.value = 'a';
    await el.updateComplete;
    expect(input.value).toBe('a');
    expect(el.value).toBe('a');

    let cleared = false;
    el.addEventListener('clear', () => {
      cleared = true;
      el.value = '';
    });
    (el.querySelector('.mai-search__clear') as HTMLButtonElement).click();
    await el.updateComplete;
    expect(cleared).toBe(true);
    expect(input.value).toBe('');
    expect(el.value).toBe('');
  });

  it('清除清空并派发 clear / input', async () => {
    const el = document.createElement('mai-search') as MaiSearch;
    el.value = 'x';
    document.body.append(el);
    await el.updateComplete;
    let cleared = false;
    let inputed = false;
    el.addEventListener('clear', () => {
      cleared = true;
    });
    el.addEventListener('input', () => {
      inputed = true;
    });
    (el.querySelector('.mai-search__clear') as HTMLButtonElement).click();
    await el.updateComplete;
    expect(el.value).toBe('');
    expect(cleared).toBe(true);
    expect(inputed).toBe(true);
  });
});
