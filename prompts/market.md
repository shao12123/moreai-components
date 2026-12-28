在我的 MOREAI demo 里加入「专家·技能·连接器」成品页。

## 取码

- 仓库：https://github.com/shao12123/moreai-components
- 成品：`demos/market/index.html`（`?tab=experts|skills|connectors`）
- 先加载 `tokens/tokens.css` 和组件库，再加载 `demos/assistant-home/css/appearance.css`、`css/market.css` 和 `demos/market/page.css`。外观偏好使用 `demos/assistant-home/assets/appearance.js`，页面交互使用 `js/market.js`。
- 线上对照：`https://moreaita.koudingvip.com/dashboard/market?tab=experts`
- 说明：整页成品，不是组件库零件

## 落点

整页主区三 Tab（专家 / 技能 / 连接器）：

- **专家**：场景区、专家/专家团、分类 chips、综合/最热/最新、identity 卡 hover「召唤」、详情弹层（职称|别名、召唤、标签、版本、专家帮你做示例）
- **技能**：精选（换一批）+ 推荐分类、卡片右上「+」、详情「安装」+ 版本 + 试试这样用
- **连接器**：搜索 + 自定义连接器、卡片「+」、连接弹层（平台标 ••• 连接器标、连接、试试这样用）

成品页不要挂 kit-bar；召唤 / 安装 / 连接仅静态示意。

## 中性界面与彩色资源规范

三个页签与助手首页、灵感社区使用同一套浅色、深色和跟随系统设置。保留侧栏升级入口原有品牌渐变。

| 元素 | 颜色与状态 | 尺寸 |
| --- | --- | --- |
| 页面与卡片 | 页面 `--mono-paper`，卡片和弹窗 `--mono-panel`，描边 `--mono-line`，悬停 `--mono-raised` | 桌面页面内边距 20px，专家与专家团卡片行列间距均为 16px，紧凑卡间距 12px |
| 顶部导航 | 纯文字，选中项 `--mono-ink`，其余降低对比度 | 字号 16px，间距 20px，搜索和操作按钮高 32px |
| 分类与排序 | 中性胶囊轨道，选中项独立浮起，文字用 `--mono-ink` | 轨道高 36px，内边距 4px，选项高 28px |
| 专家场景 | 共用 `--market-expert-scenes`。两种模式共用 `featured-backdrop.webp`。浅色以蓝色 11 打底，深色以深色蓝 11 打底并转换底图明暗，保留蓝紫渐变与封面原色 | 容器圆角 24px，卡片高 200px，封面高 84px |
| 专家与专家团 | 使用公开目录头像，悬停或键盘聚焦时卡片使用 `--market-expert-hover`，描边保持不变，右上角显示蓝色渐变召唤按钮 | 头像 48px，卡片最小高度 154px，按钮 42×24px、圆角 8px |
| 技能与连接器 | 资源字标使用对应的 `--market-mark-*` 原色，卡片和详情弹层保持一致 | 列表字标 48px |
| 弹窗主操作与辅助信息 | 召唤、安装、连接使用 `--btn-primary-bg` 和 `--btn-primary-fg`，说明和标签用 `--mono-muted` | 卡片标题字号沿用组件库 |

顶部使用灵感社区同款文字页签。专家与专家团使用无计数的文字页签，间隔 24px，分别记录排序。简介单行省略，卡片最多显示三个完整标签。分类与排序共用 `css/category-switch.css`、`js/category-switch.js` 和 `demos/assistant-home/inspire/vendor/category-glass.js`。切换选项时移动高亮层，支持拖动和方向键。页面不加载旧蓝色主题。

公开目录数据来自 2026-12-28 的 MoreAI 市场快照，包含 34 位专家、25 个专家团。用 `?tab=experts&kind=team` 打开专家团。数据和头像存放在 `demos/market/data.js` 与 `demos/market/assets/experts/`，不依赖登录状态，不包含个人库。

## 我要改成

（写清：默认 Tab；卡片文案；是否显示专家场景条）

## 硬约束

1. 不要在卡片里接安装 / 上传 / 导入 / 自定义 MCP / 授权接口。
2. 不要改市场卡标题字号和 48px 图标尺寸。
3. 颜色只写 `var(--…)`；挂共用 `css/market.css`。
4. 不要新增 `mai-*`。
