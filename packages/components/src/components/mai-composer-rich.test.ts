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
});
