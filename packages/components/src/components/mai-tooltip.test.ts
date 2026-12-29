import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { MaiTooltip, type MaiTooltipOpenChangeDetail } from './mai-tooltip';

function pointer(type: string, pointerType = 'mouse'): Event {
  const event = new Event(type, { bubbles: true, composed: true });
  Object.defineProperty(event, 'pointerType', { value: pointerType });
  return event;
}

function rect(left: number, top: number, width: number, height: number): DOMRect {
  return {
    left,
    top,
    right: left + width,
    bottom: top + height,
    width,
    height,
    x: left,
    y: top,
    toJSON: () => ({}),
  } as DOMRect;
}

function popups(): HTMLElement[] {
  return Array.from(document.querySelectorAll<HTMLElement>('.mai-tooltip__content'));
}

function sizePopup(popup: HTMLElement, width: number, height: number): void {
  Object.defineProperty(popup, 'offsetWidth', { value: width, configurable: true });
  Object.defineProperty(popup, 'offsetHeight', { value: height, configurable: true });
}

async function mount(
  props: Partial<MaiTooltip> = {},
  children?: (el: MaiTooltip) => void,
): Promise<{ el: MaiTooltip; trigger: HTMLElement; popup: HTMLElement }> {
  const before = new Set(popups());
  const el = document.createElement('mai-tooltip') as MaiTooltip;
  Object.assign(el, props);
  children?.(el);
  if (!children) {
    const button = document.createElement('button');
    button.type = 'button';
    button.textContent = '触发';
    el.append(button);
  }
  document.body.append(el);
  await el.updateComplete;
  const trigger = el.querySelector('button') as HTMLElement;
  const popup = popups().find((item) => !before.has(item));
  if (!popup) throw new Error('popup not found');
  return { el, trigger, popup };
}

describe('mai-tooltip', () => {
  beforeEach(() => {
    document.body.innerHTML = '';
    vi.useFakeTimers();
  });

  afterEach(() => {
    document.body.innerHTML = '';
    vi.useRealTimers();
  });

  it('渲染 role=tooltip 的浮层并挂到 body，默认隐藏且不占用触发元素 id', async () => {
    const { trigger, popup } = await mount({ content: '复制' });
    expect(popup.getAttribute('role')).toBe('tooltip');
    expect(popup.hidden).toBe(true);
    expect(popup.parentElement).toBe(document.body);
    expect(popup.textContent?.trim()).toBe('复制');
    expect(popup.id).toMatch(/^mai-tooltip-\d+$/);
    expect(trigger.hasAttribute('id')).toBe(false);
    expect(trigger.hasAttribute('aria-describedby')).toBe(false);
  });

  it('浮层 id 实例唯一', async () => {
    const first = await mount({ content: '一' });
    const second = await mount({ content: '二' });
    expect(first.popup.id).not.toBe(second.popup.id);
  });

  it('content 属性更新同步文本', async () => {
    const { el, popup } = await mount({ content: '旧' });
    el.content = '新内容';
    await el.updateComplete;
    expect(popup.textContent?.trim()).toBe('新内容');
  });

  it('hover 按 delay 延迟打开，离开按 close-delay 关闭，并维护 aria-describedby', async () => {
    const { el, trigger, popup } = await mount({ content: '提示', delay: 200, closeDelay: 100 });
    trigger.setAttribute('aria-describedby', 'existing');
    trigger.dispatchEvent(pointer('pointerenter'));
    await vi.advanceTimersByTimeAsync(199);
    await el.updateComplete;
    expect(el.open).toBe(false);

    await vi.advanceTimersByTimeAsync(1);
    await el.updateComplete;
    expect(el.open).toBe(true);
    expect(popup.hidden).toBe(false);
    expect(popup.getAttribute('data-state')).toBe('open');
    expect(trigger.getAttribute('aria-describedby')).toBe(`existing ${popup.id}`);

    trigger.dispatchEvent(pointer('pointerleave'));
    await vi.advanceTimersByTimeAsync(99);
    await el.updateComplete;
    expect(el.open).toBe(true);

    await vi.advanceTimersByTimeAsync(1);
    await el.updateComplete;
    expect(el.open).toBe(false);
    expect(popup.hidden).toBe(true);
    expect(trigger.getAttribute('aria-describedby')).toBe('existing');
  });

  it('鼠标移出后不再打开，原有 aria-describedby 在关闭时被移除', async () => {
    const { el, trigger } = await mount({ content: '提示', delay: 200 });
    trigger.dispatchEvent(pointer('pointerenter'));
    await vi.advanceTimersByTimeAsync(100);
    trigger.dispatchEvent(pointer('pointerleave'));
    await vi.advanceTimersByTimeAsync(500);
    await el.updateComplete;
    expect(el.open).toBe(false);
    expect(trigger.hasAttribute('aria-describedby')).toBe(false);
  });

  it('focus 立即打开、blur 延迟关闭', async () => {
    const { el, trigger } = await mount({ content: '提示', closeDelay: 100 });
    trigger.focus();
    await el.updateComplete;
    expect(el.open).toBe(true);
    trigger.blur();
    await vi.advanceTimersByTimeAsync(99);
    await el.updateComplete;
    expect(el.open).toBe(true);
    await vi.advanceTimersByTimeAsync(1);
    await el.updateComplete;
    expect(el.open).toBe(false);
  });

  it('同一元素的聚焦被 data-tooltip-suppress-focus 抑制', async () => {
    const { el, trigger } = await mount({ content: '提示' });
    trigger.setAttribute('data-tooltip-suppress-focus', '');
    trigger.focus();
    await el.updateComplete;
    expect(el.open).toBe(false);
  });

  it('指针按下导致的聚焦不打开，随后可正常 hover 打开', async () => {
    const { el, trigger } = await mount({ content: '提示', delay: 0 });
    trigger.dispatchEvent(pointer('pointerdown'));
    trigger.focus();
    await el.updateComplete;
    expect(el.open).toBe(false);
    await vi.advanceTimersByTimeAsync(0);
    trigger.dispatchEvent(pointer('pointerenter'));
    await el.updateComplete;
    expect(el.open).toBe(true);
  });

  it('触屏点按切换开关，不响应模拟的 hover', async () => {
    const { el, trigger } = await mount({ content: '提示' });
    trigger.dispatchEvent(pointer('pointerenter', 'touch'));
    await vi.advanceTimersByTimeAsync(500);
    await el.updateComplete;
    expect(el.open).toBe(false);

    trigger.dispatchEvent(pointer('pointerdown', 'touch'));
    await el.updateComplete;
    expect(el.open).toBe(true);

    // 点按后延迟到达的聚焦不应影响已打开的状态
    trigger.dispatchEvent(pointer('pointerdown', 'touch'));
    await el.updateComplete;
    expect(el.open).toBe(false);
  });

  it('Esc 关闭且不抢焦点', async () => {
    const { el, trigger } = await mount({ content: '提示' });
    trigger.focus();
    await el.updateComplete;
    expect(el.open).toBe(true);
    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    await el.updateComplete;
    expect(el.open).toBe(false);
    expect(document.activeElement).toBe(trigger);
  });

  it('点击外部关闭', async () => {
    const { el, trigger } = await mount({ content: '提示' });
    trigger.focus();
    await el.updateComplete;
    expect(el.open).toBe(true);
    const outside = document.createElement('div');
    document.body.append(outside);
    outside.dispatchEvent(pointer('pointerdown', 'touch'));
    await el.updateComplete;
    expect(el.open).toBe(false);
  });

  it('open-change 可取消并携带 detail，外部改 open 属性不派发事件', async () => {
    const { el, trigger } = await mount({ content: '提示' });
    const details: MaiTooltipOpenChangeDetail[] = [];
    el.addEventListener('open-change', (event) => {
      const custom = event as CustomEvent<MaiTooltipOpenChangeDetail>;
      details.push(custom.detail);
      if (custom.detail.open) custom.preventDefault();
    });
    trigger.focus();
    await el.updateComplete;
    expect(el.open).toBe(false);
    expect(details).toEqual([{ open: true, reason: 'focus' }]);

    el.open = true;
    await el.updateComplete;
    expect(details).toHaveLength(1);

    el.addEventListener('open-change', (event) => {
      if (!(event as CustomEvent<MaiTooltipOpenChangeDetail>).detail.open) event.preventDefault();
    });
    el.hide();
    await el.updateComplete;
    expect(el.open).toBe(true);
    expect(details.at(-1)).toEqual({ open: false, reason: 'api' });
  });

  it('show/hide 走可取消事件；disabled 不响应交互并强制收起', async () => {
    const { el, trigger } = await mount({ content: '提示' });
    el.show();
    await el.updateComplete;
    expect(el.open).toBe(true);
    el.hide();
    await el.updateComplete;
    expect(el.open).toBe(false);

    el.disabled = true;
    el.show();
    trigger.focus();
    trigger.dispatchEvent(pointer('pointerenter'));
    await vi.advanceTimersByTimeAsync(500);
    await el.updateComplete;
    expect(el.open).toBe(false);

    el.disabled = false;
    el.show();
    await el.updateComplete;
    expect(el.open).toBe(true);
    el.disabled = true;
    await el.updateComplete;
    expect(el.open).toBe(false);
  });

  it('没有内容时不打开', async () => {
    const { el, trigger } = await mount({});
    trigger.focus();
    await el.updateComplete;
    expect(el.open).toBe(false);
  });

  it('富内容 slot="content" 被搬入浮层并优先于 content 属性，关闭时随浮层隐藏', async () => {
    const { el, popup } = await mount({ content: '纯文本', appearance: 'chat' }, (host) => {
      const trigger = document.createElement('button');
      trigger.type = 'button';
      trigger.textContent = '按钮';
      const rich = document.createElement('div');
      rich.setAttribute('slot', 'content');
      const strong = document.createElement('strong');
      strong.textContent = '标题';
      const p = document.createElement('p');
      p.textContent = '多行说明';
      rich.append(strong, p);
      host.append(trigger, rich);
    });
    expect(popup.querySelector('strong')?.textContent).toBe('标题');
    expect(popup.querySelector('p')?.textContent).toBe('多行说明');
    expect(popup.textContent).not.toContain('纯文本');
    expect(popup.getAttribute('data-appearance')).toBe('chat');
    const trigger = el.querySelector('button') as HTMLElement;
    trigger.focus();
    await el.updateComplete;
    expect(el.open).toBe(true);
    expect(popup.hidden).toBe(false);
  });

  it('side/align/offset 生效并设置 data-side/data-align', async () => {
    const { el, trigger, popup } = await mount({ content: '提示', side: 'right', align: 'start', offset: 8, delay: 0 });
    vi.spyOn(trigger, 'getBoundingClientRect').mockReturnValue(rect(100, 100, 40, 20));
    sizePopup(popup, 80, 30);

    trigger.dispatchEvent(pointer('pointerenter'));
    await vi.advanceTimersByTimeAsync(0);
    await el.updateComplete;
    expect(popup.getAttribute('data-side')).toBe('right');
    expect(popup.getAttribute('data-align')).toBe('start');
    expect(popup.style.left).toBe('148px');
    expect(popup.style.top).toBe('100px');

    el.side = 'bottom';
    el.align = 'end';
    await el.updateComplete;
    expect(popup.getAttribute('data-side')).toBe('bottom');
    expect(popup.style.left).toBe('60px');
    expect(popup.style.top).toBe('128px');
  });

  it('上方空间不足时 flip 到下方并在视口内 clamp', async () => {
    const { el, trigger, popup } = await mount({ content: '提示', side: 'top', align: 'center', delay: 0 });
    vi.spyOn(trigger, 'getBoundingClientRect').mockReturnValue(rect(10, 0, 40, 20));
    sizePopup(popup, 100, 30);
    const originalWidth = window.innerWidth;
    const originalHeight = window.innerHeight;
    Object.defineProperty(window, 'innerWidth', { value: 400, configurable: true });
    Object.defineProperty(window, 'innerHeight', { value: 300, configurable: true });

    trigger.dispatchEvent(pointer('pointerenter'));
    await vi.advanceTimersByTimeAsync(0);
    await el.updateComplete;
    expect(popup.getAttribute('data-side')).toBe('bottom');
    expect(popup.style.top).toBe('24px');
    expect(popup.style.left).toBe('8px');

    Object.defineProperty(window, 'innerWidth', { value: originalWidth, configurable: true });
    Object.defineProperty(window, 'innerHeight', { value: originalHeight, configurable: true });
  });

  it('滚动与 resize 时重新定位', async () => {
    const { el, trigger, popup } = await mount({ content: '提示', side: 'top', align: 'center', delay: 0 });
    const spy = vi.spyOn(trigger, 'getBoundingClientRect');
    spy.mockReturnValue(rect(200, 300, 40, 20));
    sizePopup(popup, 80, 30);
    trigger.dispatchEvent(pointer('pointerenter'));
    await vi.advanceTimersByTimeAsync(0);
    await el.updateComplete;
    expect(popup.style.top).toBe('266px');

    spy.mockReturnValue(rect(200, 200, 40, 20));
    window.dispatchEvent(new Event('scroll'));
    expect(popup.style.top).toBe('166px');

    spy.mockReturnValue(rect(200, 100, 40, 20));
    window.dispatchEvent(new Event('resize'));
    expect(popup.style.top).toBe('66px');
  });

  it('chat 外观渲染箭头并随 side 调整方向属性', async () => {
    const { el, trigger, popup } = await mount({ content: '提示', appearance: 'chat', side: 'left', delay: 0 });
    vi.spyOn(trigger, 'getBoundingClientRect').mockReturnValue(rect(300, 100, 40, 20));
    sizePopup(popup, 120, 40);
    trigger.dispatchEvent(pointer('pointerenter'));
    await vi.advanceTimersByTimeAsync(0);
    await el.updateComplete;
    expect(popup.getAttribute('data-appearance')).toBe('chat');
    const arrow = popup.querySelector('.mai-tooltip__arrow') as HTMLElement;
    expect(arrow.getAttribute('aria-hidden')).toBe('true');
    expect(popup.getAttribute('data-side')).toBe('left');
    expect(arrow.style.top).toBeTruthy();
  });
});
