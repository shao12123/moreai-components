# 模型供应商 · 交给开发

版本：0.1.0。预览：`demos/settings-model/index.html`。顶部预览条不是产品界面。

## 用了哪些组件

应用壳、设置区块（`.panel` / `.setting-row`）、标签、线框按钮、幽灵按钮、对话框、空 / 加载 / 失败状态。

## 状态

- 有数据：两条供应商，第一条带「默认」。
- 空：还没有供应商，主按钮打开添加对话框。
- 加载：读取中。
- 失败：列表没出来，主按钮「重试」。
- 对话框：添加供应商，字段是名称和地址。

## 假交互

保存、移除、重试、切换左侧导航都不请求服务器。地址只是示意，不要把示例文案当成接口格式。

## 开发对照

按 [docs/SCOPE.md](../../docs/SCOPE.md) 里「设置区块」「按钮」「对话框」的现网路径实现。设置页面对应 `src/pages/Dashboard/Settings/components/model-provider/model-provider-section.tsx`。用同名 token，不要按这份静态 HTML 的结构原样搬进 React。
