import { beforeEach, describe, expect, it } from 'vitest';
import { MaiDialog } from './mai-dialog';

function make(attrs: Record<string, string> = {}): MaiDialog {
  const el = document.createElement('mai-dialog') as MaiDialog;
  for (const [key, value] of Object.entries(attrs)) el.setAttribute(key, value);
  document.body.append(el);
  return el;
}

describe('mai-dialog', () => {
  beforeEach(() => {
    document.body.innerHTML = '';
  });

  it('渲染原生 dialog 与标题', async () => {
    const el = make({ heading: '确认提交', 'confirm-label': '确认' });
    await el.updateComplete;
    const dlg = el.querySelector('dialog.dialog');
    expect(dlg).toBeTruthy();
    expect(el.querySelector('.dialog-head h2')?.textContent?.trim()).toBe('确认提交');
    expect(el.querySelector('mai-button')?.textContent?.trim()).toBe('确认');
  });

  it('no-close 时不渲染关闭钮', async () => {
    const el = make({ heading: '需要确认', 'no-close': '', 'confirm-label': '知道了' });
    el.noClose = true;
    await el.updateComplete;
    expect(el.querySelector('.mai-dialog__close')).toBeNull();
  });

  it('description 渲染 .dialog-desc', async () => {
    const el = make({ heading: '说明', description: '对齐 DialogDescription' });
    await el.updateComplete;
    expect(el.querySelector('.dialog-desc')?.textContent?.trim()).toBe('对齐 DialogDescription');
  });

  it('size 落到 dialog--md|lg', async () => {
    const el = make({ heading: '宽', size: 'lg' });
    await el.updateComplete;
    expect(el.querySelector('dialog')?.classList.contains('dialog--lg')).toBe(true);
  });

  it('open 时调用 showModal，close 时关掉', async () => {
    const el = make({ heading: '开合', 'confirm-label': '好' });
    await el.updateComplete;
    const dlg = el.querySelector<HTMLDialogElement>('dialog')!;
    el.open = true;
    await el.updateComplete;
    expect(dlg.open).toBe(true);
    el.open = false;
    await el.updateComplete;
    expect(dlg.open).toBe(false);
  });

  it('作者子节点进 body；slot=actions 进页脚', async () => {
    const el = document.createElement('mai-dialog') as MaiDialog;
    el.heading = '自定义';
    const p = document.createElement('p');
    p.textContent = '正文';
    const actions = document.createElement('div');
    actions.setAttribute('slot', 'actions');
    actions.textContent = '自定义操作';
    el.append(p, actions);
    document.body.append(el);
    await el.updateComplete;
    expect(el.querySelector('.mai-dialog__body')?.textContent).toContain('正文');
    expect(el.querySelector('.mai-dialog__actions')?.textContent).toContain('自定义操作');
  });

  it('danger 时确认钮为 danger 变体', async () => {
    const el = make({ heading: '删', danger: '', 'confirm-label': '删除', 'cancel-label': '取消' });
    el.danger = true;
    await el.updateComplete;
    const buttons = el.querySelectorAll('mai-button');
    expect(buttons.length).toBe(2);
    expect(buttons[1]?.getAttribute('variant')).toBe('danger');
  });
});
