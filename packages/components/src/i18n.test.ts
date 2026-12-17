import { afterEach, describe, expect, it } from 'vitest';
import './components/mai-dialog';
import './components/mai-error-card';
import './components/mai-thinking';
import { getLocale, normalizeLocale, setLocale, t } from './i18n';

afterEach(() => {
  setLocale('zh-CN');
  document.body.innerHTML = '';
});

describe('i18n', () => {
  it('默认中文，并归一 zh / en', () => {
    expect(getLocale()).toBe('zh-CN');
    expect(t('dialog.close')).toBe('关闭');
    expect(normalizeLocale('zh')).toBe('zh-CN');
    expect(normalizeLocale('en')).toBe('en-US');
    expect(setLocale('en')).toBe('en-US');
    expect(getLocale()).toBe('en-US');
  });

  it('非法语言回退中文', () => {
    setLocale('en-US');
    expect(setLocale('fr')).toBe('zh-CN');
    expect(t('dialog.close')).toBe('关闭');
    expect(normalizeLocale('')).toBe('zh-CN');
  });

  it('缺词条先回退中文，再回退 key', () => {
    setLocale('en-US');
    expect(t('dialog.close')).toBe('Close');
    expect(t('missing.key')).toBe('missing.key');
  });

  it('切换英文后已连接组件立刻更新', async () => {
    const el = document.createElement('mai-dialog');
    document.body.append(el);
    await el.updateComplete;
    expect(el.querySelector('.mai-dialog__close')?.getAttribute('aria-label')).toBe('关闭');
    expect(el.querySelector('.dialog-head h2')?.textContent?.trim()).toBe('对话框');

    setLocale('en-US');
    await el.updateComplete;
    expect(el.querySelector('.mai-dialog__close')?.getAttribute('aria-label')).toBe('Close');
    expect(el.querySelector('.dialog-head h2')?.textContent?.trim()).toBe('Dialog');
  });

  it('单组件 locale 覆盖全局，断开后不再跟着变', async () => {
    const pinned = document.createElement('mai-thinking');
    pinned.setAttribute('locale', 'en-US');
    const follow = document.createElement('mai-thinking');
    document.body.append(pinned, follow);
    await Promise.all([pinned.updateComplete, follow.updateComplete]);
    expect(pinned.querySelector('.think-stage-msg')?.textContent).toContain('Waiting for the model');
    expect(follow.querySelector('.think-stage-msg')?.textContent).toContain('等待大模型响应');

    setLocale('en-US');
    await follow.updateComplete;
    expect(follow.querySelector('.think-stage-msg')?.textContent).toContain('Waiting for the model');

    pinned.remove();
    setLocale('zh-CN');
    await follow.updateComplete;
    expect(follow.querySelector('.think-stage-msg')?.textContent).toContain('等待大模型响应');
    expect(pinned.querySelector('.think-stage-msg')?.textContent).toContain('Waiting for the model');
  });

  it('显式文案优先于词条', async () => {
    const el = document.createElement('mai-error-card');
    el.setAttribute('retry-label', '再试一次');
    el.setAttribute('message', '失败');
    document.body.append(el);
    await el.updateComplete;
    setLocale('en-US');
    await el.updateComplete;
    expect(el.querySelector('.act-primary')?.textContent?.trim()).toBe('再试一次');
    expect(el.querySelector('.net-x')?.getAttribute('aria-label')).toBe('Close');
  });
});
