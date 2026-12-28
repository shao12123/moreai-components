/* 完整详情标本复用市场页数据；这里只提供演示数据，不实现弹窗。 */
(function () {
  var english = {
    'expert-35': {
      title: 'Website development expert', alias: 'Pengcheng AI',
      description: 'Build, debug and deploy websites with performance, SEO and accessibility in mind.',
      tags: ['Web development', 'Frontend', 'Deployment'],
      examples: ['Build a responsive website and guide me through deployment', 'Investigate performance issues in this frontend code', 'Review the SEO and accessibility of this website'],
    },
    'team-62': {
      title: 'Fiction writing team',
      description: 'A five-role workflow for outlines, chapters, scenes, details and natural prose.',
      tags: ['Fiction', 'Chapter workflow', 'Editing'],
      examples: ['Help me outline a fantasy novel', 'Draft and refine the first three chapters', 'Turn this chapter outline into a polished draft'],
    },
    'sk-test': {
      title: 'Test case generator', description: 'Generate executable test cases from requirements and API documentation.',
      examples: ['Generate API test cases for these requirements', 'Add boundary cases and failure paths', 'Organize these cases into an importable table'],
    },
    'cn-feishu': {
      title: 'Feishu', description: 'Connect Feishu documents, tables and team messaging.',
      examples: ['Summarize this Feishu document', 'Extract this week’s tasks from a table', 'Sync the meeting conclusions to a document'],
    },
  };
  function update() {
    var en = MoreAI.getLocale() === 'en-US';
    document.querySelectorAll('[data-market-detail-demo]').forEach(function (card) {
      var id = card.getAttribute('data-market-detail-demo');
      var item = ['experts', 'skills', 'connectors'].flatMap(function (kind) { return MARKET_DATA[kind]; })
        .find(function (resource) { return resource.id === id; });
      if (!item) return;
      var copy = en ? english[id] : null;
      card.heading = copy ? copy.title : item.title;
      card.mark = item.iconText || item.title.slice(0, 1);
      card.markColor = item.iconColor || '';
      card.markSrc = item.iconUrl ? new URL('../demos/market/' + item.iconUrl, location.href).href : '';
      card.detailDescription = copy ? copy.description : item.description || item.summary || '';
      if (card.localName === 'mai-feed-expert') {
        card.kind = item.kind;
        card.alias = copy ? copy.alias || '' : item.alias || '';
        card.summary = card.detailDescription;
        card.tags = (copy ? copy.tags : item.tags || []).join(',');
      } else card.description = card.detailDescription;
      card.detailVersion = item.version || '';
      card.detailExamples = copy ? copy.examples : item.tryPrompts || [];
    });
  }
  document.addEventListener('mai-locale', update);
  update();
})();
