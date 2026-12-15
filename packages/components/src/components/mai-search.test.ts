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
