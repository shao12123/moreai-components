import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { MaiFeedSkill } from './mai-feed-skill';
import type { MaiTooltip } from './mai-tooltip';
import './mai-feed-skill';

function make(patch: Partial<MaiFeedSkill> = {}): MaiFeedSkill {
  const el = document.createElement('mai-feed-skill') as MaiFeedSkill;
  el.id = 'pdf';
  Object.assign(
    el,
    {
      heading: 'PDF 处理',
      description: '合并、拆分、压缩与转换 PDF。',
      mark: 'PDF',
    },
    patch,
  );
  document.body.append(el);
  return el;
}

describe('mai-feed-skill', () => {
  beforeEach(() => {
    document.body.innerHTML = '';
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('目录未添加：只有 24px 加号按钮，点击发 install', async () => {
    const el = make();
    await el.updateComplete;
    const btn = el.querySelector<HTMLButtonElement>('.mai-feed-skill__add');
    expect(btn?.getAttribute('aria-label')).toBe('安装');
    expect(btn?.hasAttribute('title')).toBe(false);
    expect(btn?.textContent?.trim()).toBe('');
    expect(btn?.querySelector('mai-icon')?.getAttribute('name')).toBe('jia');
    expect(el.querySelector('.mai-feed-skill__chat')).toBeNull();
    expect(el.querySelector('.mai-feed-skill__dot')).toBeNull();
    expect(el.querySelector('.mai-feed-skill__actions [data-feed-menu-trigger]')).toBeNull();
    let installs = 0;
    el.addEventListener('install', () => {
      installs += 1;
    });
    btn?.click();
    expect(installs).toBe(1);
    expect(el.state).toBe('available');
  });

  it('安装中：按钮 loading 且禁用，没有取消文字态', async () => {
    const el = make({ state: 'installing' });
    await el.updateComplete;
    const btn = el.querySelector<HTMLButtonElement>('.mai-feed-skill__add');
    expect(btn?.classList.contains('is-busy')).toBe(true);
    expect(btn?.disabled).toBe(true);
    expect(btn?.getAttribute('aria-busy')).toBe('true');
    expect(btn?.querySelector('.is-spinning')?.getAttribute('name')).toBe('jiazai');
    expect(el.textContent).not.toContain('安装中');
    expect(el.querySelector('.mai-feed-skill__installing')).toBeNull();
    let cancels = 0;
    el.addEventListener('cancel', () => {
      cancels += 1;
    });
    btn?.click();
    expect(cancels).toBe(0);
  });

  it('目录已添加：hoverOnly 菜单 + 绿点 + 28px 聊天图标（无开关 / 置顶）', async () => {
    const el = make({ state: 'installed' });
    el.innerHTML = '<button slot="menu" data-action="edit">编辑</button>';
    await el.updateComplete;
    expect(el.querySelector('.mai-feed-skill__dot')?.getAttribute('aria-hidden')).toBe('true');
    const status = el.querySelector<HTMLElement>('.mai-feed-skill__status');
    expect(status?.getAttribute('role')).toBe('status');
    expect(status?.getAttribute('tabindex')).toBe('0');
    expect(status?.getAttribute('aria-label')).toBe('已安装');
    const anchor = el.querySelector('.mai-feed-skill__actions .mai-feed-menu-anchor');
    expect(anchor?.classList.contains('mai-feed-menu-anchor--hover')).toBe(true);
    expect(el.querySelector('.mai-feed-switch')).toBeNull();
    expect(el.querySelector('.mai-feed-skill__pin')).toBeNull();

    const chat = el.querySelector<HTMLButtonElement>('.mai-feed-skill__chat');
    expect(chat?.getAttribute('aria-label')).toBe('使用 PDF 处理 聊天');
    let chats = 0;
    el.addEventListener('chat', () => {
      chats += 1;
    });
    chat?.click();
    expect(chats).toBe(1);

    // 绿点只在右侧状态区，不在标题前
    expect(el.querySelector('.mai-feed-skill__title .mai-feed-skill__dot')).toBeNull();

    // 目录 disabled：仍保留添加后的动作，不整卡禁用主内容之外的东西
    el.state = 'disabled';
    await el.updateComplete;
    expect(el.querySelector('.mai-feed-skill__dot')).not.toBeNull();
    expect(el.querySelector('.mai-feed-skill__chat')).not.toBeNull();
  });

  it('个人库已安装：菜单 + 置顶 + 开关，无独立聊天按钮', async () => {
    const el = make({ source: 'personal', state: 'installed', pinnable: true });
    el.innerHTML = '<button slot="menu" data-action="chat">聊天</button>';
    await el.updateComplete;
    expect(el.querySelector('.mai-feed-skill__chat')).toBeNull();
    expect(el.querySelector('.mai-feed-skill__added')).toBeNull();
    expect(el.querySelector('.mai-feed-skill__dot')).toBeNull();
    expect(el.querySelector('.mai-feed-skill__actions .mai-feed-menu-anchor--hover')).not.toBeNull();

    const pin = el.querySelector<HTMLButtonElement>('.mai-feed-skill__pin');
    expect(pin?.getAttribute('aria-pressed')).toBe('false');
    expect(pin?.classList.contains('is-pinned')).toBe(false);

    const sw = el.querySelector<HTMLButtonElement>('.mai-feed-switch');
    expect(sw?.getAttribute('role')).toBe('switch');
    expect(sw?.getAttribute('aria-checked')).toBe('true');
    let toggled: boolean | undefined;
    el.addEventListener('toggle', ((event: CustomEvent) => {
      toggled = event.detail.enabled;
    }) as EventListener);
    sw?.click();
    expect(toggled).toBe(false);
    expect(el.state).toBe('installed');

    let pinned: boolean | undefined;
    el.addEventListener('pin', ((event: CustomEvent) => {
      pinned = event.detail.pinned;
    }) as EventListener);
    pin?.click();
    expect(pinned).toBe(true);
    expect(el.pinned).toBe(false);

    el.pinned = true;
    await el.updateComplete;
    expect(el.querySelector('.mai-feed-skill__pin')?.classList.contains('is-pinned')).toBe(true);
    expect(el.querySelector('.mai-feed-skill__pin')?.getAttribute('aria-pressed')).toBe('true');

    el.state = 'disabled';
    await el.updateComplete;
    expect(el.querySelector('.mai-feed-switch')?.getAttribute('aria-checked')).toBe('false');
  });

  it('个人库无 pinnable 时不渲染置顶', async () => {
    const el = make({ source: 'personal', state: 'installed' });
    await el.updateComplete;
    expect(el.querySelector('.mai-feed-skill__pin')).toBeNull();
    expect(el.querySelector('.mai-feed-switch')).not.toBeNull();
  });

  it('disabled 只禁用聊天 / pin / switch，主内容与菜单入口仍可用（前端菜单入口不随卡片禁用）', async () => {
    const el = make({ source: 'personal', state: 'installed', pinnable: true, disabled: true });
    el.innerHTML = '<button slot="menu" data-action="chat">聊天</button>';
    await el.updateComplete;
    const main = el.querySelector<HTMLButtonElement>('.mai-feed-skill__main');
    expect(main?.disabled).toBe(false);
    let activates = 0;
    el.addEventListener('activate', () => {
      activates += 1;
    });
    main?.click();
    expect(activates).toBe(1);
    expect(el.querySelector<HTMLButtonElement>('.mai-feed-skill__pin')?.disabled).toBe(true);
    expect(el.querySelector<HTMLButtonElement>('.mai-feed-switch')?.disabled).toBe(true);
    expect(el.querySelector<HTMLButtonElement>('[data-feed-menu-trigger]')?.disabled).toBe(false);
  });

  it('选择模式：前置 Checkbox 可读、隐藏动作区、主按钮与勾选框都发 select', async () => {
    const el = make({ selectable: true, selected: false });
    await el.updateComplete;
    const article = el.querySelector('.mai-feed-skill');
    expect(article?.classList.contains('mai-feed-skill--inline')).toBe(true);
    const checkbox = el.querySelector<HTMLButtonElement>('.mai-feed-skill__checkbox');
    expect(checkbox?.getAttribute('role')).toBe('checkbox');
    expect(checkbox?.getAttribute('aria-checked')).toBe('false');
    expect(checkbox?.getAttribute('aria-label')).toBe('选择 PDF 处理');
    // 独立前置控件放在卡片主按钮之前，不是画在卡内的自造圆形勾
    expect(checkbox?.parentElement?.classList.contains('mai-feed-skill')).toBe(true);
    expect(article?.firstElementChild).toBe(checkbox);
    expect(el.querySelector('.mai-feed-skill__actions')).toBeNull();
    expect(el.querySelector('.mai-feed-skill__main')?.getAttribute('aria-label')).toBe('选择 PDF 处理');

    const picks: boolean[] = [];
    el.addEventListener('select', ((event: CustomEvent) => {
      picks.push(event.detail.selected);
    }) as EventListener);
    checkbox?.click();
    el.querySelector<HTMLButtonElement>('.mai-feed-skill__main')?.click();
    expect(picks).toEqual([true, true]);
    expect(el.querySelector('.mai-feed-skill__main')?.getAttribute('aria-pressed')).toBeNull();

    el.selected = true;
    await el.updateComplete;
    expect(el.querySelector('.mai-feed-skill__checkbox')?.getAttribute('aria-checked')).toBe('true');
    expect(el.querySelector('.mai-feed-skill__checkbox mai-icon')?.getAttribute('name')).toBe('xiaoyan-xiao');

    el.disabled = true;
    await el.updateComplete;
    expect(el.querySelector<HTMLButtonElement>('.mai-feed-skill__checkbox')?.disabled).toBe(true);
  });

  it('非法 state 回落 available，非法 source 回落 catalog，品牌图缺失走 mark', async () => {
    const el = make({ state: 'bogus' as MaiFeedSkill['state'] });
    await el.updateComplete;
    expect(el.state).toBe('available');
    expect(el.querySelector('.mai-feed-icon--mark')?.textContent?.trim()).toBe('PDF');
    el.source = 'bogus' as MaiFeedSkill['source'];
    await el.updateComplete;
    expect(el.source).toBe('catalog');
  });

  it('操作提示复用 mai-tooltip：chat 外观、150ms 悬停延迟、移除原生 title', async () => {
    const el = make();
    await el.updateComplete;
    const button = el.querySelector<HTMLButtonElement>('.mai-feed-skill__add');
    const tooltip = el.querySelector('mai-tooltip');
    const trigger = button?.closest('.mai-feed-skill__actionwrap');
    expect(button?.getAttribute('aria-label')).toBe('安装');
    expect(button?.hasAttribute('title')).toBe(false);
    expect(tooltip?.content).toBe('安装');
    expect(tooltip?.getAttribute('delay')).toBe('150');
    expect(tooltip?.getAttribute('appearance')).toBe('chat');

    vi.useFakeTimers();
    await tooltip?.updateComplete;
    const enter = new Event('pointerenter');
    Object.defineProperty(enter, 'pointerType', { value: 'mouse' });
    trigger?.dispatchEvent(enter);
    await vi.advanceTimersByTimeAsync(149);
    expect(tooltip?.open).toBe(false);
    await vi.advanceTimersByTimeAsync(1);
    await tooltip?.updateComplete;
    expect(tooltip?.open).toBe(true);
  });

  it('安装中或 disabled：添加按钮禁用但仍可聚焦查看「安装」提示', async () => {
    for (const patch of [{ state: 'installing' as const }, { disabled: true }]) {
      document.body.innerHTML = '';
      const el = make(patch);
      await el.updateComplete;
      const button = el.querySelector<HTMLButtonElement>('.mai-feed-skill__add');
      const tooltip = el.querySelector('mai-tooltip');
      const wrap = tooltip?.querySelector<HTMLElement>('.mai-feed-skill__actionwrap');
      expect(button?.disabled).toBe(true);
      expect(wrap?.getAttribute('tabindex')).toBe('0');
      expect(wrap?.contains(button ?? null)).toBe(true);
      expect(tooltip?.content).toBe('安装');
      wrap?.focus();
      await tooltip?.updateComplete;
      expect(tooltip?.open).toBe(true);
    }
  });

  it('目录已添加：绿点 / 聊天 / 更多带提示，禁用时聊天外包可聚焦 span，菜单在提示层外', async () => {
    const el = make({ state: 'installed', disabled: true });
    el.innerHTML = '<button slot="menu" data-action="edit">编辑</button>';
    await el.updateComplete;
    const status = el.querySelector<HTMLElement>('.mai-feed-skill__status');
    const statusTip = status?.closest('mai-tooltip');
    expect(statusTip?.content).toBe('已安装');
    expect(status?.hasAttribute('title')).toBe(false);
    expect(status?.getAttribute('tabindex')).toBe('0');

    const chat = el.querySelector<HTMLButtonElement>('.mai-feed-skill__chat');
    const chatTip = chat?.closest('mai-tooltip');
    expect(chatTip?.content).toBe('使用 PDF 处理 聊天');
    expect(chatTip?.getAttribute('appearance')).toBe('chat');
    expect(chat?.hasAttribute('title')).toBe(false);
    expect(chat?.disabled).toBe(true);
    const chatWrap = chatTip?.querySelector<HTMLElement>('.mai-feed-skill__actionwrap');
    expect(chatWrap?.getAttribute('tabindex')).toBe('0');
    expect(chatWrap?.querySelector('.mai-feed-skill__chat')).toBe(chat);
    chatWrap?.focus();
    await chatTip?.updateComplete;
    expect(chatTip?.open).toBe(true);

    const menuTip = el.querySelector<MaiTooltip>('.mai-feed-menu-anchor > mai-tooltip');
    expect(menuTip?.content).toBe('更多操作');
    expect(el.querySelector('[data-feed-menu-trigger]')?.hasAttribute('title')).toBe(false);
    expect(el.querySelector('.mai-feed-menu')?.closest('mai-tooltip')).toBeNull();
    expect(el.querySelector('.mai-feed-menu')?.parentElement?.classList.contains('mai-feed-menu-anchor')).toBe(true);
  });

  it('个人库：置顶 / 启停带提示，禁用与关闭状态仍可聚焦，文案随操作切换', async () => {
    const el = make({ source: 'personal', state: 'installed', pinnable: true });
    el.innerHTML = '<button slot="menu" data-action="chat">聊天</button>';
    await el.updateComplete;
    const pin = el.querySelector<HTMLButtonElement>('.mai-feed-skill__pin');
    const pinTip = pin?.closest('mai-tooltip');
    const pinWrap = pin?.closest<HTMLElement>('.mai-feed-skill__actionwrap');
    expect(pinTip?.content).toBe('置顶 PDF 处理');
    expect(pin?.hasAttribute('title')).toBe(false);
    expect(pinWrap?.hasAttribute('tabindex')).toBe(false);
    expect(pinWrap?.contains(pin ?? null)).toBe(true);
    const sw = el.querySelector<HTMLButtonElement>('.mai-feed-switch');
    const swTip = sw?.closest('mai-tooltip');
    const swWrap = el.querySelector<HTMLElement>('.mai-feed-skill__switchwrap');
    expect(sw?.getAttribute('aria-label')).toBe('启停技能 PDF 处理');
    expect(swTip?.content).toBe('关闭');
    expect(swWrap?.hasAttribute('tabindex')).toBe(false);

    el.disabled = true;
    await el.updateComplete;
    expect(pinWrap?.getAttribute('tabindex')).toBe('0');
    expect(pinWrap?.querySelector('.mai-feed-skill__pin')).toBe(el.querySelector('.mai-feed-skill__pin'));
    expect(swWrap?.getAttribute('tabindex')).toBe('0');
    expect(swTip?.content).toBe('关闭');

    el.pinned = true;
    el.state = 'disabled';
    await el.updateComplete;
    expect(pinTip?.content).toBe('取消置顶 PDF 处理');
    expect(swTip?.content).toBe('启用');
    expect(el.querySelector<HTMLButtonElement>('.mai-feed-switch')?.getAttribute('aria-checked')).toBe('false');
    swWrap?.focus();
    await swTip?.updateComplete;
    expect(swTip?.open).toBe(true);
    swTip?.hide();
    await swTip?.updateComplete;
  });

  it('更多菜单打开 / Escape 关闭与回焦不被提示层影响', async () => {
    const el = make({ state: 'installed' });
    el.innerHTML = '<button slot="menu" data-action="edit">编辑</button>';
    await el.updateComplete;
    const trigger = el.querySelector<HTMLButtonElement>('[data-feed-menu-trigger]');
    trigger?.click();
    await el.updateComplete;
    expect(el.menuOpen).toBe(true);
    expect(trigger?.getAttribute('aria-expanded')).toBe('true');
    el.querySelector<HTMLElement>('.mai-feed-menu')?.dispatchEvent(
      new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }),
    );
    await el.updateComplete;
    expect(el.menuOpen).toBe(false);
    expect(document.activeElement).toBe(trigger);
  });
});
