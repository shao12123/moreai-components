import { beforeEach, describe, expect, it } from 'vitest';
import type { MaiFeedSkill } from './mai-feed-skill';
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

  it('目录未添加：只有 24px 加号按钮，点击发 install', async () => {
    const el = make();
    await el.updateComplete;
    const btn = el.querySelector<HTMLButtonElement>('.mai-feed-skill__add');
    expect(btn?.getAttribute('aria-label')).toBe('安装');
    expect(btn?.getAttribute('title')).toBe('安装');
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
});
