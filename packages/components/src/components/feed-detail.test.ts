import { afterEach, describe, expect, it, vi } from 'vitest';
import './mai-feed-cover';
import './mai-feed-expert';
import './mai-feed-skill';
import './mai-feed-connector';
import type { MaiFeedCardBase } from './mai-feed-card-base';
import type { MaiDialog } from './mai-dialog';
import { setLocale } from '../i18n';

async function flush(card: MaiFeedCardBase) {
  await card.updateComplete;
  await card.querySelector<MaiDialog>('mai-dialog')?.updateComplete;
  await Promise.all(Array.from(card.querySelectorAll('mai-button')).map(button => button.updateComplete));
}

async function make<K extends 'mai-feed-cover' | 'mai-feed-expert' | 'mai-feed-skill' | 'mai-feed-connector'>(tag: K) {
  const card = document.createElement(tag);
  card.heading = 'Resource';
  card.id = 'resource-1';
  document.body.append(card);
  await flush(card);
  return card;
}

afterEach(() => { document.body.replaceChildren(); setLocale('zh-CN'); });

describe('资源卡内置详情', () => {
  it.each(['mai-feed-cover', 'mai-feed-expert', 'mai-feed-skill', 'mai-feed-connector'] as const)(
    '%s 独立使用即可打开、关闭、重开；返回原触发按钮', async tag => {
      const card = await make(tag);
      const trigger = card.querySelector<HTMLButtonElement>('article button')!;
      const activate = vi.fn();
      card.addEventListener('activate', activate);
      trigger.focus();
      trigger.click();
      await flush(card);
      expect(activate).toHaveBeenCalledTimes(1);
      expect(card.detailOpen).toBe(true);
      expect(card.querySelector('dialog')?.open).toBe(true);
      expect(card.querySelector('dialog')?.getAttribute('aria-labelledby')).toBe((card.querySelector('[data-feed-detail-title]') || card.querySelector('h2'))?.id);
      card.querySelector<HTMLButtonElement>('.mai-dialog__close')!.click();
      await flush(card);
      expect(card.detailOpen).toBe(false);
      expect(document.activeElement).toBe(trigger);
      trigger.click();
      await flush(card);
      expect(card.querySelector('dialog')?.open).toBe(true);
    });

  it('旧页面可取消 activate 或禁用内置弹窗', async () => {
    const card = await make('mai-feed-expert');
    card.addEventListener('activate', event => event.preventDefault(), { once: true });
    card.querySelector<HTMLButtonElement>('article button')!.click();
    await flush(card);
    expect(card.detailOpen).toBe(false);
    card.detailDisabled = true;
    card.querySelector<HTMLButtonElement>('article button')!.click();
    await flush(card);
    expect(card.detailOpen).toBe(false);
  });

  it('选择模式只选择，动作按钮不打开详情', async () => {
    const expert = await make('mai-feed-expert');
    expert.mode = 'picker';
    const skill = await make('mai-feed-skill');
    skill.selectable = true;
    const cover = await make('mai-feed-cover');
    cover.favoritable = true;
    const connector = await make('mai-feed-connector');
    for (const card of [expert, skill, cover, connector]) await flush(card);
    expert.querySelector<HTMLButtonElement>('article button')!.click();
    skill.querySelector<HTMLButtonElement>('.mai-feed-skill__main')!.click();
    cover.querySelector<HTMLButtonElement>('.mai-feed-cover__fav')!.click();
    connector.querySelector<HTMLButtonElement>('[data-feed-add]')!.click();
    for (const card of [expert, skill, cover, connector]) {
      await flush(card);
      expect(card.detailOpen).toBe(false);
    }
  });

  it('Escape、遮罩关闭可取消；实例移除后不残留弹窗', async () => {
    const card = await make('mai-feed-expert');
    card.showDetail();
    await flush(card);
    card.addEventListener('detail-open-change', event => event.preventDefault(), { once: true });
    card.querySelector('dialog')!.dispatchEvent(new Event('cancel', { cancelable: true }));
    await flush(card);
    expect(card.detailOpen).toBe(true);
    card.querySelector('dialog')!.dispatchEvent(new Event('cancel', { cancelable: true }));
    await flush(card);
    expect(card.detailOpen).toBe(false);
    card.showDetail();
    await flush(card);
    card.querySelector('dialog')!.dispatchEvent(new MouseEvent('click', { bubbles: true, clientX: -10, clientY: -10 }));
    await flush(card);
    expect(card.detailOpen).toBe(false);
    card.showDetail();
    await flush(card);
    const native = card.querySelector('dialog')!;
    card.remove();
    expect(native.open).toBe(false);
    expect(card.detailOpen).toBe(false);
  });

  it('详情内容支持异步更新、示例事件、自定义正文及操作', async () => {
    const card = await make('mai-feed-skill');
    const content = document.createElement('p');
    content.slot = 'detail'; content.textContent = 'Custom body';
    const action = document.createElement('button');
    action.slot = 'detail-actions'; action.textContent = 'Custom action';
    const click = vi.fn(); action.addEventListener('click', click);
    card.append(content, action);
    card.showDetail();
    await flush(card);
    card.detailDescription = 'Loaded description';
    card.detailVersion = '2.0';
    card.detailExamples = ['Example prompt'];
    await flush(card);
    expect(card.querySelector('.mai-feed-detail__description')?.textContent).toBe('Loaded description');
    expect(card.querySelector('[data-feed-slot="detail"]')?.contains(content)).toBe(true);
    expect(card.querySelector('.mai-feed-detail__actions')?.contains(action)).toBe(true);
    const example = vi.fn(); card.addEventListener('example', example);
    card.querySelector<HTMLButtonElement>('.mai-feed-detail__example')!.click();
    expect(example.mock.calls[0][0].detail).toEqual({ id: 'resource-1', title: 'Resource', prompt: 'Example prompt' });
    card.closeDetail(); await flush(card); card.showDetail(); await flush(card);
    action.click(); expect(click).toHaveBeenCalledTimes(1);
  });

  it('技能安装状态更新后，弹窗操作随卡片一起切换', async () => {
    const card = await make('mai-feed-skill');
    const install = vi.fn(); const chat = vi.fn();
    card.addEventListener('install', install); card.addEventListener('chat', chat);
    card.showDetail(); await flush(card);
    card.querySelector<HTMLButtonElement>('.mai-feed-detail__actions button')!.click();
    expect(install).toHaveBeenCalledTimes(1);
    card.state = 'installing'; await flush(card);
    expect(card.querySelector<HTMLButtonElement>('.mai-feed-detail__actions button')!.disabled).toBe(true);
    card.state = 'installed'; await flush(card);
    card.querySelector<HTMLButtonElement>('.mai-feed-detail__actions button')!.click();
    expect(chat).toHaveBeenCalledTimes(1);
    expect(card.detailOpen).toBe(true);
  });

  it('封面缩略图与翻页独立于悬停轮播，收藏由页面写回', async () => {
    const card = await make('mai-feed-cover');
    card.cover = 'first.png'; card.slides = ['second.png', 'third.png']; card.favoritable = true;
    card.showDetail(); await flush(card);
    card.querySelectorAll<HTMLButtonElement>('.mai-feed-detail__thumbs button')[1]!.click();
    await flush(card);
    expect(card.querySelector('img.mai-feed-detail__preview')?.getAttribute('src')).toBe('second.png');
    card.querySelectorAll<HTMLButtonElement>('.mai-feed-detail__pages button')[1]!.click();
    await flush(card);
    expect(card.querySelector('img.mai-feed-detail__preview')?.getAttribute('src')).toBe('third.png');
    const favorite = vi.fn(); card.addEventListener('favorite', favorite);
    card.querySelector<HTMLButtonElement>('.mai-feed-detail__cover-tools button')!.click();
    expect(favorite.mock.calls[0][0].detail.favorited).toBe(true);
    expect(card.favorited).toBe(false);
    card.favorited = true; await flush(card);
    expect(card.querySelector('.mai-feed-detail__cover-tools button')?.getAttribute('aria-label')).toBe('取消收藏');
  });

  it('未打开详情时，作者提供的详情节点不会漏到卡片外', async () => {
    const card = document.createElement('mai-feed-expert');
    card.innerHTML = '<p slot="detail">Private detail</p><button slot="detail-actions">Action</button>';
    document.body.append(card);
    await flush(card);
    expect(card.textContent).not.toContain('Private detail');
    expect(card.querySelector('[slot="detail-actions"]')).toBeNull();
    card.showDetail(); await flush(card);
    expect(card.querySelector('[data-feed-slot="detail"]')?.textContent).toBe('Private detail');
  });

  it('连接器状态点打开自身详情，连接中支持取消', async () => {
    const card = await make('mai-feed-connector');
    card.state = 'connected'; card.status = 'passed'; await flush(card);
    card.querySelector<HTMLButtonElement>('[data-feed-status]')!.click(); await flush(card);
    expect(card.detailOpen).toBe(true);
    expect(card.querySelector('.mai-feed-detail')?.textContent).toContain('检测已通过');
    card.state = 'connecting'; await flush(card);
    const cancel = vi.fn(); card.addEventListener('cancel', cancel);
    const buttons = card.querySelectorAll<HTMLButtonElement>('.mai-feed-detail__actions button');
    expect(buttons[0]!.disabled).toBe(true);
    buttons[1]!.click(); expect(cancel).toHaveBeenCalledTimes(1);
  });

  it('打开时支持中英文更新，多个实例互不串数据', async () => {
    const first = await make('mai-feed-skill');
    const second = await make('mai-feed-skill');
    first.showDetail(); await flush(first);
    setLocale('en-US'); await flush(first);
    expect(first.querySelector('.mai-feed-detail__actions')?.textContent).toContain('Install');
    expect(second.detailOpen).toBe(false);
    expect(second.querySelector('dialog')).toBeNull();
  });

  it('专家详情保留标题别名、完整标签、版本和专家团示例标题，召唤在标题下方', async () => {
    const card = await make('mai-feed-expert');
    card.alias = 'Research team'; card.kind = 'team';
    card.tags = 'Research,Writing,Review,Delivery';
    card.detailVersion = '1.2.0'; card.detailExamples = ['Write a report'];
    card.showDetail(); await flush(card);
    const head = card.querySelector('.mai-feed-detail__market-head')!;
    expect(head.querySelector('[data-feed-detail-title]')?.textContent).toContain('Research team');
    expect(head.querySelector('.mai-feed-detail__actions')?.textContent).toContain('召唤');
    expect(card.querySelectorAll('.mai-feed-detail__tags mai-tag')).toHaveLength(4);
    expect(card.querySelector('.mai-feed-detail__version strong')?.textContent).toBe('v1.2.0');
    expect(card.querySelector('.mai-feed-detail__examples h3')?.textContent).toContain('团队帮你做');
    card.busy = true; await flush(card);
    expect(card.querySelector<HTMLButtonElement>('.mai-feed-detail__example')?.disabled).toBe(true);
    card.kind = 'expert'; card.detailVersion = 'v2.0'; card.locale = 'en-US'; await flush(card);
    expect(card.querySelector('.mai-feed-detail__examples h3')?.textContent).toContain('What this expert can do');
    expect(card.querySelector('.mai-feed-detail__version strong')?.textContent).toBe('v2.0');
  });

  it('技能详情把安装放在标题下，并展示版本与使用示例', async () => {
    const card = await make('mai-feed-skill');
    card.detailVersion = '1.0'; card.detailExamples = ['Generate test cases'];
    card.showDetail(); await flush(card);
    expect(card.querySelector('.mai-feed-detail__market-head .mai-feed-detail__actions')?.textContent).toContain('安装');
    expect(card.querySelector('.mai-feed-detail__market-body .mai-feed-detail__version strong')?.textContent).toBe('v1.0');
    expect(card.querySelector('.mai-feed-detail__examples h3')?.textContent).toContain('试试这样用');
    expect(card.querySelectorAll('.mai-feed-detail__example-list li')).toHaveLength(1);
    expect(card.querySelector('.mai-dialog__actions')).toBeNull();
  });

  it('连接器详情展示品牌双标识和连接标题，不显示技能版本区', async () => {
    const card = await make('mai-feed-connector');
    card.heading = 'Feishu'; card.markSrc = 'feishu.svg';
    card.detailVersion = '1.0'; card.detailExamples = ['Summarize a document'];
    card.showDetail(); await flush(card);
    expect(card.querySelector('.mai-feed-detail__agent svg')).not.toBeNull();
    expect(card.querySelector('.mai-feed-detail__connection img')?.getAttribute('src')).toBe('feishu.svg');
    expect(card.querySelector('[data-feed-detail-title]')?.textContent).toBe('连接 Feishu');
    expect(card.querySelector('.mai-feed-detail__connect .mai-feed-detail__actions')?.textContent).toContain('连接');
    expect(card.querySelector('.mai-feed-detail__version')).toBeNull();
    const example = vi.fn(); card.addEventListener('example', example);
    card.querySelector<HTMLButtonElement>('.mai-feed-detail__example')!.click();
    expect(example.mock.calls[0][0].detail.prompt).toBe('Summarize a document');
  });
});
