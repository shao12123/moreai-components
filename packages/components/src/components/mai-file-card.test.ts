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
    expect(el.querySelector('.file-card--attach')).toBeTruthy();
    expect(el.querySelector('.file-card-copy small')).toBeNull();
    expect(el.querySelector('.file-card-remove mai-icon')?.getAttribute('name')).toBe('guanbi-xiao');
    expect(el.querySelector('.file-card-dl')).toBeNull();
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
    attach.addEventListener('remove', onRemove);
    attach.addEventListener('file-card:remove', onLegacy);
    attach.querySelector('.file-card-remove')?.dispatchEvent(new MouseEvent('click', { bubbles: true }));
    expect(onRemove).toHaveBeenCalledTimes(1);
    expect(onLegacy).toHaveBeenCalledTimes(1);
  });
});
