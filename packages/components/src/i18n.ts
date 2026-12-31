/**
 * 组件库内置文案。默认 zh-CN，保持现有界面字符串；en-US 为英文。
 * 缺词条先回退 zh-CN，再回退 key，不会显示空字符串。
 */

export type MaiLocale = 'zh-CN' | 'en-US';

export type MaiMessageParams = Record<string, string | number>;

type LocaleTable = Record<string, string>;
type LocaleListTable = Record<string, readonly string[]>;

const ZH: LocaleTable = {
  'thinking.fail': '图片生成失败',
  'thinking.thumb': '缩略图',
  'thinking.generating': '生成中',
  'thinking.collapse': '收起',
  'thinking.expand': '展开',
  'imageGrid.collapse': '收起图片',
  'imageGrid.viewAll': '查看全部',
  'imageGrid.expand': '展开其余 {n} 张图片',
  'imageGrid.image': '图片 {n}',
  'thinking.wait': '等待大模型响应...',
  'thinking.clock.running': '思考中',
  'thinking.clock.done': '已完成',

  'dialog.title': '对话框',
  'dialog.close': '关闭',

  'errorCard.retry': '重试',
  'errorCard.close': '关闭',

  'toast.region': '通知',
  'toast.close': '关闭提示',

  'search.clear': '清空搜索',

  'fileCard.name': 'file',
  'fileCard.remove': 'Remove attachment',
  'fileCard.download': 'Download file',

  'chatStage.heading': '对话列',
  'chatStage.panelTitle': 'Preview',
  'chatStage.openPanel': '打开产物列',
  'chatStage.panel': '产物列',
  'chatStage.closePanel': 'Close panel',
  'chatStage.collapse': 'Collapse',
  'chatStage.resize': '调整产物列宽度',

  'avatar.label': 'MoreAI',

  'composer.aria.root': '发消息',
  'composer.aria.mode': '模式',
  'composer.aria.message': '消息',
  'composer.aria.add': '添加',
  'composer.aria.dismiss': '关闭提示',
  'composer.aria.send': '发送',
  'composer.project.select': '选择项目',
  'composer.project.default': '默认',
  'composer.project.create': '新建项目',
  'composer.project.empty': '暂无项目',
  'composer.attachment.remove': '移除附件',
  'composer.attachment.uploading': '上传中',
  'composer.attachment.error': '上传失败',
  'composer.sending': '发送中',
  'composer.blocked': '暂不可发送',
  'composer.mention.remove': '移除资源',
  'composer.mention.skill': '技能',
  'composer.mention.connector': '连接器',
  'composer.mention.file': '文件',
  'composer.mention.mention': '资源',
  'composer.aria.addFiles': '添加文件或能力',
  'composer.aria.sendMessage': '发送消息',
  'composer.placeholder.home': '描述你想处理的工作或问题',
  'composer.placeholder.chat': '有什么想问的',
  'composer.upgrade': '升级',
  'composer.credits': '还剩 90 积分',
  'composer.placeholder.doc': '想写什么文档？可以补充用途、读者和关键内容。',
  'composer.placeholder.data': '想通过数据了解什么？请描述问题，并提供相关数据。',
  'composer.placeholder.ppt': '描述你的目标，AI 将其转化为逻辑清晰、结构完整的演示文稿。',
  'composer.placeholder.design': '想做什么样的设计？请描述你的需求，也可以补充风格偏好或参考素材。',
  'composer.placeholder.research': '你想研究什么？可以补充关注范围、时间和用途。',
  'composer.placeholder.schedule': '描述要创建的定时任务',
  'composer.mode.assistant': '工作助手',
  'composer.mode.doc': '文档写作',
  'composer.mode.data': '数据分析',
  'composer.mode.ppt': 'PPT 制作',
  'composer.mode.design': '创意设计',
  'composer.mode.research': '深度研究',
  'composer.mode.schedule': '定时任务',
  'composer.speed.fast': '快速',
  'composer.speed.deep': '深度',

  'sidebar.expand': '展开侧栏',
  'sidebar.org': '组织',
  'sidebar.collapse': '收起侧栏',
  'sidebar.nav': '主导航',
  'sidebar.history': '对话历史',
  'sidebar.recent': '最近',
  'sidebar.projects': '项目列表',
  'sidebar.account': '个人中心',
  'sidebar.empty': '暂无内容',
  'toolbar.rename': '重命名',
  'toolbar.delete': '删除',
  'toolbar.renameProject': '重命名项目',
  'toolbar.renameSession': '重命名会话',
  'toolbar.deleteProject': '删除项目',
  'toolbar.deleteSession': '删除会话',
  'toolbar.deleteProjectPrompt': '确认删除此项目？',
  'toolbar.deleteSessionPrompt': '确认删除此会话？',
  'toolbar.cancel': '取消',
  'toolbar.save': '保存',
  'toolbar.name': '名称',
  'toolbar.loading': '加载中…',
  'toolbar.createProject': '新建项目',
  'toolbar.more': '更多操作',
  'toolbar.expandMore': '展开更多',
  'toolbar.collapseList': '收起列表',
  'toolbar.loadMore': '查看更多',
  'toolbar.plan': '套餐',
  'toolbar.credits': '积分余额',
  'toolbar.calendar': '日历',

  'composerPlus.upload': '上传文件',
  'composerPlus.kb': '知识库',
  'composerPlus.template': '灵感社区',
  'composerPlus.tools': '工具',
  'composerPlus.expert': '专家',
  'composerPlus.skill': '技能',
  'composerPlus.connector': '连接器',
  'composerPlus.manageTools': '管理工具',
  'composerPlus.expert.web': '网站开发专家',
  'composerPlus.expert.novel': '网文专家团',
  'composerPlus.expert.paper': '论文工作流专家团',
  'composerPlus.expert.ui': '前端设计工程师',
  'composerPlus.expert.trading': '交易分析团队',
  'composerPlus.expert.more': '召唤更多专家',
  'composerPlus.skill.slides': '整页文生图幻灯片',
  'composerPlus.skill.capture': '网页截图与标注',
  'composerPlus.skill.sheet': '表格清洗助手',
  'composerPlus.skill.upload': '从本地添加技能',
  'composerPlus.skill.manage': '管理技能',
  'composerPlus.connector.feishu': '飞书文档',
  'composerPlus.connector.github': 'GitHub',
  'composerPlus.connector.notion': 'Notion',
  'composerPlus.connector.manage': '管理连接器',
  'composerPlus.search.expert': '搜索专家',
  'composerPlus.search.skill': '搜索技能',
  'composerPlus.search.connector': '搜索连接器',
  'feed.detail.examples': '试试这样用',
  'feed.detail.expertExamples': '专家帮你做',
  'feed.detail.teamExamples': '团队帮你做',
  'feed.detail.version': '版本',
  'feed.detail.chat': '去聊天',
  'feed.detail.previous': '上一页',
  'feed.detail.next': '下一页',
  'feed.detail.page': '第 {n} 页',
  'feed.detail.use': '做同款',
  'feed.detail.previewOnly': '仅供预览',
  'feed.detail.noDescription': '这个灵感还没有简介',
  'feed.detail.demoData': '演示数据',
  'feed.detail.download.idle': '下载',
  'feed.detail.download.busy': '下载中',
  'feed.detail.download.success': '下载成功',
  'feed.more': '更多操作',
  'feed.preview': '查看 {title}',
  'feed.select': '选择 {title}',
  'feed.untitled': '未命名',
  'feed.install': '安装',
  'feed.connect': '连接',
  'feed.favorite': '收藏',
  'feed.favorited': '取消收藏',
  'feed.expert.summon': '召唤',
  'feed.expert.picker': '选择专家 {title}',
  'feed.expert.added': '已添加',
  'feed.expert.tags': '标签',
  'feed.skill.install': '安装 {title}',
  'feed.skill.cancel': '取消安装 {title}',
  'feed.skill.installing': '安装中',
  'feed.skill.installed': '已安装',
  'feed.skill.chat': '使用 {title} 聊天',
  'feed.skill.toggle': '启停技能 {title}',
  'feed.skill.enable': '启用',
  'feed.skill.disable': '关闭',
  'feed.skill.activationUnsupported': '当前技能暂不支持此启停操作',
  'feed.skill.pin': '置顶 {title}',
  'feed.skill.unpin': '取消置顶 {title}',
  'feed.connector.connect': '连接 {title}',
  'feed.connector.cancel': '取消连接 {title}',
  'feed.connector.connecting': '连接中',
  'feed.connector.authorizing': '授权中',
  'feed.connector.connected': '已连接',
  'feed.connector.reconnect': '重新连接 {title}',
  'feed.connector.reauthorize': '重新授权',
  'feed.connector.chat': '与 {title} 聊天',
  'feed.connector.status.saved': '已保存',
  'feed.connector.status.probing': '检测中',
  'feed.connector.status.passed': '检测已通过',
  'feed.connector.status.failed': '检测失败',
};

const ZH_EXAMPLES: LocaleListTable = {
  'composer.examples.assistant': ['帮我写一份方案', '总结这件事的要点', '做一个清晰的结构提纲', '给出下一步建议'],
  'composer.examples.doc': ['写一份产品介绍文档', '起草一份品牌风格的方案说明', '整理一份会议纪要', '写一封客户合作邮件'],
  'composer.examples.data': ['分析最近的销售数据并给出结论', '对比两个季度的关键指标', '找出转化率下降的原因', '用图表总结用户增长趋势'],
  'composer.examples.ppt': ['制作品牌介绍 PPT', '推广一款社交新平台', '分析芯片行业投融资', '解读 AI 人才招聘趋势'],
  'composer.examples.design': ['设计一套品牌视觉识别系统', '制作一张活动宣传海报', '起草一套产品介绍文案', '设计移动端界面风格'],
  'composer.examples.research': ['调研 ai人才招聘趋势并整理结论', '梳理竞品功能与定价差异', '总结行业政策对业务的影响', '研究目标用户的使用场景'],
  'composer.examples.schedule': ['每周一生成一份行业周报', '每天汇总待办并提醒进度', '每月初生成经营数据简报', '定时跟进项目风险清单'],
};

const EN: LocaleTable = {
  'thinking.fail': 'Image failed',
  'thinking.thumb': 'Thumbnail',
  'thinking.generating': 'Generating',
  'thinking.collapse': 'Collapse',
  'thinking.expand': 'Expand',
  'imageGrid.collapse': 'Collapse images',
  'imageGrid.viewAll': 'View all',
  'imageGrid.expand': 'Show {n} more images',
  'imageGrid.image': 'Image {n}',
  'thinking.wait': 'Waiting for the model...',
  'thinking.clock.running': 'Thinking',
  'thinking.clock.done': 'Done',

  'dialog.title': 'Dialog',
  'dialog.close': 'Close',

  'errorCard.retry': 'Retry',
  'errorCard.close': 'Close',

  'toast.region': 'Notifications',
  'toast.close': 'Dismiss notification',

  'search.clear': 'Clear search',

  'fileCard.name': 'file',
  'fileCard.remove': 'Remove attachment',
  'fileCard.download': 'Download file',

  'chatStage.heading': 'Conversation',
  'chatStage.panelTitle': 'Preview',
  'chatStage.openPanel': 'Open artifacts',
  'chatStage.panel': 'Artifacts',
  'chatStage.closePanel': 'Close panel',
  'chatStage.collapse': 'Collapse',
  'chatStage.resize': 'Resize artifacts column',

  'avatar.label': 'MoreAI',

  'composer.aria.root': 'Send a message',
  'composer.aria.mode': 'Mode',
  'composer.aria.message': 'Message',
  'composer.aria.add': 'Add',
  'composer.aria.dismiss': 'Dismiss notice',
  'composer.aria.send': 'Send',
  'composer.project.select': 'Select project',
  'composer.project.default': 'Default',
  'composer.project.create': 'New project',
  'composer.project.empty': 'No projects',
  'composer.attachment.remove': 'Remove attachment',
  'composer.attachment.uploading': 'Uploading',
  'composer.attachment.error': 'Upload failed',
  'composer.sending': 'Sending',
  'composer.blocked': 'Cannot send yet',
  'composer.mention.remove': 'Remove resource',
  'composer.mention.skill': 'Skill',
  'composer.mention.connector': 'Connector',
  'composer.mention.file': 'File',
  'composer.mention.mention': 'Resource',
  'composer.aria.addFiles': 'Add files or tools',
  'composer.aria.sendMessage': 'Send message',
  'composer.placeholder.home': 'Describe the work or question',
  'composer.placeholder.chat': 'What do you want to ask?',
  'composer.upgrade': 'Upgrade',
  'composer.credits': '90 credits left',
  'composer.placeholder.doc': 'What would you like to write? Include the purpose, audience and key points.',
  'composer.placeholder.data': 'What would you like to learn? Describe the question and share your data.',
  'composer.placeholder.ppt': 'Describe your goal to create a clear, well-structured presentation.',
  'composer.placeholder.design': 'Describe your design, style preferences and references.',
  'composer.placeholder.research': 'What would you like to research? Include the scope, timeline and purpose.',
  'composer.placeholder.schedule': 'Describe the task you want to schedule.',
  'composer.mode.assistant': 'Work assistant',
  'composer.mode.doc': 'Write a document',
  'composer.mode.data': 'Analyze data',
  'composer.mode.ppt': 'Make a PPT',
  'composer.mode.design': 'Creative design',
  'composer.mode.research': 'Deep research',
  'composer.mode.schedule': 'Scheduled task',
  'composer.speed.fast': 'Fast',
  'composer.speed.deep': 'Deep',

  'sidebar.expand': 'Expand sidebar',
  'sidebar.org': 'Organization',
  'sidebar.collapse': 'Collapse sidebar',
  'sidebar.nav': 'Main navigation',
  'sidebar.history': 'Chat history',
  'sidebar.recent': 'Recent',
  'sidebar.projects': 'Projects',
  'sidebar.account': 'Account',
  'sidebar.empty': 'Nothing here',
  'toolbar.rename': 'Rename',
  'toolbar.delete': 'Delete',
  'toolbar.renameProject': 'Rename project',
  'toolbar.renameSession': 'Rename conversation',
  'toolbar.deleteProject': 'Delete project',
  'toolbar.deleteSession': 'Delete conversation',
  'toolbar.deleteProjectPrompt': 'Delete this project?',
  'toolbar.deleteSessionPrompt': 'Delete this conversation?',
  'toolbar.cancel': 'Cancel',
  'toolbar.save': 'Save',
  'toolbar.name': 'Name',
  'toolbar.loading': 'Loading…',
  'toolbar.createProject': 'New project',
  'toolbar.more': 'More actions',
  'toolbar.expandMore': 'Show all',
  'toolbar.collapseList': 'Collapse list',
  'toolbar.loadMore': 'Show more',
  'toolbar.plan': 'Plan',
  'toolbar.credits': 'Credits',
  'toolbar.calendar': 'Calendar',

  'composerPlus.upload': 'Upload files',
  'composerPlus.kb': 'Knowledge base',
  'composerPlus.template': 'Inspiration',
  'composerPlus.tools': 'Tools',
  'composerPlus.expert': 'Experts',
  'composerPlus.skill': 'Skills',
  'composerPlus.connector': 'Connectors',
  'composerPlus.manageTools': 'Manage tools',
  'composerPlus.expert.web': 'Web development expert',
  'composerPlus.expert.novel': 'Web novel expert team',
  'composerPlus.expert.paper': 'Paper workflow expert team',
  'composerPlus.expert.ui': 'UI / UX / frontend engineer',
  'composerPlus.expert.trading': 'Trading analysis team',
  'composerPlus.expert.more': 'Browse more experts',
  'composerPlus.skill.slides': 'Full-page text-to-image slides',
  'composerPlus.skill.capture': 'Webpage capture & annotate',
  'composerPlus.skill.sheet': 'Spreadsheet cleanup assistant',
  'composerPlus.skill.upload': 'Upload local skill',
  'composerPlus.skill.manage': 'Manage skills',
  'composerPlus.connector.feishu': 'Feishu Docs',
  'composerPlus.connector.github': 'GitHub',
  'composerPlus.connector.notion': 'Notion',
  'composerPlus.connector.manage': 'Manage connectors',
  'composerPlus.search.expert': 'Search experts…',
  'composerPlus.search.skill': 'Search skills…',
  'composerPlus.search.connector': 'Search connectors…',
  'feed.detail.examples': 'Try these examples',
  'feed.detail.expertExamples': 'What this expert can do',
  'feed.detail.teamExamples': 'What this team can do',
  'feed.detail.version': 'Version',
  'feed.detail.chat': 'Start chat',
  'feed.detail.previous': 'Previous page',
  'feed.detail.next': 'Next page',
  'feed.detail.page': 'Page {n}',
  'feed.detail.use': 'Use template',
  'feed.detail.previewOnly': 'Preview only',
  'feed.detail.noDescription': 'No description yet',
  'feed.detail.demoData': 'Demo data',
  'feed.detail.download.idle': 'Download',
  'feed.detail.download.busy': 'Downloading',
  'feed.detail.download.success': 'Downloaded',
  'feed.more': 'More actions',
  'feed.preview': 'View {title}',
  'feed.select': 'Select {title}',
  'feed.untitled': 'Untitled',
  'feed.install': 'Install',
  'feed.connect': 'Connect',
  'feed.favorite': 'Add to favorites',
  'feed.favorited': 'Remove from favorites',
  'feed.expert.summon': 'Summon',
  'feed.expert.picker': 'Select expert {title}',
  'feed.expert.added': 'Added',
  'feed.expert.tags': 'Tags',
  'feed.skill.install': 'Install {title}',
  'feed.skill.cancel': 'Cancel installing {title}',
  'feed.skill.installing': 'Installing',
  'feed.skill.installed': 'Installed',
  'feed.skill.chat': 'Chat with {title}',
  'feed.skill.toggle': 'Enable or disable skill {title}',
  'feed.skill.enable': 'Enable',
  'feed.skill.disable': 'Disable',
  'feed.skill.activationUnsupported': 'This skill cannot be enabled or disabled right now',
  'feed.skill.pin': 'Pin {title}',
  'feed.skill.unpin': 'Unpin {title}',
  'feed.connector.connect': 'Connect {title}',
  'feed.connector.cancel': 'Cancel connecting {title}',
  'feed.connector.connecting': 'Connecting',
  'feed.connector.authorizing': 'Authorizing',
  'feed.connector.connected': 'Connected',
  'feed.connector.reconnect': 'Reconnect {title}',
  'feed.connector.reauthorize': 'Authorize again',
  'feed.connector.chat': 'Chat with {title}',
  'feed.connector.status.saved': 'Saved',
  'feed.connector.status.probing': 'Checking',
  'feed.connector.status.passed': 'Check passed',
  'feed.connector.status.failed': 'Check failed',
};

const EN_EXAMPLES: LocaleListTable = {
  'composer.examples.assistant': ['Write me a proposal', 'Summarize the key points', 'Make a clear outline', 'Suggest the next step'],
  'composer.examples.doc': ['Introduce a product', 'Draft a brand proposal', 'Write meeting notes', 'Email a client'],
  'composer.examples.data': ['Analyze sales', 'Compare two quarters', 'Explain a drop in conversion', 'Chart user growth'],
  'composer.examples.ppt': ['Introduce a brand', 'Promote a social platform', 'Analyze chip investments', 'Explore AI hiring trends'],
  'composer.examples.design': ['Design a brand identity', 'Make an event poster', 'Draft product copy', 'Design a mobile interface'],
  'composer.examples.research': ['Research AI hiring', 'Compare competitors', 'Review policy changes', 'Study user needs'],
  'composer.examples.schedule': ['Weekly industry report', 'Daily task reminder', 'Monthly business brief', 'Track project risks'],
};

type LocaleListener = () => void;

let current: MaiLocale = 'zh-CN';
const listeners = new Set<LocaleListener>();

export function normalizeLocale(input: string | null | undefined): MaiLocale {
  const raw = String(input ?? '')
    .trim()
    .toLowerCase()
    .replace(/_/g, '-');
  if (raw === 'en' || raw === 'en-us' || raw.startsWith('en-')) return 'en-US';
  if (raw === 'zh' || raw === 'zh-cn' || raw.startsWith('zh-')) return 'zh-CN';
  return 'zh-CN';
}

export function getLocale(): MaiLocale {
  return current;
}

export function setLocale(next: string): MaiLocale {
  const normalized = normalizeLocale(next);
  if (normalized === current) return current;
  current = normalized;
  for (const listener of listeners) listener();
  if (typeof document !== 'undefined') {
    document.dispatchEvent(new CustomEvent('mai-locale', { detail: { locale: current } }));
  }
  return current;
}

export function subscribeLocale(listener: LocaleListener): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

function lookup(table: LocaleTable, key: string): string | undefined {
  const value = table[key];
  if (value == null || value === '') return undefined;
  return value;
}

function fill(text: string, params?: MaiMessageParams): string {
  if (!params) return text;
  return text.replace(/\{(\w+)\}/g, (token, name: string) => {
    const value = params[name];
    return value == null ? token : String(value);
  });
}

/**
 * 取词条。`localeOverride` 为空则用全局语言；传入非法值时归一成 zh-CN，不继承全局。
 */
export function t(key: string, params?: MaiMessageParams, localeOverride?: string | null): string {
  const loc = resolveLocale(localeOverride);
  const text = lookup(loc === 'en-US' ? EN : ZH, key) ?? lookup(ZH, key) ?? key;
  return fill(text, params);
}

function resolveLocale(localeOverride?: string | null): MaiLocale {
  return localeOverride == null || String(localeOverride).trim() === ''
    ? current
    : normalizeLocale(localeOverride);
}

/**
 * 取数组词条（如首页建议词）。`localeOverride` 规则同 `t`；缺词条先回退中文，再回退空数组。
 * 返回副本，调用方修改不会污染内置文案。
 */
export function tList(key: string, localeOverride?: string | null): string[] {
  const loc = resolveLocale(localeOverride);
  const value = (loc === 'en-US' ? EN_EXAMPLES[key] : undefined) ?? ZH_EXAMPLES[key];
  return value ? value.slice() : [];
}

export type MaiI18nBridge = {
  setLocale: typeof setLocale;
  getLocale: typeof getLocale;
  t: typeof t;
  tList: typeof tList;
  subscribe: typeof subscribeLocale;
  normalizeLocale: typeof normalizeLocale;
};

const bridge: MaiI18nBridge = {
  setLocale,
  getLocale,
  t,
  tList,
  subscribe: subscribeLocale,
  normalizeLocale,
};

(globalThis as { __MAI_I18N__?: MaiI18nBridge }).__MAI_I18N__ = bridge;
