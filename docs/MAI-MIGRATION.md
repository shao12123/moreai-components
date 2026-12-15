# 静态零件 → `mai-*` 迁移

把库里已有的静态零件（`css/` + `library/<name>.html`）收成 Web Component 时用本文。展柜样板永远是 [library/button.html](../library/button.html) / `mai-button`；清单以 [packages/components/catalog.md](../packages/components/catalog.md) 为准。完整度见 [.cursor/rules/moreai-component-complete.mdc](../.cursor/rules/moreai-component-complete.mdc)。

授权与入库门槛见 [GOVERNANCE.md](../GOVERNANCE.md)、[AGENTS.md](../AGENTS.md)。

## 复盘：思考过程 → `mai-thinking`

对照样板：`mai-button`。目标件：Thinking → `mai-thinking`（约 2026-12-08–12-10）。

### 过程

1. **按钮先成样板**：按「Figma ∩ 本地 ∩ 线上已有」扩 `mai-button`；库页定调「一组件一页、可交互」。
2. **思考先拆静态零件**：真源是 chatdemo Thinking 场景，不是对话内页；产出 `.think` + `css/thinking.css` + `js/thinking.js`。**当时没有授权 `mai-*`。**
3. **静态页被打回**：样式/动效要对齐 demo；缺内容要问，禁止自造；库页只做可搬运切片，完整流程留在 Thinking 场景。
4. **先分析 button vs thinking 差异**，再只改库页第 **4、5、6** 段（用法 / 规格 / 脚本）按 button 思路——**仍是静态页，不是 MAI。**
5. **用法里出现原生 `<button class="think-*">`**：那是开合头，不是 `<mai-button>`，也还不是 `mai-thinking`。
6. **授权句出现**：「开发 MAI[思考过程]」。这才建 `mai-thinking`、改 `register.ts`、库页改挂自定义元素。
7. **后续纠偏**：waiting 是同一组件的一态；生图只是步骤线中的一个节点；步骤 icon 走 `mai-icon`；不带 MoreAI 标题/头像（归头像页）。

```mermaid
flowchart LR
  static[静态.think零件] --> alignPage[对齐库页4到6段]
  alignPage --> auth[用户授权开发MAI]
  auth --> oneTag[一个mai-thinking三phase]
  oneTag --> fixData[steps含生图节点]
  fixData --> fixIcon[mai-icon]
  fixIcon --> fixScope[去掉身份行]
```

### 当时踩过的错

| 错 | 表现 |
|---|---|
| 改错层 | 「按 button 思路改 4–6」被做成静态页装修，未等 MAI 授权 |
| 未授权开工 | 无明确授权不得新建 `mai-*`、改 register、补展示页「先做出来」 |
| 态拆成多组件 | 交付话术让人以为 waiting 是第二个标签 |
| 数据/标本阉割 | 「有子节点忽略 steps」+ 标本只放生图格 → 读成「有生图就没有其它步骤」 |
| 图标私绘 | 内联 SVG，未复用 `mai-icon` |
| 边界塞错 | 把头像/「MoreAI」塞进思考组件 |
| 样式双轨风险 | 视觉在 `css/thinking.css`，demo 仍可静态 `.think`；不声明「新产品优先 mai-*」会各维护半套 |
| 缺了自造 | 静态期进行中样式/动效被判定没照 demo |

## 固定流程（检查单）

1. **门禁**：等用户说「开发 MAI[名字]」（或同等明确授权）。授权前只分析 / 对齐静态库页，不建标签、不改 `packages/components/src/register.ts`。
2. **真源锁定**：现网文件 + 指定 demo/场景页；缺状态先问，不补「看起来合理」的样式或动效。
3. **一个标签、多属性态**：公开态都要在用法和特性演示里各有一条（思考的教训：waiting 必须单独可见）。
4. **库页四段固定**：标题（含「组件不含什么」）→ 可点特性 → 用法只放该组件标记 → 手写分组规格表。脚本：`mai.iife.js` →（组件运行时若有）→ `kit.js` → `side-nav.js` → `spec.js`。
5. **数据模型**：复杂列表用属性渲染整条（如 `steps` + `thumbs`）；禁止标本只切一格；禁止「有 slot 就丢掉属性」导致其它节点消失。
6. **复用已有零件**：图标 `mai-icon`；头像/标题等已有页的零件留在组件外。
7. **样式单源**：选择器挂在 `mai-*` 下或由 register 打进包的共用 `css/*.css`；demo 禁止再抄半套；`docs/SCOPE.md` 写清静态过渡是否允许。
8. **文档同步**：`catalog.md`、`docs/SCOPE.md`、`prompts/components/<name>.md`、测试、build；整页 demo 改挂同一实现。
9. **收工口述**：用「一个组件 + 属性矩阵」说明，避免「又做了 N 个组件」的歧义；组件明确不做的部分（如思考的 aurora）写在 lead 里。
