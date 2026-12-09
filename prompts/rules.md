我要在 MOREAI 产品里加新功能 / 改 demo。请严格按 MOREAI 组件库设计规范实现，不要凭感觉自造视觉和结构。

## 规范来源（先读这些）

- 仓库：https://github.com/shao12123/moreai-components
- Token：`tokens/tokens.css`（唯一颜色、字阶、投影、壳宽）
- 范围与禁止项：`docs/SCOPE.md`
- 入库治理：`GOVERNANCE.md`
- 落点与组件 Prompt：`catalog/components.html` → 各组件「复制 Prompt」
- 整页起点：`index.html` 整页画廊
- 站点预览：https://shao12123.github.io/moreai-components/

本地若已有仓库，直接读文件；否则先 clone。

## 我要做的功能

（在这里写需求：页面是哪一类、新增什么交互/模块、文案）

## 工作方式

1. 先判断：能否复用整页模板 / 成品页？能则从整页 Prompt 起步。
2. 再判断：缺的交互能否用组件画廊里已有零件？能则复制对应组件 Prompt，按落点嵌进去。
3. 库里没有的零件：**停下来**，不要私造；按 `GOVERNANCE.md` 说明缺口（现网是否已有、是否值得入库），不要在 demo 里发明新体系。
4. 颜色、阴影、圆角、壳宽只写 `var(--…)`，禁止写死色值。
5. `.kit-bar` 是组件库预览条，不是产品 UI。

## 结构落点（必守）

### 应用壳
```
.app > .sidebar + .main
```
- 侧栏展开 210 / 收起 64
- 禁止去掉侧栏改成自造顶栏
- 新内容进 `.main`

### 对话列（在 `.main` 内）
```
.conversation
  .messages-inner
    .user-msg
    （AI 一条）.avatar +「MoreAI」→ 思考/回复/tip/ask/net-card
  .composer
```
- 思考：`.think.paper-think` + `.exec.paper-exec`
- 错误：`.net-wrap` / `.net-card` + `.act-primary`「重试」；见 `library/error.html`
- 提示块 / 补充卡暂不入库；失败不用 tip 表达

### 设置 / 市场（在 `.main` 内）
- 设置：`.settings` > `.panel` > `.setting-row`；一次只做一个区块
- 市场：`.market` / `.skill-card`；图标 48px，勿改标题字号

## 硬禁止（摘要）

- 写死品牌色 / 中性灰 / 投影；飞书灰字面量
- 一张卡两个主按钮；危险操作用品牌色
- 对话里用字标代替 MoreAI，或漏掉「MoreAI」
- 自造思考列表、自造错误框（描边「重新生成」）
- 卡片套卡片再套卡片（最多两层）
- 导航选中改成整条黑底或左边框
- 第一期不做：Office/PPT 编辑器、会议房、日历全月、数据库、代码编辑器、登录页、拖拽搭建、真实接口

## 交付时说明

改动结束时列出：用了哪些整页/组件、读了哪些规范文件、有哪些需求因库内没有而停下未做。
