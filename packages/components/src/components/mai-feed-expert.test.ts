import { beforeEach, describe, expect, it } from 'vitest';
import type { MaiFeedExpert } from './mai-feed-expert';
import './mai-feed-expert';

function make(patch: Partial<MaiFeedExpert> = {}): MaiFeedExpert {
  const el = document.createElement('mai-feed-expert') as MaiFeedExpert;
  el.id = 'web';
  Object.assign(
    el,
    {
      heading: '网站开发专家',
      alias: 'web-deploy',
      summary: '站点搭建、部署流水线与上线检查。',
      tags: '网站开发,部署工具,工程化',
    },
    patch,
  );
  document.body.append(el);
  return el;
}

describe('mai-feed-expert', () => {
  beforeEach(() => {
    document.body.innerHTML = '';
  });

  it('渲染别名、摘要、标签与品牌图', async () => {
    const el = make({ iconSrc: 'brand.png' });
    await el.updateComplete;
    expect(el.querySelector('.mai-feed-expert__title')?.textContent?.trim()).toBe('网站开发专家');
    expect(el.querySelector('.mai-feed-expert__alias')?.textContent?.trim()).toBe('web-deploy');
    expect(el.querySelector('.mai-feed-expert__summary')?.textContent?.trim()).toContain('站点搭建');
    expect(el.querySelectorAll('.mai-feed-expert__tags mai-tag').length).toBe(3);
    expect(el.querySelector('.mai-feed-icon img')?.getAttribute('src')).toBe('brand.png');
  });

  it('标签最多 3 个，mark 回退与内置图标回退', async () => {
    const el = make({ tags: 'a,b,c,d' });
    await el.updateComplete;
    expect(el.querySelectorAll('.mai-feed-expert__tags mai-tag').length).toBe(3);

    el.mark = '站';
    await el.updateComplete;
    expect(el.querySelector('.mai-feed-icon--mark')?.textContent?.trim()).toBe('站');

    el.mark = '';
    await el.updateComplete;
    expect(el.querySelector('.mai-feed-icon--glyph mai-icon')?.getAttribute('name')).toBe('zhuanjia');
  });

  it('正常模式：整卡 activate、召唤 chat 互不影响', async () => {
    const el = make();
    await el.updateComplete;
    let activated = 0;
    let chat = 0;
    el.addEventListener('activate', () => {
      activated += 1;
    });
    el.addEventListener('chat', () => {
      chat += 1;
    });
    el.querySelector<HTMLElement>('.mai-feed-expert__main')?.click();
    expect(activated).toBe(1);
    el.querySelector<HTMLElement>('.mai-feed-expert__chat')?.click();
    expect(chat).toBe(1);
    expect(activated).toBe(1);
  });

  it('选择器模式：aria-pressed、选中标记与 select 事件', async () => {
    const el = make({ mode: 'picker' });
    await el.updateComplete;
    const main = el.querySelector<HTMLButtonElement>('.mai-feed-expert__main');
    expect(main?.getAttribute('aria-pressed')).toBe('false');
    expect(el.querySelector('.mai-feed-expert__chat')).toBeNull();
    expect(el.querySelector('.mai-feed-expert__selected')).toBeNull();

    let selected: boolean | undefined;
    el.addEventListener('select', ((event: CustomEvent) => {
      selected = event.detail.selected;
    }) as EventListener);
    main?.click();
    expect(selected).toBe(true);
    expect(el.selected).toBe(false);

    el.selected = true;
    await el.updateComplete;
    expect(el.querySelector('.mai-feed-expert__main')?.getAttribute('aria-pressed')).toBe('true');
    expect(el.querySelector('.mai-feed-expert__selected')).not.toBeNull();
  });

  it('已添加读屏状态只出现在 catalog 来源', async () => {
    const el = make({ added: true });
    await el.updateComplete;
    expect(el.querySelector('.mai-feed-sr')?.textContent?.trim()).toBe('已添加');
    expect(el.querySelector('.mai-feed-sr')?.getAttribute('role')).toBe('status');

    el.source = 'personal';
    await el.updateComplete;
    expect(el.querySelector('.mai-feed-sr')).toBeNull();
  });

  it('菜单按需渲染：开关、项点击冒泡 menu-select 并关闭', async () => {
    const plain = document.createElement('mai-feed-expert') as MaiFeedExpert;
    document.body.append(plain);
    await plain.updateComplete;
    expect(plain.querySelector('[data-feed-menu-trigger]')).toBeNull();
    plain.remove();

    const el = make();
    el.innerHTML =
      '<button slot="menu" data-action="edit">编辑</button><button slot="menu" data-action="delete">删除</button>';
    await el.updateComplete;
    const trigger = el.querySelector<HTMLButtonElement>('[data-feed-menu-trigger]');
    expect(trigger?.getAttribute('aria-haspopup')).toBe('menu');
    expect(trigger?.getAttribute('aria-expanded')).toBe('false');
    expect(trigger?.hasAttribute('title')).toBe(false);
    expect(el.querySelector('mai-tooltip')).toBeNull();
    const menu = el.querySelector<HTMLElement>('.mai-feed-menu');
    expect(menu?.getAttribute('role')).toBe('menu');
    expect(menu?.hidden).toBe(true);
    expect(el.querySelectorAll('.mai-feed-menu [role="menuitem"]').length).toBe(2);

    const opens: boolean[] = [];
    el.addEventListener('menu-open', ((event: CustomEvent) => {
      opens.push(event.detail.open);
    }) as EventListener);
    trigger?.click();
    await el.updateComplete;
    expect(el.menuOpen).toBe(true);
    expect(el.hasAttribute('menu-open')).toBe(true);
    expect(el.querySelector<HTMLElement>('.mai-feed-menu')?.hidden).toBe(false);
    expect(trigger?.getAttribute('aria-expanded')).toBe('true');

    let picked: { id?: string; action?: string } = {};
    el.addEventListener('menu-select', ((event: CustomEvent) => {
      picked = event.detail;
    }) as EventListener);
    el.querySelector<HTMLElement>('.mai-feed-menu [data-action="edit"]')?.click();
    await el.updateComplete;
    expect(picked).toEqual({ id: 'web', title: '网站开发专家', action: 'edit' });
    expect(el.menuOpen).toBe(false);
    expect(opens).toEqual([true, false]);
  });

  it('mark-src 头像优先于字标，清掉地址后回退字标', async () => {
    const el = make({ mark: '站', markSrc: 'expert.webp', summary: '网站部署' });
    await el.updateComplete;
    expect(el.querySelector('.mai-feed-icon img')?.getAttribute('src')).toBe('expert.webp');
    expect(el.querySelector('.mai-feed-expert__summary')?.textContent).toBe('网站部署');
    expect(el.querySelector('.mai-feed-expert__summary')?.hasAttribute('title')).toBe(false);
    el.markSrc = '';
    await el.updateComplete;
    expect(el.querySelector('.mai-feed-icon img')).toBeNull();
    expect(el.querySelector('.mai-feed-icon--mark')?.textContent?.trim()).toBe('站');
  });

  it('icon-src 优先于 mark-src；mark-color 写到字标底色', async () => {
    const el = make({ mark: '站', markSrc: 'expert.webp', iconSrc: 'brand.svg', markColor: '#0a59f7' });
    await el.updateComplete;
    expect(el.querySelector('.mai-feed-icon img')?.getAttribute('src')).toBe('brand.svg');
    el.iconSrc = '';
    await el.updateComplete;
    expect(el.querySelector('.mai-feed-icon img')?.getAttribute('src')).toBe('expert.webp');
    el.markSrc = '';
    await el.updateComplete;
    const mark = el.querySelector<HTMLElement>('.mai-feed-icon--mark');
    expect(mark?.textContent?.trim()).toBe('站');
    expect(mark?.getAttribute('style')?.replace(/\s/g, '')).toContain('background-color:#0a59f7');
  });

  it('catalog（含已添加）为召唤渐变按钮；仅个人来源为黑色聊天按钮，默认文案都是「召唤」', async () => {
    const el = make();
    await el.updateComplete;
    expect(el.querySelector('.mai-feed-expert__chat')?.classList.contains('mai-feed-expert__summon')).toBe(true);
    expect(el.querySelector('.mai-feed-expert__chat')?.textContent?.trim()).toBe('召唤');

    el.added = true;
    await el.updateComplete;
    expect(el.querySelector('.mai-feed-expert__chat')?.classList.contains('mai-feed-expert__summon')).toBe(true);
    expect(el.querySelector('.mai-feed-expert__chat')?.textContent?.trim()).toBe('召唤');

    el.added = false;
    el.source = 'personal';
    await el.updateComplete;
    expect(el.querySelector('.mai-feed-expert__chat')?.classList.contains('mai-feed-expert__summon')).toBe(false);
    expect(el.querySelector('.mai-feed-expert__chat')?.textContent?.trim()).toBe('召唤');

    el.chatLabel = '聊一聊';
    await el.updateComplete;
    expect(el.querySelector('.mai-feed-expert__chat')?.textContent?.trim()).toBe('聊一聊');
  });

  it('disabled 只禁用聊天动作，不拦截预览 / 选择；菜单元件仍可开', async () => {
    const el = make({ disabled: true });
    el.innerHTML = '<button slot="menu" data-action="edit">编辑</button>';
    await el.updateComplete;
    let activates = 0;
    let chats = 0;
    el.addEventListener('activate', () => {
      activates += 1;
    });
    el.addEventListener('chat', () => {
      chats += 1;
    });
    const main = el.querySelector<HTMLButtonElement>('.mai-feed-expert__main');
    expect(main?.disabled).toBe(false);
    main?.click();
    expect(activates).toBe(1);
    const chat = el.querySelector<HTMLButtonElement>('.mai-feed-expert__chat');
    expect(chat?.disabled).toBe(true);
    chat?.click();
    expect(chats).toBe(0);
    expect(el.querySelector<HTMLButtonElement>('[data-feed-menu-trigger]')?.disabled).toBe(false);

    el.disabled = false;
    el.mode = 'picker';
    await el.updateComplete;
    expect(el.querySelector<HTMLButtonElement>('.mai-feed-expert__main')?.disabled).toBe(false);
    let picked = 0;
    el.addEventListener('select', () => {
      picked += 1;
    });
    el.querySelector<HTMLElement>('.mai-feed-expert')?.click();
    expect(picked).toBe(1);
  });

  it('busy：aria-busy 且聊天禁用；picker 没有聊天', async () => {
    const el = make({ busy: true });
    await el.updateComplete;
    expect(el.querySelector('.mai-feed-expert')?.getAttribute('aria-busy')).toBe('true');
    expect(el.querySelector<HTMLButtonElement>('.mai-feed-expert__chat')?.disabled).toBe(true);

    el.mode = 'picker';
    await el.updateComplete;
    expect(el.querySelector('.mai-feed-expert__chat')).toBeNull();
    expect(el.querySelector('.mai-feed-expert__actions')).toBeNull();
    expect(el.querySelector('.mai-feed-expert')?.getAttribute('aria-busy')).toBe('true');
  });
});
