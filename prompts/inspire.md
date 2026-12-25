在我的 MOREAI demo 里加入「灵感社区」成品页。

## 取码

- 仓库：https://github.com/shao12123/moreai-components
- 成品：`demos/inspire/index.html`
- 样式：与首页灵感社区相同，挂 `demos/assistant-home/inspire/` 的样式和脚本，以及 `demos/assistant-home/css/appearance.css`
- 壳：侧栏「应用&资源 → 灵感社区」
- 线上对照：`https://moreaita.koudingvip.com/dashboard/inspire`（结构参考 moreai-electron `Dashboard/Inspire`；部署 SHA 未用 ToolHub 对齐时注明）

## 落点

整页主区：PPT演示 / 收藏 Tab、分类 chips、搜索（模板 / 灵感）、模板网格、收藏空态（插画 + 文案链）、预览弹层（封面 + 缩略轨 + 收藏 + 下载 +「使用该模板」）。

## 我要改成

（写清：模板文案/封面；是否默认进收藏 Tab）

## 硬约束

1. 这是灵感社区成品页，不是 PPT 编辑器。
2. 颜色只写 `var(--…)`；交互和外观跟首页灵感社区同一套，不要另做一套分类条或卡片标题。
3. 「使用该模板」可不跳转对话，但文案与弹层结构要对齐线上。
4. 不要新增 `mai-*`。
