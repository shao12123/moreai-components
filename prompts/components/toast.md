在我的 MOREAI demo 里加入「Toast」组件。

## 取码

- 仓库：https://github.com/shao12123/moreai-components
- 组件：`mai-toast`（`packages/components`）
- 预览：https://shao12123.github.io/moreai-components/library/toast.html

## 落点

底部居中轻提示（操作示意成功等）。

## 我要改成

（写清：触发文案与是否需要自定义时长）

## 硬约束

1. 用 `mai-toast.show(text)`，不要再抄三页各一份 toast CSS。
2. 颜色只写 `var(--…)`。
3. 不要做队列堆叠、操作钮、角落定位。
