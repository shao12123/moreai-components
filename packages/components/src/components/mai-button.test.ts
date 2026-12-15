import { beforeEach, describe, expect, it } from 'vitest';
import { MaiButton } from './mai-button';

function make(text = '保存'): MaiButton {
  const el = document.createElement('mai-button');
  el.textContent = text;
  document.body.append(el);
  return el as MaiButton;
}

describe('mai-button', () => {
  beforeEach(() => {
    document.body.innerHTML = '';
  });

  it('把作者写的文字搬进内部按钮', async () => {
    const el = make();
    await el.updateComplete;
    const button = el.querySelector<HTMLButtonElement>('button.mai-btn');
    expect(button).toBeTruthy();
    expect(button?.textContent?.trim()).toBe('保存');
    expect(button?.disabled).toBe(false);
    expect(button?.classList.contains('mai-btn-primary')).toBe(true);
  });

  it('disabled 同步到内部按钮并反射到 host', async () => {
    const el = make();
    el.disabled = true;
    await el.updateComplete;
    expect(el.hasAttribute('disabled')).toBe(true);
    expect(el.querySelector<HTMLButtonElement>('button')?.disabled).toBe(true);
  });

  it('loading 时禁用并出现 spinner，文案还在', async () => {
    const el = make();
    await el.updateComplete;
    el.loading = true;
    await el.updateComplete;
    const button = el.querySelector<HTMLButtonElement>('button');
    expect(button?.disabled).toBe(true);
    expect(button?.getAttribute('aria-busy')).toBe('true');
    expect(el.querySelector('.mai-btn__spinner')).toBeTruthy();
    expect(button?.textContent?.trim()).toContain('保存');
  });

  it('内部按钮的 click 会冒泡出 host', async () => {
    const el = make();
    await el.updateComplete;
    let clicked = 0;
    el.addEventListener('click', () => {
      clicked += 1;
    });
    el.querySelector<HTMLButtonElement>('button')?.click();
    expect(clicked).toBe(1);
  });

  it('type、variant、size 透传到内部按钮', async () => {
    const el = make();
    el.type = 'submit';
    el.variant = 'danger';
    el.size = 'sm';
    await el.updateComplete;
    const button = el.querySelector('button');
    expect(button?.getAttribute('type')).toBe('submit');
    expect(button?.classList.contains('mai-btn-danger')).toBe(true);
    expect(button?.classList.contains('mai-btn-sm')).toBe(true);
    expect(el.getAttribute('variant')).toBe('danger');
  });

  it('扩展变体与尺寸 class', async () => {
    const el = make();
    el.variant = 'brand-outline';
    el.size = 'lg';
    await el.updateComplete;
    const button = el.querySelector('button');
    expect(button?.classList.contains('mai-btn-brand-outline')).toBe(true);
    expect(button?.classList.contains('mai-btn-lg')).toBe(true);

    el.variant = 'danger-ghost';
    el.size = 'icon';
    await el.updateComplete;
    expect(button?.classList.contains('mai-btn-danger-ghost')).toBe(true);
    expect(button?.classList.contains('mai-btn-icon')).toBe(true);
  });

  it('round + icon 写出正圆 class', async () => {
    const el = make('');
    el.variant = 'outline';
    el.size = 'icon';
    el.round = true;
    el.setAttribute('aria-label', '收藏');
    el.innerHTML = '<span class="probe">★</span>';
    await el.updateComplete;
    const button = el.querySelector('button');
    expect(el.hasAttribute('round')).toBe(true);
    expect(button?.classList.contains('mai-btn-icon')).toBe(true);
    expect(button?.classList.contains('mai-btn-round')).toBe(true);
  });

  it('replaceProjectedHtml 刷新投影槽且不拆内部按钮', async () => {
    const el = make('<span class="probe">A</span>');
    el.variant = 'outline';
    el.size = 'icon';
    el.round = true;
    await el.updateComplete;
    el.replaceProjectedHtml('<span class="probe">B</span>');
    expect(el.querySelector('.mai-btn__content .probe')?.textContent).toBe('B');
    expect(el.querySelector('button.mai-btn')).toBeTruthy();
    el.round = false;
    await el.updateComplete;
    expect(el.querySelector('.mai-btn__content .probe')?.textContent).toBe('B');
  });
});
