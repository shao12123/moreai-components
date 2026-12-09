import { beforeEach, describe, expect, it } from 'vitest';
import { MaiInput } from './mai-input';

function make(): MaiInput {
  const el = document.createElement('mai-input');
  document.body.append(el);
  return el as MaiInput;
}

describe('mai-input', () => {
  beforeEach(() => {
    document.body.innerHTML = '';
  });

  it('渲染内部 input.mai-field', async () => {
    const el = make();
    el.placeholder = '输入供应商名称';
    await el.updateComplete;
    const input = el.querySelector<HTMLInputElement>('input.mai-field');
    expect(input).toBeTruthy();
    expect(input?.placeholder).toBe('输入供应商名称');
    expect(input?.disabled).toBe(false);
  });

  it('value / disabled 同步到内部 input', async () => {
    const el = make();
    el.value = '周报技能';
    el.disabled = true;
    await el.updateComplete;
    const input = el.querySelector<HTMLInputElement>('input');
    expect(input?.value).toBe('周报技能');
    expect(input?.disabled).toBe(true);
    expect(el.hasAttribute('disabled')).toBe(true);
  });

  it('invalid 与 status=error 都打上 aria-invalid', async () => {
    const el = make();
    el.invalid = true;
    await el.updateComplete;
    expect(el.querySelector('input')?.getAttribute('aria-invalid')).toBe('true');

    el.invalid = false;
    el.status = 'error';
    await el.updateComplete;
    expect(el.querySelector('input')?.getAttribute('aria-invalid')).toBe('true');
    expect(el.querySelector('input')?.getAttribute('data-status')).toBe('error');
  });

  it('success / warning 走 data-status，不强制 aria-invalid', async () => {
    const el = make();
    el.status = 'success';
    await el.updateComplete;
    expect(el.querySelector('input')?.getAttribute('data-status')).toBe('success');
    expect(el.querySelector('input')?.hasAttribute('aria-invalid')).toBe(false);

    el.status = 'warning';
    await el.updateComplete;
    expect(el.querySelector('input')?.getAttribute('data-status')).toBe('warning');
  });

  it('输入时回写 value', async () => {
    const el = make();
    await el.updateComplete;
    const input = el.querySelector<HTMLInputElement>('input')!;
    input.value = '新内容';
    input.dispatchEvent(new Event('input', { bubbles: true }));
    expect(el.value).toBe('新内容');
  });

  it('label 可选：有文案时包一层，无文案时只有控件', async () => {
    const el = make();
    await el.updateComplete;
    expect(el.querySelector('.mai-field-label')).toBeNull();
    expect(el.querySelector('input.mai-field')).toBeTruthy();

    el.label = '名称';
    await el.updateComplete;
    const wrap = el.querySelector('label.mai-field-label');
    expect(wrap).toBeTruthy();
    expect(wrap?.querySelector('.mai-field-label__text')?.textContent).toBe('名称');
    expect(wrap?.querySelector('input.mai-field')).toBeTruthy();
  });
});
