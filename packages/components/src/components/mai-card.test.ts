import { beforeEach, describe, expect, it } from 'vitest';
import { MaiCard } from './mai-card';

describe('mai-card', () => {
  beforeEach(() => {
    document.body.innerHTML = '';
  });

  it('默认 padded，作者内容进卡片', async () => {
    const el = document.createElement('mai-card') as MaiCard;
    el.textContent = '卡片正文';
    document.body.append(el);
    await el.updateComplete;
    const card = el.querySelector('article.mai-card');
    expect(card).toBeTruthy();
    expect(card?.classList.contains('mai-card--pad')).toBe(true);
    expect(card?.textContent?.trim()).toBe('卡片正文');
  });

  it('padded=false 去掉内边距档', async () => {
    const el = document.createElement('mai-card') as MaiCard;
    el.padded = false;
    document.body.append(el);
    await el.updateComplete;
    expect(el.querySelector('.mai-card')?.classList.contains('mai-card--pad')).toBe(false);
  });
});
