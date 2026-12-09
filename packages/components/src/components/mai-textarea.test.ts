import { beforeEach, describe, expect, it } from 'vitest';
import { MaiTextarea } from './mai-textarea';

function make(): MaiTextarea {
  const el = document.createElement('mai-textarea');
  document.body.append(el);
  return el as MaiTextarea;
}

describe('mai-textarea', () => {
  beforeEach(() => {
    document.body.innerHTML = '';
  });

  it('渲染内部 textarea.mai-textarea', async () => {
    const el = make();
    el.placeholder = '这段说明会出现在卡片上';
    await el.updateComplete;
    const area = el.querySelector<HTMLTextAreaElement>('textarea.mai-textarea');
    expect(area).toBeTruthy();
    expect(area?.placeholder).toBe('这段说明会出现在卡片上');
  });

  it('invalid 同步 aria-invalid；无 data-status', async () => {
    const el = make();
    el.invalid = true;
    await el.updateComplete;
    const area = el.querySelector<HTMLTextAreaElement>('textarea');
    expect(area?.getAttribute('aria-invalid')).toBe('true');
    expect(area?.hasAttribute('data-status')).toBe(false);
  });

  it('disabled / value / rows 透传', async () => {
    const el = make();
    el.value = '说明';
    el.disabled = true;
    el.rows = 5;
    await el.updateComplete;
    const area = el.querySelector<HTMLTextAreaElement>('textarea');
    expect(area?.value).toBe('说明');
    expect(area?.disabled).toBe(true);
    expect(Number(area?.rows)).toBe(5);
  });

  it('输入时回写 value', async () => {
    const el = make();
    await el.updateComplete;
    const area = el.querySelector<HTMLTextAreaElement>('textarea')!;
    area.value = '多行内容';
    area.dispatchEvent(new Event('input', { bubbles: true }));
    expect(el.value).toBe('多行内容');
  });

  it('label 可选：有文案时包一层，无文案时只有控件', async () => {
    const el = make();
    await el.updateComplete;
    expect(el.querySelector('.mai-field-label')).toBeNull();

    el.label = '说明';
    await el.updateComplete;
    const wrap = el.querySelector('label.mai-field-label');
    expect(wrap?.querySelector('.mai-field-label__text')?.textContent).toBe('说明');
    expect(wrap?.querySelector('textarea.mai-textarea')).toBeTruthy();
  });
});
