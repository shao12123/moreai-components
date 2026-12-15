import { beforeEach, describe, expect, it } from 'vitest';
import '../../../../js/chat-stage.js';
import { MaiChatStage } from './mai-chat-stage';

function make(attrs: Record<string, string> = {}): MaiChatStage {
  const el = document.createElement('mai-chat-stage') as MaiChatStage;
  for (const [key, value] of Object.entries(attrs)) el.setAttribute(key, value);
  el.style.display = 'block';
  el.style.width = '800px';
  el.style.height = '480px';
  document.body.append(el);
  return el;
}

describe('mai-chat-stage', () => {
  beforeEach(() => {
    document.body.innerHTML = '';
  });

  it('挂载工作台分栏 DOM 结构', async () => {
    const el = make({ heading: '对话列', 'panel-title': 'Preview' });
    await el.updateComplete;
    expect(el.querySelector('.chat-workspace')).toBeTruthy();
    expect(el.querySelector('[data-chat-stage]')).toBeTruthy();
    expect(el.querySelector('[data-stage-split]')).toBeTruthy();
    expect(el.querySelector('.chat-main.chat-pane-card')).toBeTruthy();
    expect(el.querySelector('[data-stage-panel]')).toBeTruthy();
    expect(el.querySelector('[data-stage-handle]')).toBeTruthy();
    expect(el.querySelector('.chat-open-panel[data-open-stage]')).toBeTruthy();
    expect(el.querySelector('.chat-head h1')?.textContent?.trim()).toBe('对话列');
    expect(el.querySelector('.img-preview-title')?.textContent?.trim()).toBe('Preview');
  });

  it('默认子节点与 slot=panel 投影', async () => {
    const el = document.createElement('mai-chat-stage') as MaiChatStage;
    const main = document.createElement('p');
    main.textContent = '主列正文';
    const panel = document.createElement('div');
    panel.setAttribute('slot', 'panel');
    panel.textContent = '产物列内容';
    el.append(main, panel);
    document.body.append(el);
    await el.updateComplete;
    expect(el.querySelector('.mai-chat-stage__main')?.textContent).toContain('主列正文');
    expect(el.querySelector('.mai-chat-stage__panel')?.textContent).toContain('产物列内容');
  });

  it('open 与 show/close 同步 split data-open', async () => {
    const el = make();
    await el.updateComplete;
    const split = el.querySelector('[data-stage-split]');
    expect(split?.getAttribute('data-open')).toBe('false');

    el.show();
    await el.updateComplete;
    expect(el.open).toBe(true);
    expect(split?.getAttribute('data-open')).toBe('true');

    el.close();
    await el.updateComplete;
    expect(el.open).toBe(false);
    expect(split?.getAttribute('data-open')).toBe('false');
  });

  it('顶栏打开钮会展开并派发 open-change', async () => {
    const el = make();
    await el.updateComplete;
    const opens: boolean[] = [];
    el.addEventListener('open-change', (e) => {
      opens.push((e as CustomEvent<{ open: boolean }>).detail.open);
    });
    const btn = el.querySelector<HTMLButtonElement>('[data-open-stage]')!;
    btn.click();
    await el.updateComplete;
    expect(el.open).toBe(true);
    expect(opens).toContain(true);
  });

  it('preventDefault 时 show 不写 open', async () => {
    const el = make();
    await el.updateComplete;
    el.addEventListener('open-change', (e) => e.preventDefault(), { once: true });
    el.show();
    await el.updateComplete;
    expect(el.open).toBe(false);
  });
});