import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';
// @ts-ignore 组件库配套脚本是纯 JS，没有类型声明
import '../../../../js/thinking.js';
import { MaiThinking } from './mai-thinking';
import type { ThinkThumb } from './mai-thinking';

type ThinkingApi = { syncThumbsToggle: (wrap: HTMLElement | null) => void };
const thinking = (): ThinkingApi => (window as Window & { MoreAIThinking?: ThinkingApi }).MoreAIThinking as ThinkingApi;

/* 缩略图是 flex-wrap 布局；happy-dom 不做布局，这里按「可见格子的 DOM 顺序」
   伪造坐标：一行 4 格、间距 4px。展开态 / 收起态的可见集合和真实布局一致
   （head 里的进度格收起时可见、extra 末尾的进度格展开时可见），
   所以 ghost 判定和真机等价。 */
const PITCH = 90;
const GRID_LEFT = 120;
const GRID_TOP = 40;

function isThumbShown(el: Element): boolean {
  if (getComputedStyle(el as HTMLElement).display === 'none') return false;
  const wrap = el.closest('[data-thumbs-wrap]');
  const collapsed = !!wrap?.classList.contains('is-collapsed');
  const expanding = !!wrap?.classList.contains('is-expanding');
  if (el.classList.contains('think-progress-only-collapsed') && !collapsed && !expanding) return false;
  if (el.classList.contains('think-progress-only-expanded') && (collapsed || expanding)) return false;
  return true;
}

function shownThumbs(): HTMLElement[] {
  return Array.from(document.querySelectorAll<HTMLElement>('.think-thumb')).filter(isThumbShown);
}

function rect(left: number, top: number, width = 86, height = 86): DOMRect {
  return new DOMRect(left, top, width, height);
}

function fakeRect(this: Element): DOMRect {
  if (this.classList.contains('think-thumbs-wrap')) return rect(0, 0, 356, 600);
  if (this.classList.contains('think-thumb')) {
    const i = shownThumbs().indexOf(this as HTMLElement);
    if (i < 0) return rect(0, 0, 0, 0);
    return rect(GRID_LEFT + (i % 4) * PITCH, GRID_TOP + Math.floor(i / 4) * PITCH);
  }
  return rect(0, 0, 0, 0);
}

const originalRect = HTMLElement.prototype.getBoundingClientRect;
const originalGetContext = HTMLCanvasElement.prototype.getContext;

/* aurora 会往 canvas 里画噪点；happy-dom 的 2d context 不完整，补一个壳 */
const fakeCtx = new Proxy(
  {},
  {
    get(_target, key) {
      if (key === 'createImageData')
        return (w: number, h: number) => ({ data: new Uint8ClampedArray(w * h * 4), width: w, height: h });
      if (key === 'canvas') return { width: 96, height: 96 };
      if (key === 'globalAlpha' || key === 'filter') return 1;
      if (key === 'fillStyle' || key === 'globalCompositeOperation' || key === 'imageSmoothingQuality') return '';
      return () => ({ addColorStop() {} });
    },
    set: () => true,
  },
);

function make(): MaiThinking {
  const el = document.createElement('mai-thinking') as MaiThinking;
  document.body.append(el);
  return el;
}

function images(count: number, withKey = false): ThinkThumb[] {
  return Array.from({ length: count }, (_, i) => ({
    src: `p${i + 1}.png`,
    ...(withKey ? { key: `sha-${i + 1}` } : {}),
  }));
}

function ghosts(): number {
  return document.querySelectorAll('.think-thumb-ghost').length;
}

function ghostSources(): string[] {
  return Array.from(document.querySelectorAll('.think-thumb-ghost img')).map((img) => {
    const src = img.getAttribute('src') || '';
    return src.slice(src.lastIndexOf('/') + 1);
  });
}

function toggleOf(el: MaiThinking): HTMLButtonElement {
  return el.querySelector<HTMLButtonElement>('[data-thumbs-toggle]')!;
}

function wrapOf(el: MaiThinking): HTMLElement {
  return el.querySelector<HTMLElement>('[data-thumbs-wrap]')!;
}

function clickToggle(el: MaiThinking): void {
  toggleOf(el).dispatchEvent(new MouseEvent('click', { bubbles: true }));
}

const wait = (ms: number) => new Promise<void>((resolve) => setTimeout(resolve, ms));

/* 折叠靠 grid-template-rows 过渡结束；测试里直接派发结束事件，省去真等 500ms */
function endFold(el: MaiThinking): void {
  const more = el.querySelector('.think-thumbs-more');
  if (!more) return;
  const event = new Event('transitionend', { bubbles: true }) as Event & { propertyName?: string };
  event.propertyName = 'grid-template-rows';
  more.dispatchEvent(event);
}

describe('mai-thinking 缩略图：按图片身份配对', () => {
  beforeAll(() => {
    HTMLElement.prototype.getBoundingClientRect = fakeRect;
    HTMLCanvasElement.prototype.getContext = (() => fakeCtx) as unknown as typeof HTMLCanvasElement.prototype.getContext;
  });

  afterAll(() => {
    HTMLElement.prototype.getBoundingClientRect = originalRect;
    HTMLCanvasElement.prototype.getContext = originalGetContext;
  });

  beforeEach(() => {
    document.body.innerHTML = '';
    document.querySelectorAll('.think-thumb-ghost').forEach((n) => n.remove());
  });

  for (const [label, thumbs] of [
    ['12 张无 key', images(12)],
    ['10 张无 key', images(10)],
    ['10 张带 key', images(10, true)],
  ] as Array<[string, ThinkThumb[]]>) {
    it(`${label}：收起 / 展开各一次都 0 ghost，格子顺序不变`, async () => {
      const el = make();
      el.phase = 'done';
      el.open = true;
      el.steps = [{ status: 'done', title: '生成幻灯片图片', thumbs }];
      await el.updateComplete;

      const before = Array.from(el.querySelectorAll<HTMLElement>('.think-thumb'));
      clickToggle(el);
      expect(ghosts()).toBe(0);
      expect(wrapOf(el).classList.contains('is-collapsed')).toBe(true);
      endFold(el);
      expect(wrapOf(el).classList.contains('is-animating')).toBe(false);

      clickToggle(el);
      await wait(80);
      expect(ghosts()).toBe(0);
      expect(wrapOf(el).classList.contains('is-collapsed')).toBe(false);
      /* 展开回来还是同一批节点、同一个视觉顺序 */
      expect(Array.from(el.querySelectorAll<HTMLElement>('.think-thumb'))).toEqual(before);
    });
  }

  it('12 张收起态首行仍是 4 格（head 4 + extra 从第二行起）', async () => {
    const el = make();
    el.phase = 'done';
    el.open = true;
    el.steps = [{ status: 'done', title: '生成幻灯片图片', thumbs: images(12) }];
    await el.updateComplete;
    clickToggle(el);
    const wrap = wrapOf(el);
    const head = wrap.querySelectorAll('.think-thumbs-head .think-thumb').length;
    const extra = wrap.querySelectorAll('.think-thumbs-extra .think-thumb').length;
    expect(head).toBe(4);
    expect(extra).toBe(8);
    expect(shownThumbs().slice(0, 4)).toEqual(Array.from(wrap.querySelectorAll('.think-thumbs-head .think-thumb')));
  });

  it('3 图 + 生成中格：一行 4 格，不出开合按钮，也没有 ghost', async () => {
    const el = make();
    el.phase = 'running';
    el.open = true;
    el.steps = [
      { status: 'run', title: '生成幻灯片图片', thumbs: [...images(3), { status: 'run', done: 1, total: 9 }] },
    ];
    await el.updateComplete;
    expect(el.querySelector('[data-thumbs-toggle]')).toBeNull();
    expect(el.querySelectorAll('.think-thumbs-head .think-thumb').length).toBe(4);
    expect(el.querySelector('.think-thumbs-head .think-thumb.is-progress')).not.toBeNull();
    /* 展开区也要有生成中格，否则展开态只剩 3 格 */
    expect(el.querySelector('.think-thumbs-extra .think-thumb.is-progress')).not.toBeNull();
    expect(ghosts()).toBe(0);
  });

  it('5 图 + 生成中格：收起时换位的图交叉淡入，展开收口时滑过去', async () => {
    const el = make();
    el.phase = 'running';
    el.open = true;
    el.steps = [
      { status: 'run', title: '生成幻灯片图片', thumbs: [...images(5), { status: 'run', done: 1, total: 9 }] },
    ];
    await el.updateComplete;
    expect(toggleOf(el)).not.toBeNull();

    clickToggle(el);
    expect(wrapOf(el).classList.contains('is-collapsed')).toBe(true);
    endFold(el);
    /* 生成中格在收起态回到首行第 4 格，只有被顶走的第 4、5 张动 */
    const head = wrapOf(el).querySelectorAll('.think-thumbs-head .think-thumb');
    expect(head.length).toBe(4);
    expect(head[3].classList.contains('is-progress')).toBe(true);
    expect(ghostSources()).toEqual(['p4.png', 'p5.png']);

    /* 等收起方向的 ghost 清掉，再验展开方向（展开要等两帧 rAF 才开始） */
    await wait(320);
    clickToggle(el);
    await wait(50);
    endFold(el);
    expect(ghostSources()).toEqual([]);
    for (const name of ['p4.png', 'p5.png']) {
      const thumb = el.querySelector(`img[src="${name}"]`)?.closest('.think-thumb') as HTMLElement;
      expect(thumb.style.transition).toContain('transform');
    }
    await wait(320);
  });

  it('4 张：不出开合按钮，也没有 ghost', async () => {
    const el = make();
    el.phase = 'done';
    el.open = true;
    el.steps = [{ status: 'done', title: '生成幻灯片图片', thumbs: images(4) }];
    await el.updateComplete;
    expect(el.querySelector('[data-thumbs-toggle]')).toBeNull();
    expect(el.querySelector('.think-thumbs-more')).toBeNull();
    expect(ghosts()).toBe(0);
  });

  it('中间插一张：新图淡入、后面的图滑位，不产生 ghost', async () => {
    const el = make();
    el.phase = 'done';
    el.open = true;
    const base = images(8, true);
    el.steps = [{ status: 'done', title: '生成幻灯片图片', thumbs: base }];
    await el.updateComplete;

    const next: ThinkThumb[] = [...base.slice(0, 2), { src: 'new.png', key: 'sha-new' }, ...base.slice(2)];
    el.steps = [{ status: 'done', title: '生成幻灯片图片', thumbs: next }];
    await el.updateComplete;

    expect(ghosts()).toBe(0);
    expect(el.querySelectorAll('.think-thumb').length).toBe(9);
    const added = el.querySelector<HTMLElement>('.think-thumb[data-thumb-key="sha-new"]')!;
    expect(added.style.transition).toContain('opacity');
    /* 被顶下去的第 3 张拿到回位位移 */
    const moved = el.querySelector<HTMLElement>('.think-thumb[data-thumb-key="sha-3"]')!;
    expect(moved.style.transition).toContain('transform');
    /* 位置没变的第 1 张不参与动画 */
    const still = el.querySelector<HTMLElement>('.think-thumb[data-thumb-key="sha-1"]')!;
    expect(still.style.transition).toBe('');
  });

  it('中间删一张：后面的图滑位补空，不产生 ghost', async () => {
    const el = make();
    el.phase = 'done';
    el.open = true;
    const base = images(9, true);
    el.steps = [{ status: 'done', title: '生成幻灯片图片', thumbs: base }];
    await el.updateComplete;

    el.steps = [{ status: 'done', title: '生成幻灯片图片', thumbs: [...base.slice(0, 1), ...base.slice(2)] }];
    await el.updateComplete;

    expect(ghosts()).toBe(0);
    expect(el.querySelectorAll('.think-thumb').length).toBe(8);
    const moved = el.querySelector<HTMLElement>('.think-thumb[data-thumb-key="sha-3"]')!;
    expect(moved.style.transition).toContain('transform');
    const still = el.querySelector<HTMLElement>('.think-thumb[data-thumb-key="sha-1"]')!;
    expect(still.style.transition).toBe('');
  });

  it('动画期间被重渲染：不打断过渡，结束后再对齐一次', async () => {
    const el = make();
    el.phase = 'done';
    el.open = true;
    el.steps = [{ status: 'done', title: '生成幻灯片图片', thumbs: images(10) }];
    await el.updateComplete;

    clickToggle(el);
    const wrap = wrapOf(el);
    expect(wrap.classList.contains('is-animating')).toBe(true);
    expect(wrap.classList.contains('is-collapsed')).toBe(true);

    /* 模拟应用侧重渲染：组件会再走一次 mount → syncThumbsToggle */
    thinking().syncThumbsToggle(wrap);
    expect(wrap.classList.contains('is-animating')).toBe(true);
    expect(wrap.classList.contains('is-collapsed')).toBe(true);
    expect((wrap as HTMLElement & { __thumbsSyncPending?: boolean }).__thumbsSyncPending).toBe(true);
  });

  it('组件把 key 落到 data-thumb-key，缺省不加属性', async () => {
    const el = make();
    el.phase = 'done';
    el.open = true;
    el.steps = [
      {
        status: 'done',
        title: '生成幻灯片图片',
        thumbs: [
          { src: 'a.png', key: 'sha-a' },
          { src: 'b.png' },
          { src: 'c.png' },
          { src: 'd.png' },
          { status: 'fail' },
          { status: 'run', done: 1, total: 8 },
        ],
      },
    ];
    await el.updateComplete;

    expect(el.querySelector('.think-thumb[data-thumb-key="sha-a"]')).not.toBeNull();
    const plain = Array.from(el.querySelectorAll<HTMLElement>('.think-thumb[aria-label="缩略图"]')).find(
      (node) => !node.hasAttribute('data-thumb-key'),
    )!;
    expect(plain.hasAttribute('data-thumb-key')).toBe(false);
    expect(el.querySelector('.think-thumb.is-failed')?.getAttribute('data-thumb-key')).toBe('fail');
    expect(el.querySelector('.think-progress-only-collapsed')?.getAttribute('data-thumb-key')).toBe(
      'progress-collapsed',
    );
    expect(el.querySelector('.think-progress-only-expanded')?.getAttribute('data-thumb-key')).toBe(
      'progress-expanded',
    );
  });

  it('多个失败格带不同 key / name 各自渲染，data-thumb-key 唯一，缺省兼容旧调用', async () => {
    const el = make();
    el.phase = 'done';
    el.open = true;
    el.steps = [
      {
        status: 'done',
        title: '生成幻灯片图片',
        thumbs: [
          { status: 'fail', key: 'fail-1', name: '第 2 页生成失败' },
          { status: 'fail', key: 'fail-2' },
          { status: 'fail' },
        ],
      },
    ];
    await el.updateComplete;

    const fails = Array.from(el.querySelectorAll<HTMLElement>('.think-thumb.is-failed'));
    expect(fails.length).toBe(3);
    const keys = fails.map((node) => node.getAttribute('data-thumb-key'));
    expect(keys).toEqual(['fail-1', 'fail-2', 'fail']);
    expect(new Set(keys).size).toBe(3);
    expect(fails.map((node) => node.getAttribute('aria-label'))).toEqual([
      '第 2 页生成失败',
      '图片生成失败',
      '图片生成失败',
    ]);
    expect(el.steps[0].thumbs?.[0]).toEqual({
      status: 'fail',
      key: 'fail-1',
      name: '第 2 页生成失败',
    });
  });
});

type MotionApi = { thumbsMotionMs?: number; thumbsMotionPadMs?: number };

function holdMs(): number {
  const api = (window as Window & { MoreAIThinking?: MotionApi }).MoreAIThinking;
  return (api?.thumbsMotionMs ?? 500) + (api?.thumbsMotionPadMs ?? 40);
}

function step(note: string, count: number, done = count): MaiThinking['steps'][number] {
  return {
    status: 'run',
    title: '生成页面图片',
    note,
    thumbs: [...images(count, true), { status: 'run', done, total: 10 }],
  };
}

function shownSrcs(el: MaiThinking): string[] {
  return Array.from(el.querySelectorAll<HTMLImageElement>('.think-thumb img')).map((img) => img.getAttribute('src') || '');
}

describe('mai-thinking 缩略图：新图排队，不打断滑位', () => {
  beforeAll(() => {
    HTMLElement.prototype.getBoundingClientRect = fakeRect;
    HTMLCanvasElement.prototype.getContext = (() => fakeCtx) as unknown as typeof HTMLCanvasElement.prototype.getContext;
  });

  afterAll(() => {
    HTMLElement.prototype.getBoundingClientRect = originalRect;
    HTMLCanvasElement.prototype.getContext = originalGetContext;
  });

  beforeEach(() => {
    document.body.innerHTML = '';
    document.querySelectorAll('.think-thumb-ghost').forEach((n) => n.remove());
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  async function paint(el: MaiThinking): Promise<void> {
    await el.updateComplete;
  }

  it('只改 clock / stage / 文案时不滑位', async () => {
    const el = make();
    el.phase = 'running';
    el.open = true;
    el.clock = '思考中 1秒';
    el.stage = '生成页面图片';
    el.steps = [step('1/10', 1)];
    await paint(el);

    const still = el.querySelector<HTMLElement>('.think-thumb[data-thumb-key="sha-1"]')!;
    el.clock = '思考中 2秒';
    el.stage = '仍在生成';
    el.steps = [{ ...step('1/10', 1), note: '仍是 1 张' }];
    await paint(el);

    expect(el.querySelector('.think-clock')?.textContent).toBe('思考中 2秒');
    expect(el.querySelector('.think-stage-title')?.textContent).toBe('仍在生成');
    expect(el.querySelector('.think-step-n')?.textContent).toBe('仍是 1 张');
    expect(shownSrcs(el)).toEqual(['p1.png']);
    expect(still.style.transition).toBe('');
    expect(still.style.transform).toBe('');
  });

  it('新图在滑位期间排队，进度文案停在已显示的那一批', async () => {
    const el = make();
    el.phase = 'running';
    el.open = true;
    el.clock = '思考中 1秒';
    el.stage = '生成页面图片';
    el.steps = [step('1/10', 1)];
    await paint(el);

    el.steps = [step('2/10', 2)];
    await paint(el);
    const fading = el.querySelector<HTMLElement>('.think-thumb[data-thumb-key="sha-2"]')!;
    expect(fading.style.transition).toContain('opacity');
    const slideTransition = fading.style.transition;

    el.clock = '思考中 2秒';
    el.stage = '继续生成';
    el.steps = [step('3/10', 3)];
    el.steps = [step('4/10', 4)];
    await paint(el);

    expect(shownSrcs(el)).toEqual(['p1.png', 'p2.png']);
    expect(el.querySelector('.think-step-n')?.textContent).toBe('2/10');
    expect(el.querySelector('.think-thumb.is-progress b')?.textContent).toBe('2/10');
    expect(el.querySelector('.think-clock')?.textContent).toBe('思考中 2秒');
    expect(el.querySelector('.think-stage-title')?.textContent).toBe('继续生成');
    expect(el.steps[0].note).toBe('4/10');
    expect(fading.style.transition).toBe(slideTransition);
    expect(el.querySelector('[data-thumb-key="sha-3"]')).toBeNull();
  });

  it('滑位结束后按间隔渲染下一批，旧清理定时器不清新动画', async () => {
    const el = make();
    el.phase = 'running';
    el.open = true;
    el.steps = [step('1/10', 1)];
    await paint(el);
    el.steps = [step('2/10', 2)];
    await paint(el);
    el.steps = [step('4/10', 4)];
    await paint(el);

    vi.advanceTimersByTime(holdMs());
    await paint(el);

    expect(shownSrcs(el)).toEqual(['p1.png', 'p2.png', 'p3.png', 'p4.png']);
    expect(el.querySelector('.think-step-n')?.textContent).toBe('4/10');
    expect(el.querySelector('.think-thumb.is-progress b')?.textContent).toBe('4/10');
    const arrived = el.querySelector<HTMLElement>('.think-thumb[data-thumb-key="sha-3"]')!;
    expect(arrived.style.transition).toContain('opacity');
    const kept = arrived.style.transition;
    (arrived as HTMLElement & { __thumbStyleGen?: number }).__thumbStyleGen =
      ((arrived as HTMLElement & { __thumbStyleGen?: number }).__thumbStyleGen || 0) + 1;

    vi.advanceTimersByTime(holdMs());
    expect(arrived.style.transition).toBe(kept);
  });

  it('下一批自己的清理时间到了才清样式', async () => {
    const el = make();
    el.phase = 'done';
    el.open = true;
    el.steps = [{ status: 'done', title: '生成幻灯片图片', thumbs: images(2, true) }];
    await paint(el);
    el.steps = [{ status: 'done', title: '生成幻灯片图片', thumbs: images(3, true) }];
    await paint(el);
    const added = el.querySelector<HTMLElement>('.think-thumb[data-thumb-key="sha-3"]')!;
    expect(added.style.transition).toContain('opacity');

    vi.advanceTimersByTime(holdMs());
    expect(added.style.transition).toBe('');
    expect(added.style.opacity).toBe('');
  });

  it('滑位期间点开合不掐断动画，结束后再开合', async () => {
    const el = make();
    el.phase = 'done';
    el.open = true;
    el.steps = [{ status: 'done', title: '生成幻灯片图片', thumbs: images(8, true) }];
    await paint(el);
    const next = [...images(8, true)];
    next.splice(2, 0, { src: 'new.png', key: 'sha-new' });
    el.steps = [{ status: 'done', title: '生成幻灯片图片', thumbs: next }];
    await paint(el);

    const moved = el.querySelector<HTMLElement>('.think-thumb[data-thumb-key="sha-3"]')!;
    expect(moved.style.transition).toContain('transform');
    clickToggle(el);
    expect(wrapOf(el).classList.contains('is-collapsed')).toBe(false);
    expect(wrapOf(el).classList.contains('is-animating')).toBe(false);
    expect(moved.style.transition).toContain('transform');

    vi.advanceTimersByTime(holdMs());
    expect(wrapOf(el).classList.contains('is-collapsed')).toBe(true);
    expect(wrapOf(el).classList.contains('is-animating')).toBe(true);
  });

  it('卸下组件后排队定时器不再写入', async () => {
    const el = make();
    el.phase = 'running';
    el.open = true;
    el.steps = [step('1/10', 1)];
    await paint(el);
    el.steps = [step('2/10', 2)];
    await paint(el);
    el.steps = [step('3/10', 3)];
    el.remove();

    vi.advanceTimersByTime(holdMs() * 2);
    expect(shownSrcs(el)).toEqual(['p1.png', 'p2.png']);
  });

  it('失败格 key 参与签名与配对：重排 / 新增 / 换 key / 删除', async () => {
    const failKeys = (el: MaiThinking) =>
      Array.from(el.querySelectorAll<HTMLElement>('.think-thumb.is-failed')).map((node) =>
        node.getAttribute('data-thumb-key'),
      );
    const withThumbs = (thumbs: ThinkThumb[]) => [{ status: 'done' as const, title: '生成幻灯片图片', thumbs }];
    const imgs: ThinkThumb[] = [
      { src: 'p1.png', key: 'sha-1' },
      { src: 'p2.png', key: 'sha-2' },
    ];

    const el = make();
    el.phase = 'done';
    el.open = true;
    el.steps = withThumbs([
      { status: 'fail', key: 'fail-a' },
      { status: 'fail', key: 'fail-b' },
      ...imgs,
    ]);
    await paint(el);
    expect(failKeys(el)).toEqual(['fail-a', 'fail-b']);

    /* 重排：两个失败格按 key 配对，各自拿到回位位移 */
    el.steps = withThumbs([
      { status: 'fail', key: 'fail-b' },
      { status: 'fail', key: 'fail-a' },
      ...imgs,
    ]);
    await paint(el);
    expect(failKeys(el)).toEqual(['fail-b', 'fail-a']);
    expect(el.querySelector<HTMLElement>('.think-thumb[data-thumb-key="fail-a"]')?.style.transition).toContain(
      'transform',
    );
    expect(el.querySelector<HTMLElement>('.think-thumb[data-thumb-key="fail-b"]')?.style.transition).toContain(
      'transform',
    );
    vi.advanceTimersByTime(holdMs());
    await paint(el);

    /* 新增：新失败格按自己的 key 淡入 */
    el.steps = withThumbs([
      { status: 'fail', key: 'fail-b' },
      { status: 'fail', key: 'fail-a' },
      { status: 'fail', key: 'fail-c' },
      ...imgs,
    ]);
    await paint(el);
    expect(failKeys(el)).toEqual(['fail-b', 'fail-a', 'fail-c']);
    expect(el.querySelector<HTMLElement>('.think-thumb[data-thumb-key="fail-c"]')?.style.transition).toContain(
      'opacity',
    );
    vi.advanceTimersByTime(holdMs());
    await paint(el);

    /* 换 key：旧身份移除、新身份淡入，不沿用旧格子 */
    el.steps = withThumbs([
      { status: 'fail', key: 'fail-b' },
      { status: 'fail', key: 'fail-a' },
      { status: 'fail', key: 'fail-d' },
      ...imgs,
    ]);
    await paint(el);
    expect(failKeys(el)).toEqual(['fail-b', 'fail-a', 'fail-d']);
    expect(el.querySelector('.think-thumb[data-thumb-key="fail-c"]')).toBeNull();
    expect(el.querySelector<HTMLElement>('.think-thumb[data-thumb-key="fail-d"]')?.style.transition).toContain(
      'opacity',
    );
    vi.advanceTimersByTime(holdMs());
    await paint(el);

    /* 删除：后面的失败格滑位补空 */
    el.steps = withThumbs([
      { status: 'fail', key: 'fail-b' },
      { status: 'fail', key: 'fail-d' },
      ...imgs,
    ]);
    await paint(el);
    expect(failKeys(el)).toEqual(['fail-b', 'fail-d']);
    expect(el.querySelector('.think-thumb[data-thumb-key="fail-a"]')).toBeNull();
    expect(el.querySelector<HTMLElement>('.think-thumb[data-thumb-key="fail-d"]')?.style.transition).toContain(
      'transform',
    );
  });

  it('失败格 key 变化在滑位期间排队，只改 name 立刻更新 aria-label', async () => {
    const withThumbs = (thumbs: ThinkThumb[]) => [{ status: 'done' as const, title: '生成幻灯片图片', thumbs }];
    const el = make();
    el.phase = 'done';
    el.open = true;
    el.steps = withThumbs(images(2, true));
    await paint(el);

    /* 新增失败格触发排队窗口 */
    el.steps = withThumbs([...images(2, true), { status: 'fail', key: 'fail-a', name: '失败 A' }]);
    await paint(el);
    expect(el.querySelector('.think-thumb[data-thumb-key="fail-a"]')?.getAttribute('aria-label')).toBe('失败 A');

    /* 换 key 属于缩略图集合变化：排队，不立刻替换正在显示的格子 */
    el.steps = withThumbs([...images(2, true), { status: 'fail', key: 'fail-b', name: '失败 B' }]);
    await paint(el);
    expect(el.querySelector('.think-thumb[data-thumb-key="fail-a"]')).not.toBeNull();
    expect(el.querySelector('.think-thumb[data-thumb-key="fail-b"]')).toBeNull();

    /* 只改 name 不进签名：即使仍在排队窗口，也立刻刷新无障碍文案 */
    el.steps = withThumbs([...images(2, true), { status: 'fail', key: 'fail-a', name: '失败 A2' }]);
    await paint(el);
    expect(el.querySelector('.think-thumb[data-thumb-key="fail-a"]')?.getAttribute('aria-label')).toBe('失败 A2');
    expect(el.querySelector('.think-thumb[data-thumb-key="fail-b"]')).toBeNull();
  });
});
