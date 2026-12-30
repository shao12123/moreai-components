import { beforeEach, describe, expect, it, vi } from 'vitest';
import { MaiComposer } from './mai-composer';

async function make() {
  const host = document.createElement('mai-composer') as MaiComposer;
  host.variant = 'home'; host.editorMode = 'rich'; host.value = '原有正文';
  host.mentions = [{ id: 'skill', label: '分析数据', group: '技能' }];
  document.body.append(host); await host.updateComplete;
  return host;
}
beforeEach(() => { document.body.replaceChildren(); });

describe('mai-composer rich editor', () => {
  it('标签与正文混排，删除、撤销和重做保持资源身份', async () => {
    const host = await make(), editor = host.editor!;
    editor.setSelectionRange(2, 2);
    host.insertAttachment({ id: 'template', label: '模板' }); await host.updateComplete;
    expect(host.value).toBe('原有\uFFFC正文');
    expect(editor.snapshot().attachmentIds).toEqual(['template']);
    host.querySelector<HTMLButtonElement>('[data-composer-remove]')!.click(); await host.updateComplete;
    expect(host.value).toBe('原有正文');
    expect(host.undo()).toBe(true); await host.updateComplete;
    expect(host.value).toBe('原有\uFFFC正文');
    expect(host.attachments[0].id).toBe('template');
    expect(host.redo()).toBe(true); await host.updateComplete;
    expect(host.attachments).toEqual([]);
  });
  it('文本、换行和输入法状态不会被语言或禁用更新重建', async () => {
    const host = await make(), editor = host.editor!;
    editor.replaceValue('一行\n二行', 2); editor.focus(); editor.setSelectionRange(1, 2);
    const element = editor.element;
    host.locale = 'en-US'; await host.updateComplete;
    expect(host.editor?.element).toBe(element);
    expect([editor.selectionStart, editor.selectionEnd]).toEqual([1, 2]);
    expect(host.value).toBe('一行\n二行');
    expect(element.getAttribute('data-empty')).toBe('false');
    const submit = vi.fn(); host.addEventListener('submit', submit);
    element.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', isComposing: true, bubbles: true, cancelable: true }));
    expect(submit).not.toHaveBeenCalled();
    host.disabled = true; await host.updateComplete;
    expect(element.getAttribute('contenteditable')).toBe('false');
    host.insertAttachment({ id: 'no', label: '锁定' });
    expect(editor.snapshot().attachmentIds).toEqual([]);
  });
  it('资源候选接管回车，插入独立引用并支持整体删除与撤销', async () => {
    const host = await make(), editor = host.editor!;
    editor.replaceValue('/分析', 3); editor.focus(); editor.setSelectionRange(3, 3);
    const submit = vi.fn(); host.addEventListener('submit', submit);
    expect(host.querySelector('[role=option]')?.textContent).toContain('分析数据');
    editor.element.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true, cancelable: true })); await host.updateComplete;
    expect(submit).not.toHaveBeenCalled();
    expect(editor.snapshot().mentionIds).toEqual(['skill']);
    expect(host.value).toBe('@分析数据 ');
    editor.setSelectionRange(0, 0);
    editor.element.dispatchEvent(new KeyboardEvent('keydown', { key: 'Delete', bubbles: true, cancelable: true })); await host.updateComplete;
    expect(editor.snapshot().mentionIds).toEqual([]);
    host.undo(); await host.updateComplete;
    expect(editor.snapshot().mentionIds).toEqual(['skill']);
  });
  it('业务可以拒绝候选选择；文件粘贴只派发文件事件，不自动上传', async () => {
    const host = await make(), editor = host.editor!;
    editor.replaceValue('/分析', 3); editor.focus(); editor.setSelectionRange(3, 3);
    host.addEventListener('mention-select', event => event.preventDefault());
    host.querySelector<HTMLButtonElement>('[role=option]')!.click(); await host.updateComplete;
    expect(host.value).toBe('/分析');
    const files = vi.fn(); host.addEventListener('files-add', files);
    const event = new Event('paste', { bubbles: true, cancelable: true });
    Object.defineProperty(event, 'clipboardData', { value: { files: [new File(['x'], 'x.txt')], getData: () => '' } });
    editor.element.dispatchEvent(event);
    expect(files).toHaveBeenCalledTimes(1);
    expect(host.attachments).toEqual([]);
  });
  it('外部添加附件进入撤销历史，卸载清理编辑器', async () => {
    const host = await make(); host.attachments = [{ id: 'file', label: 'file.txt' }]; await host.updateComplete;
    expect(host.value).toBe('\uFFFC原有正文');
    host.undo(); await host.updateComplete;
    expect(host.value).toBe('原有正文');
    expect(host.attachments).toEqual([]);
    host.remove(); expect(host.editor).toBeNull();
  });
  it.each(['文字/', '请使用/分析', '描述，/分析', '/分析', 'hello /分析'])(
    '恢复原快捷输入边界：%s 可显示资源候选', async value => {
      const host = await make(), editor = host.editor!;
      editor.replaceValue(value, value.length); editor.focus(); editor.setSelectionRange(value.length, value.length);
      expect(host.querySelector('[role=option]')?.textContent).toContain('分析数据');
      const prefix = value.slice(0, value.lastIndexOf('/'));
      editor.element.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true, cancelable: true })); await host.updateComplete;
      expect(host.value).toBe(prefix + '@分析数据 ');
      host.locale = 'en-US'; await host.updateComplete;
      expect(editor.snapshot().mentionIds).toEqual(['skill']);
      expect(host.querySelector('[data-composer-mention]')).toBeTruthy();
    },
  );
  it.each(['https://example.com/分析', '2026/12/30', 'docs/分析', 'hello/分析'])(
    '网址、日期与路径不误触发：%s', async value => {
      const host = await make(), editor = host.editor!;
      editor.replaceValue(value, value.length); editor.focus(); editor.setSelectionRange(value.length, value.length);
      expect(host.querySelector<HTMLElement>('.mai-composer-mentions')!.hidden).toBe(true);
    },
  );
  it('候选与已选标签保留图标，不附加类型徽标，键盘选择不改变引用 ID', async () => {
    const host = await make(), editor = host.editor!;
    host.mentions = [{ id: 'skill', label: 'Analyze', kind: 'skill', iconText: 'Al' },
      { id: 'file', label: 'report.csv', kind: 'file', description: 'data/report.csv', icon: 'wendang-xlsx' }];
    await host.updateComplete;
    editor.replaceValue('请使用/', 4); editor.focus(); editor.setSelectionRange(4, 4);
    const rows = Array.from(host.querySelectorAll<HTMLElement>('[role=option]'));
    expect(rows[0].querySelector('.mai-composer-resource-icon')?.textContent).toBe('Al');
    expect(rows[0].querySelector('.mai-composer-candidate-badge')).toBeNull();
    expect(rows[1].querySelector('.mai-composer-candidate-description')?.textContent).toBe('data/report.csv');
    host.locale = 'en-US'; await host.updateComplete;
    expect(host.querySelector('.mai-composer-candidate-badge')).toBeNull();
    editor.element.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowDown', bubbles: true, cancelable: true }));
    editor.element.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true, cancelable: true })); await host.updateComplete;
    expect(editor.snapshot().mentionIds).toEqual(['file']);
    expect(host.querySelector('[data-composer-mention] mai-icon')?.getAttribute('name')).toBe('wendang-xlsx');
  });

  it('复用宿主真实图标，方向键移动时保持节点，关闭和卸载时释放', async () => {
    const host = await make(), editor = host.editor!;
    const destroy = vi.fn();
    const renderer = vi.fn(() => { const element = document.createElement('span'); element.dataset.realResourceIcon = 'true'; return { element, destroy }; });
    host.renderMentionIcon = renderer;
    host.mentions = [{ id: 'a', label: 'Alpha', kind: 'skill' }, { id: 'b', label: 'Beta', kind: 'skill' }];
    await host.updateComplete;
    editor.replaceValue('请使用/', 4); editor.focus(); editor.setSelectionRange(4, 4);
    const icons = [...host.querySelectorAll('[data-real-resource-icon]')];
    expect(icons).toHaveLength(2);
    const count = renderer.mock.calls.length;
    editor.element.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowDown', bubbles: true, cancelable: true }));
    expect(renderer).toHaveBeenCalledTimes(count);
    expect([...host.querySelectorAll('[data-real-resource-icon]')]).toEqual(icons);
    editor.element.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true }));
    expect(destroy).toHaveBeenCalledTimes(count);
    editor.setSelectionRange(4, 4);
    host.remove();
    expect(destroy.mock.calls.length).toBe(renderer.mock.calls.length);
  });

  it('资源标签提供删除入口，删除回焦并可撤销，禁用时不可删除', async () => {
    const host = await make(), editor = host.editor!;
    editor.replaceValue('请使用/分析', 6); editor.focus(); editor.setSelectionRange(6, 6);
    editor.element.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true, cancelable: true })); await host.updateComplete;
    const remove = host.querySelector<HTMLButtonElement>('[data-composer-mention] [data-composer-remove]')!;
    expect(remove.getAttribute('aria-label')).toBe('移除资源');
    remove.click(); await host.updateComplete;
    expect(host.value).toBe('请使用');
    expect(editor.snapshot().mentionIds).toEqual([]);
    expect(document.activeElement).toBe(editor.element);
    host.undo(); await host.updateComplete;
    expect(editor.snapshot().mentionIds).toEqual(['skill']);
    host.locale = 'en-US'; host.disabled = true; await host.updateComplete;
    const locked = host.querySelector<HTMLButtonElement>('[data-composer-mention] [data-composer-remove]')!;
    expect(locked.hidden).toBe(true); expect(locked.disabled).toBe(true);
    expect(locked.getAttribute('aria-label')).toBe('Remove resource');
    locked.click(); expect(editor.snapshot().mentionIds).toEqual(['skill']);
  });

});


it('recreates the native editor after a layout host moves the component', async () => {
  const host = document.createElement('mai-composer');
  host.editorMode = 'rich'; host.value = '保留草稿';
  document.body.append(host); await host.updateComplete;
  host.insertAttachment({ id: 'move-file', label: 'Reference.txt' }); await host.updateComplete;
  const value = host.value;
  const layout = document.createElement('div'); document.body.append(layout); layout.append(host);
  await host.updateComplete;
  expect(host.editor).not.toBeNull();
  expect(host.querySelectorAll('[data-composer-rich-editor]')).toHaveLength(1);
  expect(host.value).toBe(value);
  expect(host.editor!.snapshot().attachmentIds).toEqual(['move-file']);
  host.remove(); layout.remove();
});
