import { beforeEach, describe, expect, it, vi } from 'vitest';
import { MaiFileCard } from './mai-file-card';

function make(attrs: Record<string, string> = {}): MaiFileCard {
  const el = document.createElement('mai-file-card') as MaiFileCard;
  for (const [key, value] of Object.entries(attrs)) el.setAttribute(key, value);
  document.body.append(el);
  return el;
}

describe('mai-file-card', () => {
  beforeEach(() => {
    document.body.innerHTML = '';
  });

  it('渲染产物卡：名称、meta、类型 icon、下载钮', async () => {
    const el = make({
      name: 'deck.pptx',
      meta: '10 pages',
      type: 'pptx',
      'icon-src': '/assets/file-type/pptx.svg',
    });
    await el.updateComplete;
    const card = el.querySelector('.file-card');
    expect(card).toBeTruthy();
    expect(card?.classList.contains('file-card--attach')).toBe(false);
    expect(el.querySelector('.file-card-copy strong')?.textContent?.trim()).toBe('deck.pptx');
    expect(el.querySelector('.file-card-copy small')?.textContent?.trim()).toBe('10 pages');
    expect(el.querySelector('.file-card-icon-pptx')).toBeTruthy();
    expect(el.querySelector('.file-card-icon img')?.getAttribute('src')).toBe('/assets/file-type/pptx.svg');
    expect(el.querySelector('.file-card-dl mai-icon')?.getAttribute('name')).toBe('xiazai');
  });

  it('attach 变体：关闭钮、无 meta、无选中', async () => {
    const el = make({
      name: '附件.docx',
      type: 'docx',
      variant: 'attach',
      meta: '应隐藏',
      'icon-src': '/x.svg',
    });
    await el.updateComplete;
    expect(el.querySelector('.mai-composer-attachment-label')?.textContent).toBe('附件.docx');
    expect(el.querySelector('.mai-composer-attachment-mark img')?.getAttribute('src')).toBe('/x.svg');
    expect(el.querySelector('.file-card-copy small')).toBeNull();
    expect(el.querySelector('[data-composer-remove] mai-icon')?.getAttribute('name')).toBe('guanbi-xiao');
    expect(el.querySelector('.file-card-dl')).toBeNull();
  });

  it('模板附件使用 PPT 图标，键盘激活不切换选中，禁用后不可操作', async () => {
    const el = make({ name: '报告', type: 'pptx', variant: 'attach' });
    await el.updateComplete;
    const card = el.querySelector<HTMLElement>('.file-card--attach')!;
    const activate = vi.fn();
    el.addEventListener('activate', activate);
    expect(card.querySelector('.mai-composer-attachment-mark > mai-icon')?.getAttribute('name')).toBe('wendang-PPT');
    card.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true }));
    expect(activate).toHaveBeenCalledTimes(1);
    expect(el.selected).toBe(false);
    el.disabled = true;
    await el.updateComplete;
    expect(card.tabIndex).toBe(-1);
    expect(card.querySelector('button')).toBeNull();
    card.click();
    expect(activate).toHaveBeenCalledTimes(1);
  });

  it('点卡翻转 selected 并派发 activate', async () => {
    const el = make({ name: 'a.md', type: 'md' });
    await el.updateComplete;
    const onActivate = vi.fn();
    el.addEventListener('activate', onActivate);
    el.querySelector('.file-card')?.dispatchEvent(new MouseEvent('click', { bubbles: true }));
    await el.updateComplete;
    expect(el.selected).toBe(true);
    expect(el.querySelector('.file-card')?.classList.contains('is-selected')).toBe(true);
    expect(onActivate).toHaveBeenCalledTimes(1);
  });

  it('selectable=false 时点卡不翻转 selected', async () => {
    const el = make({ name: 'a.md', type: 'md' });
    el.selectable = false;
    await el.updateComplete;
    el.querySelector('.file-card')?.dispatchEvent(new MouseEvent('click', { bubbles: true }));
    await el.updateComplete;
    expect(el.selected).toBe(false);
  });

  it('disabled 时不激活', async () => {
    const el = make({ name: 'a.md', type: 'md', disabled: '' });
    el.disabled = true;
    await el.updateComplete;
    const onActivate = vi.fn();
    el.addEventListener('activate', onActivate);
    el.querySelector('.file-card')?.dispatchEvent(new MouseEvent('click', { bubbles: true }));
    expect(onActivate).not.toHaveBeenCalled();
    expect(el.selected).toBe(false);
  });

  it('下载 / 移除派发事件且不冒泡成 activate', async () => {
    const artifact = make({ name: 'a.pdf', type: 'pdf' });
    await artifact.updateComplete;
    const onActivate = vi.fn();
    const onDownload = vi.fn();
    artifact.addEventListener('activate', onActivate);
    artifact.addEventListener('download', onDownload);
    artifact.querySelector('.file-card-dl')?.dispatchEvent(new MouseEvent('click', { bubbles: true }));
    expect(onDownload).toHaveBeenCalledTimes(1);
    expect(onActivate).not.toHaveBeenCalled();

    const attach = make({ name: 'b.pdf', type: 'pdf', variant: 'attach' });
    await attach.updateComplete;
    const onRemove = vi.fn();
    const onLegacy = vi.fn();
    const activate = vi.fn();
    attach.addEventListener('activate', activate);
    attach.addEventListener('remove', onRemove);
    attach.addEventListener('file-card:remove', onLegacy);
    attach.querySelector('[data-composer-remove]')?.dispatchEvent(new MouseEvent('click', { bubbles: true }));
    expect(activate).not.toHaveBeenCalled();
    expect(onRemove).toHaveBeenCalledTimes(1);
    expect(onRemove.mock.calls[0][0].detail.card).toBe(attach);
    expect(onLegacy).toHaveBeenCalledTimes(1);
  });
});
