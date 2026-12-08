import { beforeEach, describe, expect, it } from 'vitest';
import { MaiTag } from './mai-tag';

function make(text = '默认'): MaiTag {
  const el = document.createElement('mai-tag');
  el.textContent = text;
  document.body.append(el);
  return el as MaiTag;
}

describe('mai-tag', () => {
  beforeEach(() => {
    document.body.innerHTML = '';
  });

  it('把作者写的文字搬进内部标签', async () => {
    const el = make();
    await el.updateComplete;
    const tag = el.querySelector('span.mai-tag');
    expect(tag).toBeTruthy();
    expect(tag?.textContent?.trim()).toBe('默认');
    expect(tag?.classList.contains('mai-tag-brand')).toBe(false);
    expect(el.getAttribute('variant')).toBe('neutral');
  });

  it('变体透传到内部标签并反射到 host', async () => {
    const el = make('已添加');
    el.variant = 'success';
    await el.updateComplete;
    const tag = el.querySelector('span.mai-tag');
    expect(tag?.classList.contains('mai-tag-success')).toBe(true);
    expect(tag?.textContent?.trim()).toBe('已添加');
    expect(el.getAttribute('variant')).toBe('success');
  });

  it('五个变体都能切，文案不被清掉', async () => {
    const el = make('状态');
    await el.updateComplete;
    for (const variant of ['brand', 'success', 'warning', 'error', 'neutral'] as const) {
      el.variant = variant;
      await el.updateComplete;
      const tag = el.querySelector('span.mai-tag');
      expect(tag?.textContent?.trim()).toBe('状态');
      if (variant === 'neutral') {
        expect(tag?.className).toBe('mai-tag');
      } else {
        expect(tag?.classList.contains(`mai-tag-${variant}`)).toBe(true);
      }
    }
  });

  it('不认识的变体退回中性', async () => {
    const el = make('默认');
    await el.updateComplete;
    el.variant = 'accent' as MaiTag['variant'];
    await el.updateComplete;
    const tag = el.querySelector('span.mai-tag');
    expect(tag?.className).toBe('mai-tag');
    expect(tag?.textContent?.trim()).toBe('默认');
  });
});
