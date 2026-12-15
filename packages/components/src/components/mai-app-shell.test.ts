import { beforeEach, describe, expect, it } from 'vitest';
import { MaiAppShell } from './mai-app-shell';

describe('mai-app-shell', () => {
  beforeEach(() => {
    document.body.innerHTML = '';
  });

  it('渲染 .app 并把子节点投影进去', async () => {
    const shell = document.createElement('mai-app-shell') as MaiAppShell;
    const main = document.createElement('main');
    main.className = 'main';
    main.textContent = '主区';
    shell.append(main);
    document.body.append(shell);
    await shell.updateComplete;

    const app = shell.querySelector('.app');
    expect(app).toBeTruthy();
    expect(app?.contains(main)).toBe(true);
    expect(main.textContent).toBe('主区');
  });
});