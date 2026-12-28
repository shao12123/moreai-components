// Keep the working assistant's existing cover order. Other modes use the
// community catalogue, with short sample responses for data and research.
const extraCovers = [
  ['Real Estate All-Hands Update', 'estate'],
  ['Home Food Café Brand Deck', 'cafe'],
  ['LICERIA & CO. Autumn 2025 Collection', 'autumn'],
  ['Mint & Wave Drink Menu', 'mint'],
  ['LICERIA & CO. Hotel Deck', 'hotel'],
  ['Fashion & Beauty Brand Proposal', 'beauty'],
  ['Q3 Market Work Report', 'market'],
  ['Channel Partnership Proposal', 'partners'],
  ['Operations Marketing Report', 'operations'],
  ['BRANDING 2026', 'branding'],
  ['Customer Trend Report', 'trends'],
  ['Outdoor AI Agent', 'outdoor'],
  ['Field Notes', 'field'],
  ['Studio Portfolio', 'studio'],
  ['City Guide', 'city'],
  ['Annual Review', 'review']
];

const assistantCovers = extraCovers.map(([title, file]) => ({
  title, eyebrow: 'PPT 模板', cover: 'assets/previews/' + file + '.svg'
}));
const homeCategories = {
  '文档写作': ['doc', 8],
  '数据分析': ['data', 6],
  'PPT 制作': ['ppt', 12],
  '创意设计': ['design', 8],
  '深度研究': ['research', 3]
};

window.homeTemplatesForMode = function(mode) {
  if (mode === '定时任务') return [];
  if (!homeCategories[mode]) return assistantCovers;
  const [tab, count] = homeCategories[mode];
  return window.INSPIRE_TEMPLATES.filter(item => item.tab === tab).slice(0, count).map(item => ({
    title: item.name, eyebrow: mode, cover: item.cover
  }));
};
