在我的 MOREAI demo 里加入「技能市场」成品页。

## 取码

- 仓库：https://github.com/shao12123/moreai-components
- 成品：`demos/market/index.html`（`?tab=experts|skills|connectors`）
- 样式：`css/market.css` + `js/market.js`
- 线上对照：`https://moreaita.koudingvip.com/dashboard/market?tab=experts`
- 说明：整页成品，不是组件库零件

## 落点

整页主区三 Tab（专家 / 技能 / 连接器）：

- **专家**：场景区、专家/专家团、分类 chips、推荐/最热/最新、identity 卡 hover「召唤」、详情弹层（职称|别名、召唤、标签、版本、专家帮你做示例）
- **技能**：精选（换一批）+ 推荐分类、卡片右上「+」、详情「安装」+ 版本 + 试试这样用
- **连接器**：搜索 + 自定义连接器、卡片「+」、连接弹层（平台标 ••• 连接器标、连接、试试这样用）

成品页不要挂 kit-bar；召唤 / 安装 / 连接仅静态示意。

## 我要改成

（写清：默认 Tab；卡片文案；是否显示专家场景条）

## 硬约束

1. 不要在卡片里接安装 / 上传 / 导入 / 自定义 MCP / 授权接口。
2. 不要改市场卡标题字号和 48px 图标尺寸。
3. 颜色只写 `var(--…)`；挂共用 `css/market.css`。
4. 不要新增 `mai-*`。
