# 第一期范围

组件库服务一件事：同学不找设计，也能搭出和 MOREAI 桌面端同一套视觉的 demo，再交给开发实现。第一期不替换 Electron 里的生产组件，也不接真实接口。

颜色以 `moreai-electron` 现网 token 为准；字阶以 Figma「Typography · Inter / 平方简」为准（与 Electron `text-styles.css` 冲突时跟 Figma）。对话结构以 `chatdemo` 已定稿的思考过程、错误卡、输入框为准，不另画一套。

## 第一期做这些

每个组件只保留下面的状态。禁止列里的做法不要出现在 demo 里。

### Token

- 颜色现网：`src/styles/tokens/colors-base.light.css`、`colors-base.dark.css`、`colors-semantic.css`、`colors-component.css`
- 字阶设计：Figma `yqXDOTr2jDco9DVso8EVXs` node `14786:418`（Inter + 平方简；中文同档 -2px）
- 投影设计：Figma 同文件 node `5002:476` → `--shadow-1` / `--shadow-2` / `--shadow-3`（@td-shadow-1/2/3）
- 应用壳：侧栏展开 210 / 收起 50 + 一块主区（占满剩余宽）
- 库：`tokens/tokens.css`
- 状态：浅色、深色（`html.dark` 与 `html.theme-dark` 同一套值）
- 禁止：页面、组件、demo 里写死色值或投影；禁止飞书灰和品牌色字面量；字阶不要回退成 Electron 的 76 行高或 HarmonyOS 优先

### 按钮 Button

- 现网：`src/components/button.tsx`、`src/components/button-variants.ts`
- 库：`.btn` 及 `.btn-primary` / `.btn-secondary` / `.btn-outline` / `.btn-ghost` / `.btn-danger`，尺寸 `.btn-sm`
- 状态：默认、悬停、按下、禁用、加载（`aria-busy` + `.spinner`）
- 禁止：一张卡上放两个主按钮；自造圆角或高度；危险操作用品牌色

### 输入 Input / 文本域 Textarea

- 现网：`src/components/input.tsx`
- 库：`.field`、`.textarea`、`.field-label`
- 状态：默认、聚焦、禁用、错误（`aria-invalid="true"`）
- 禁止：另做一套描边色；聚焦不用品牌色

### 对话框 Dialog

- 现网：`src/components/dialog.tsx`
- 库：`<dialog class="dialog">` + `.dialog-card`
- 状态：关闭、打开
- 禁止：用普通浮层 div 假装对话框；遮罩自己写色值

### 标签 Tag

- 现网：`src/styles/tokens/colors-component.css` 的 `--badge-*`
- 库：`.tag`、`.tag-brand`、`.tag-success`、`.tag-warning`、`.tag-error`
- 状态：中性、品牌、成功、警示、错误
- 禁止：彩色字叠彩色底以外的新语义色；正文用标签色

### 头像 Avatar

- 现网：`src/components/avatar.tsx`；MoreAI 形象 `public/moreai-face-0.svg`（库内 `assets/moreai-face.svg`）
- 库：`.avatar`（MoreAI）、`.avatar-fallback`（用户字）
- 状态：形象、字标
- 禁止：对话里用字标代替 MoreAI；漏掉名称「MoreAI」

### 导航项 Nav item

- 现网：`src/layouts/DashboardLayout/components/sidebar-nav.tsx`（展开高 34px、圆角 8px；选中 `--sidebar-accent-active` + 品牌色）
- 库：`.nav-item`、`.is-active`、`.is-disabled`
- 状态：默认、悬停、选中、禁用
- 禁止：选中态改成整条黑底或左边框。库里的圆点只是示意，落地用 `layouts/DashboardLayout/components/icons`

### 卡片 Card

- 现网：语义色 `--card` / `--component-border`；市场卡另见下方
- 库：`.card`
- 状态：默认
- 禁止：卡片套卡片再套卡片。最多两层

### 应用壳 App shell

- 现网：`src/layouts/DashboardLayout/index.tsx`、`components/sidebar.tsx`（展开宽 210px；现网收起是 64，库按 Figma 用 50）
- 结构：`.app` > `.sidebar` + `.main`。主区只有一块，占满侧栏以外的宽度
- 状态：侧栏展开、侧栏收起。窄屏仅把导航折成横条，方便预览
- 禁止：去掉左侧导航自己做顶栏；在外壳上再切对话列和产物列

### 对话列 Conversation

- 现网结构：`chatdemo/conversations.html`、`chatdemo/三个路线方案.html` 的 `routeThinkHtml`；产品输入框 `src/pages/Dashboard/Conversations/ConversationDetail/components/conversation-input.tsx`
- 库：`.conversation`、`.messages-inner`、`.user-msg`、`.think.paper-think`、`.exec.paper-exec`、`.ai-reply`、`.msg-actions`、`.composer`
- 状态：用户消息、思考进行中、思考完成（可收起）、回复、操作栏
- 禁止：自造思考列表；漏掉任一条 AI 输出上方的头像 +「MoreAI」；思考过程不用 `.exec-list` / `.exec-dot`

### 错误卡 Error card

- 现网：`chatdemo/生成异常与恢复.html` 的 `.net-card`
- 库：`.net-card`、`.net-x`、主按钮文案「重试」
- 状态：失败待重试
- 禁止：白底描边「重新生成」；红边失败框。操作栏里的「重新生成」是另一套，不能拿来替代错误卡

### 提示块 Tip / 补充信息卡 Ask

- 现网：`chatdemo/docs/CHATDEMO-STANDARDS.md` §8.1；补充信息卡见同仓库 `askCard`
- 库：`.tip`、`.ask-card`、`.choice`
- 状态：提示、单选确认
- 禁止：一条回复两个提示块；提示块表达失败

### 设置区块 Settings

- 现网：`src/pages/Dashboard/Settings/components/account-section.tsx`、`model-provider/model-provider-section.tsx`
- 库：`.settings`、`.panel`、`.setting-row`
- 状态：有数据、空、加载、失败
- 禁止：把完整设置树（账号、账单、组织等全部栏目）一次做进 demo。一次只做一个区块

### 技能市场 Market

- 现网：`src/pages/Dashboard/Market/shared/components/market-resource-card.tsx`、`skills/components/market-skill-card.tsx`
- 库：`.market`、`.skill-card`、`.tabs`
- 状态：有卡片、空、加载、失败；添加打开对话框
- 禁止：改市场卡片的标题字号和 48px 图标尺寸；在卡片里接安装接口

## 明确不做

- Office / 云文档编辑器、PPT 落地页和模板编辑器、Excalidraw、会议房间、日历全月视图、数据库、代码编辑器
- 登录页（现网 `.login-page` 规则未收进 token 的组件层）
- 把本库发布成 npm，或让 Electron 直接 import
- 拖拽搭建器
- 真实模型、账号、市场安装请求

## 对照表怎么用

开发落地时按上表的「现网」路径找实现，按库里的 class 和 token 名对齐外观。交付格式见 [HANDOFF.md](HANDOFF.md)。
