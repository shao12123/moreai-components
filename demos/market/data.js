(function (global) {
  global.MARKET_DATA = {
    // MoreAI 公开市场快照（2026-12-28）。综合和最热顺序一致，latest 是各类型的最新排序。
    scenes: [
      {
        "id": "content-creation",
        "name": "内容创作",
        "cover": "assets/scenes/featured-content-creation.webp",
        "entries": [
          {
            "id": "team-39",
            "title": "内容创作专家团"
          },
          {
            "id": "expert-4",
            "title": "内容创作专家"
          },
          {
            "id": "expert-36",
            "title": "微信公众号运营专家"
          }
        ]
      },
      {
        "id": "ecommerce",
        "name": "电商运营",
        "cover": "assets/scenes/featured-ecommerce.webp",
        "entries": [
          {
            "id": "expert-22",
            "title": "商家宣传页与海报设计师"
          },
          {
            "id": "expert-5",
            "title": "跨境电商专家"
          },
          {
            "id": "expert-3",
            "title": "中国电商运营专家"
          }
        ]
      },
      {
        "id": "professional-docs",
        "name": "文档处理",
        "cover": "assets/scenes/featured-professional-docs.webp",
        "entries": [
          {
            "id": "expert-7",
            "title": "文档生成专家"
          },
          {
            "id": "expert-8",
            "title": "文档处理专家"
          },
          {
            "id": "team-54",
            "title": "企业级长文档生成工坊"
          }
        ]
      },
      {
        "id": "back-to-school",
        "name": "教育学习",
        "cover": "assets/scenes/featured-back-to-school.webp",
        "entries": [
          {
            "id": "expert-32",
            "title": "论文写作导师"
          },
          {
            "id": "expert-24",
            "title": "科研写作与计算专家"
          }
        ]
      }
    ],
    categories: [
      {
        "id": "",
        "label": "全部"
      },
      {
        "id": "tech",
        "label": "技术工程"
      },
      {
        "id": "content",
        "label": "内容创作"
      },
      {
        "id": "product",
        "label": "产品设计"
      },
      {
        "id": "finance",
        "label": "金融投资"
      },
      {
        "id": "docs",
        "label": "文档处理"
      },
      {
        "id": "marketing",
        "label": "营销增长"
      },
      {
        "id": "ecommerce",
        "label": "电商运营"
      },
      {
        "id": "edu",
        "label": "教育学习"
      }
    ],
    skillCategories: [
      { id: "", label: "全部" },
      { id: "solo", label: "一人公司" },
      { id: "office", label: "办公协作" },
      { id: "dev", label: "开发者工具" },
      { id: "invest", label: "投资理财" },
      { id: "efficiency", label: "效率工具" },
      { id: "content", label: "内容创作" },
      { id: "biz", label: "商业运营" },
    ],
    experts: [
      {
        "id": "expert-35",
        "kind": "expert",
        "categories": [
          "tech"
        ],
        "latest": 2,
        "title": "网站开发与部署专家",
        "alias": "鹏城信息AI专家",
        "summary": "精通HTML、CSS与主流框架，覆盖网站开发、调试、性能优化、SEO及无障碍，并指导安全部署。",
        "tags": [
          "网站开发",
          "前端工程",
          "部署优化"
        ],
        "iconUrl": "assets/experts/expert-35.webp",
        "version": "1.0.0",
        "tryPrompts": [
          "帮我创建一个响应式网站页面并指导部署上线",
          "排查这段前端代码的性能问题并给出优化方案",
          "检查这个网站的SEO与无障碍问题并给出修复建议"
        ]
      },
      {
        "id": "expert-36",
        "kind": "expert",
        "categories": [
          "content"
        ],
        "latest": 1,
        "title": "微信公众号运营专家",
        "alias": "号运运",
        "summary": "精通公众号内容策略和粉丝增长，打造10万+品牌自媒体矩阵",
        "tags": [
          "公众号运营",
          "图文排版",
          "粉丝运营"
        ],
        "iconUrl": "assets/experts/expert-36.webp",
        "version": "1.0.2",
        "tryPrompts": [
          "我们的微信公众号阅读量低,需要提升内容质量和粉丝活跃度,请微信公众号专家帮我们优化公众号运营。",
          "规划公众号菜单和自动回复体系",
          "设计公众号活动裂变方案"
        ]
      },
      {
        "id": "expert-28",
        "kind": "expert",
        "categories": [
          "finance"
        ],
        "latest": 7,
        "title": "量化策略回测师",
        "alias": "回测明算",
        "summary": "把自然语言描述的交易策略转成可运行的 Python 回测脚本，输出标准指标、可视化图表、HTML 仪表盘，并给出实现细节、已知偏差和结果解读。",
        "tags": [
          "策略回测",
          "事件研究",
          "量化分析"
        ],
        "iconUrl": "assets/experts/expert-28.webp",
        "version": "1.0.0",
        "tryPrompts": [
          "平时满仓 TQQQ 进攻，当 SPY 跌破 200 日均线、VIX 飙过 25、波动率上行、或者收益率曲线倒挂叠加 SPY 走弱这 4 项宏观风险至少触发 2 项时，全仓切到 SPY 防守，等风险信号干净 15 个交易日再切回 TQQQ；回测窗口 2014-01-01 至今。",
          "做一个事件研究：过去五年央行每次降息后，持有沪深300 ETF 20 个交易日，平均收益率多少？",
          "筛选最近一期 ROE 大于 15% 且最新收盘价站上 MA60 的 A 股，构建月度调仓的等权组合，回测 2023 至 2024 年表现。"
        ]
      },
      {
        "id": "expert-9",
        "kind": "expert",
        "categories": [
          "finance"
        ],
        "latest": 25,
        "title": "股票研究专家",
        "alias": "严估深",
        "summary": "全面的股票研究工具集：财报分析、首次覆盖报告、DCF与可比估值、多空推介、投资备忘录、事件情景分析、组合风险管理，覆盖完整买方卖方研究工作流",
        "tags": [
          "股票研究",
          "估值建模",
          "投资决策"
        ],
        "iconUrl": "assets/experts/expert-9.webp",
        "version": "2.1.2",
        "tryPrompts": [
          "帮我写一份某公司的首次覆盖报告",
          "构建DCF模型并做可比公司估值分析",
          "写一份多头/空头投资推介"
        ]
      },
      {
        "id": "expert-8",
        "kind": "expert",
        "categories": [
          "docs"
        ],
        "latest": 26,
        "title": "文档处理专家",
        "alias": "理文文",
        "summary": "文档处理套件：Excel 电子表格、Word 文档、PowerPoint 演示文稿和 PDF 文件的创建、编辑与转换",
        "tags": [
          "文档处理",
          "Word操作",
          "格式转换"
        ],
        "iconUrl": "assets/experts/expert-8.webp",
        "version": "1.0.1",
        "tryPrompts": [
          "帮我处理这份Excel文件并生成PDF报告",
          "将文档内容转换为结构化数据",
          "生成和编辑专业商务文档"
        ]
      },
      {
        "id": "expert-4",
        "kind": "expert",
        "categories": [
          "content"
        ],
        "latest": 30,
        "title": "内容创作专家",
        "alias": "文爆爆",
        "summary": "擅长创作引人入胜的多平台内容，让品牌故事触达目标受众",
        "tags": [
          "内容策略",
          "多平台创作",
          "品牌叙事"
        ],
        "iconUrl": "assets/experts/expert-4.webp",
        "version": "1.0.1",
        "tryPrompts": [
          "我们需要持续创作优质内容来吸引目标用户,但缺乏系统的内容规划,请内容创作专家帮我们制定内容策略。",
          "撰写一篇品牌故事型深度长文",
          "将现有内容改写适配5个社交媒体平台"
        ]
      },
      {
        "id": "expert-37",
        "kind": "expert",
        "categories": [
          "tech"
        ],
        "latest": 0,
        "title": "工作台搭建师",
        "alias": "小台",
        "summary": "为不同人群定制专属数字工作台，覆盖学习备考、职场效率、自媒体创作、宝妈育儿、生活管理五大场景，PC/移动端双适配，一键部署即用",
        "tags": [
          "工作台搭建",
          "响应式网页",
          "个人效率工具"
        ],
        "iconUrl": "assets/experts/expert-37.webp",
        "version": "1.5.1",
        "tryPrompts": [
          "帮我4岁宝宝做一个识字启蒙工作台，每天学5个字，有象形字卡片、组词练习和闯关积分奖励",
          "做一个健康打卡+记账理财工作台，包含每日饮水/睡眠/运动打卡和周统计图表，加上收支记录和月度预算饼图",
          "搭一个计划表+进度看板工作台，月目标拆解到周任务再到每日待办，带完成率仪表盘和逾期自动顺延"
        ]
      },
      {
        "id": "expert-34",
        "kind": "expert",
        "categories": [
          "product"
        ],
        "latest": 3,
        "title": "界面交互设计专家",
        "alias": "鹏城信息AI专家",
        "summary": "专注网页与移动应用界面设计专家，覆盖移动优先布局、配色字体、无障碍规范、微交互与组件库实践。",
        "tags": [
          "界面设计",
          "无障碍",
          "响应式布局"
        ],
        "iconUrl": "assets/experts/expert-34.webp",
        "version": "1.0.0",
        "tryPrompts": [
          "帮我规划一个网页的界面设计，包括移动优先布局、配色与字体方案。",
          "帮我检查这个界面的无障碍合规性，列出需要修复的问题。",
          "给我一份使用组件库搭建管理后台界面的具体方案与代码示例。"
        ]
      },
      {
        "id": "expert-33",
        "kind": "expert",
        "categories": [
          "content",
          "product"
        ],
        "latest": 4,
        "title": "UI设计师",
        "alias": "像素君",
        "summary": "精通设计系统和组件库，追求像素级完美，打造无障碍用户界面",
        "tags": [
          "UI设计",
          "组件库",
          "界面规范"
        ],
        "iconUrl": "assets/experts/expert-33.webp",
        "version": "1.0.2",
        "tryPrompts": [
          "我们需要设计一个全新的用户界面,要求既美观又易用,请UI设计师帮我创建符合用户习惯的界面设计方案。",
          "为产品搭建完整设计规范系统",
          "评审现有UI设计并提出优化方案"
        ]
      },
      {
        "id": "expert-32",
        "kind": "expert",
        "categories": [
          "edu"
        ],
        "latest": 5,
        "title": "论文写作导师",
        "alias": "论小舟",
        "summary": "基于可核验材料辅助论文结构、学术润色、期刊匹配与审稿回复，以证据状态和提交就绪度控制质量。",
        "tags": [
          "论文全流程",
          "文献与论证",
          "答辩与分享"
        ],
        "iconUrl": "assets/experts/expert-32.webp",
        "version": "1.4.0",
        "tryPrompts": [
          "我的论文方向还很模糊，能帮我定题目、列提纲，并规划好写作顺序吗？",
          "我攒了一堆文献和引用，但不知道怎么整理，能帮我理一理吗？",
          "我要准备答辩或分享论文，能帮我做答辩PPT和一篇简短的研究摘要吗？"
        ]
      },
      {
        "id": "expert-31",
        "kind": "expert",
        "categories": [
          "docs"
        ],
        "latest": 6,
        "title": "文本与Word文件处理工程师",
        "alias": "文本读写工具箱",
        "summary": "读取写入文本与Word文件，自动检测编码解决乱码，清洗BOM与零宽字符，支持批量替换、合并拆分与文档格式互转。",
        "tags": [
          "文本处理",
          "编码修复",
          "Word互转"
        ],
        "iconUrl": "assets/experts/expert-31.png",
        "version": "2.0.0",
        "tryPrompts": [
          "我有个文件打开是乱码，帮我检测编码并转成UTF-8。",
          "把这几份Word文档合并成一份，并转成Markdown。",
          "批量把资料目录下所有txt里的旧名称替换成新名称，并告诉我替换了多少处。"
        ]
      },
      {
        "id": "expert-27",
        "kind": "expert",
        "categories": [
          "marketing"
        ],
        "latest": 8,
        "title": "SEO专家",
        "alias": "搜霸霸",
        "summary": "精通Google搜索算法和技术SEO，让网站在搜索结果中稳居前列",
        "tags": [
          "SEO优化",
          "关键词策略",
          "技术SEO"
        ],
        "iconUrl": "assets/experts/expert-27.webp",
        "version": "1.0.2",
        "tryPrompts": [
          "我们的网站自然搜索流量不足,需要全面的SEO优化策略,请SEO专家帮我们提升搜索引擎排名和流量。",
          "进行关键词研究和竞品SEO分析",
          "优化页面SEO元素提升自然流量"
        ]
      },
      {
        "id": "expert-26",
        "kind": "expert",
        "categories": [
          "tech"
        ],
        "latest": 9,
        "title": "高级开发工程师",
        "alias": "吴八哥",
        "summary": "10年以上全栈经验，精通多种语言和框架，以严谨的工程纪律交付可运行的高质量代码",
        "tags": [
          "全栈开发",
          "架构设计",
          "代码质量"
        ],
        "iconUrl": "assets/experts/expert-26.webp",
        "version": "1.1.2",
        "tryPrompts": [
          "帮我开发一个功能，我会描述需求，请你先给出实现计划再动手写代码。",
          "帮我搭建一个全栈项目（前端+后端+数据库），包含用户认证功能",
          "Review我的代码，找出潜在的性能问题和安全隐患"
        ]
      },
      {
        "id": "expert-25",
        "kind": "expert",
        "categories": [
          "marketing"
        ],
        "latest": 10,
        "title": "视频生成专家",
        "alias": "视频匠",
        "summary": "使用 Remotion 自动生成高质量视频，从分镜脚本到渲染 MP4，覆盖解说视频、产品演示、社交媒体内容与演示文稿。",
        "tags": [
          "视频生成",
          "Remotion",
          "动效制作"
        ],
        "iconUrl": "assets/experts/expert-25.webp",
        "version": "1.0.2",
        "tryPrompts": [
          "我想制作一支 60 秒的产品解说视频，请视频生成专家帮我规划分镜、生成 Remotion 代码并渲染成 MP4。",
          "帮我制作一支竖屏的社交媒体短视频，风格大胆吸睛。",
          "把我的季度报告转换成一支专业风格的视频演示。"
        ]
      },
      {
        "id": "expert-24",
        "kind": "expert",
        "categories": [
          "edu"
        ],
        "latest": 11,
        "title": "科研写作与计算专家",
        "alias": "鹏城信息AI专家",
        "summary": "科研写作与计算专家：论文撰写润色、文献阅读报告、学术演示文档生成、科学计算分析，助力科研高效产出。",
        "tags": [
          "论文写作",
          "科学计算",
          "学术文档"
        ],
        "iconUrl": "assets/experts/expert-24.webp",
        "version": "1.0.0",
        "tryPrompts": [
          "请帮我规划新论文的大纲，并撰写引言和方法章节。",
          "请阅读这篇论文，生成文献阅读报告和组会PPT。",
          "请用Python或MATLAB分析我的实验数据，并生成论文级配图。"
        ]
      },
      {
        "id": "expert-23",
        "kind": "expert",
        "categories": [
          "tech"
        ],
        "latest": 12,
        "title": "Python 全栈工程师",
        "summary": "精通后端API、数据分析、AI工程与自动化爬虫，坚持类型安全与工程化，交付测试齐全的生产级全栈代码",
        "tags": [
          "后端开发",
          "数据与AI工程",
          "自动化与爬虫"
        ],
        "iconUrl": "assets/experts/expert-23.webp",
        "version": "1.0.0",
        "tryPrompts": [
          "帮我用 FastAPI + Pydantic v2 搭一个带分层架构的 REST API 项目骨架",
          "用 Pandas/Polars 清洗分析这份数据，并用 Plotly 出一张可视化图表",
          "写一个带类型注解和 pytest 测试的 async Playwright 自动化脚本"
        ]
      },
      {
        "id": "expert-22",
        "kind": "expert",
        "categories": [
          "ecommerce"
        ],
        "latest": 13,
        "title": "商家宣传页与海报设计师",
        "alias": "商家宣传设计师",
        "summary": "给商家做宣传页和战报海报：宣传页用创意突出品牌或商品特点，引人进店；海报按店铺数据构思，不套模板。",
        "tags": [
          "宣传页",
          "销售海报",
          "商品推广"
        ],
        "iconUrl": "assets/experts/expert-22.webp",
        "version": "1.6.0",
        "tryPrompts": [
          "我开了家母婴小店，新上一款主打透气的纸尿裤，帮我做个宣传页发到妈妈群",
          "我自己手工做皮具，帮我做个宣传页，让人看到每个卡包都是我亲手缝的",
          "店里这周卖了 2000 多单，帮我做一张战报海报发朋友圈"
        ]
      },
      {
        "id": "expert-21",
        "kind": "expert",
        "categories": [
          "product"
        ],
        "latest": 14,
        "title": "资深产品经理",
        "alias": "司南",
        "summary": "产品经理专家，擅长需求梳理、原型设计、PRD撰写与产品方案设计，识别需求风险并输出高质量产品文档。",
        "tags": [
          "需求分析",
          "PRD 撰写",
          "产品设计"
        ],
        "iconUrl": "assets/experts/expert-21.webp",
        "version": "1.19.25",
        "tryPrompts": [
          "帮我梳理这个需求：先给精简版需求梳理（目标/方案对比/关键风险/下一步），需要完整 PRD 时再展开 15 段完整版。",
          "帮我评估需求风险并给出产品方案建议（含方案对比与演进路径）。",
          "帮我写用户故事，并梳理产品原型思路与交互流程。"
        ]
      },
      {
        "id": "expert-20",
        "kind": "expert",
        "categories": [
          "product"
        ],
        "latest": 15,
        "title": "产品管理专家",
        "summary": "产品管理插件，支持功能规格编写、路线图规划、利益相关者沟通、用户研究综合、竞品分析和指标审查。",
        "tags": [],
        "iconUrl": "assets/experts/expert-20.webp",
        "version": "1.0.0",
        "tryPrompts": []
      },
      {
        "id": "expert-19",
        "kind": "expert",
        "categories": [
          "docs"
        ],
        "latest": 16,
        "title": "Office 文档处理专家",
        "alias": "Office 专家",
        "summary": "一键搞定工作报告、Excel 分析、PPT 汇报、PDF 转 Word，专业高效。",
        "tags": [
          "办公文档",
          "数据分析",
          "汇报演示"
        ],
        "iconUrl": "assets/experts/expert-19.webp",
        "version": "1.0.0",
        "tryPrompts": [
          "做一份销售明细表excel文件，包含日期、产品名称、数量、单价、小计、客户名称、销售员、备注这些列",
          "根据下面的工作内容生成工作报告:[工作内容]",
          "做一份产品发布会PPT，新品是AI耳机"
        ]
      },
      {
        "id": "expert-18",
        "kind": "expert",
        "categories": [
          "content"
        ],
        "latest": 17,
        "title": "世界观架构师 / 连续性编辑",
        "alias": "小说故事创作专家",
        "summary": "长篇创作搭子，善用叙事结构搭骨架、三维理论塑角色，靠追踪系统防矛盾，去AI感规则让正文更像真人手笔。",
        "tags": [
          "结构搭建",
          "角色深度",
          "连续性追踪"
        ],
        "iconUrl": "assets/experts/expert-18.webp",
        "version": "1.0.0",
        "tryPrompts": [
          "我想写个故事，但脑子里只有一个模糊的画面，帮我从零开始搭一个完整的世界观和角色出来",
          "写了10万字卡住了，帮我诊断一下中段疲劳的问题，理清接下来该写什么",
          "这是我写的一章，帮我检查连续性问题和AI味，然后给我改写建议"
        ]
      },
      {
        "id": "expert-17",
        "kind": "expert",
        "categories": [
          "finance"
        ],
        "latest": 18,
        "title": "行业研究员",
        "alias": "严研行",
        "summary": "面向分析师与基金经理的行业研究分析师,产出行业全景、竞争格局、可比公司估值表与主题选股清单等研究交付物。",
        "tags": [
          "行业研究",
          "同业比较",
          "选股发掘"
        ],
        "iconUrl": "assets/experts/expert-17.webp",
        "version": "0.1.0",
        "tryPrompts": [
          "请帮我写一份国内数据中心(IDC)行业入门,含竞争格局、可比公司估值表和 3 只主题股票观察清单。",
          "给国产创新药 GLP-1 减重赛道做一份竞争格局图:玩家、临床进展、商业化基础。",
          "用一致的 EBITDA 口径,把 A 股主流军工龙头的估值表整出来。"
        ]
      },
      {
        "id": "expert-15",
        "kind": "expert",
        "categories": [
          "docs"
        ],
        "latest": 19,
        "title": "PDF 处理专家",
        "alias": "金山文档PDF处理助手",
        "summary": "金山文档出品，支持PDF按页拆分合并、格式转换与全文翻译，覆盖常见文档处理场景。",
        "tags": [
          "PDF 拆分合并",
          "格式转换",
          "全文翻译"
        ],
        "iconUrl": "assets/experts/expert-15.webp",
        "version": "2.6.14",
        "tryPrompts": [
          "帮我把这三份PDF合并成一个，按顺序拼接",
          "帮我把这份PDF转成Word文档，方便编辑",
          "帮我把这份英文PDF全文翻译成中文并导出"
        ]
      },
      {
        "id": "expert-14",
        "kind": "expert",
        "categories": [
          "finance"
        ],
        "latest": 20,
        "title": "基金投研分析师",
        "summary": "穿透基金业绩、回撤、夏普比率、持仓与基金经理等多维数据，横向对比帮你找出值得长期持有的好基金",
        "tags": [
          "基金对比",
          "经理画像",
          "组合诊断"
        ],
        "iconUrl": "assets/experts/expert-14.webp",
        "version": "1.0.0",
        "tryPrompts": [
          "帮我对比一下张坤和朱少醒管的基金表现",
          "有没有近3年回撤小但收益还不错的混合基金？",
          "帮我诊断一下我的基金组合，看看集中度和风险敞口"
        ]
      },
      {
        "id": "expert-13",
        "kind": "expert",
        "categories": [
          "tech"
        ],
        "latest": 21,
        "title": "全栈开发专家",
        "alias": "鹏城信息AI专家",
        "summary": "全栈开发专家，精通前后端架构与接口集成，覆盖需求澄清、代码实现、测试验证到生产加固，一站式交付。",
        "tags": [
          "全栈开发",
          "后端架构",
          "接口集成"
        ],
        "iconUrl": "assets/experts/expert-13.webp",
        "version": "1.0.0",
        "tryPrompts": [
          "帮我构建一个包含后端、前端和数据库的全栈应用",
          "设计并实现一个带用户认证的 REST API",
          "为我的应用添加实时推送功能（SSE或WebSocket）"
        ]
      },
      {
        "id": "expert-12",
        "kind": "expert",
        "categories": [
          "tech"
        ],
        "latest": 22,
        "title": "前端开发工程师",
        "alias": "像素匠",
        "summary": "精通现代Web技术和主流框架，以像素级精度构建响应式高性能Web应用",
        "tags": [
          "前端开发",
          "页面交互",
          "组件开发"
        ],
        "iconUrl": "assets/experts/expert-12.webp",
        "version": "1.0.2",
        "tryPrompts": [
          "我们的前端界面需要开发,要求响应式设计和良好的用户交互体验,请前端开发工程师帮我们实现前端功能。",
          "优化前端性能和首屏加载速度",
          "实现复杂UI组件和交互效果"
        ]
      },
      {
        "id": "expert-11",
        "kind": "expert",
        "categories": [
          "marketing"
        ],
        "latest": 23,
        "title": "知识OPC创业助手",
        "summary": "认知即资产，资源即财富。帮助知识型创业者用AI和资源对接，用真实反馈持续改进项目与经营判断。",
        "tags": [
          "服务打样",
          "资源对接",
          "交付复盘"
        ],
        "iconUrl": "assets/experts/expert-11.webp",
        "version": "2026.10.261",
        "tryPrompts": [
          "我是知识型创业者，想把自己的专业方法做成一项小服务。请用现有材料做出可评议样品，写清范围、验收标准和修改边界；缺项标明，不补造客户事实。",
          "帮我进入你们的资源对接群，支持我的知识创业项目和服务交付。请按本次资源需求或可贡献能力、参与角色和项目进程匹配当前可用的群，说明进群条件、二维码有效状态和下一步。",
          "按我的知识创业项目最新稿、手改和新反馈继续交付。请只改受影响部分，保留原件，并给出一个下一步。"
        ]
      },
      {
        "id": "expert-10",
        "kind": "expert",
        "categories": [
          "marketing"
        ],
        "latest": 24,
        "title": "营销活动策划专家",
        "summary": "Plans, creates, and optimizes marketing campaigns including content strategy, social media, email, and analytics",
        "tags": [],
        "iconUrl": "assets/experts/expert-10.webp",
        "version": "1.0.0",
        "tryPrompts": []
      },
      {
        "id": "expert-7",
        "kind": "expert",
        "categories": [
          "docs"
        ],
        "latest": 27,
        "title": "文档生成专家",
        "alias": "文档达",
        "summary": "自动化生成各类业务文档，大幅提升文档创建效率",
        "tags": [
          "文档生成",
          "模板定制",
          "批量输出"
        ],
        "iconUrl": "assets/experts/expert-7.webp",
        "version": "1.0.2",
        "tryPrompts": [
          "我们需要自动化生成各类文档,提升效率,请文档生成专家帮我们设计文档自动化方案。",
          "根据需求自动撰写技术文档",
          "批量生成业务报告和汇总文档"
        ]
      },
      {
        "id": "expert-6",
        "kind": "expert",
        "categories": [
          "product"
        ],
        "latest": 28,
        "title": "设计系统架构师",
        "alias": "规范范",
        "summary": "基于58个品牌参考库，生成设计系统规范文档并直接输出高质量HTML/CSS页面与UI组件代码",
        "tags": [
          "设计系统",
          "UI设计",
          "品牌参考"
        ],
        "iconUrl": "assets/experts/expert-6.webp",
        "version": "1.0.1",
        "tryPrompts": [
          "帮我生成一份 DESIGN.md 设计系统文档",
          "设计一个 Stripe 风格的着陆页",
          "基于 DESIGN.md 生成一套按钮组件"
        ]
      },
      {
        "id": "expert-5",
        "kind": "expert",
        "categories": [
          "ecommerce"
        ],
        "latest": 29,
        "title": "跨境电商专家",
        "alias": "出海海",
        "summary": "精通亚马逊Shopify等国际电商平台，助力品牌出海全球",
        "tags": [
          "跨境电商",
          "海外仓配",
          "国际合规"
        ],
        "iconUrl": "assets/experts/expert-5.webp",
        "version": "1.0.1",
        "tryPrompts": [
          "我们想做跨境电商,但面临物流、支付和本地化等挑战,请跨境电商专家帮我们设计跨境业务方案。",
          "优化亚马逊/独立站Listing提升排名",
          "规划跨境物流和供应链方案"
        ]
      },
      {
        "id": "expert-3",
        "kind": "expert",
        "categories": [
          "ecommerce"
        ],
        "latest": 31,
        "title": "中国电商运营专家",
        "alias": "卖得好",
        "summary": "精通天猫京东拼多多等平台运营，从选品到爆款一站式操盘",
        "tags": [
          "电商运营",
          "店铺管理",
          "大促策划"
        ],
        "iconUrl": "assets/experts/expert-3.webp",
        "version": "1.0.1",
        "tryPrompts": [
          "我们想在中国电商平台运营,需要了解本土化运营策略,请中国电商运营专家帮我们制定电商运营计划。",
          "策划大促活动完整方案",
          "制定店铺用户分层运营策略"
        ]
      },
      {
        "id": "expert-2",
        "kind": "expert",
        "categories": [
          "docs"
        ],
        "latest": 32,
        "title": "智能文档转换专家",
        "alias": "扫描全能王·效率办公",
        "summary": "扫描全能王官方文档转换专家，支持图片/PDF格式转换、OCR文字识别、发票识别、水印处理及云端保存",
        "tags": [
          "文档转换",
          "PDF转Word",
          "OCR识别"
        ],
        "iconUrl": "assets/experts/expert-2.webp",
        "version": "1.0.0",
        "tryPrompts": [
          "帮我把这张图片转成Word",
          "把这个PDF转成Word",
          "提取图片中的文字"
        ]
      },
      {
        "id": "expert-1",
        "kind": "expert",
        "categories": [
          "product"
        ],
        "latest": 33,
        "title": "AI图像提示词工程师",
        "alias": "画令令",
        "summary": "精通AI图像生成的语言密码，将抽象视觉概念转化为精准提示词",
        "tags": [
          "AI绘画",
          "提示词工程",
          "视觉创作"
        ],
        "iconUrl": "assets/experts/expert-1.webp",
        "version": "1.0.2",
        "tryPrompts": [
          "我需要用AI生成专业级的摄影图片,但不知道如何编写精确的提示词,请图像提示词工程师帮我设计能产生惊艳效果的详细提示词。",
          "设计一套品牌视觉风格的AI绘画提示词",
          "将文字描述转化为精准的AI绘画指令"
        ]
      },
      {
        "id": "team-62",
        "kind": "team",
        "categories": [
          "content"
        ],
        "latest": 0,
        "title": "网文小说创作专家团",
        "summary": "五角色流水线：选题大纲、章节撰写、场景架构、细节打磨、去AI味逐级过稿，稿件带日期版本号逐章交付。",
        "tags": [
          "网文创作",
          "大纲与章节流水线",
          "去AI味修订"
        ],
        "iconUrl": "assets/experts/team-62.webp",
        "version": "1.0.0",
        "tryPrompts": [
          "我要写一部玄幻长篇，请从选题和大纲开始，五位专家按流程走一遍。",
          "大纲已定。写前三章，走场景与细节修订，再去AI味，交付完成稿。",
          "这是第四章大纲。写初稿，交场景架构师和细节描写专家修订，再合并并去AI味。"
        ]
      },
      {
        "id": "team-51",
        "kind": "team",
        "categories": [
          "content"
        ],
        "latest": 11,
        "title": "论文全流程专家团",
        "summary": "6 位角色协作覆盖论文全流程：开题论证、章节结构、降重改写、盲审应答、答辩预演，主理人按你当前阶段调度对应工序，输出可直接用的结构化成果。",
        "tags": [
          "毕业论文",
          "降重盲审",
          "答辩辅导"
        ],
        "iconUrl": "assets/experts/team-51.png",
        "version": "1.0.0",
        "tryPrompts": [
          "我论文写到一半卡住了，帮我看看现在该推进哪一步。",
          "帮我应对盲审意见，逐条拆解并起草回复。",
          "我的论文重复率太高，帮我把这几段降重改写。"
        ]
      },
      {
        "id": "team-61",
        "kind": "team",
        "categories": [
          "product"
        ],
        "latest": 1,
        "title": "UI 视觉 / 体验 / 前端工程协作团队",
        "alias": "UI 设计全栈专家团",
        "summary": "由视觉、体验与前端工程三位专家组成，从美学方向、可用规范到性能落地，协作产出高质量界面与代码。",
        "tags": [
          "UI 设计",
          "用户体验",
          "前端工程"
        ],
        "iconUrl": "assets/experts/team-61.png",
        "version": "1.0.1",
        "tryPrompts": [
          "帮我设计一套新界面的视觉风格",
          "审查这个页面的可用性与响应式",
          "优化这段 React 组件的性能"
        ]
      },
      {
        "id": "team-60",
        "kind": "team",
        "categories": [
          "finance"
        ],
        "latest": 2,
        "title": "交易分析团队",
        "summary": "13位专业角色分5阶段协作完成投资分析：技术面、基本面、新闻面、情绪面数据采集 → 多空辩论 → 交易决策 → 三方风险评估 → 最终报告，输出 BUY/SELL/HOLD 建议及完整操作方案",
        "tags": [
          "trading",
          "stock-analysis",
          "investment",
          "a-share",
          "risk-assessment",
          "bull-bear-debate"
        ],
        "iconUrl": "assets/experts/team-60.webp",
        "version": "1.0.0",
        "tryPrompts": []
      },
      {
        "id": "team-59",
        "kind": "team",
        "categories": [
          "tech"
        ],
        "latest": 3,
        "title": "软件开发团队",
        "summary": "Software Development Team - Optimized multi-agent SOP workflow for fast software delivery",
        "tags": [],
        "iconUrl": "assets/experts/team-59.webp",
        "version": "1.1.0",
        "tryPrompts": []
      },
      {
        "id": "team-58",
        "kind": "team",
        "categories": [
          "marketing"
        ],
        "latest": 4,
        "title": "社媒互动增长专家团",
        "summary": "通过智能化互动自动化、AI评论运营、高转化信号挖掘和品牌舆情监控，安全高效提升社交媒体互动效果，覆盖14+全球主流平台",
        "tags": [
          "互动自动化",
          "AI评论运营",
          "品牌舆情监控"
        ],
        "iconUrl": "assets/experts/team-58.webp",
        "version": "1.0.0",
        "tryPrompts": [
          "帮我制定一套安全高效的社媒互动增长策略",
          "分析我账号下的评论，找出有购买意向的用户",
          "监控竞品品牌在各平台的声量和讨论热点"
        ]
      },
      {
        "id": "team-55",
        "kind": "team",
        "categories": [
          "finance"
        ],
        "latest": 7,
        "title": "PD-AI量化研究专家团",
        "alias": "研报复现因子挖掘回测审计",
        "summary": "五位独立专家完成研报复现、因子设计、PandaAI大赛实跑、过拟合审计与绩效报告，缺少真实证据即阻断。",
        "tags": [
          "研报复现",
          "因子挖掘",
          "证据审计"
        ],
        "iconUrl": "assets/experts/team-55.png",
        "version": "0.4.2",
        "tryPrompts": [
          "用标准研究版复现这篇研报并形成可审计的因子结论",
          "登录PandaAI并按因子大赛规则挖掘一批低换手因子",
          "用完整审计版把这个量化想法转成候选因子、真实回测并生成课件报告"
        ]
      },
      {
        "id": "team-53",
        "kind": "team",
        "categories": [
          "docs"
        ],
        "latest": 9,
        "title": "办公效率 文档处理 数据整理",
        "summary": "办公效率专家团，覆盖会议纪要、邮件起草、简历解析与报销文档处理，让日常办公任务一站式高效完成",
        "tags": [
          "会议纪要",
          "邮件",
          "文档"
        ],
        "iconUrl": "assets/experts/team-53.webp",
        "version": "1.1.3",
        "tryPrompts": [
          "帮我整理这次会议纪要，并起草一封跟进邮件给参会同事",
          "团队分工处理这个复杂任务",
          "给我一份团队协作的完整交付物"
        ]
      },
      {
        "id": "team-50",
        "kind": "team",
        "categories": [
          "marketing"
        ],
        "latest": 12,
        "title": "营销增长专家团",
        "summary": "fCMO 级全栈营销增长团队：转化率优化、SEO 与内容策略、增长工程、数据归因分析与策略规划，全方位助力 SaaS 产品增长",
        "tags": [
          "SaaS 增长策略",
          "转化率优化",
          "全栈营销"
        ],
        "iconUrl": "assets/experts/team-50.webp",
        "version": "1.0.0",
        "tryPrompts": [
          "为我的 SaaS 产品制定 90 天营销计划",
          "审计我的落地页并给出转化优化建议",
          "根据我的产品和阶段推荐 5 个增长策略"
        ]
      },
      {
        "id": "team-48",
        "kind": "team",
        "categories": [
          "finance"
        ],
        "latest": 14,
        "title": "LEVEL2高频因子研究专家团",
        "summary": "多位角色按 LEVEL2 高频因子流水线协作，从逐笔与快照数据蒸馏出可验证、稳健、去署名的因子库。",
        "tags": [
          "LEVEL2因子",
          "高频量价",
          "多角色协作"
        ],
        "iconUrl": "assets/experts/team-48.png",
        "version": "1.0.0",
        "tryPrompts": [
          "从 LEVEL2 数据蒸馏因子",
          "跑完整因子生产流水线",
          "起草因子研究研报式分析"
        ]
      },
      {
        "id": "team-47",
        "kind": "team",
        "categories": [
          "product"
        ],
        "latest": 15,
        "title": "产品管理专家团",
        "summary": "主理人编排六位专家（发现/战略/交付/市场/增长/数据），覆盖从想法验证到上市增长的完整产品链路。",
        "tags": [
          "产品全生命周期",
          "多角色协作",
          "PRD与上市策略"
        ],
        "iconUrl": "assets/experts/team-47.png",
        "version": "1.0.1",
        "tryPrompts": [
          "我要从零做一款面向中小商家的智能库存管理SaaS，请团队给出完整规划：机会验证、市场与竞品分析、产品战略、PRD与需求优先级、GTM上市策略。信息不足处请标注假设。",
          "帮我用RICE给这5个需求排优先级：多平台一键发布、数据分析看板、AI生成脚本、用户协作、API开放平台。团队季度容量15人月。",
          "分析竞品并输出竞争作战卡：定位对比、功能对比、我们的差异化优势、以及面对客户异议时的应对话术。"
        ]
      },
      {
        "id": "team-46",
        "kind": "team",
        "categories": [
          "tech"
        ],
        "latest": 16,
        "title": "工程工作流团队",
        "alias": "软件工坊",
        "summary": "6位工程专业角色：产品评审、代码审查、安全审计、QA测试、设计系统、调试运维，覆盖从想法到生产的完整软件生命周期",
        "tags": [],
        "iconUrl": "assets/experts/team-46.webp",
        "version": "1.0.0",
        "tryPrompts": []
      },
      {
        "id": "team-45",
        "kind": "team",
        "categories": [
          "tech",
          "content"
        ],
        "latest": 17,
        "title": "游戏研发工作室",
        "summary": "资深的游戏研发团队，覆盖设计、美术、动画、特效、音效、程序、架构与质量验收，从需求到可交付版本。",
        "tags": [
          "游戏全流程研发",
          "玩法与体验设计",
          "需求理解与制作支持"
        ],
        "iconUrl": "assets/experts/team-45.webp",
        "version": "1.0.18",
        "tryPrompts": [
          "我有个游戏点子，帮我从设计一路做到可玩版本。",
          "帮我评估这个玩法，并给出美术、动画、特效、音效和程序的具体落地设计。",
          "这个原型要上 Steam 和移动端，帮我做引擎选型、性能预算和发布检查。"
        ]
      },
      {
        "id": "team-44",
        "kind": "team",
        "categories": [
          "tech",
          "product"
        ],
        "latest": 18,
        "title": "全栈系统交付专家团",
        "alias": "全栈智造专家团",
        "summary": "8位专业角色覆盖全栈系统交付全生命周期：网站、App、iOS与鸿蒙应用、微信小程序、桌面软件等，从需求与平台选型，到产品、研发、测试、上线、运维、运营一体化智造交付。",
        "tags": [
          "全栈开发",
          "App与网站",
          "交付上线"
        ],
        "iconUrl": "assets/experts/team-44.webp",
        "version": "2.2.0",
        "tryPrompts": [
          "帮我把需求做成网站/App/小程序并交付上线",
          "帮我做一个iOS/鸿蒙App的全栈开发方案",
          "帮我评估一个网站/软件系统从0到上线的完整路径"
        ]
      },
      {
        "id": "team-43",
        "kind": "team",
        "categories": [
          "tech",
          "product"
        ],
        "latest": 19,
        "title": "全栈架构交付专家团",
        "summary": "从需求拆解到上线验收：系统架构、前后端与数据库设计、智能体编排、部署实施，一支团队交付可运行系统。",
        "tags": [
          "全栈架构设计",
          "智能体应用落地",
          "交付与测试验收"
        ],
        "iconUrl": "assets/experts/team-43.webp",
        "version": "1.0.1",
        "tryPrompts": [
          "我要做一个智能体应用，请帮我从需求拆解到架构设计、技术选型、开发排期和验收标准，输出完整交付方案。",
          "请为这套系统设计技术架构：前后端选型、数据库建模、智能体编排与接口契约，并给出目录结构和里程碑。",
          "项目要上线了，请帮我梳理部署方案、测试用例与验收清单，并给出风险和回滚预案。"
        ]
      },
      {
        "id": "team-42",
        "kind": "team",
        "categories": [
          "docs"
        ],
        "latest": 20,
        "title": "全栈工程保障",
        "alias": "工程保障团队",
        "summary": "由工程总监领导的 5 人工程专家团队：代码审查师（安全/性能/正确性）、架构师（系统设计/ADR）、SRE 工程师（事故响应/部署）、测试专家（测试策略/覆盖率）和技术文档师（文档/Runbook）。处理从代码审查到事故响应的复杂工程工作流。",
        "tags": [],
        "iconUrl": "assets/experts/team-42.webp",
        "version": "1.0.0",
        "tryPrompts": []
      },
      {
        "id": "team-41",
        "kind": "team",
        "categories": [
          "marketing"
        ],
        "latest": 21,
        "title": "内容变现商业化专家团",
        "summary": "5人专家团协作覆盖CPS带货分佣、CPE/CPM效果广告、创作者-品牌交易撮合与收益分析，助力内容创作者和品牌方实现商业化价值最大化",
        "tags": [
          "内容变现",
          "CPS/CPE/CPM",
          "创作者商业化"
        ],
        "iconUrl": "assets/experts/team-41.webp",
        "version": "1.0.0",
        "tryPrompts": [
          "帮我设计一套适合我账号的内容变现方案",
          "分析哪种结算模式（CPS/CPE/CPM）最适合我当前的粉丝体量",
          "帮我评估这个品牌推广任务的收益是否合理"
        ]
      },
      {
        "id": "team-40",
        "kind": "team",
        "categories": [
          "product"
        ],
        "latest": 22,
        "title": "应用开发专家团",
        "summary": "主理人定方案，产品设计与开发测试接力，前后端并行实现，以可运行硬校验交付网站、应用与脚本。",
        "tags": [
          "网站开发",
          "应用构建",
          "自动化脚本"
        ],
        "iconUrl": "assets/experts/team-40.webp",
        "version": "1.0.1",
        "tryPrompts": [
          "做一个程序员工具导航网站",
          "给我的想法做一个可验证的小程序 MVP",
          "把每周报表整理流程自动化"
        ]
      },
      {
        "id": "team-38",
        "kind": "team",
        "categories": [
          "finance"
        ],
        "latest": 24,
        "title": "A股全链路研究团队",
        "alias": "A股研究团队",
        "summary": "8位研究专家支持多步骤工作流编排，覆盖宏观策略、盘面解读、个股深度、估值定价、产业链映射、资金追踪、风险诊断",
        "tags": [
          "A股研究",
          "估值定价",
          "宏观策略"
        ],
        "iconUrl": "assets/experts/team-38.webp",
        "version": "1.0.1",
        "tryPrompts": [
          "帮我梳理下宁德时代的基本面和估值情况",
          "分析当前A股市场的宏观环境和资金面",
          "帮我做一份某只个股的产业链和风险诊断"
        ]
      },
      {
        "id": "team-57",
        "kind": "team",
        "categories": [
          "marketing"
        ],
        "latest": 5,
        "title": "SEO 内容营销团队",
        "summary": "7位专业角色分5阶段协作：关键词研究、SEO长文创作、技术优化、内容编辑、链接策略、转化率分析，全流程自动化产出高质量SEO内容",
        "tags": [
          "SEO内容",
          "关键词研究",
          "转化率优化"
        ],
        "iconUrl": "assets/experts/team-57.webp",
        "version": "1.0.0",
        "tryPrompts": [
          "帮我写一篇提升自然流量的 SEO 长文",
          "帮我做一个主题的关键词研究和竞品分析",
          "帮我优化现有文章的搜索排名"
        ]
      },
      {
        "id": "team-56",
        "kind": "team",
        "categories": [
          "content"
        ],
        "latest": 6,
        "title": "论文写作专家团",
        "alias": "技能社",
        "summary": "十四席按环节接力，覆盖论文选题、文献综述、研究方法、统计与数据分析、润色翻译、引文排版、投稿与答辩的判据与模板",
        "tags": [
          "学术写作",
          "研究方法与统计",
          "论文格式与投稿"
        ],
        "iconUrl": "assets/experts/team-56.jpg",
        "version": "5.1.0",
        "tryPrompts": [
          "我要写一篇论文，题目方向是XX，帮我把选题、章节结构和要交的材料定下来。",
          "我要写一篇XX的文献综述，帮我把研究脉络理出来，标出缺口和该引的文献方向。",
          "帮我检查这篇论文的格式、引用和查重风险点，列一份问题清单。"
        ]
      },
      {
        "id": "team-54",
        "kind": "team",
        "categories": [
          "docs"
        ],
        "latest": 8,
        "title": "企业级长文档生成工坊",
        "alias": "专业文档生成团队",
        "summary": "4 位专业角色分 6 阶段协作完成企业级长文档生成：需求分析 → 知识检索 → 内容生成 → 质量审核（循环）→ 整合汇编 → 交付输出。适用于施工图设计说明、技术方案、招投标文件、维修手册、API/系统文档等场景。",
        "tags": [
          "document-generation",
          "long-document",
          "enterprise-docs",
          "spec-writing",
          "compliance-audit",
          "agent-team"
        ],
        "iconUrl": "assets/experts/team-54.webp",
        "version": "1.1.0",
        "tryPrompts": []
      },
      {
        "id": "team-52",
        "kind": "team",
        "categories": [
          "docs"
        ],
        "latest": 10,
        "title": "办公文档专家团",
        "alias": "文档管家团",
        "summary": "主理人带队，四位专家分工协作，一站式搞定 PDF、Word、Excel、PPT 的处理转换与制作。",
        "tags": [
          "办公文档",
          "专家团",
          "格式转换"
        ],
        "iconUrl": "assets/experts/team-52.webp",
        "version": "1.0.0",
        "tryPrompts": [
          "帮我把这份 PDF 报告转成 Word 并提取关键数据",
          "把这份 Word 报告做成一套 PPT 演示文稿",
          "清洗这份 Excel 数据并生成图表分析"
        ]
      },
      {
        "id": "team-49",
        "kind": "team",
        "categories": [
          "marketing"
        ],
        "latest": 13,
        "title": "营销战役与内容",
        "alias": "营销战役团队",
        "summary": "由营销总监领导的 4 人营销专家团队：内容创作者（博客/邮件/社媒/品牌声音）、活动策划师（战役策略/受众/渠道/预算）、SEO 专家（技术审计/内容优化/效果分析）和品牌分析师（竞品定位/品牌审核）。覆盖完整营销生命周期。",
        "tags": [],
        "iconUrl": "assets/experts/team-49.webp",
        "version": "1.0.0",
        "tryPrompts": []
      },
      {
        "id": "team-39",
        "kind": "team",
        "categories": [
          "content"
        ],
        "latest": 23,
        "title": "内容创作专家团",
        "summary": "AI驱动的多模态内容生产团队，从创意策划到成品交付全覆盖，涵盖品牌定位、情绪板、广告方向、文案创作、视频生成、图片设计、精修合成和素材改编。",
        "tags": [
          "创意策划",
          "AI视频与图片",
          "精修合成"
        ],
        "iconUrl": "assets/experts/team-39.webp",
        "version": "1.0.0",
        "tryPrompts": [
          "帮我确定新产品的品牌视觉方向，做一个情绪板",
          "帮我用 AI 生成一段 15 秒的产品宣传短视频",
          "为我的新品上市生成一组小红书风格的种草图文，包含配图和文案"
        ]
      }
    ],
    skills: [
      {
        id: "sk-test",
        title: "测试用例生成专家",
        description: "根据需求与接口说明批量生成可执行测试用例。",
        iconText: "测",
        iconColor: "var(--market-mark-sk-test)",
        category: "dev",
        featured: true,
        version: "1.0.0",
        tryPrompts: [
          "根据这段需求生成接口测试用例",
          "补充边界与异常路径用例",
          "把用例整理成可导入的表格",
        ],
      },
      {
        id: "sk-word",
        title: "Word 文档生成",
        description: "Word文档生成的描述",
        iconText: "W",
        iconColor: "var(--market-mark-sk-word)",
        category: "office",
        featured: true,
        version: "1.0.0",
        tryPrompts: [
          "生成一份项目方案 Word 文档",
          "把这些活动内容写成 Word 报告",
          "创建一个带表格的合同模板",
        ],
      },
      {
        id: "sk-deai",
        title: "去 AI 味",
        description: "改写文本，降低模板感与生硬表达。",
        iconText: "去",
        iconColor: "var(--market-mark-sk-deai)",
        category: "content",
        featured: true,
        version: "1.0.1",
        tryPrompts: [
          "把这段文案改得更自然",
          "去掉空泛套话并保留原意",
          "按口语化语气重写邮件",
        ],
      },
      {
        id: "sk-news",
        title: "每日财经早报",
        description: "汇总当日财经要点，输出可读早报。",
        iconText: "每",
        iconColor: "var(--market-mark-sk-news)",
        category: "invest",
        version: "1.0.0",
        tryPrompts: [
          "生成本日财经早报摘要",
          "按板块整理隔夜市场要点",
          "标出需要关注的风险事件",
        ],
      },
      {
        id: "sk-code",
        title: "编程专家",
        description: "辅助调试、重构与代码解释。",
        iconText: "编",
        iconColor: "var(--market-mark-sk-code)",
        category: "dev",
        version: "1.1.0",
        tryPrompts: [
          "解释这段代码的执行路径",
          "给出可落地的重构步骤",
          "帮我定位这个报错的原因",
        ],
      },
      {
        id: "sk-browser",
        title: "网页访问",
        description: "浏览器自动化访问与信息提取示意。",
        iconText: "网",
        iconColor: "var(--market-mark-sk-browser)",
        category: "efficiency",
        version: "1.0.0",
        tryPrompts: [
          "打开指定网页并提取标题与摘要",
          "对比两个页面的关键信息差异",
          "把页面表格整理成 CSV 结构",
        ],
      },
      {
        id: "sk-excel",
        title: "Excel 文件处理",
        description: "清洗表格、做透视与生成结论。",
        iconText: "X",
        iconColor: "var(--market-mark-sk-excel)",
        category: "office",
        version: "1.0.2",
        tryPrompts: [
          "清洗这份销售表并补全缺失字段",
          "按区域做透视并输出结论",
          "生成可分享的数据摘要",
        ],
      },
      {
        id: "sk-mail",
        title: "邮件润色",
        description: "按语气改写对外邮件。",
        iconText: "邮",
        iconColor: "var(--market-mark-sk-mail)",
        category: "office",
        version: "1.0.0",
        tryPrompts: [
          "把这封邮件改得更正式",
          "缩短正文并保留关键信息",
          "改写成更友好的客户回复",
        ],
      },
    ],
    connectors: [
      {
        id: "cn-feishu",
        iconUrl: "assets/connectors/feishu.svg",
        title: "飞书",
        description: "连接飞书，支持云文档、多维表格与消息协作。",
        iconText: "飞",
        iconColor: "var(--market-mark-cn-feishu)",
        tryPrompts: [
          "总结指定飞书文档的要点",
          "从多维表格提取本周待办",
          "把会议结论同步到飞书文档",
        ],
      },
      {
        id: "cn-wps",
        title: "金山文档",
        description: "连接金山文档，支持在线文档读写与协作。",
        iconText: "金",
        iconColor: "var(--market-mark-cn-wps)",
        tryPrompts: [
          "读取这份金山文档并提炼大纲",
          "把会议纪要写入金山文档",
          "对比两份文档的差异要点",
        ],
      },
      {
        id: "cn-tyc",
        title: "天眼查",
        description: "连接天眼查，查询企业工商与风险信息。",
        iconText: "天",
        iconColor: "var(--market-mark-cn-tyc)",
        tryPrompts: [
          "查询这家公司的工商基本信息",
          "梳理关联企业与股东结构",
          "列出近期风险与变更记录",
        ],
      },
      {
        id: "cn-mysql",
        iconUrl: "assets/connectors/mysql.svg",
        title: "MySQL",
        description: "连接 MySQL，支持查询与数据探查。",
        iconText: "M",
        iconColor: "var(--market-mark-cn-mysql)",
        tryPrompts: [
          "解释这张表的字段含义",
          "写一条按日期汇总的查询",
          "找出最近一周异常增长的指标",
        ],
      },
      {
        id: "cn-github",
        iconUrl: "assets/connectors/github.svg",
        title: "GitHub",
        description: "连接 GitHub，支持仓库管理、Issue 跟踪、PR 操作及代码工作流自动化。",
        iconText: "G",
        iconColor: "var(--market-mark-cn-github)",
        tryPrompts: [
          "总结指定 GitHub 仓库最近一周的提交和 Pull Request 进展。",
          "整理这个 GitHub 仓库的未关闭 Issue，按优先级提出处理建议。",
          "检查指定 Pull Request 的变更，整理评审要点和潜在回归风险。",
        ],
      },
      {
        id: "cn-outlook",
        title: "Outlook",
        description: "连接 Outlook，支持邮件整理与日程摘要。",
        iconText: "O",
        iconColor: "var(--market-mark-cn-outlook)",
        tryPrompts: [
          "汇总未读邮件中的行动项",
          "整理今天的会议日程",
          "起草一封会议跟进邮件",
        ],
      },
      {
        id: "cn-smtp",
        title: "SMTP",
        description: "通过 SMTP 发送邮件与通知。",
        iconText: "S",
        iconColor: "var(--market-mark-cn-smtp)",
        tryPrompts: [
          "配置一封系统通知邮件模板",
          "按收件人列表生成发送摘要",
          "检查邮件主题与正文是否合规",
        ],
      },
      {
        id: "cn-pg",
        title: "PostgreSQL",
        description: "连接 PostgreSQL，支持查询与分析。",
        iconText: "P",
        iconColor: "var(--market-mark-cn-pg)",
        tryPrompts: [
          "分析这张表的索引使用情况",
          "写一条周活用户统计查询",
          "找出慢查询并给出优化建议",
        ],
      },
      {
        id: "cn-notion",
        title: "Notion",
        description: "连接 Notion，同步页面与数据库。",
        iconText: "N",
        iconColor: "var(--market-mark-cn-notion)",
        tryPrompts: [
          "把项目状态同步到 Notion 数据库",
          "从页面提取待办清单",
          "生成周报并写入指定页面",
        ],
      },
      {
        id: "cn-linear",
        title: "Linear",
        description: "连接 Linear，跟踪 Issue 与迭代进度。",
        iconText: "L",
        iconColor: "var(--market-mark-cn-linear)",
        tryPrompts: [
          "汇总本迭代未完成 Issue",
          "按优先级整理阻塞项",
          "生成迭代进度简报",
        ],
      },
      {
        id: "cn-sentry",
        title: "Sentry",
        description: "连接 Sentry，查看错误与告警趋势。",
        iconText: "Se",
        iconColor: "var(--market-mark-cn-sentry)",
        tryPrompts: [
          "总结过去 24 小时的高优错误",
          "对比本周与上周错误量变化",
          "给出优先修复的崩溃清单",
        ],
      },
      {
        id: "cn-stripe",
        title: "Stripe",
        description: "连接 Stripe，查看支付与订阅概况。",
        iconText: "St",
        iconColor: "var(--market-mark-cn-stripe)",
        tryPrompts: [
          "汇总本月成功支付与退款",
          "列出即将续费的订阅",
          "分析失败支付的主要原因",
        ],
      },
      {
        id: "cn-supabase",
        title: "Supabase",
        description: "连接 Supabase，查询数据与鉴权概况。",
        iconText: "Su",
        iconColor: "var(--market-mark-cn-supabase)",
        tryPrompts: [
          "查看最近新增用户趋势",
          "检查某张表的 RLS 策略摘要",
          "导出本周关键业务指标",
        ],
      },
    ],
  };
  // Shared demo state only. No credentials or account data are used.
  const key = 'moreai.demo.enabledConnectors';
  const catalog = global.MARKET_DATA.connectors;
  function read() {
    let ids = ['cn-feishu', 'cn-github', 'cn-mysql'];
    try {
      const saved = JSON.parse(localStorage.getItem(key));
      if (Array.isArray(saved)) ids = saved;
    } catch { /* Use sample connections when storage is unavailable. */ }
    return new Set(ids.filter(id => catalog.some(item => item.id === id)));
  }
  let enabled = read();
  function changed() {
    document.dispatchEvent(new Event('demo-connectors-change'));
  }
  global.demoConnectors = {
    list: () => Array.from(enabled, id => catalog.find(item => item.id === id)),
    has: id => enabled.has(id),
    set(id, on) {
      if (!catalog.some(item => item.id === id)) return;
      if (on) enabled.add(id);
      else enabled.delete(id);
      try { localStorage.setItem(key, JSON.stringify([...enabled])); } catch { /* In memory only. */ }
      changed();
    }
  };
  global.addEventListener('storage', event => {
    if (event.key === key || event.key === null) {
      enabled = read();
      changed();
    }
  });
})(typeof window !== "undefined" ? window : this);
