# 系统设置

从仓库根目录运行 `pnpm install --frozen-lockfile`、`pnpm build`、`python3 -m http.server 8765`，访问 [系统设置](http://localhost:8765/demos/settings/index.html)。通过 HTTP 预览，确保外部 SVG 图标和复制 Prompt 正常工作。

## 共用组件

使用 `mai-app-shell`、`mai-toolbar`、`mai-tag`、`mai-dialog`、`mai-input`、`mai-textarea`、`mai-toast` 和 `mai-icon`。侧栏来自共享 toolbar 片段，跟随仓库组件构建。页面不引入预览条。

## 页面与状态

- `#personalization` 为默认栏目。默认关闭，开关控制来源与新增偏好。行业、岗位支持预设、自定义和默认值。
- 点击管理查看记忆摘要。关闭个性化或没有有效记忆时显示相同空态，隐藏输入框、更新时间和删除按钮。重新开启后恢复未删除的记忆。有记忆时可输入「把品牌蓝改成深蓝」，或划选正文并点击「更新」后输入替换内容。Enter 发送，Shift + Enter 换行。修改由本地规则处理，刷新恢复示例。右上角删除按钮打开二次确认，取消保留内容，确认展示空态，刷新恢复示例记忆。设置读取失败时可重试。
- `#account` 展示脱敏示例、用量、头像与名称编辑、退出和注销确认。
- `#modelProvider` 展示默认模型选择、供应商搜索、分类、添加和移除。搜索无结果时显示空态。
- 无远端加载或推理状态。右下角的助手可拖动，点击打开站内助理首页。

## 演示边界

使用本地示例，不调用账户、模型或记忆接口。浏览器本地保存显示名称、主题、开关、行业、岗位和示例模型配置。头像只在当前页面显示。模型配置仅供展示，不输入真实凭证。删除仅影响当前预览，不操作真实数据。

## 开发对照

参考 [组件目录](../../packages/components/catalog.md) 和 [SCOPE](../../docs/SCOPE.md)。产品侧对应 `moreai-electron/src/pages/Dashboard/Settings`，使用现有 Dialog、Select、Switch 和账户及模型配置组件。个性化页面是交互提案，正式接入需使用账号级配置及记忆管理服务。
