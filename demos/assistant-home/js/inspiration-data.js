// Keep the original two rows in their established order.
const pickerCovers = Array.from(document.querySelectorAll('#picker .home-card img'));
window.inspirationTemplates = [...pickerCovers.slice(4), ...pickerCovers.slice(0, 4)].map(image => ({
  title: image.alt,
  eyebrow: 'PPT 模板',
  cover: image.getAttribute('src')
}));

// Extra preview covers for the community catalogue and four sample decks.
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
for (const [title, file] of extraCovers) {
  window.inspirationTemplates.push({title, eyebrow: 'PPT 模板', cover: 'assets/previews/' + file + '.svg'});
}
