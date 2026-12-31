import { afterEach, describe, expect, it, vi } from 'vitest';
import { MaiToolbar, type ToolbarData } from './mai-toolbar';
import type { MaiDialog } from './mai-dialog';

const initial = ():ToolbarData => ({navigation:[],projects:{items:[{id:'p',label:'Project',children:[{id:'child',label:'Child session'}]}]},recent:{items:[{id:'recent',label:'Recent session'}]}});
async function mount(data=initial()) { const host=document.createElement('mai-toolbar') as MaiToolbar;host.data=data;document.body.append(host);await host.updateComplete;return host; }
function startRename(host:MaiToolbar,id='p',menu=true) {
  host.querySelector<HTMLButtonElement>(`${menu?'[role=menuitem]':''}[data-toolbar-builtin="rename"][data-toolbar-owner="${id}"]`)!.click();
  return host.querySelector<HTMLInputElement>('[data-toolbar-rename-input]')!;
}
function key(input:HTMLInputElement,value:string,isComposing=false) {input.dispatchEvent(new KeyboardEvent('keydown',{key:value,isComposing,bubbles:true,cancelable:true}));}
async function openDelete(host:MaiToolbar,id='p') {
  host.querySelector<HTMLButtonElement>(`[data-toolbar-builtin="delete"][data-toolbar-owner="${id}"]`)!.click();
  const dialog=host.querySelector<MaiDialog>('[data-toolbar-item-dialog]')!;await dialog.updateComplete;return dialog;
}
function submit(dialog:MaiDialog) {dialog.querySelector('form')!.dispatchEvent(new Event('submit',{bubbles:true,cancelable:true}));}
afterEach(()=>{document.body.innerHTML='';vi.restoreAllMocks();});
describe('built-in toolbar item operations',()=>{
  it('keeps menu ordering and reserves row shortcuts for host actions',async()=>{
    const host=await mount();const ids=()=>[...host.querySelectorAll('[data-project-entry=p] [role=menuitem]')].map(n=>(n as HTMLElement).dataset.toolbarId);
    expect(ids()).toEqual(['rename','delete']);expect(host.querySelector('[data-toolbar-rename-trigger]')).toBeNull();
    const data=initial();data.projects!.items[0].quickActions=[{id:'new-chat',label:'New chat',icon:'bianji'}];data.projects!.items[0].actions=['delete',{id:'share',label:'Share'},'rename','delete'];host.data=data;await host.updateComplete;
    expect(ids()).toEqual(['delete','share','rename']);
    const row=host.querySelector('[data-project-entry=p]')!;expect(row.querySelector('[data-toolbar-shortcut]')?.nextElementSibling?.hasAttribute('data-toolbar-more')).toBe(true);
    data.projects!.items[0].actions=[];host.data={...data};await host.updateComplete;
    expect(host.querySelector('[data-toolbar-rename-trigger]')).toBeNull();expect(host.querySelector('[data-project-entry=p] [data-toolbar-more]')).toBeNull();
  });
  it('edits on the row with focused selected text and emits Enter only once',async()=>{
    const data=initial();Object.freeze(data.projects!.items[0]);const host=await mount(data),rename=vi.fn(),action=vi.fn(),navigate=vi.fn();host.addEventListener('rename',rename);host.addEventListener('action',action);host.addEventListener('navigate',navigate);
    const input=startRename(host);expect(input.closest('[data-project-entry]')?.getAttribute('data-project-entry')).toBe('p');
    expect(document.activeElement).toBe(input);expect(input.selectionStart).toBe(0);expect(input.selectionEnd).toBe(input.value.length);expect(host.querySelector('mai-dialog')).toBeNull();
    input.value='  Updated  ';key(input,'Enter');input.dispatchEvent(new Event('blur'));
    expect(rename).toHaveBeenCalledTimes(1);expect(rename.mock.calls[0][0].detail).toEqual({id:'p',section:'projects',previousLabel:'Project',label:'Updated'});
    expect(action).not.toHaveBeenCalled();expect(navigate).not.toHaveBeenCalled();expect(data.projects!.items[0].label).toBe('Project');expect(host.querySelector('[data-toolbar-rename-input]')).toBeNull();
  });
  it('confirms on blur and cancels Escape, empty and unchanged values',async()=>{
    const host=await mount(),rename=vi.fn();host.addEventListener('rename',rename);
    let input=startRename(host,'recent',true);input.value='Recent edit';input.blur();
    expect(rename.mock.calls[0][0].detail).toEqual({id:'recent',section:'recent',previousLabel:'Recent session',label:'Recent edit'});
    input=startRename(host);input.value='Cancel';key(input,'Escape');input.dispatchEvent(new Event('blur'));
    input=startRename(host);input.value='  ';key(input,'Enter');expect(input.isConnected).toBe(false);
    input=startRename(host);input.blur();expect(input.isConnected).toBe(false);expect(rename).toHaveBeenCalledTimes(1);
  });
  it('keeps an in-flight draft and caret across unrelated data and locale refreshes',async()=>{
    const read=vi.spyOn(Storage.prototype,'getItem'),write=vi.spyOn(Storage.prototype,'setItem');const host=await mount(),rename=vi.fn();host.addEventListener('rename',rename);
    const input=startRename(host,'child',true);input.value='Draft';input.setSelectionRange(2,4);
    host.data={...host.data!,user:{id:'u',name:'User'}};await host.updateComplete;
    expect(host.querySelector('[data-toolbar-rename-input]')).toBe(input);expect(document.activeElement).toBe(input);expect(input.selectionStart).toBe(2);expect(input.selectionEnd).toBe(4);expect(rename).not.toHaveBeenCalled();
    host.locale='en-US';await host.updateComplete;expect(input.getAttribute('aria-label')).toBe('Rename conversation');expect(input.value).toBe('Draft');
    key(input,'Enter');expect(rename.mock.calls[0][0].detail.projectId).toBe('p');
    expect(read).not.toHaveBeenCalled();expect(write).not.toHaveBeenCalled();
  });
  it('ignores IME confirmation, then commits the completed text',async()=>{
    const host=await mount(),rename=vi.fn();host.addEventListener('rename',rename);const input=startRename(host);
    input.dispatchEvent(new CompositionEvent('compositionstart'));input.value='中文';key(input,'Enter',true);expect(rename).not.toHaveBeenCalled();expect(input.isConnected).toBe(true);
    input.dispatchEvent(new CompositionEvent('compositionend'));await Promise.resolve();key(input,'Enter');expect(rename).toHaveBeenCalledTimes(1);
  });
  it('lets the host reject a commit and cancels stale or disconnected editors',async()=>{
    const host=await mount(),rename=vi.fn((e:Event)=>e.preventDefault());host.addEventListener('rename',rename);let input=startRename(host);input.value='Keep editing';key(input,'Enter');expect(input.isConnected).toBe(true);
    host.closePanels();expect(input.isConnected).toBe(false);
    input=startRename(host);input.value='Stale';host.data={navigation:[],projects:{items:[]}};await host.updateComplete;expect(input.isConnected).toBe(false);expect(rename).toHaveBeenCalledTimes(1);
    host.data=initial();await host.updateComplete;input=startRename(host);input.value='Unmount';host.remove();expect(input.isConnected).toBe(false);expect(rename).toHaveBeenCalledTimes(1);
  });
  it('keeps mobile navigation open while renaming in its row',async()=>{
    const width=window.innerWidth,{happyDOM}=window as unknown as import('happy-dom').Window;
    try {
      happyDOM.setWindowSize({width:390});const host=await mount();host.querySelector<HTMLButtonElement>('[data-mobile-nav]')!.click();
      const input=startRename(host);expect(input.closest<HTMLDialogElement>('.sidebar-sheet')?.open).toBe(true);expect(host.querySelector('mai-dialog')).toBeNull();key(input,'Escape');
    } finally {document.body.innerHTML='';happyDOM.setWindowSize({width});}
  });
  it('retains deletion confirmation and project-child identity',async()=>{
    const host=await mount(),removed=vi.fn();host.addEventListener('delete',removed);
    let dialog=await openDelete(host,'child');expect(dialog.heading).toBe('删除会话');dialog.close();expect(removed).not.toHaveBeenCalled();
    dialog=await openDelete(host,'child');submit(dialog);expect(removed.mock.calls[0][0].detail).toEqual({id:'child',section:'projects',projectId:'p',label:'Child session'});expect(host.data!.projects!.items[0].children).toHaveLength(1);
  });
  it('respects disabled rename controls and keeps the permanent sections',async()=>{
    const data=initial();data.projects!.items[0].actions=[{builtin:'rename',disabled:true},'delete'];const host=await mount(data);
    for(const button of host.querySelectorAll<HTMLButtonElement>('[data-toolbar-builtin=rename][data-toolbar-owner=p]')){expect(button.disabled).toBe(true);button.click();}
    expect(host.querySelector('[data-toolbar-rename-input]')).toBeNull();host.data=undefined;await host.updateComplete;
    for(const selector of ['[data-user-menu]','[data-flyout-source=projects]','[data-flyout-source=history]'])expect(host.querySelector<HTMLElement>(selector)!.hidden).toBe(false);
    expect(host.querySelector('[data-project-count]')!.textContent).toContain('(0)');expect(host.querySelector('[data-recent-count]')!.textContent).toContain('(0)');
  });
});
