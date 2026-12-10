在我的 MOREAI demo 里加入「技能市场」成品页。

## 取码

- 仓库：https://github.com/shao12123/moreai-components
- 成品：`demos/market/index.html`（`?tab=experts|skills|connectors`）
- 样式：`css/market.css` + `js/market.js`
- 标本切片：`library/market.html`
- 线上对照：`https://moreaita.koudingvip.com/dashboard/market?tab=experts`

## 落点

整页主区：专家 / 技能 / 连接器三 Tab（线型+图标）、搜索、专家场景区、目录白卡片（专家/专家团+排序+分类）、identity 卡（48px + 召唤）、预览弹层。成品页不要挂 kit-bar；召唤/添加仅静态示意。

## 我要改成

（写清：默认 Tab；卡片文案；是否显示专家场景条）

## 硬约束

1. 不要在卡片里接安装 / 上传 / 导入 / 自定义 MCP 接口。
2. 不要改市场卡标题字号和 48px 图标尺寸。
3. 颜色只写 `var(--…)`；挂共用 `css/market.css`。
4. 不要新增 `mai-*`。
