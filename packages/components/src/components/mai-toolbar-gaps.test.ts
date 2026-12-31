import { afterEach, describe, expect, it, vi } from 'vitest';
import { MaiToolbar, type ToolbarData } from './mai-toolbar';
async function mount(data:ToolbarData) {const host=document.createElement('mai-toolbar') as MaiToolbar;host.data=data;document.body.append(host);await host.updateComplete;return host;}
const items=()=>Array.from({length:7},(_,i)=>({id:`s${i}`,label:`Session ${i}`,actions:[]}));
const visible=(host:Element)=>host.querySelectorAll('[data-flyout-source=history] [data-toolbar-request=navigate]').length;
afterEach(()=>{document.body.innerHTML='';});
describe('toolbar integration capabilities',()=>{
  it('renders capped, zero-suppressed and group badges without altering supplied data',async()=>{
    const data:ToolbarData={navigation:[{id:'home',label:'Home',badge:0},{id:'messages',label:'Messages',badge:120,children:[{id:'inbox',label:'Inbox',badge:4}]}]};
    const host=await mount(data);expect(host.querySelector('[data-toolbar-id=home] .nav-count')).toBeNull();
    expect(host.querySelector('.nav-parent-main .nav-count')?.textContent).toBe('99+');expect(host.querySelector('.nav-parent-main')?.getAttribute('aria-label')).toContain('120');
    expect(host.querySelector('[data-toolbar-id=inbox] .nav-count')?.textContent).toBe('4');expect(data.navigation[1].badge).toBe(120);
    host.data={navigation:[{id:'home',label:'Home',badge:-2}]};await host.updateComplete;expect(host.querySelector('.nav-count')).toBeNull();
  });
  it('uses the controlled active ID for calendar selection and still emits its action',async()=>{
    const host=await mount({navigation:[],calendar:true}),action=vi.fn();host.addEventListener('action',action);host.activeId='calendar';await host.updateComplete;
    const calendar=host.querySelector<HTMLButtonElement>('.nav-calendar')!;expect(calendar.getAttribute('aria-current')).toBe('page');calendar.click();expect(action.mock.calls[0][0].detail.action).toBe('calendar');
    host.activeId='home';await host.updateComplete;expect(calendar.hasAttribute('aria-current')).toBe(false);
  });
  it('emits header and project shortcuts with the correct owner and no navigation',async()=>{
    const host=await mount({navigation:[],projects:{items:[{id:'p',label:'Project',actions:[],quickActions:[{id:'new-chat',label:'New chat',icon:'jia'},{id:'disabled',label:'Disabled',icon:'jia',disabled:true}]}],headerActions:[{id:'folder',label:'Open folder',icon:'wenjian2'}]}});
    const action=vi.fn(),navigate=vi.fn();host.addEventListener('action',action);host.addEventListener('navigate',navigate);
    host.querySelector<HTMLButtonElement>('[data-toolbar-id=new-chat]')!.click();host.querySelector<HTMLButtonElement>('[data-toolbar-id=folder]')!.click();host.querySelector<HTMLButtonElement>('[data-toolbar-id=disabled]')!.click();
    expect(action.mock.calls.map(([event])=>({action:event.detail.action,id:event.detail.id}))).toEqual([{action:'new-chat',id:'p'},{action:'folder',id:undefined}]);expect(navigate).not.toHaveBeenCalled();
    expect(host.querySelector('[data-project-entry=p] [data-toolbar-more]')).toBeNull();
  });
  it('expands loaded rows, retains expansion after data updates, and separates pagination',async()=>{
    const data:ToolbarData={navigation:[],recent:{items:items(),previewCount:2,stickyHeader:true,hasMore:true,total:12}};
    const host=await mount(data),change=vi.fn(),action=vi.fn();host.addEventListener('collection-change',change);host.addEventListener('action',action);
    expect(visible(host)).toBe(2);expect(host.querySelector('[data-toolbar-id=recent-more]')).toBeNull();
    const toggle=host.querySelector<HTMLButtonElement>('[data-toolbar-collection-toggle]')!;toggle.focus();toggle.click();await host.updateComplete;
    expect(visible(host)).toBe(7);expect(change.mock.calls[0][0].detail).toEqual({section:'recent',expanded:true});expect(data.recent?.expanded).toBeUndefined();
    expect(document.activeElement).toBe(host.querySelector('[data-toolbar-collection-toggle]'));
    host.querySelector<HTMLButtonElement>('[data-toolbar-id=recent-more]')!.click();expect(action.mock.calls[0][0].detail.action).toBe('recent-more');
    host.data={...data,user:{id:'u',name:'User'}};await host.updateComplete;expect(visible(host)).toBe(7);
    host.querySelector<HTMLButtonElement>('[data-toolbar-collection-toggle]')!.click();await host.updateComplete;expect(visible(host)).toBe(2);
    expect(host.querySelector('[data-flyout-source=history]')?.classList.contains('has-sticky-header')).toBe(true);
  });
  it('supports controlled expansion and cancellable requests',async()=>{
    const host=await mount({navigation:[],recent:{items:items(),previewCount:2,expanded:false}});
    const change=vi.fn();host.addEventListener('collection-change',change);host.querySelector<HTMLButtonElement>('[data-toolbar-collection-toggle]')!.click();await host.updateComplete;
    expect(change).toHaveBeenCalledTimes(1);expect(visible(host)).toBe(2);
    host.data={...host.data!,recent:{...host.data!.recent!,expanded:true}};await host.updateComplete;expect(visible(host)).toBe(7);
    const other=await mount({navigation:[],recent:{items:items(),previewCount:2}});other.addEventListener('collection-change',e=>e.preventDefault());other.querySelector<HTMLButtonElement>('[data-toolbar-collection-toggle]')!.click();await other.updateComplete;expect(visible(other)).toBe(2);
  });
  it('retains host-owned header/footer nodes and their state through updates',async()=>{
    const host=await mount({navigation:[]});const header=document.createElement('div'),input=document.createElement('input');input.value='Draft';header.append(input);const footer=document.createElement('div');footer.textContent='Footer';host.headerContent=header;host.footerContent=footer;await host.updateComplete;
    host.data={navigation:[{id:'home',label:'Home'}]};host.locale='en-US';await host.updateComplete;
    expect(host.querySelector('[data-toolbar-header]')?.firstChild).toBe(header);expect(header.firstChild).toBe(input);expect(input.value).toBe('Draft');expect(host.querySelector('[data-toolbar-footer]')?.firstChild).toBe(footer);
  });
});
