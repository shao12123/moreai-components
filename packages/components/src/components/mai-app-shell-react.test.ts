import { afterEach, describe, expect, it } from 'vitest';
import { act, createElement, StrictMode, useState } from 'react';
import { createPortal } from 'react-dom';
import { createRoot, type Root } from 'react-dom/client';
import { MaiAppShell } from './mai-app-shell';
import './mai-toolbar';
let root:Root|undefined;
afterEach(async()=>{if(root)await act(()=>root!.unmount());root=undefined;document.body.innerHTML='';Reflect.deleteProperty(globalThis,'IS_REACT_ACT_ENVIRONMENT');});
describe('app shell React portal integration',()=>{
  it('preserves React state/DOM and supports route content replacement and unmount',async()=>{
    Object.assign(globalThis,{IS_REACT_ACT_ENVIRONMENT:true});
    const container=document.createElement('div');document.body.append(container);root=createRoot(container);
    const main=document.createElement('main');main.className='main';const toolbar=document.createElement('mai-toolbar');toolbar.data={navigation:[]};
    function Page(){const [count,setCount]=useState(0);return createElement('div',null,createElement('input',{defaultValue:'Draft'}),createElement('button',{onClick:()=>setCount(n=>n+1)},String(count)));}
    const shellRef=(node:HTMLElement|null)=>{if(node){const shell=node as MaiAppShell;shell.mainContent=main;shell.toolbarContent=toolbar;shell.contained=true;}};
    const tree=(page:ReturnType<typeof createElement>)=>createElement(StrictMode,null,createElement('mai-app-shell',{ref:shellRef}),createPortal(page,main));
    await act(()=>root!.render(tree(createElement(Page))));const shell=container.querySelector('mai-app-shell') as MaiAppShell;await shell.updateComplete;await toolbar.updateComplete;
    const input=main.querySelector('input')!;input.value='Keep this draft';await act(()=>main.querySelector('button')!.click());
    shell.locale='en-US';toolbar.data={navigation:[{id:'home',label:'Home'}]};await shell.updateComplete;await toolbar.updateComplete;
    expect(main.querySelector('input')).toBe(input);expect(input.value).toBe('Keep this draft');expect(main.querySelector('button')!.textContent).toBe('1');expect(shell.querySelector('.app')?.children[0]).toBe(toolbar);
    await act(()=>root!.render(tree(createElement('article',null,'Next route'))));expect(shell.mainContent).toBe(main);expect(main.textContent).toBe('Next route');
    await act(()=>root!.unmount());root=undefined;expect(container.children).toHaveLength(0);expect(main.children).toHaveLength(0);
  });
});
