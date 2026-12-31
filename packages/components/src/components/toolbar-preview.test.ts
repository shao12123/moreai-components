/// <reference types="vite/client" />
import { afterEach, describe, expect, it } from 'vitest';
import source from '../../../../library/toolbar-app-demo.js?raw';
import { MaiToolbar } from './mai-toolbar';
async function mount(kind:string) {
  document.body.innerHTML='<article><button data-select-item="child"></button><button data-list-state="loading"></button><button data-list-state="empty"></button><button data-builtin-order="delete-first"></button><details><pre data-toolbar-events></pre></details><mai-toolbar></mai-toolbar></article>';
  new Function(source)();
  const setup=(window as unknown as {setupToolbarAppDemo:(frame:unknown,copy:(zh:string,en:string)=>string)=>()=>void}).setupToolbarAppDemo;
  setup({contentDocument:document,closest:()=>document.querySelector('article'),dataset:{layoutPreview:kind}},zh=>zh);
  const toolbar=document.querySelector('mai-toolbar') as MaiToolbar;await toolbar.updateComplete;return toolbar;
}
afterEach(()=>{document.body.innerHTML='';Reflect.deleteProperty(window,'setupToolbarAppDemo');});
describe('minimal toolbar feature previews',()=>{
  it('shows only navigation and emits requests without simulating routing',async()=>{
    const toolbar=await mount('navigation');expect(toolbar.data?.projects).toBeUndefined();expect(toolbar.data?.user).toBeUndefined();
    toolbar.querySelector<HTMLButtonElement>('[data-toolbar-id="child"]')!.click();await toolbar.updateComplete;
    expect(toolbar.activeId).toBe('home');expect(document.querySelector('[data-toolbar-events]')!.textContent).toContain('navigate');
    document.querySelector<HTMLButtonElement>('[data-select-item]')!.click();await toolbar.updateComplete;expect(toolbar.activeId).toBe('child');
  });
  it('shows list/menu interaction only, without business dialogs or mutations',async()=>{
    const toolbar=await mount('lists'),data=toolbar.data;
    toolbar.querySelector<HTMLButtonElement>('[data-toolbar-id="action-1"]')!.click();
    expect(document.querySelector('[data-toolbar-events]')!.textContent).toContain('action-1');
    toolbar.querySelector<HTMLButtonElement>('[data-project-add]')!.click();
    expect(document.querySelector('dialog[open]')).toBeNull();expect(toolbar.data).toBe(data);
    const children=toolbar.querySelector('[data-project-chats]')!;
    expect(children.querySelector('[data-project-entry]')).toBeNull();
    expect(children.querySelector('.nav-recent-entry')).toBeTruthy();
    const calendar=toolbar.querySelector<HTMLButtonElement>('.nav-calendar')!;
    expect(calendar.hidden).toBe(false);calendar.click();
    expect(document.querySelector('[data-toolbar-events]')!.textContent).toContain('calendar');expect(toolbar.data).toBe(data);
  });
  it('shows a static footer and independently changes collection states',async()=>{
    const footer=await mount('footer');expect(footer.footerContent?.textContent).toBe('自定义内容');expect(footer.footerContent?.querySelector('button')).toBeNull();
    const toolbar=await mount('states');document.querySelector<HTMLButtonElement>('[data-list-state="loading"]')!.click();await toolbar.updateComplete;
    expect(toolbar.data?.projects?.loading).toBe(true);
    document.querySelector<HTMLButtonElement>('[data-list-state="empty"]')!.click();await toolbar.updateComplete;
    expect(toolbar.data?.projects?.items).toHaveLength(0);
    for(const selector of ['[data-user-menu]','[data-flyout-source=projects]','[data-flyout-source=history]']) expect(toolbar.querySelector<HTMLElement>(selector)!.hidden).toBe(false);
  });
  it('reorders built-ins while the preview only records confirmed events',async()=>{
    const toolbar=await mount('builtin');
    document.querySelector<HTMLButtonElement>('[data-builtin-order]')!.click();await toolbar.updateComplete;
    expect([...toolbar.querySelectorAll('[data-project-entry=project] [role=menuitem]')].map(n=>(n as HTMLElement).dataset.toolbarId)).toEqual(['delete','rename']);
    toolbar.querySelector<HTMLButtonElement>('[data-toolbar-builtin=delete]')!.click();
    const dialog=toolbar.querySelector<HTMLElementTagNameMap['mai-dialog']>('[data-toolbar-item-dialog]')!;await dialog.updateComplete;
    dialog.querySelector('form')!.dispatchEvent(new Event('submit',{bubbles:true,cancelable:true}));
    expect(toolbar.data?.projects?.items).toHaveLength(1);expect(document.querySelector('[data-toolbar-events]')!.textContent).toContain('delete');
  });
});
