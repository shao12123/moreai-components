import { afterEach, describe, expect, it, vi } from 'vitest';
import { MaiToolbar, type ToolbarData } from './mai-toolbar';
import type { MaiDialog } from './mai-dialog';

const initial = ():ToolbarData => ({navigation:[],projects:{items:[{id:'p',label:'Project',children:[{id:'child',label:'Child session'}]}]},recent:{items:[{id:'recent',label:'Recent session'}]}});
async function mount(data=initial()) { const host=document.createElement('mai-toolbar') as MaiToolbar;host.data=data;document.body.append(host);await host.updateComplete;return host; }
async function open(host:MaiToolbar,action:string,id='p') {
  host.querySelector<HTMLButtonElement>(`[data-toolbar-builtin="${action}"][data-toolbar-owner="${id}"]`)!.click();
  const dialog=host.querySelector<MaiDialog>('[data-toolbar-item-dialog]')!;await dialog.updateComplete;
  await dialog.querySelector('mai-input')?.updateComplete;
  await dialog.querySelector<HTMLElementTagNameMap['mai-button']>('mai-button[type=submit]')?.updateComplete;
  return dialog;
}
async function input(dialog:MaiDialog,value:string) {const field=dialog.querySelector('input')!;field.value=value;field.dispatchEvent(new Event('input',{bubbles:true}));await dialog.updateComplete;await dialog.querySelector<HTMLElementTagNameMap['mai-button']>('mai-button[type=submit]')?.updateComplete;}
function submit(dialog:MaiDialog) {dialog.querySelector('form')!.dispatchEvent(new Event('submit',{bubbles:true,cancelable:true}));}
afterEach(()=>{document.body.innerHTML='';vi.restoreAllMocks();});
describe('built-in toolbar item operations',()=>{
  it('supplies built-ins by default and preserves caller menu order',async()=>{
    const host=await mount();const ids=()=>[...host.querySelectorAll('[data-project-entry=p] [role=menuitem]')].map(n=>(n as HTMLElement).dataset.toolbarId);
    expect(ids()).toEqual(['rename','delete']);
    const data=initial();data.projects!.items[0].actions=['delete',{id:'share',label:'Share'},'rename','delete'];host.data=data;await host.updateComplete;
    expect(ids()).toEqual(['delete','share','rename']);
    data.projects!.items[0].actions=[];host.data={...data};await host.updateComplete;
    expect(host.querySelector('[data-project-entry=p] [data-toolbar-more]')).toBeNull();
  });
  it('validates rename, emits the trimmed label after confirmation, and leaves data untouched',async()=>{
    const data=initial();Object.freeze(data.projects!.items[0]);const host=await mount(data),rename=vi.fn(),action=vi.fn();host.addEventListener('rename',rename);host.addEventListener('action',action);
    const dialog=await open(host,'rename');expect(dialog.heading).toBe('重命名项目');expect(dialog.querySelector('input')!.value).toBe('Project');
    await input(dialog,'   ');submit(dialog);expect(rename).not.toHaveBeenCalled();
    await input(dialog,'Project');submit(dialog);expect(rename).not.toHaveBeenCalled();
    await input(dialog,'  Updated  ');submit(dialog);
    expect(rename).toHaveBeenCalledTimes(1);expect(rename.mock.calls[0][0].detail).toEqual({id:'p',section:'projects',previousLabel:'Project',label:'Updated'});
    expect(action).not.toHaveBeenCalled();expect(data.projects!.items[0].label).toBe('Project');expect(host.querySelector('[data-toolbar-item-dialog]')).toBeNull();
  });
  it('supports cancel, project-child identity, and confirmed deletion',async()=>{
    const host=await mount(),removed=vi.fn();host.addEventListener('delete',removed);
    let dialog=await open(host,'delete','child');expect(dialog.heading).toBe('删除会话');dialog.close();expect(removed).not.toHaveBeenCalled();
    dialog=await open(host,'delete','child');submit(dialog);
    expect(removed.mock.calls[0][0].detail).toEqual({id:'child',section:'projects',projectId:'p',label:'Child session'});
    expect(host.data!.projects!.items[0].children).toHaveLength(1);
    dialog=await open(host,'delete','recent');submit(dialog);expect(removed.mock.calls[1][0].detail.section).toBe('recent');
  });
  it('does not mutate, route, or access storage and preserves the input through unrelated updates',async()=>{
    const read=vi.spyOn(Storage.prototype,'getItem'),write=vi.spyOn(Storage.prototype,'setItem');const host=await mount();const dialog=await open(host,'rename');await input(dialog,'Draft');
    host.data={...host.data!,user:{id:'u',name:'User'}};await host.updateComplete;expect(dialog.isConnected).toBe(true);expect(dialog.querySelector('input')!.value).toBe('Draft');
    host.locale='en-US';await host.updateComplete;await dialog.updateComplete;expect(dialog.heading).toBe('Rename project');expect(dialog.querySelector('input')!.value).toBe('Draft');
    expect(read).not.toHaveBeenCalled();expect(write).not.toHaveBeenCalled();
    host.data={navigation:[],projects:{items:[]}};await host.updateComplete;expect(dialog.isConnected).toBe(false);
  });
  it('lets the host cancel closing and cleans up the dialog on disconnect',async()=>{
    const host=await mount();host.addEventListener('rename',event=>event.preventDefault());const dialog=await open(host,'rename');await input(dialog,'Keep open');submit(dialog);expect(dialog.isConnected).toBe(true);
    host.closePanels();expect(dialog.isConnected).toBe(false);
    const next=await open(host,'delete');host.remove();expect(next.isConnected).toBe(false);
  });
  it('respects disabled built-ins and always renders empty collections and the account entry',async()=>{
    const data=initial();data.projects!.items[0].actions=[{builtin:'rename',disabled:true},'delete'];const host=await mount(data);
    const button=host.querySelector<HTMLButtonElement>('[data-toolbar-builtin=rename]')!;expect(button.disabled).toBe(true);button.click();expect(host.querySelector('[data-toolbar-item-dialog]')).toBeNull();
    host.data=undefined;await host.updateComplete;
    for(const selector of ['[data-user-menu]','[data-flyout-source=projects]','[data-flyout-source=history]'])expect(host.querySelector<HTMLElement>(selector)!.hidden).toBe(false);
    expect(host.querySelector('[data-project-count]')!.textContent).toContain('(0)');expect(host.querySelector('[data-recent-count]')!.textContent).toContain('(0)');
    expect(host.querySelector('.sidebar-user-meta')!.textContent).toContain('个人中心');
  });
});
