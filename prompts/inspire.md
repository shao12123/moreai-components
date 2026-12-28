在我的 MOREAI demo 里加入「灵感社区」成品页。

## 取码

- 仓库：https://github.com/shao12123/moreai-components
- 成品：`demos/inspire/index.html`
- 样式：与首页灵感社区相同，挂 `demos/assistant-home/inspire/` 的样式和脚本，以及 `demos/assistant-home/css/appearance.css`。分类条与市场共用 `css/category-switch.css` 和 `js/category-switch.js`
- 壳：侧栏「应用&资源 → 灵感社区」
- 线上对照：`https://moreaita.koudingvip.com/dashboard/inspire`（结构参考 moreai-electron `Dashboard/Inspire`；部署 SHA 未用 ToolHub 对齐时注明）

## 落点

整页主区：滚动吸顶的顶栏（左侧「文档写作 / 数据分析 / PPT 制作 / 创意设计 / 深度研究」五个纯文字 Tab，右侧「搜索灵感」输入框与「个人收藏」描边按钮）、各 Tab 对应二级分类 chips、灵感网格、个人收藏视图（左上「← 个人收藏」返回栏 + 独立关键词搜索 + 全部和五类筛选 + 封面下常显标题的收藏网格 + 收藏空态）、预览弹层（封面 + 缩略轨 + 收藏 + 下载 +「使用该模板」）。

## 我要改成

（写清：模板文案/封面；是否默认进收藏 Tab）

## 硬约束

1. 这是灵感社区成品页，不是 PPT 编辑器。
2. 颜色只写 `var(--…)`；交互和外观跟首页灵感社区同一套，不要另做一套分类条或卡片标题。
   - 卡片标题固定为 14px。悬停和弹窗共用当前模板的预览页，禁止拼入其他模板封面。单页静止，多页封面悬停每 1400ms 平滑横滑一页，末页瞬间回到第一页，移出封面或打开预览立即复位。收藏按钮在卡片内切换悬停时不打断轮播。
3. 「使用该模板」可不跳转对话，但文案与弹层结构要对齐线上。
4. 不要新增 `mai-*`。
