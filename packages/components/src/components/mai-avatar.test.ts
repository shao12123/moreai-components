import { beforeEach, describe, expect, it } from 'vitest';
import { MaiAvatar } from './mai-avatar';

function make(attrs: Record<string, string> = {}, text = ''): MaiAvatar {
  const el = document.createElement('mai-avatar') as MaiAvatar;
  for (const [key, value] of Object.entries(attrs)) el.setAttribute(key, value);
  if (text) el.textContent = text;
  document.body.append(el);
  return el;
}

describe('mai-avatar', () => {
  beforeEach(() => {
    document.body.innerHTML = '';
  });

  it('默认渲染动态脸宿主并挂上 .ai-face', async () => {
    const el = make({ 'orb-src': 'about:blank' });
    await el.updateComplete;
    await el.updateComplete;
    expect(el.querySelector('.mai-avatar__face-host')).toBeTruthy();
    expect(el.querySelector('.ai-face')).toBeTruthy();
    expect(el.querySelector('.ai-face')?.getAttribute('data-state')).toBe('idle');
  });

  it('state 切到 thinking', async () => {
    const el = make({ 'orb-src': 'about:blank' });
    await el.updateComplete;
    el.state = 'thinking';
    await el.updateComplete;
    expect(el.querySelector('.ai-face')?.getAttribute('data-state')).toBe('thinking');
  });

  it('kind=user 渲染字标并收作者文字', async () => {
    const el = make({ kind: 'user' }, '我');
    await el.updateComplete;
    const mark = el.querySelector('.avatar-fallback');
    expect(mark).toBeTruthy();
    expect(mark?.textContent?.trim()).toBe('我');
    expect(el.querySelector('.ai-face')).toBeNull();
  });

  it('kind=static 渲染静态缩略', async () => {
    const el = make({ kind: 'static', size: 'lg' });
    await el.updateComplete;
    const thumb = el.querySelector('.mai-avatar__static');
    expect(thumb).toBeTruthy();
    expect(thumb?.classList.contains('avatar-lg')).toBe(true);
  });

  it('label 时包一层身份行', async () => {
    const el = make({ label: 'MoreAI', 'orb-src': 'about:blank' });
    await el.updateComplete;
    expect(el.querySelector('.mai-avatar__row')).toBeTruthy();
    expect(el.querySelector('.mai-avatar__label')?.textContent?.trim()).toBe('MoreAI');
  });
});
