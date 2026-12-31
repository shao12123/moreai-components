/// <reference types="vite/client" />
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import source from '../../../../js/toolbar-demo.js?raw';
import { MaiToolbar } from './mai-toolbar';

type Demo = { mount: (host: MaiToolbar, options: { navigate: boolean }) => Promise<unknown>; projectStore: () => { items: { id: string;title:string }[] } };
const demo = () => (window as unknown as {MoreAIToolbarDemo:Demo}).MoreAIToolbarDemo;
beforeEach(() => {
  document.body.innerHTML='';sessionStorage.clear();
  const script=document.createElement('script');script.src='https://example.org/js/toolbar-demo.js';
  vi.spyOn(document,'currentScript','get').mockReturnValue(script);
  new Function(source)();
});
afterEach(() => { document.body.innerHTML='';vi.restoreAllMocks(); });
async function mount() { const host=document.createElement('mai-toolbar') as MaiToolbar;document.body.append(host);await demo().mount(host,{navigate:false});return host; }
describe('page-owned toolbar demonstrations', () => {
  it('supplies sample data through the same public API', async () => {
    const host=await mount();expect(host.data?.user?.name).toBe('Tourists');expect(host.data?.navigation).toHaveLength(6);
    host.querySelector<HTMLButtonElement>('[data-toolbar-id="my-tasks"]')!.click();await host.updateComplete;
    expect(host.activeId).toBe('my-tasks');
    expect(host.data?.projects?.items[0]?.label).toBe('UI测试');
  });
  it('owns project creation and composer project notifications', async () => {
    const host=await mount();const picked=vi.fn();host.querySelector('[data-sidebar]')!.dispatchEvent(new CustomEvent('sidebar-create-project',{detail:picked}));
    const dialog=document.querySelector<HTMLDialogElement>('.sidebar-project-dialog')!;
    const input=dialog.querySelector('input')!;input.value='Page project';input.dispatchEvent(new Event('input'));
    dialog.querySelector<HTMLButtonElement>('[type=submit]')!.click();await host.updateComplete;
    expect(picked).toHaveBeenCalledTimes(1);expect(demo().projectStore().items[0].title).toBe('Page project');
    expect(host.data?.projects?.items[0]?.label).toBe('Page project');expect(sessionStorage.getItem('moreai.demo.projects')).toContain('Page project');
  });
  it('loads saved demo projects only when the page adapter is mounted', async () => {
    sessionStorage.setItem('moreai.demo.projects',JSON.stringify(['Previous project']));
    const empty=document.createElement('mai-toolbar') as MaiToolbar;document.body.append(empty);await empty.updateComplete;
    expect(empty.textContent).not.toContain('Previous project');
    const host=await mount();expect(host.textContent).toContain('Previous project');expect(host.data?.projects?.items.some(item=>item.id==='2')).toBe(true);
  });
});

describe('complete-demo business dialogs stay outside the component preview',()=>{
  it('opens project details and persists rename, while cancel leaves data unchanged',async()=>{
    const host=await mount();
    const action=(id:string)=>host.querySelector<HTMLButtonElement>(`[data-toolbar-id="${id}"][data-toolbar-owner="0"]`)!.click();
    action('detail');let dialog=document.querySelector<HTMLDialogElement>('dialog[open]')!;
    expect(dialog.textContent).toContain('会话数量：2');dialog.close();dialog.remove();
    action('rename');dialog=document.querySelector<HTMLDialogElement>('dialog[open]')!;const input=dialog.querySelector('input')!;
    input.value='Updated project';input.dispatchEvent(new Event('input'));dialog.querySelector<HTMLButtonElement>('[type=submit]')!.click();await host.updateComplete;
    expect(host.data?.projects?.items.find(item=>item.id==='0')?.label).toBe('Updated project');
    action('delete');dialog=document.querySelector<HTMLDialogElement>('dialog[open]')!;dialog.querySelector<HTMLButtonElement>('[type=button]')!.click();
    expect(host.data?.projects?.items.some(item=>item.id==='0')).toBe(true);
    dialog.remove();host.activeId='conversation-detail';action('delete');dialog=document.querySelector<HTMLDialogElement>('dialog[open]')!;
    dialog.querySelector<HTMLButtonElement>('[type=submit]')!.click();await host.updateComplete;
    expect(host.data?.recent?.items).toHaveLength(0);expect(host.activeId).toBe('assistant-home');
    expect(JSON.parse(sessionStorage.getItem('moreai.demo.recent')!)['conversation-detail']).toBeNull();
  });
  it('uses conversation-specific rename, share, usage and delete dialogs',async()=>{
    const host=await mount();const action=(id:string)=>host.querySelector<HTMLButtonElement>(`[data-toolbar-id="${id}"][data-toolbar-owner="conversation-detail"]`)!.click();
    action('rename');let dialog=document.querySelector<HTMLDialogElement>('dialog[open]')!;expect(dialog.getAttribute('aria-label')).toBe('重命名会话');
    const input=dialog.querySelector('input')!;input.value='Renamed conversation';input.dispatchEvent(new Event('input'));dialog.querySelector<HTMLButtonElement>('[type=submit]')!.click();await host.updateComplete;
    expect(host.data?.recent?.items[0].label).toBe('Renamed conversation');expect(host.data?.projects?.items[0].children?.[0].label).toBe('Renamed conversation');
    action('share');dialog=document.querySelector<HTMLDialogElement>('dialog[open]')!;expect(dialog.querySelector('input')!.readOnly).toBe(true);expect(dialog.querySelector('input')!.value).toContain('/demos/conversation-detail/');dialog.close();dialog.remove();
    action('usage');dialog=document.querySelector<HTMLDialogElement>('dialog[open]')!;expect(dialog.textContent).toContain('不代表真实账单');dialog.close();dialog.remove();
    action('delete');dialog=document.querySelector<HTMLDialogElement>('dialog[open]')!;expect(dialog.textContent).toContain('删除这条演示会话');dialog.querySelector<HTMLButtonElement>('[type=submit]')!.click();await host.updateComplete;
    expect(host.data?.recent?.items.some(item=>item.id==='conversation-detail')).toBe(false);
    expect(host.data?.projects?.items[0].children?.some(item=>item.id==='conversation-detail')).toBe(false);
  });
});
