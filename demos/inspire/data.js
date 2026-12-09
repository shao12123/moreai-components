/* 灵感社区场景数据：封面复用 assistant-home inspire 图。 */
(function (global) {
  var covers = [
    "../assistant-home/assets/inspire-1.png",
    "../assistant-home/assets/inspire-2.png",
    "../assistant-home/assets/inspire-3.png",
    "../assistant-home/assets/inspire-4.png",
    "../assistant-home/assets/inspire-5.png",
    "../assistant-home/assets/inspire-6.png",
    "../assistant-home/assets/inspire-7.png",
    "../assistant-home/assets/inspire-8.png",
  ];
  var rows = [
    ["tpl-1", "Real Estate All-Hands Update", "funding-proposal", "面向全员的地产经营更新，含关键指标与下季计划。"],
    ["tpl-2", "Home Food Café Brand Deck", "brand-work", "咖啡品牌叙事、菜单与空间氛围示意。"],
    ["tpl-3", "LICERIA & CO. Autumn 2025 Collection", "brand-work", "10 页时装系列提案：概念、色板、受众、主推与上市计划。"],
    ["tpl-4", "Mint & Wave Drink Menu", "go-to-market", "饮品菜单视觉与套餐组合示意。"],
    ["tpl-5", "LICERIA & CO. Hotel Deck", "strategy-analysis", "酒店品牌体验与空间叙事提案。"],
    ["tpl-6", "Fashion & Beauty Brand Proposal", "funding-proposal", "美妆时尚融资提案结构示意。"],
    ["tpl-7", "Q3 Market Work Report", "strategy-analysis", "季度市场工作汇报：洞察、渠道与下一步。"],
    ["tpl-8", "Channel Partnership Proposal", "go-to-market", "渠道合作提案与分成示意。"],
    ["tpl-9", "Operations Marketing Report", "org-ops", "运营营销周报模板。"],
    ["tpl-10", "BRANDING 2026", "brand-work", "年度品牌方向与视觉原则。"],
    ["tpl-11", "Customer Trend Report", "strategy-analysis", "用户趋势洞察与机会点。"],
    ["tpl-12", "Outdoor AI Agent", "go-to-market", "产品发布与场景演示 deck。"],
  ];

  global.INSPIRE_TEMPLATES = rows.map(function (row, i) {
    var cover = covers[i % covers.length];
    var next = covers[(i + 1) % covers.length];
    var third = covers[(i + 2) % covers.length];
    return {
      id: row[0],
      name: row[1],
      category: row[2],
      description: row[3],
      cover: cover,
      previews: [cover, next, third, cover],
    };
  });
})(typeof window !== "undefined" ? window : this);
