// Keep the working assistant's existing cover order. Other modes use the
// community catalogue, with short sample responses for data analysis.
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
  doc: ['文档写作', 8],
  data: ['数据分析', 6],
  ppt: ['PPT 制作', 12],
  design: ['创意设计', 8],
  research: ['深度研究', 8]
};

window.homeTemplatesForMode = function(mode) {
  if (mode === 'schedule' || mode === '定时任务') return [];
  const tab = Object.keys(homeCategories).find(key => key === mode || homeCategories[key][0] === mode);
  if (!tab) return assistantCovers;
  const [eyebrow, count] = homeCategories[tab];
  return window.INSPIRE_TEMPLATES.filter(item => item.tab === tab).slice(0, count).map(item => ({
    id: item.id, title: item.name, eyebrow, cover: item.cover
  }));
};
