(function () {
  var groups = [
    {
      label: "基础",
      items: [
        { href: "button.html", id: "button", name: "按钮" },
        { href: "input.html", id: "input", name: "输入" },
        { href: "dialog.html", id: "dialog", name: "对话框" },
        { href: "tag.html", id: "tag", name: "标签" },
        { href: "tabs.html", id: "tabs", name: "顶栏 Tab" },
        { href: "search.html", id: "search", name: "搜索壳" },
        { href: "chip.html", id: "chip", name: "Chip" },
        { href: "feeds.html", id: "feeds", name: "资源流" },
        { href: "feed-cover.html", id: "feed-cover", name: "封面卡" },
        { href: "feed-expert.html", id: "feed-expert", name: "专家卡" },
        { href: "feed-skill.html", id: "feed-skill", name: "技能卡" },
        { href: "feed-connector.html", id: "feed-connector", name: "连接器卡" },
        { href: "toast.html", id: "toast", name: "Toast" },
        { href: "tooltip.html", id: "tooltip", name: "Tooltip" },
        { href: "icon.html", id: "icon", name: "图标" },
        { href: "avatar.html", id: "avatar", name: "头像" },
        { href: "card.html", id: "card", name: "卡片" },
      ],
    },
    {
      label: "壳与布局",
      items: [
        { href: "shell.html", id: "shell", name: "应用壳" },
        { href: "sidebar.html", id: "sidebar", name: "工具栏" },
      ],
    },
    {
      label: "对话",
      items: [
        { href: "conversation.html", id: "conversation", name: "对话列" },
        { href: "composer.html", id: "composer", name: "对话输入" },
        { href: "thinking.html", id: "thinking", name: "思考过程" },
        { href: "image-grid.html", id: "image-grid", name: "图片宫格" },
        { href: "file-card.html", id: "file-card", name: "文件卡" },
        { href: "chat-stage.html", id: "chat-stage", name: "工作台分栏" },
        { href: "error.html", id: "error", name: "错误卡" },
      ],
    },
    {
      label: "设置",
      items: [
        { href: "settings.html", id: "settings", name: "设置区块" },
      ],
    },
  ];

  var mount = document.querySelector("[data-lib-side]");
  if (!mount) return;
  var current = document.body.getAttribute("data-lib-page") || "";
  var html = "";
  groups.forEach(function (group) {
    html += '<p class="lib-side-label">' + group.label + "</p>";
    group.items.forEach(function (item) {
      var cur = item.id === current ? ' aria-current="page"' : "";
      html += '<a class="nav-item" href="' + item.href + '"' + cur + ">" + item.name + "</a>";
    });
  });
  if (current === "index") {
    html =
      '<p class="lib-side-label">概览</p><a class="nav-item" href="index.html" aria-current="page">全部组件</a>' +
      html;
  } else {
    html = '<p class="lib-side-label">概览</p><a class="nav-item" href="index.html">全部组件</a>' + html;
  }
  mount.innerHTML = html;
})();
