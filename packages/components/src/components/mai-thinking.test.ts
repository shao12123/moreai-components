import { beforeEach, describe, expect, it } from 'vitest';
import { MaiThinking, type ThinkThumb } from './mai-thinking';

function make(): MaiThinking {
  const el = document.createElement('mai-thinking');
  document.body.append(el);
  return el as MaiThinking;
}

function images(count: number): ThinkThumb[] {
  return Array.from({ length: count }, (_, i) => ({ src: `p${i + 1}.png`, name: `Page ${i + 1}.png` }));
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
    expect(el.querySelector('.think-stage-head .think-chev')?.getAttribute('viewBox')).toBe('0 0 14 14');
    expect(el.querySelector('.think-step[data-s="done"] .is-done mai-icon')?.getAttribute('name')).toBe(
      'xiaoyan-xiao',
    );
    expect(el.querySelector('.think-step[data-s="run"] .is-run mai-icon')?.getAttribute('name')).toBe('jiazai');
  });

  it('开合箭头：Thinking 场景单 chevron，展开靠 .open 旋转', async () => {
    const el = make();
    el.phase = 'done';
    el.steps = [{ status: 'done', title: '起草回答' }];
    await el.updateComplete;
    const doneChev = () => el.querySelector('.think-done-head .think-chev');
    expect(doneChev()?.getAttribute('viewBox')).toBe('0 0 14 14');
    expect(doneChev()?.querySelector('path')?.getAttribute('d')).toContain('M5.25 3.5');
    el.querySelector<HTMLButtonElement>('.think-done-head')?.click();
    await el.updateComplete;
    expect(el.open).toBe(true);
    expect(el.querySelector('.think.paper-think')?.classList.contains('open')).toBe(true);
    expect(doneChev()?.getAttribute('viewBox')).toBe('0 0 14 14');

    el.phase = 'running';
    el.open = false;
    await el.updateComplete;
    const stageChev = () => el.querySelector('.think-stage-head .think-chev');
    expect(stageChev()?.getAttribute('viewBox')).toBe('0 0 14 14');
    el.querySelector<HTMLButtonElement>('.think-stage-head')?.click();
    await el.updateComplete;
    expect(el.open).toBe(true);
    expect(stageChev()?.getAttribute('viewBox')).toBe('0 0 14 14');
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

  it('属性赋值只接受步骤数组，字符串不当步骤', async () => {
    const el = make();
    el.phase = 'done';
    el.open = true;
    el.steps = [{ status: 'done', title: '起草回答' }];
    await el.updateComplete;
    expect(el.querySelector('.think-step-t')?.textContent).toBe('起草回答');

    (el as unknown as { steps: string }).steps = '[{"status":"done","title":"不该出现"}]';
    await el.updateComplete;
    expect(el.steps).toEqual([]);
    expect(el.textContent).not.toContain('不该出现');
  });

  it('受控时 preventDefault 不改 open，detail 仍是下一态', async () => {
    const el = make();
    el.phase = 'done';
    el.open = false;
    el.steps = [{ status: 'done', title: '起草回答' }];
    let next: boolean | undefined;
    el.addEventListener('OpenChange', (event) => {
      next = event.detail.open;
      event.preventDefault();
    });
    await el.updateComplete;
    el.querySelector<HTMLButtonElement>('.think-done-head')?.click();
    await el.updateComplete;
    expect(next).toBe(true);
    expect(el.open).toBe(false);
    expect(el.querySelector('.think.paper-think')?.classList.contains('open')).toBe(false);
  });

  it('步骤 thumbs：首行合计 4 格（含进度），其余进展开区', async () => {
    const el = make();
    el.phase = 'done';
    el.open = true;
    el.steps = [
      {
        status: 'done',
        title: '生成幻灯片图片',
        note: '共 10 页。',
        thumbs: [
          { src: 'a.png', name: 'Cover.png' },
          { src: 'b.png' },
          { status: 'fail' },
          { src: 'c.png' },
          { src: 'd.png' },
          { status: 'run', done: 2, total: 10 },
        ],
      },
    ];
    await el.updateComplete;

    expect(el.querySelectorAll('.think-thumbs-wrap').length).toBe(1);
    expect(el.querySelectorAll('.think-thumbs-head .think-thumb').length).toBe(4);
    expect(el.querySelectorAll('.think-thumbs-extra .think-thumb').length).toBe(3);
    expect(el.querySelectorAll('.think-progress-only-collapsed').length).toBe(1);
    expect(el.querySelectorAll('.think-progress-only-expanded').length).toBe(1);
    expect(el.querySelector('.think-thumb.is-progress b')?.textContent).toBe('2/10');
    expect(el.querySelector('.think-thumb.is-failed')?.getAttribute('aria-label')).toBe('图片生成失败');
    expect(el.querySelector('.think-thumbs-head .think-thumb:not(.is-progress):not(.is-failed)')?.getAttribute('aria-label')).toBe('Cover.png');
    expect(el.querySelector('.think-thumbs-toggle')?.getAttribute('aria-expanded')).toBe('true');
    expect(el.querySelector('.think-thumbs-toggle-label')?.textContent).toBe('收起');
  });

  it('steps 属性解析 thumbs 字符串简写与容错', async () => {
    const el = make();
    el.setAttribute('phase', 'done');
    el.setAttribute(
      'steps',
      JSON.stringify([
        {
          status: 'done',
          title: '生图',
          thumbs: ['a.png', { status: 'fail' }, { status: 'run', done: 1, total: 3 }, { nonsense: true }],
        },
      ]),
    );
    await el.updateComplete;

    expect(el.steps[0].thumbs?.length).toBe(3);
    /* 首行：图片 + 失败格 + 生成中格（收起态那份） */
    expect(el.querySelectorAll('.think-thumbs-head .think-thumb').length).toBe(3);
    /* 生成中格即使没有多余图片也要进展开区，否则展开态会少掉一格 */
    expect(el.querySelectorAll('.think-thumbs-extra .think-thumb.is-progress').length).toBe(1);
    expect(el.querySelector('.think-thumbs-toggle')).toBeNull();
  });

  it('步骤更新时保留已收起的缩略图折叠态', async () => {
    const el = make();
    el.phase = 'done';
    el.steps = [{ status: 'done', title: '生图', thumbs: images(6) }];
    await el.updateComplete;
    const wrap = el.querySelector<HTMLElement>('.think-thumbs-wrap');
    expect(wrap).not.toBeNull();
    wrap?.classList.add('is-collapsed');

    el.steps = [{ status: 'done', title: '生图', thumbs: images(7) }];
    await el.updateComplete;

    expect(el.querySelector('.think-thumbs-wrap')).toBe(wrap);
    expect(wrap?.classList.contains('is-collapsed')).toBe(true);
  });
});
