import { beforeEach, describe, expect, it, vi } from 'vitest';
import { MaiComposer } from './mai-composer';

function make(attrs: Record<string, string> = {}): MaiComposer {
  const el = document.createElement('mai-composer') as MaiComposer;
  for (const [key, value] of Object.entries(attrs)) el.setAttribute(key, value);
  document.body.append(el);
  return el;
}

describe('mai-composer', () => {
  beforeEach(() => {
    document.body.innerHTML = '';
  });

  it('默认 chat：figma 壳 + textarea + 发送禁用', async () => {
    const el = make();
    await el.updateComplete;
    expect(el.querySelector('.composer.composer-figma')).toBeTruthy();
    expect(el.querySelector('textarea')).toBeTruthy();
    expect((el.querySelector('.composer-send') as HTMLButtonElement).disabled).toBe(true);
    expect(el.querySelector('.composer-plus mai-icon')?.getAttribute('name')).toBe('jia');
    expect(el.querySelector('.composer-send mai-icon')?.getAttribute('name')).toBe('shang-xiao');
  });

  it('home：模式 Tab、积分、速度、建议词', async () => {
    const el = make({
      variant: 'home',
      suggestions: JSON.stringify(['帮我写一份方案', '总结要点']),
      'credits-text': '还剩 90 积分',
    });
    await el.updateComplete;
    expect(el.querySelector('.home-composer')).toBeTruthy();
    expect(el.querySelectorAll('.home-mode').length).toBeGreaterThan(3);
    expect(el.querySelector('.home-credits')?.textContent).toContain('还剩 90 积分');
    expect(el.querySelectorAll('.home-suggest button').length).toBe(2);
    expect(el.querySelector('.home-icon-btn.composer-plus mai-icon')?.getAttribute('name')).toBe('jia');
    expect(el.querySelector('.home-send mai-icon')?.getAttribute('name')).toBe('shang-xiao');
    expect(el.querySelector('.home-credits .home-icon-btn mai-icon')?.getAttribute('name')).toBe(
      'guanbi-xiao',
    );
    expect(el.querySelector('.home-suggest mai-icon')?.getAttribute('name')).toBe('jiantouyoushangxiao');
    expect(el.querySelector('.home-credits mai-icon[name="shandian"]')).toBeTruthy();
  });

  it('有文案时可发送并派发 submit', async () => {
    const el = make({ variant: 'chat' });
    await el.updateComplete;
    const onSubmit = vi.fn();
    el.addEventListener('submit', onSubmit);
    el.value = '你好';
    await el.updateComplete;
    const send = el.querySelector('.composer-send') as HTMLButtonElement;
    expect(send.disabled).toBe(false);
    send.click();
    expect(onSubmit).toHaveBeenCalledTimes(1);
    expect(onSubmit.mock.calls[0][0].detail.value).toBe('你好');
  });

  it('home 切换 mode 派发 mode-change', async () => {
    const el = make({ variant: 'home' });
    await el.updateComplete;
    const onMode = vi.fn();
    el.addEventListener('mode-change', onMode);
    const btn = [...el.querySelectorAll('.home-mode')].find((node) =>
      node.textContent?.includes('PPT 制作'),
    ) as HTMLButtonElement;
    btn.click();
    await el.updateComplete;
    expect(el.mode).toBe('PPT 制作');
    expect(onMode.mock.calls[0][0].detail.mode).toBe('PPT 制作');
  });

  it('credits-hidden 隐藏积分条', async () => {
    const el = make({ variant: 'home', 'credits-hidden': '' });
    el.creditsHidden = true;
    await el.updateComplete;
    expect(el.querySelector('.home-credits')).toBeNull();
  });

  it.each(['home', 'chat'])('%s 支持仅附件发送，忽略输入法确认和换行', async (variant) => {
    const el = make({ variant, 'has-attachments': '' });
    await el.updateComplete;
    const submit = vi.fn();
    el.addEventListener('submit', submit);
    const input = el.querySelector('textarea')!;
    const enter = (options: KeyboardEventInit) =>
      input.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', ...options }));
    enter({ isComposing: true });
    enter({ keyCode: 229 });
    enter({ shiftKey: true });
    expect(submit).not.toHaveBeenCalled();
    enter({});
    el.hasAttachments = false;
    enter({});
    expect(submit).toHaveBeenCalledTimes(1);
  });

  it('首页默认使用工作助手，模式同时更新提示和四个建议', async () => {
    const el = make({ variant: 'home' });
    await el.updateComplete;
    expect(el.querySelector('.home-mode.is-on')?.textContent?.trim()).toBe('工作助手');
    const buttons = el.querySelectorAll<HTMLButtonElement>('.home-mode');
    expect(buttons.length).toBe(7);
    const prompts = new Set<string>();
    const suggestions = new Set<string>();
    for (const tab of buttons) {
      tab.click();
      await el.updateComplete;
      prompts.add(el.querySelector('textarea')!.placeholder);
      const examples = el.querySelectorAll('.home-suggest button');
      expect(examples.length).toBe(4);
      suggestions.add(examples[0].textContent!.trim());
    }
    expect(prompts.size).toBe(7);
    expect(suggestions.size).toBe(7);
    el.suggestions = '[]';
    el.placeholder = '自定义输入';
    await el.updateComplete;
    expect(el.querySelector('.home-suggest')).toBeNull();
    expect(el.querySelector('textarea')!.placeholder).toBe('自定义输入');
  });
});
