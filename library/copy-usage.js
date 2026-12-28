/* 用法代码块：一键复制，文字随组件库当前语言。 */
(function () {
  var LABELS = {
    zh: { copy: "复制用法", done: "已复制", fail: "复制失败" },
    en: { copy: "Copy usage", done: "Copied", fail: "Copy failed" },
  };

  function isEn() {
    try {
      if (window.MoreAI && typeof window.MoreAI.getLocale === "function") {
        return window.MoreAI.getLocale() === "en-US";
      }
    } catch (error) {
      /* 取不到语言时按页面语言回落。 */
    }
    return document.documentElement.getAttribute("lang") === "en-US";
  }

  function paint(button, key) {
    button.textContent = LABELS[isEn() ? "en" : "zh"][key];
  }

  document.addEventListener("click", function (event) {
    var button = event.target && event.target.closest ? event.target.closest("[data-copy-usage]") : null;
    if (!button) return;
    var scope = button.closest("section") || document;
    var code = scope.querySelector(".lib-code");
    var text = code ? code.textContent || "" : "";
    if (!text) {
      paint(button, "fail");
      return;
    }
    var done = function () {
      paint(button, "done");
      window.setTimeout(function () {
        paint(button, "copy");
      }, 1600);
    };
    var fail = function () {
      paint(button, "fail");
      window.setTimeout(function () {
        paint(button, "copy");
      }, 1600);
    };
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(done, fail);
    } else {
      fail();
    }
  });

  document.addEventListener("mai-locale", function () {
    document.querySelectorAll("[data-copy-usage]").forEach(function (button) {
      paint(button, "copy");
    });
  });
})();
