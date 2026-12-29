在我的 MOREAI demo 里加入「Toast」组件。

## 取码

- 仓库：https://github.com/shao12123/moreai-components
- 组件：`mai-toast`（`packages/components`）
- 预览：https://shao12123.github.io/moreai-components/library/toast.html

## 落点

轻提示：默认底部居中、约 1.6 秒自动收起；可选位置、类型、时长、堆叠（`max-visible`）、操作按钮、关闭按钮与富内容。

## 我要改成

（写清：触发文案、是否需要自定义时长 / 类型 / 位置 / 操作按钮 / 富内容 / 堆叠上限）

## 硬约束

1. 用 `mai-toast.show(text, durationOrOptions)` / `hide(id?)` 或 `open` + `message`，不要再抄三页各一份 toast CSS。
2. 颜色只写 `var(--…)`。
3. 不做隐藏队列：超出 `max-visible` 时直接淘汰最早一条（dismiss reason=`overflow`），文档不要写成排队。
