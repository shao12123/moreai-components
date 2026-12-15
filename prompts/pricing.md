在我的 MOREAI demo 里加入 Pricing 套餐弹层成品页。

## 取码

- 仓库：https://github.com/shao12123/moreai-components
- 成品：`demos/pricing/index.html`
- 样式：`css/pricing.css` + `js/pricing.js`
- 线上对照：`moreai-electron` `src/pages/ppt-ai-landing/components/landing-pricing-modal.tsx` + `pricing-plans.tsx`
- 说明：整页成品，不是组件库零件

## 落点

侧栏头像菜单「升级套餐」打开套餐弹层（成品默认关闭）：

- 标题 Choose a plan + 说明；右上 Monthly / Yearly（Save 2 months）
- 四卡：Free / Starter / Standard（Most Popular）/ Pro；档位标签与标题同行右对齐
- 关闭、升级仅为示意

成品页不要挂 kit-bar；不要接真实支付。

## 我要改成

（写清：默认月/年；当前套餐；文案语言）

## 硬约束

1. 不要接支付 / 登录 / 账单接口。
2. 颜色只写 `var(--…)`；挂共用 `css/pricing.css`。
3. 不要新增 `mai-*`。
