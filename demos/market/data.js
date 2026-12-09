(function (global) {
  global.MARKET_DATA = {
    experts: [
      {
        id: "ex-1",
        kind: "expert",
        title: "周报助手",
        description: "整理本周进展、风险与下周计划。",
        iconText: "周",
      },
      {
        id: "ex-2",
        kind: "expert",
        title: "竞品分析专家",
        description: "对比功能、定价与渠道差异。",
        iconText: "竞",
      },
      {
        id: "ex-3",
        kind: "expert",
        title: "会议纪要专家",
        description: "从纪要提取待办与结论。",
        iconText: "会",
      },
      {
        id: "ex-4",
        kind: "team",
        title: "增长实验小队",
        description: "团队型专家：实验设计与复盘。",
        iconText: "增",
      },
      {
        id: "ex-5",
        kind: "team",
        title: "品牌内容工作室",
        description: "内容选题与发布节奏。",
        iconText: "品",
      },
    ],
    skills: [
      {
        id: "sk-1",
        title: "飞书文档摘要",
        description: "上传文档后生成结构化摘要。",
        iconText: "文",
      },
      {
        id: "sk-2",
        title: "表格透视",
        description: "快速做维度切片与结论。",
        iconText: "表",
      },
      {
        id: "sk-3",
        title: "邮件润色",
        description: "按语气改写对外邮件。",
        iconText: "邮",
      },
      {
        id: "sk-4",
        title: "PPT 大纲",
        description: "根据主题生成演示大纲。",
        iconText: "P",
      },
    ],
    connectors: [
      {
        id: "cn-1",
        title: "飞书",
        description: "读取云文档与多维表格（示意）。",
        iconText: "飞",
      },
      {
        id: "cn-2",
        title: "GitHub",
        description: "拉取仓库议题与 PR（示意）。",
        iconText: "G",
      },
      {
        id: "cn-3",
        title: "Notion",
        description: "同步页面与数据库（示意）。",
        iconText: "N",
      },
      {
        id: "cn-4",
        title: "Slack",
        description: "发送频道消息（示意）。",
        iconText: "S",
      },
    ],
  };
})(typeof window !== "undefined" ? window : this);
