import data from './glyphs.json' with { type: 'json' };

export interface IconCatalogItem {
  name: string;
  fontClass: string;
}

/** 清单页用。中文名和类名都在这里，页面不必再请求 JSON。 */
export const ICON_CATALOG: readonly IconCatalogItem[] = data.glyphs.map((glyph) => ({
  name: glyph.name,
  fontClass: glyph.fontClass,
}));
