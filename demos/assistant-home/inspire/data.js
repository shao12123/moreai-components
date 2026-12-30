/* 灵感社区场景数据：按五大一级 Tab 组织，封面复用 assistant-home inspire 图。 */
(function (global) {
  var assets = new URL("../assets/", document.currentScript.src);
  var reportAssets = new URL("../../../assets/feed-cover-preview/", document.currentScript.src);
  // [id, tab, name, category, description]
  var rows = [
    // 文档写作 (20)
    ["doc-1", "doc", "季度经营复盘工作报告", "work-report", "结构化呈现季度目标达成、核心指标变化与下季改进动作。"],
    ["doc-2", "doc", "年度部门总结与规划", "work-report", "兼顾业绩复盘、团队沉淀与新年度关键战役拆解。"],
    ["doc-3", "doc", "新业务冷启动项目方案", "project-plan", "涵盖背景洞察、MVP 范围、排期里程碑与资源预算。"],
    ["doc-4", "doc", "跨部门协作推进方案", "project-plan", "明确 RACI 职责分工、风险预案与阶段验收标准。"],
    ["doc-5", "doc", "产品评审会议纪要", "meeting-notes", "沉淀核心结论、待办责任人、截止时间与遗留问题。"],
    ["doc-6", "doc", "周例会同步与风险纪要", "meeting-notes", "快速对齐各条线进度、卡点事项与需升级决策项。"],
    ["doc-7", "doc", "大客户合作邀约邮件", "email", "突出合作价值与成功案例，附清晰日程预约入口。"],
    ["doc-8", "doc", "项目进度与延期说明邮件", "email", "透明同步原因、影响范围与补救排期，降低沟通摩擦。"],
    ["doc-9", "doc", "组织架构调整公文通知", "official-notice", "正式严谨的内部公告范式，说明调整背景与生效节点。"],
    ["doc-10", "doc", "节假日值班与安全通知", "official-notice", "条理清晰列明放假安排、应急联系人与值守要求。"],
    ["doc-11", "doc", "企业 AI 办公效率调研报告", "research-report", "结合样本访谈与量化数据，提炼高频痛点与落地建议。"],
    ["doc-12", "doc", "目标客群采购习惯调研", "research-report", "梳理决策链路、关键顾虑与渠道偏好，辅助销售赋能。"],
    ["doc-13", "doc", "年度新品发布会主旨演讲稿", "speech", "围绕故事线与金句节奏展开，强化现场感染力。"],
    ["doc-14", "doc", "行业峰会圆桌分享提纲", "speech", "提炼 3 个核心观点与真实案例，适配 15 分钟深度输出。"],
    ["doc-15", "doc", "核心功能上线产品文案", "product-copy", "提炼用户收益点，覆盖官网首屏、弹窗与社媒短文案。"],
    ["doc-16", "doc", "品牌升级故事与 Slogan 集", "product-copy", "统一品牌语气词库，提供多场景标题与副标题备选。"],
    ["doc-17", "doc", "客户成功案例白皮书", "research-report", "按挑战、方案与量化成效三段式呈现标杆客户实践。"],
    ["doc-18", "doc", "项目立项评审申报书", "project-plan", "聚焦投入产出测算、技术可行性与阶段止损线。"],
    ["doc-19", "doc", "月度业务经营简报", "work-report", "一页纸速览收入、增长、成本与重点异常归因。"],
    ["doc-20", "doc", "活动预热与转化推文文案", "product-copy", "结合利益点、限时机制与行动号召提升报名转化。"],

    // 数据分析 (20)
    ["data-1", "data", "全年营收与 GMV 趋势分析", "trend-analysis", "识别季节波动与增长拐点，拆解核心拉动因子。"],
    ["data-2", "data", "日活与使用时长趋势看板", "trend-analysis", "追踪核心功能上线前后的长期活跃曲线变化。"],
    ["data-3", "data", "多区域渠道业绩对比分析", "comparison-analysis", "横向对比各区转化效率、客单价与投放 ROI。"],
    ["data-4", "data", "A/B 实验核心指标对比", "comparison-analysis", "验证实验组与对照组显著性差异及长尾影响。"],
    ["data-5", "data", "支付成功率突降异常检测", "anomaly-detection", "按渠道、版本与地域快速下钻定位异常波动源头。"],
    ["data-6", "data", "流量与订单异动归因排查", "anomaly-detection", "区分自然波动、活动脉冲与埋点异常，输出排查清单。"],
    ["data-7", "data", "注册到付费全链路漏斗转化", "funnel-conversion", "定位最大流失环节并给出针对性优化优先级。"],
    ["data-8", "data", "活动落地页转化漏斗分析", "funnel-conversion", "逐层衡量曝光、点击、表单提交到成交的转化效率。"],
    ["data-9", "data", "新客次日与 30 日留存分析", "retention-analysis", "按同期群追踪留存衰减曲线，识别高价值激活行为。"],
    ["data-10", "data", "订阅会员续费与流失分析", "retention-analysis", "拆解续费周期节点与流失预警特征。"],
    ["data-11", "data", "品类销售额与毛利结构占比", "structure-ratio", "用帕累托视角识别核心利润来源与长尾品表现。"],
    ["data-12", "data", "预算投入与产出结构分布", "structure-ratio", "对比各业务线资源占比与边际收益贡献。"],
    ["data-13", "data", "功能使用频次与留存相关性", "correlation-analysis", "找到与长期留存强正相关的关键“魔法时刻”动作。"],
    ["data-14", "data", "客单价与复购周期相关性分析", "correlation-analysis", "量化不同价格带用户的复购弹性与生命周期价值。"],
    ["data-15", "data", "下季度营收与现金流趋势预测", "trend-forecast", "基于历史序列与管道转化率给出保守/基准/乐观预测。"],
    ["data-16", "data", "大促峰值流量与产能预测", "trend-forecast", "提前评估流量洪峰与履约瓶颈，支撑资源扩容。"],
    ["data-17", "data", "SaaS 净收入留存（NDR）诊断", "retention-analysis", "拆解增购、降级与流失对净留存的综合贡献。"],
    ["data-18", "data", "营销投放渠道 ROI 对比分析", "comparison-analysis", "统一归因口径，优化下周期预算分配比例。"],
    ["data-19", "data", "用户分层画像与价值占比", "structure-ratio", "基于 RFM 模型划分核心、潜力与沉睡客群。"],
    ["data-20", "data", "客服工单激增异常监控报告", "anomaly-detection", "按问题标签聚类定位版本故障与体验短板。"],

    // PPT 制作 (20，保留 tpl-1 ~ tpl-12 兼容历史链接)
    ["tpl-1", "ppt", "Real Estate All-Hands Update", "funding-proposal", "面向全员的地产经营更新，含关键指标与下季计划。"],
    ["tpl-2", "ppt", "Home Food Café Brand Deck", "brand-work", "咖啡品牌叙事、菜单与空间氛围示意。"],
    ["tpl-3", "ppt", "LICERIA & CO. Autumn 2025 Collection", "brand-work", "10 页时装系列提案：概念、色板、受众、主推与上市计划。"],
    ["tpl-4", "ppt", "Mint & Wave Drink Menu", "go-to-market", "饮品菜单视觉与套餐组合示意。"],
    ["tpl-5", "ppt", "LICERIA & CO. Hotel Deck", "strategy-analysis", "酒店品牌体验与空间叙事提案。"],
    ["tpl-6", "ppt", "Fashion & Beauty Brand Proposal", "funding-proposal", "美妆时尚融资提案结构示意。"],
    ["tpl-7", "ppt", "Q3 Market Work Report", "strategy-analysis", "季度市场工作汇报：洞察、渠道与下一步。"],
    ["tpl-8", "ppt", "Channel Partnership Proposal", "go-to-market", "渠道合作提案与分成示意。"],
    ["tpl-9", "ppt", "Operations Marketing Report", "org-ops", "运营营销周报模板。"],
    ["tpl-10", "ppt", "BRANDING 2026", "brand-work", "年度品牌方向与视觉原则。"],
    ["tpl-11", "ppt", "Customer Trend Report", "strategy-analysis", "用户趋势洞察与机会点。"],
    ["tpl-12", "ppt", "Outdoor AI Agent", "go-to-market", "产品发布与场景演示 deck。"],
    ["tpl-13", "ppt", "Series A Investor Pitch Deck", "funding-proposal", "面向机构投资人的增长故事、市场规模与财务模型页。"],
    ["tpl-14", "ppt", "季度 OKR 复盘与组织协同", "org-ops", "适合团队复盘会的目标对齐、复盘总结与行动项展示。"],
    ["tpl-15", "ppt", "AI 办公效率内训课程课件", "training-teaching", "模块化课程结构：理论框架、案例演练与随堂练习。"],
    ["tpl-16", "ppt", "新员工入职引导培训手册", "training-teaching", "清晰介绍企业文化、协作规范与首周成长路径。"],
    ["tpl-17", "ppt", "公司十周年庆典盛典视觉", "life-celebration", "大气简约的里程碑回顾、颁奖与现场互动页。"],
    ["tpl-18", "ppt", "年度团队团建与旅行回顾", "life-celebration", "多图拼贴与轻快排版，记录团队高光瞬间。"],
    ["tpl-19", "ppt", "企业数字化转型路线图", "org-ops", "梳理现状诊断、三阶段里程碑与治理机制。"],
    ["tpl-20", "ppt", "高校公开课与答辩通用课件", "training-teaching", "清爽学术排版，兼顾目录导航、图表页与参考文献。"],

    // 创意设计 (20)
    ["design-1", "design", "极简科技品牌 VI 视觉规范", "brand-visual", "包含标志应用、色彩系统、字体层级与物料延展示意。"],
    ["design-2", "design", "精品烘焙品牌识别手册", "brand-visual", "温暖手绘风与现代无衬线字体结合的品牌视觉体系。"],
    ["design-3", "design", "Red Brutalist 艺术展览海报", "poster-graphic", "高对比粗野主义网格排版，强化主视觉冲击力。"],
    ["design-4", "design", "春季新品市集主视觉海报", "poster-graphic", "明快撞色与留白节奏，兼顾线上转发与线下印刷。"],
    ["design-5", "design", "小红书爆款图文封面套系", "social-visual", "高点击率标题层级与统一视觉边框，提升账号辨识度。"],
    ["design-6", "design", "公众号头图与活动长图规范", "social-visual", "适配移动端阅读节奏的模块化版式与留白比例。"],
    ["design-7", "design", "AI 协作工作台 UI 设计系统", "ui-ux", "聚焦深浅双色、卡片层次与微交互规范的界面参考。"],
    ["design-8", "design", "移动端健康管理 App 界面", "ui-ux", "轻盈数据卡片与柔和色彩反馈，降低日常记录负担。"],
    ["design-9", "design", "精品冷萃咖啡礼盒包装设计", "product-packaging", "瓶贴、外盒与手提袋一体化刀版和工艺示意。"],
    ["design-10", "design", "自然植物护肤品系列包装", "product-packaging", "低饱和环保纸感与极简成分排版，强化质感表达。"],
    ["design-11", "design", "大促开屏与信息流创意海报", "ad-creative", "聚焦核心卖点与转化按钮，适配多尺寸投放位。"],
    ["design-12", "design", "品牌联名户外大牌广告视觉", "ad-creative", "远距高识别度构图与极简文案记忆点设计。"],
    ["design-13", "design", "年度行业报告数据信息长图", "infographic", "将复杂统计指标转译为一眼可读的图形故事。"],
    ["design-14", "design", "产品架构与工作流可视化图", "infographic", "清晰表达模块关系、数据流向与核心能力分层。"],
    ["design-15", "design", "扁平几何风主题插画套系", "illustration-art", "适用于空态页、引导页与品牌活动主视觉配图。"],
    ["design-16", "design", "复古噪点质感概念艺术画", "illustration-art", "融合颗粒肌理与电影光影，营造独特叙事氛围。"],
    ["design-17", "design", "SaaS 官网首屏与定价页设计", "ui-ux", "强化价值主张、信任背书与套餐对比清晰度。"],
    ["design-18", "design", "咖啡馆菜单与杯套视觉延展", "brand-visual", "覆盖点单屏、桌卡与外带物料的统一视觉体验。"],
    ["design-19", "design", "音乐节演出阵容折页海报", "poster-graphic", "高密度信息分栏排版，兼具趣味性与易读性。"],
    ["design-20", "design", "短视频封面与贴纸视觉组件", "social-visual", "标准化标题字体与强调色块，快速批量产出封面。"],

    // 深度研究 (20)
    ["research-1", "research", "2026 生成式 AI 办公软件行业研究", "industry-research", "梳理市场规模、技术演进、商业化路径与竞争格局。"],
    ["research-2", "research", "新能源汽车出海供应链研究", "industry-research", "深度分析海外政策壁垒、本土化建厂与成本结构。"],
    ["research-3", "research", "具身智能与机器人产业链研究", "industry-research", "拆解上游核心零部件、本体厂商与典型落地场景。"],
    ["research-4", "research", "头部云计算厂商财报与战略拆解", "company-research", "从收入构成、资本开支与 AI 业务增速透视战略转向。"],
    ["research-5", "research", "全球协作软件标杆公司深度复盘", "company-research", "复盘 PLG 增长飞轮、生态开放与企业级向上突破路径。"],
    ["research-6", "research", "消费电子龙头产品矩阵研究", "company-research", "分析软硬协同护城河、渠道利润分配与定价策略。"],
    ["research-7", "research", "AI Agent 桌面工作台竞品分析", "competitor-analysis", "多维度对比交互范式、多模态能力、价格与生态集成。"],
    ["research-8", "research", "企业知识库与文档工具竞品评测", "competitor-analysis", "实测检索准确率、权限模型、协作体验与迁移成本。"],
    ["research-9", "research", "海外效率工具定价与付费墙对比", "competitor-analysis", "拆解免费额度、积分消耗机制与高阶权益设计。"],
    ["research-10", "research", "知识工作者日常高频痛点洞察", "user-insights", "基于深访提炼信息搜集、跨工具切换与复盘表达痛点。"],
    ["research-11", "research", "中小企业数字化采购决策洞察", "user-insights", "刻画老板、IT 与一线团队三类角色的核心诉求差异。"],
    ["research-12", "research", "Z 世代内容消费与工具偏好研究", "user-insights", "总结轻量化、审美驱动与社交分享对产品留存的影响。"],
    ["research-13", "research", "多模态大模型推理成本技术评估", "tech-evaluation", "对比主流模型延迟、吞吐、上下文窗口与单位 Token 成本。"],
    ["research-14", "research", "RAG 与 Agent 记忆架构技术选型", "tech-evaluation", "评估混合检索、重排与长期记忆方案的工程落地复杂度。"],
    ["research-15", "research", "端侧推理与云边协同可行性评估", "tech-evaluation", "从隐私合规、硬件门槛与离线体验维度给出选型建议。"],
    ["research-16", "research", "新业务商业模式与盈亏平衡评估", "business-evaluation", "测算获客成本、毛利结构、回本周期与敏感性区间。"],
    ["research-17", "research", "订阅制与用量计费混合定价评估", "business-evaluation", "对比不同定价结构对转化率、ARPU 与算力成本的影响。"],
    ["research-18", "research", "海外市场本地化进入策略评估", "business-evaluation", "综合市场容量、合规成本、支付渠道与本地竞争烈度。"],
    ["research-19", "research", "医疗 AI 辅助诊断商业化路径研究", "industry-research", "梳理审批进展、医院采购预算与医保支付政策动态。"],
    ["research-20", "research", "B2B 客户流失原因定性定量洞察", "user-insights", "结合访谈与行为日志归纳实施期、使用期与续约期关键断点。"],
  ];

  // 每个示例独立配置封面、配色和两页内容。没有内页时只展示原封面。
  // [封面文件, 底色, 文字, 第二页标题, 三个要点, 第三页标题, 结论]
  var decks = {
    "tpl-1": ["estate","163b52","fff4df","Quarter in review","New listings|Open houses|Signed leases","Next quarter","Focus on waterfront properties."],
    "tpl-2": ["cafe","f7d877","642819","The café menu","House coffee|Sourdough toast|Seasonal pie","Our signature","Fresh bread from the morning bake."],
    "tpl-3": ["autumn","8a302b","fff4df","Autumn palette","Burnt orange|Deep claret|Soft ivory","The silhouette","Long coats over fine knits."],
    "tpl-4": ["mint","b9eed4","124747","Cold drinks","Mint tonic|Lime soda|Iced matcha","House special","Fresh mint, lime and sea salt."],
    "tpl-5": ["hotel","eee5cc","172e2b","Guest experience","Arrival|The courtyard|Garden suites","A quiet retreat","Every room opens onto a garden."],
    "tpl-6": ["beauty","f8c8cb","710735","Launch plan","Product trials|Retail partners|Launch events","First collection","Three shades for everyday wear."],
    "tpl-7": ["market","302982","eefe7e","Channel review","Search|Social media|Partner events","Q4 priority","Convert trial users into customers."],
    "tpl-8": ["partners","fe723d","182e42","Partner journey","Onboarding|Joint campaigns|Shared revenue","Pilot program","Start with two regional partners."],
    "tpl-9": ["operations","ecf1f6","113986","Weekly funnel","Visits|Sign-ups|First purchase","Next experiment","Simplify the checkout form."],
    "tpl-10": ["branding","e2fc39","191919","Visual identity","Wordmark|Type scale|Color system","Design principle","One bold accent per composition."],
    "tpl-11": ["trends","31211d","fbebe7","Buying signals","Search terms|Product reviews|Repeat orders","Customer insight","Shoppers compare lifetime cost."],
    "tpl-12": ["outdoor","194b40","ffdf8f","Trip planning","Trail selection|Weather check|Packing list","Offline mode","Save the route before departure."],
    "tpl-13": ["","10284b","a1ebca","Growth drivers","New accounts|Renewals|Expansion","Use of funds","Build the customer success team."],
    "tpl-14": ["","193439","e4f5c2","目标完成情况","关键结果|跨团队依赖|进度偏差","下季度行动","每周同步跨部门项目的阻塞点"],
    "tpl-15": ["","e1e8ff","273d8f","课程大纲","提炼会议要点|整理表格|撰写周报","随堂练习","从会议记录中提取负责人和截止时间"],
    "tpl-16": ["","ffedcf","6c371f","入职第一周","认识团队|配置工具|熟悉项目","导师见面会","与导师一起确定首月学习目标"],
    "tpl-17": ["","681e2f","ffdda2","十年历程","初创团队|首款产品|走向海外","致敬同行者","为十年员工颁发纪念奖章"],
    "tpl-18": ["","f5df82","244843","旅途剪影","山间徒步|营地午餐|海边日落","共同记忆","每个人分享一张最喜欢的旅途照片"],
    "tpl-19": ["","173850","c2e4fc","转型三阶段","流程梳理|试点验证|全面推广","首个试点","从订单审批开始记录每个环节的耗时"],
    "tpl-20": ["","f5f1e6","243664","研究框架","研究问题|实验方法|结果分析","讨论与展望","扩大样本范围，验证研究结论"]
  };

  // 其他分类也使用本条目的标题、简介和封面配色生成示例内页。
  var palettes = [
    ["b53f29", "fff6df"], ["fff5e4", "a03618"], ["211b16", "f9dfb9"], ["36765c", "fff5dc"],
    ["faf6f1", "244b34"], ["34483e", "fff9ea"], ["263992", "fff5d5"], ["faecd2", "44251b"]
  ];
  var outlines = {
    doc: ["文档结构", "背景与目标|核心内容|后续安排", "内容摘要"],
    data: ["分析步骤", "确定统计口径|比较关键指标|解释变化原因", "分析重点"],
    design: ["设计提案", "视觉主题|色彩与排版|应用场景", "设计思路"],
    research: ["研究路径", "明确研究问题|收集与核实资料|归纳主要发现", "研究重点"]
  };

  // Local HTML presentation samples for the two visual categories. Each cover
  // and its two content slides use the same palette and topic.
  // [cover lines, kicker, paper, ink, accent, outline, second-page heading]
  var briefs = {
    "design-1": ["极简科技品牌|VI 视觉规范", "IDENTITY SYSTEM", "162039", "f2f4ff", "a6fcda", "标志安全区|主辅色与字阶|数字触点示例", "视觉识别系统"],
    "design-2": ["精品烘焙|品牌识别手册", "BAKERY STUDIO", "ffe6b8", "642e21", "e46c3e", "品牌故事|包装字体|门店视觉延展", "品牌体验"],
    "design-3": ["RED|BRUTALIST", "EXHIBITION POSTER", "f13728", "171518", "fff2d6", "标题层级|实验网格|展期信息编排", "艺术展览海报"],
    "design-4": ["春季市集|主视觉海报", "SPRING MARKET", "d2e7ff", "1a4387", "f78244", "主题插画|日期与地点|社交平台适配", "春季活动视觉"],
    "design-5": ["小红书图文|封面套系", "SOCIAL SERIES", "f8b8d0", "4b1743", "fff6cb", "主标题钩子|图文排版|系列封面变化", "封面设计"],
    "design-6": ["公众号头图|与活动长图", "EDITORIAL KIT", "1b554c", "fff6d9", "c6ec74", "首屏信息|长图阅读顺序|报名引导", "移动端阅读"],
    "design-7": ["AI 协作工作台|UI 设计系统", "PRODUCT UI", "e8e5fc", "292667", "6657ed", "色彩与组件|协同编辑状态|键盘与焦点", "工作台设计"],
    "design-8": ["健康管理|移动端体验", "MOBILE HEALTH", "082f37", "ecfff4", "6ae4bf", "每日目标|运动记录|趋势与反馈", "健康管理 App"],
    "research-1": ["生成式 AI|办公软件研究", "AI OFFICE  /  2026", "11234e", "eef2fc", "6499ff", "市场边界|厂商与商业模式|应用趋势", "行业研究框架"],
    "research-2": ["新能源汽车|出海供应链", "EV SUPPLY CHAIN", "daeae8", "143d41", "149e95", "地区政策|关键供应商|本地化成本", "出海路径"],
    "research-3": ["具身智能|机器人产业链", "ROBOTICS", "29292a", "faf0dd", "f58549", "核心零部件|整机与控制|应用场景", "产业链拆解"],
    "research-4": ["云计算厂商|财报与战略", "CLOUD STRATEGY", "e8ebfb", "243571", "687fe4", "营收结构|资本开支|AI 业务投入", "财务分析框架"],
    "research-5": ["全球协作软件|案例复盘", "COLLABORATION", "391f42", "fce6ef", "f49bba", "产品驱动增长|企业客户转化|国际化路径", "增长复盘"],
    "research-6": ["消费电子|产品矩阵研究", "CONSUMER TECH", "f5e8ca", "372c2a", "ce6a38", "硬件组合|软件生态|用户生命周期", "产品矩阵"],
    "research-7": ["AI Agent|桌面竞品分析", "DESKTOP AGENTS", "1b3565", "f0f8fa", "8be2ca", "跨应用任务|权限与隐私|体验与价格", "评测维度"],
    "research-8": ["企业知识库|文档工具评测", "KNOWLEDGE BASE", "ddedd2", "183c32", "559f6a", "检索评测|权限与协作|迁移成本", "选型指南"]
  };

  function briefCover(id, brief) {
    var [title, kicker, paper, ink, accent] = brief;
    var n = Number(id.split("-")[1]);
    var design = id.startsWith("design-");
    var lines = title.split("|");
    var art = "";
    function repeat(count, draw) {
      return Array.from({length: count}, (_, i) => draw(i)).join("");
    }
    if (design) {
      var marks = [
        () => repeat(9, i => '<rect x="-102" y="-102" width="204" height="204" rx="32" fill="none" stroke-width="4" transform="rotate('+ i*7 +')"/>'),
        () => repeat(6, i => '<ellipse cy="-64" rx="42" ry="74" transform="rotate('+ i*60 +')"/>') + '<circle r="48" fill="#'+ink+'"/>',
        () => repeat(16, i => '<rect x="-13" y="-150" width="26" height="105" transform="rotate('+i*22.5+')"/>'),
        () => repeat(11, i => '<ellipse cy="-78" rx="26" ry="61" transform="rotate('+i*360/11+')"/>') + '<circle r="38" fill="#'+ink+'"/>',
        () => repeat(3, i => '<g transform="translate('+ (i-1)*37 +' 0) rotate('+ (i-1)*14 +')"><rect x="-78" y="-103" width="156" height="206" rx="14" stroke="#'+ink+'" stroke-width="4"/><circle r="48" cy="-25" fill="#'+paper+'"/><path d="M-54 55h108M-54 73h68" stroke="#'+ink+'" stroke-width="6"/></g>'),
        () => repeat(9, i => '<path d="M-130 '+(i*24-98)+'q65 -92 130 0t130 0" fill="none" stroke-width="12"/>'),
        () => repeat(9, i => '<rect x="'+(i%3*80-116)+'" y="'+(Math.floor(i/3)*80-116)+'" width="72" height="72" rx="'+(i%3*14+6)+'" opacity="'+(1-i*.08)+'"/>'),
        () => repeat(3, i => '<circle fill="none" r="'+(112-i*30)+'" stroke-width="21" stroke-linecap="round" stroke-dasharray="'+(530-i*181)+' 800" transform="rotate('+(-90+i*32)+')"/>')
      ];
      art = marks[n-1]();
    } else {
      var grid = repeat(7, i => '<path d="M-126 '+(i*42-126)+'h252 M'+(i*42-126)+' -126v252"/>');
      var charts = [
        () => repeat(14, i => '<ellipse rx="126" ry="52" transform="rotate('+i*13+')"/>'),
        () => '<path d="M-115 68L-62 -76 32 55 107 -85 -115 68M-62 -76L107 -85 32 55Z"/>'+[[-115,68],[-62,-76],[32,55],[107,-85]].map(([x,y])=>'<circle cx="'+x+'" cy="'+y+'" r="13" fill="#'+accent+'"/>').join(''),
        () => repeat(6, i => '<rect x="-75" y="-75" width="150" height="150" transform="translate(0 '+(i*20-50)+') scale(1 .58) rotate(45)" fill="#'+paper+'"/>'),
        () => repeat(7, i => '<path d="M'+(i*36-108)+' 112v-'+[60,92,78,142,119,186,225][i]+'" stroke-width="24"/>'),
        () => repeat(5, i => '<circle r="74" transform="rotate('+i*72+') translate(0 -50)"/>'),
        () => repeat(16, i => '<rect width="51" height="51" x="'+(i%4*60-115)+'" y="'+(Math.floor(i/4)*60-115)+'" fill="#'+accent+'" fill-opacity="'+((i*7%16+1)/17)+'"/>'),
        () => repeat(4, i => '<path d="M-122 '+(i*46-18)+'L-43 '+(i*27-72)+' 40 '+(i*20-30)+' 122 '+(i*46-110)+'" stroke-width="9"/>'),
        () => repeat(5, i => '<path d="M-112 -104h224v132L0 86 -112 28Z" fill="#'+paper+'" transform="translate(0 '+(i*20-39)+') scale('+(1-i*.1)+')"/>')
      ];
      art = '<g opacity=".28" stroke-width="1">'+grid+'</g>'+charts[n-1]();
    }
    var svg = '<svg xmlns="http://www.w3.org/2000/svg" width="640" height="360" viewBox="0 0 640 360">'+
      '<rect width="640" height="360" fill="#'+paper+'"/><g transform="translate(475 180)" stroke="#'+accent+'" stroke-width="3" fill="'+(design?'#'+accent:'none')+'">'+art+'</g>'+
      '<g font-family="Arial, PingFang SC, sans-serif" fill="#'+ink+'"><text x="32" y="46" font-size="15" letter-spacing="2">'+kicker+'</text>'+
      '<text x="30" y="166" font-size="44" font-weight="700">'+lines[0]+'<tspan x="30" dy="54">'+lines[1]+'</tspan></text>'+
      '<path d="M32 294h245" stroke="#'+ink+'"/><text x="32" y="323" font-size="14">'+(design?'DESIGN':'RESEARCH')+'   /   0'+n+'</text></g></svg>';
    return 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
  }

  function deckPages(id, name, deck, image) {
    var [file, paper, ink, section, points, focus, takeaway] = deck;
    function text(x, y, size, value) {
      var safe = value.replace(/&/g, "&amp;").replace(/</g, "&lt;");
      return '<text x="' + x + '" y="' + y + '" font-size="' + size + '">' + safe + '</text>';
    }
    function page(number, content) {
      var svg = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 360" width="640" height="360">' +
        '<rect width="640" height="360" fill="#' + paper + '"/>' +
        '<g fill="#' + ink + '" font-family="Arial, PingFang SC, sans-serif">' +
        text(32, 35, 13, name) + text(562, 35, 13, '0' + number + ' / 03') +
        '<path d="M32 50H608" stroke="#' + ink + '" opacity=".45"/>' +
        content + '</g></svg>';
      return "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svg);
    }
    var cover = image;
    if (file) cover = new URL("previews/" + file + ".svg", assets).href;
    if (!cover) cover = page(1, '<circle cx="584" cy="318" r="168" opacity=".14"/>' +
        text(32, 190, 36, name) + text(34, 245, 15, "PRESENTATION   /   " + id.slice(4)));
    var rows = points.split("|").map(function (point, index) {
      var y = 170 + index * 48;
      return text(34, y, 15, "0" + (index + 1)) + text(96, y, 24, point);
    }).join("");
    var lines = image ? takeaway.match(/.{1,22}/gu) : [takeaway];
    var summary = lines.map(function (line, i) {
      return text(32, 210 + i * 32, 23, line);
    }).join("");
    return [cover, page(2, text(32, 112, 38, section) + rows),
      page(3, '<circle cx="540" cy="82" r="126" opacity=".13"/>' +
        text(32, 150, 38, focus) + summary)];
  }

  // 仅在浏览器尚无收藏记录时使用，覆盖五类筛选。
  // 首页最后四张只有本地封面。保留各自的标识，收藏时可从社区找回。
  var homeOnly = [
    ["field", "Field Notes", "BOTANICAL / VOL. 01"],
    ["studio", "Studio Portfolio", "DESIGN PORTFOLIO"],
    ["city", "City Guide", "WEEKEND WALKS"],
    ["review", "Annual Review", "YEAR IN NUMBERS"],
  ].map(function ([file, name, description]) {
    var cover = new URL("previews/" + file + ".svg", assets).href;
    return { id: "home-" + file, tab: "ppt", name, description, cover, previews: [cover], homeOnly: true };
  });
  var sampleFavorites = new Set(["doc-1", "doc-2", "data-7", "tpl-1", "design-1", "design-2", "research-7", "research-8"]);
  global.INSPIRE_TEMPLATES = rows.map(function (row, i) {
    var deck = decks[row[0]];
    var index = i % palettes.length;
    var image;
    var brief = briefs[row[0]];
    if (brief) {
      image = briefCover(row[0], brief);
      deck = [null, brief[2], brief[3], brief[6], brief[5], outlines[row[1]][2], row[4]];
    } else if (!deck) {
      image = new URL("inspire-" + (index + 1) + ".png", assets).href;
      if (outlines[row[1]]) deck = [null, ...palettes[index], ...outlines[row[1]], row[4]];
    }
    var pages = deck ? deckPages(row[0], row[2], deck, image) : [image];
    if (row[0] === 'data-1') pages = [new URL('data-report.svg', reportAssets).href];
    if (row[0] === 'doc-1') pages = [new URL('document-report.svg', reportAssets).href];
    return {
      id: row[0],
      tab: row[1],
      favorited: sampleFavorites.has(row[0]),
      name: row[2],
      category: row[3],
      description: row[4],
      cover: pages[0],
      previews: pages,
    };
  }).concat(homeOnly);
})(typeof window !== "undefined" ? window : this);
