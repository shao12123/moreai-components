import { setLocale } from '../i18n';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { MaiComposer, createComposerAttachment } from './mai-composer';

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

  it('首页输入框重新挂载后，单击加号只切换一次菜单', async () => {
    const el = make({ variant: 'home' });
    await el.updateComplete;
    const trigger = el.querySelector<HTMLButtonElement>('.composer-plus')!;
    const menu = el.querySelector<HTMLElement>('.composer-plus-menu')!;
    el.remove();
    document.body.append(el);
    el.requestUpdate();
    await el.updateComplete;
    trigger.click();
    expect(menu.hidden).toBe(false);
    menu.querySelector<HTMLButtonElement>('[data-plus=skill]')!.click();
    expect(menu.querySelector<HTMLElement>('[data-sub=skill]')!.hidden).toBe(false);
    trigger.click();
    expect(menu.hidden).toBe(true);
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
  it('保留工具区扩展，编辑区只使用内置编辑器', async () => {
    const el = make({ variant: 'home' });
    const tools = document.createElement('button'); tools.type = 'button';
    const pick = vi.fn(); tools.addEventListener('click', pick);
    const meta = document.createElement('div'), suggestions = document.createElement('div');
    Object.assign(el, { toolsContent: tools, metaContent: meta, suggestionsContent: suggestions, value: '正文' });
    await el.updateComplete;
    expect('editorContent' in el).toBe(false);
    const input = el.querySelector('textarea');
    for (const change of [{ mode: '文档写作' }, { locale: 'en-US' }, { value: '新值' }, { disabled: true }]) {
      Object.assign(el, change); await el.updateComplete;
      expect(el.querySelector('textarea')).toBe(input);
      expect(el.contains(tools)).toBe(true); expect(el.contains(meta)).toBe(true); expect(el.contains(suggestions)).toBe(true);
    }
    expect(input?.value).toBe('新值');
    tools.click(); expect(pick).toHaveBeenCalledTimes(1);
  });

  it('宿主独立控制发送条件，disabled 优先，点击只发送一次', async () => {
    const el = make({ variant: 'home', value: '正文' });
    const send = vi.fn();
    el.addEventListener('submit', send);
    el.submitEnabled = false;
    await el.updateComplete;
    el.querySelector<HTMLButtonElement>('.home-send')?.click();
    expect(send).not.toHaveBeenCalled();
    el.value = '';
    el.submitEnabled = true;
    await el.updateComplete;
    el.querySelector<HTMLButtonElement>('.home-send')?.click();
    expect(send).toHaveBeenCalledTimes(1);
    el.disabled = true;
    await el.updateComplete;
    expect(el.querySelector<HTMLButtonElement>('.home-send')?.disabled).toBe(true);
    el.querySelector<HTMLButtonElement>('.home-send')?.click();
    expect(send).toHaveBeenCalledTimes(1);
  });

  it('chat 的工具和 meta 扩展不替换内置文本域', async () => {
    const el = make(); const tools = document.createElement('div'), meta = document.createElement('div');
    Object.assign(el, { toolsContent: tools, metaContent: meta }); await el.updateComplete;
    const editor = el.querySelector('textarea'); expect(editor).toBeTruthy();
    expect(el.contains(tools)).toBe(true); expect(el.contains(meta)).toBe(true);
    Object.assign(el, { toolsContent: undefined, metaContent: undefined }); await el.updateComplete;
    expect(el.querySelector('textarea')).toBe(editor); expect(el.querySelector('[data-composer-plus]')).toBeTruthy();
  });

  it('项目菜单受控选择，跳过禁用项，键盘导航与 Escape 回焦', async () => {
    const el = make({ variant: 'home' });
    el.projects = [{ id: 'p1', label: 'Project One' }, { id: 'p2', label: 'Locked', disabled: true }];
    el.projectId = 'p1'; el.projectCreateEnabled = true;
    const selected = vi.fn(); el.addEventListener('project-change', selected);
    await el.updateComplete;
    const trigger = el.querySelector<HTMLButtonElement>('[data-composer-project-trigger]')!;
    trigger.click(); await el.updateComplete;
    const menu = el.querySelector<HTMLElement>('[data-composer-project-menu]')!;
    expect(menu.hidden).toBe(false);
    expect(document.activeElement?.textContent).toContain('Project One');
    menu.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowDown', bubbles: true }));
    expect(document.activeElement?.getAttribute('role')).toBe('menuitem');
    menu.dispatchEvent(new KeyboardEvent('keydown', { key: 'Home', bubbles: true }));
    (document.activeElement as HTMLButtonElement).click(); await el.updateComplete;
    expect(selected).toHaveBeenCalledTimes(1);
    expect(selected.mock.calls[0][0].detail).toEqual({ projectId: null });
    expect(el.projectId).toBe('p1');
    expect(menu.hidden).toBe(true);
    trigger.click(); await el.updateComplete;
    menu.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true })); await el.updateComplete;
    expect(document.activeElement).toBe(trigger);
    expect(menu.hidden).toBe(true);
  });

  it('项目菜单支持新建事件、外部关闭、语言更新和卸载清理', async () => {
    const el = make({ variant: 'home' }); el.projects = []; el.projectCreateEnabled = true;
    const create = vi.fn(); el.addEventListener('project-create', create);
    await el.updateComplete;
    const trigger = el.querySelector<HTMLButtonElement>('[data-composer-project-trigger]')!;
    trigger.click(); await el.updateComplete;
    el.querySelector<HTMLButtonElement>('[data-composer-project-menu] [role=menuitem]')!.click(); await el.updateComplete;
    expect(create).toHaveBeenCalledTimes(1);
    trigger.click(); await el.updateComplete;
    document.body.click(); await el.updateComplete;
    expect(el.querySelector<HTMLElement>('[data-composer-project-menu]')!.hidden).toBe(true);
    el.locale = 'en-US'; await el.updateComplete;
    expect(trigger.textContent).toContain('Select project');
    trigger.click(); await el.updateComplete;
    el.disabled = true; await el.updateComplete;
    expect(trigger.disabled).toBe(true);
    expect(el.querySelector<HTMLElement>('[data-composer-project-menu]')!.hidden).toBe(true);
    el.remove(); document.body.append(el); el.disabled = false; await el.updateComplete;
    trigger.click(); await el.updateComplete;
    document.body.click(); await el.updateComplete;
    expect(el.querySelector<HTMLElement>('[data-composer-project-menu]')!.hidden).toBe(true);
  });

  it('默认附件区显示上传和失败状态，移除只派发请求，不擅自改业务数据', async () => {
    const el = make({ variant: 'home' });
    el.attachments = [{ id: 'a', label: 'file.pdf', status: 'uploading' }, { id: 'b', label: 'bad.csv', status: 'error' }];
    const removed = vi.fn(); el.addEventListener('attachment-remove', removed);
    await el.updateComplete;
    expect(el.querySelector('[aria-busy=true]')).toBeTruthy();
    expect(el.querySelector('[aria-invalid=true]')).toBeTruthy();
    el.querySelector<HTMLButtonElement>('[data-composer-remove]')!.click();
    expect(removed.mock.calls[0][0].detail).toEqual({ id: 'a' });
    expect(el.attachments.length).toBe(2);
    el.disabled = true; await el.updateComplete;
    expect(el.querySelector('[data-composer-remove]')).toBeNull();
  });

  it('外部编辑器附件节点可更新，销毁后无残留内容或重复移除事件', () => {
    const view = createComposerAttachment({ id: 'a', label: 'one', status: 'uploading' });
    document.body.append(view.element);
    const remove = vi.fn(); view.element.addEventListener('attachment-remove', remove);
    view.update({ id: 'a', label: 'two', status: 'error' }, { locale: 'en-US' });
    expect(view.element.textContent).toContain('two');
    expect(view.element.querySelector('[aria-invalid=true]')).toBeTruthy();
    expect(view.element.querySelector('button')?.getAttribute('aria-label')).toBe('Remove attachment');
    view.element.querySelector('button')!.click(); expect(remove).toHaveBeenCalledTimes(1);
    view.destroy(); view.update({ id: 'a', label: 'stale' });
    expect(view.element.textContent).toBe('');
  });

  it('发送状态统一约束按钮与外部编辑器回车，并保护输入法和换行', async () => {
    const el = make({ variant: 'home', value: 'message' }); const sent = vi.fn(); el.addEventListener('submit', sent);
    await el.updateComplete;
    for (const event of [new KeyboardEvent('keydown', { key: 'Enter', isComposing: true }), new KeyboardEvent('keydown', { key: 'Enter', shiftKey: true })]) {
      expect(el.handleEditorKeydown(event)).toBe(false);
    }
    const consumed = new KeyboardEvent('keydown', { key: 'Enter', cancelable: true }); consumed.preventDefault();
    expect(el.handleEditorKeydown(consumed)).toBe(false);
    el.sendState = 'sending'; await el.updateComplete;
    expect(el.querySelector('.home-send')?.getAttribute('aria-busy')).toBe('true');
    expect(el.querySelector('.home-send .mai-composer-spin')).toBeTruthy();
    expect(el.requestSubmit()).toBe(false);
    el.sendState = 'blocked'; el.sendDisabledReason = 'Waiting for upload'; await el.updateComplete;
    expect(el.querySelector('.home-send')?.getAttribute('aria-label')).toBe('Waiting for upload');
    expect(el.querySelector('.home-send')?.hasAttribute('title')).toBe(false);
    expect(el.handleEditorKeydown(new KeyboardEvent('keydown', { key: 'Enter', cancelable: true }))).toBe(false);
    el.sendState = 'idle'; await el.updateComplete;
    expect(el.handleEditorKeydown(new KeyboardEvent('keydown', { key: 'Enter', cancelable: true }))).toBe(true);
    expect(sent).toHaveBeenCalledTimes(1);
  });

  it('标签工厂跟随全局语言，销毁后取消语言订阅', () => {
    const view = createComposerAttachment({ id: 'a', label: 'file' });
    try {
      setLocale('en-US');
      expect(view.element.querySelector('button')?.getAttribute('aria-label')).toBe('Remove attachment');
      setLocale('zh-CN');
      expect(view.element.querySelector('button')?.getAttribute('aria-label')).toBe('移除附件');
      view.destroy(); setLocale('en-US');
      expect(view.element.textContent).toBe('');
    } finally { view.destroy(); setLocale('zh-CN'); }
  });

  it.each(['plain', 'rich'] as const)('%s 建议词悬浮仅预览空框，点击后聚焦并把光标放到末尾', async editorMode => {
    const el = make({ variant: 'home', placeholder: '默认提示' }); el.editorMode = editorMode;
    el.suggestions = [{ label: '写方案', value: '请写一份完整的项目方案。' }]; await el.updateComplete;
    const button = el.querySelector<HTMLButtonElement>('.home-suggest button')!;
    const placeholder = () => el.editor?.element.getAttribute('data-placeholder') ?? el.querySelector('textarea')?.placeholder;
    button.dispatchEvent(new MouseEvent('mouseenter')); await el.updateComplete;
    expect(placeholder()).toBe('请写一份完整的项目方案。'); expect(el.value).toBe('');
    button.dispatchEvent(new MouseEvent('mouseleave')); await el.updateComplete;
    expect(placeholder()).toBe('默认提示');
    el.value = '已有文字'; await el.updateComplete;
    button.dispatchEvent(new MouseEvent('mouseenter')); await el.updateComplete;
    expect(el.value).toBe('已有文字'); expect(placeholder()).toBe('默认提示');
    button.click(); await el.updateComplete; await Promise.resolve();
    const editor = el.editor || el.querySelector('textarea')!;
    expect(el.value).toBe('请写一份完整的项目方案。');
    expect(document.activeElement).toBe(el.editor?.element || editor);
    expect(editor.selectionStart).toBe(el.value.length); expect(editor.selectionEnd).toBe(el.value.length);
  });
  it('富文本建议填入保留附件，光标落在完整正文末尾，并可撤销', async () => {
    const el = make({ variant: 'home' }); el.editorMode = 'rich'; el.value = '\uFFFC原有正文';
    el.attachments = [{ id: 'ref', label: 'Reference' }]; el.suggestions = ['新的建议正文']; await el.updateComplete;
    el.querySelector<HTMLButtonElement>('.home-suggest button')!.click(); await el.updateComplete; await Promise.resolve();
    expect(el.value).toBe('\uFFFC新的建议正文'); expect(el.attachments[0].id).toBe('ref');
    expect(el.editor?.selectionEnd).toBe(el.value.length);
    el.undo(); await el.updateComplete; expect(el.value).toBe('\uFFFC原有正文');
  });
  it('建议词禁用时不预览不填入，替换列表后清理旧预览', async () => {
    const el = make({ variant: 'home', placeholder: '默认提示' }); el.suggestions = ['建议一']; await el.updateComplete;
    const button = el.querySelector<HTMLButtonElement>('.home-suggest button')!;
    button.dispatchEvent(new MouseEvent('mouseenter')); await el.updateComplete;
    el.suggestions = ['建议二']; await el.updateComplete;
    expect(el.querySelector('textarea')?.placeholder).toBe('默认提示');
    el.disabled = true; await el.updateComplete;
    el.querySelector('.home-suggest button')!.dispatchEvent(new MouseEvent('mouseenter')); await el.updateComplete;
    el.querySelector<HTMLButtonElement>('.home-suggest button')!.click(); await el.updateComplete;
    expect(el.value).toBe(''); expect(el.querySelector('textarea')?.placeholder).toBe('默认提示');
  });

});
