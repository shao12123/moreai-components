import sprite from './sprite.svg?raw';

const SPRITE_ID = 'mai-icon-sprite';

/** 把 iconfont symbol 插进文档一次。<use> 靠这份雪碧图解析。 */
export function ensureIconSprite(doc: Document = document): void {
  if (doc.getElementById(SPRITE_ID)) return;
  const host = doc.createElement('div');
  host.innerHTML = sprite;
  const svg = host.querySelector('svg');
  if (!svg) return;
  svg.id = SPRITE_ID;
  svg.setAttribute('aria-hidden', 'true');
  svg.setAttribute('focusable', 'false');
  svg.style.position = 'absolute';
  svg.style.width = '0';
  svg.style.height = '0';
  svg.style.overflow = 'hidden';
  (doc.body ?? doc.documentElement).prepend(svg);
}
