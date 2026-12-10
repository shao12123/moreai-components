import { beforeEach, describe, expect, it } from 'vitest';
import { MaiThinking } from './mai-thinking';

function make(): MaiThinking {
  const el = document.createElement('mai-thinking');
  document.body.append(el);
  return el as MaiThinking;
}

describe('mai-thinking', () => {
  beforeEach(() => {
    document.body.innerHTML = '';
  });

  it('等待态渲染计时行与扫光文案', async () => {
    const el = make();
    el.phase = 'waiting';
    el.clock = '思考中 2秒';
    await el.updateComplete;
    const root = el.querySelector('.think.paper-think');
    expect(root?.classList.contains('is-waiting')).toBe(true);
    expect(el.querySelector('.think-clock')?.textContent).toBe('思考中 2秒');
    expect(el.querySelector('.think-stage-msg')?.textContent).toContain('等待大模型响应');
    expect(el.querySelector('.think-row')).toBeNull();
    expect(el.querySelector('.think-name')).toBeNull();
  });

  it('进行中渲染阶段头与步骤', async () => {
    const el = make();
    el.phase = 'running';
    el.open = true;
    el.clock = '思考中 12秒';
    el.stage = '生成大纲';
    el.steps = [
      { status: 'done', title: '读取角色工具', note: '已完成。' },
      { status: 'run', title: '生成大纲...', note: '整理结构与要点。' },
    ];
    await el.updateComplete;
    expect(el.querySelector('.think-stage-title')?.textContent).toBe('生成大纲');
    expect(el.querySelectorAll('.think-step').length).toBe(2);
    expect(el.querySelector('.think-step[data-s="run"] .think-step-t')?.classList.contains('think-shine-ink')).toBe(
      true,
    );
    expect(el.querySelector('.think-chev-box mai-icon')?.getAttribute('name')).toBe('you');
    expect(el.querySelector('.think-step[data-s="done"] .is-done mai-icon')?.getAttribute('name')).toBe(
      'xiaoyan-xiao',
    );
    expect(el.querySelector('.think-step[data-s="run"] .is-run mai-icon')?.getAttribute('name')).toBe('jiazai');
  });

  it('完成态点头切换 open', async () => {
    const el = make();
    el.phase = 'done';
    el.open = true;
    el.clock = '已完成 用时1分34秒';
    el.steps = [{ status: 'done', title: '起草回答', note: '归纳。' }];
    await el.updateComplete;
    const btn = el.querySelector<HTMLButtonElement>('.think-done-head');
    expect(btn?.getAttribute('aria-expanded')).toBe('true');
    btn?.click();
    await el.updateComplete;
    expect(el.open).toBe(false);
    expect(el.querySelector('.think.paper-think')?.classList.contains('open')).toBe(false);
    expect(el.querySelector('.think-done-head')?.getAttribute('aria-expanded')).toBe('false');
  });

  it('作者子节点挂到步骤列表', async () => {
    const el = document.createElement('mai-thinking') as MaiThinking;
    el.phase = 'done';
    el.open = true;
    el.clock = '已完成 用时2分';
    const li = document.createElement('li');
    li.className = 'think-step';
    li.dataset.s = 'done';
    li.textContent = '自定义步骤';
    el.append(li);
    document.body.append(el);
    await el.updateComplete;
    expect(el.querySelector('.mai-thinking__steps .think-step')?.textContent).toContain('自定义步骤');
  });
});
