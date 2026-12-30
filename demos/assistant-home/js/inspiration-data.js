// 首页保留原有封面顺序。名称、封面和预览均来自社区目录。
const assistantCovers = window.INSPIRE_TEMPLATES
  .filter(item => item.homeOnly || (item.tab === 'ppt' && item.id.startsWith('tpl-') && Number(item.id.slice(4)) <= 12))
  .map(item => ({ id: item.id, title: item.name, eyebrow: 'PPT 模板', cover: item.cover }));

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
