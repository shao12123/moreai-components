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
      'credits-text': '还剩 90 积分',
    });
    el.suggestions = ['帮我写一份方案', '总结要点'];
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

  it('列表参数只接受 JS property 数组，HTML attribute 的 JSON 字符串不生效', async () => {
    const el = make({
      variant: 'home',
      modes: '["旧模式"]',
      speeds: '["旧速度"]',
      suggestions: '["旧建议"]',
    });
    await el.updateComplete;
    expect(el.modes).toBeUndefined();
    expect(el.speeds).toBeUndefined();
    expect(el.suggestions).toBeUndefined();
    expect(el.querySelectorAll('.home-mode').length).toBe(7);
    expect(el.querySelector('.home-speed-btn')?.textContent?.trim()).toBe('快速');
    expect(el.querySelectorAll('.home-suggest button').length).toBe(4);
  });

  it('自定义 modes / speeds / suggestions 用数组 property 赋值，[] 隐藏建议词', async () => {
    const el = make({ variant: 'home' });
    await el.updateComplete;
    el.modes = ['研报', '客服'];
    el.speeds = ['标准', '精细'];
    el.suggestions = ['总结这份文档', '列出待办'];
    await el.updateComplete;

    const modes = [...el.querySelectorAll<HTMLButtonElement>('.home-mode')];
    expect(modes.map((node) => node.textContent?.trim())).toEqual(['研报', '客服']);
    expect(el.querySelector('.home-mode.is-on')?.textContent?.trim()).toBe('研报');
    expect(el.querySelector('.home-speed-btn')?.textContent?.trim()).toBe('标准');
    const suggests = [...el.querySelectorAll<HTMLButtonElement>('.home-suggest button')];
    expect(suggests.map((node) => node.textContent?.trim())).toEqual(['总结这份文档', '列出待办']);

    const onMode = vi.fn();
    const onSpeed = vi.fn();
    const onSuggest = vi.fn();
    el.addEventListener('mode-change', onMode);
    el.addEventListener('speed-change', onSpeed);
    el.addEventListener('suggest', onSuggest);

    modes[1].click();
    await el.updateComplete;
    expect(el.mode).toBe('客服');
    expect(onMode.mock.calls[0][0].detail).toEqual({ mode: '客服' });

    (el.querySelector('.home-speed-btn') as HTMLButtonElement).click();
    await el.updateComplete;
    expect(el.querySelector('.home-speed-menu')?.hasAttribute('hidden')).toBe(false);
    const speeds = [...el.querySelectorAll<HTMLButtonElement>('.home-speed-menu button')];
    expect(speeds.map((node) => node.textContent?.trim())).toEqual(['标准', '精细']);
    speeds[1].click();
    await el.updateComplete;
    expect(el.speed).toBe('精细');
    expect(onSpeed.mock.calls[0][0].detail).toEqual({ speed: '精细' });

    suggests[0].click();
    await el.updateComplete;
    expect(el.value).toBe('总结这份文档');
    expect(onSuggest.mock.calls[0][0].detail).toEqual({ value: '总结这份文档' });

    el.suggestions = [];
    await el.updateComplete;
    expect(el.querySelector('.home-suggest')).toBeNull();

    el.suggestions = ['恢复了建议'];
    await el.updateComplete;
    expect(el.querySelectorAll('.home-suggest button').length).toBe(1);
  });

  it('切换英文后内置默认建议词跟随语言', async () => {
    const el = make({ variant: 'home', locale: 'en-US' });
    await el.updateComplete;
    expect(el.querySelector('.home-mode.is-on')?.textContent?.trim()).toBe('Work assistant');
    expect(el.querySelectorAll('.home-suggest button').length).toBe(4);
    expect(el.querySelector('.home-suggest button')?.textContent?.trim()).toBe('Write me a proposal');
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

  it('首页设计与研究入口位于 PPT 和定时任务之间，切换后更新提示和建议', async () => {
    const el = make({ variant: 'home' });
    await el.updateComplete;
    const tabs = [...el.querySelectorAll<HTMLButtonElement>('.home-mode')];
    expect(tabs.map(tab => tab.dataset.modeKey)).toEqual([
      'assistant', 'doc', 'data', 'ppt', 'design', 'research', 'schedule',
    ]);
    for (const [index, label] of [[4, '创意设计'], [5, '深度研究']] as const) {
      tabs[index].click();
      await el.updateComplete;
      expect(el.mode).toBe(label);
      expect(tabs[index].getAttribute('aria-selected')).toBe('true');
      expect(el.querySelector('textarea')?.placeholder).toContain(label.slice(2));
      expect(el.querySelectorAll('.home-suggest button')).toHaveLength(4);
    }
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
    el.suggestions = [];
    el.placeholder = '自定义输入';
    await el.updateComplete;
    expect(el.querySelector('.home-suggest')).toBeNull();
    expect(el.querySelector('textarea')!.placeholder).toBe('自定义输入');
  });
});
