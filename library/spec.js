/* 规格表：从 tokens.css 读默认值和深色值。页面若加载了画廊旧色，规格跟着同一份覆盖。深色与默认相同则写「默认」。 */
(function () {
  // Reuse the preview's exact token URLs, including its cache version and
  // optional legacy overrides. An unversioned stylesheet can be a stale copy.
  var links = Array.from(document.querySelectorAll('link[rel="stylesheet"]'))
    .filter(function (link) {
      return /\/tokens\/tokens(?:-legacy)?\.css$/.test(new URL(link.href).pathname);
    })
    .map(function (link) { return link.outerHTML; })
    .join("");

  function probePage(dark) {
    return '<!DOCTYPE html><html class="' + (dark ? 'dark theme-dark' : '') + '"><head>' +
      links + '</head><body><div id="p"></div></body></html>';
  }

  var NAME_HINTS = {
    "--err-card": "错误卡底",
    "--err-text": "错误卡文案",
    "--err-text-2": "关闭 / 状态次要",
    "--err-icon": "失败 icon",
    "--err-ok": "已恢复 icon",
    "--err-x-hover": "关闭钮悬停底",
    "--error-color": "错误色",
    "--success-color": "成功色",
    "--warning-color": "提示灯泡",
    "--bg-color-secondarycontainer": "次要容器底",
    "--bg-color-container": "卡片底",
    "--text-color-primary": "主要文字",
    "--text-color-secondary": "次要文字",
    "--text-color-fourth": "列表点",
    "--brand-color": "品牌 / 选中",
    "--brand-soft": "选中选项底",
    "--component-border": "描边",
    "--color-brand-12": "品牌浅底",
    "--text-color-placeholder": "占位 / 次级",
  };

  function frame(srcdoc) {
    var el = document.createElement("iframe");
    el.className = "lib-probe-frame";
    el.setAttribute("aria-hidden", "true");
    el.tabIndex = -1;
    el.srcdoc = srcdoc;
    document.body.appendChild(el);
    return new Promise(function (resolve) {
      el.addEventListener("load", function () {
        resolve(el.contentDocument);
      });
    });
  }

  function read(doc, token, kind) {
    if (!doc) return "";
    var raw = getComputedStyle(doc.documentElement).getPropertyValue(token).trim();
    if (!raw || kind !== "color") return raw;
    var probe = doc.getElementById("p");
    probe.style.backgroundColor = "var(" + token + ")";
    return getComputedStyle(probe).backgroundColor;
  }

  function same(a, b) {
    return a.replace(/\s+/g, "").toLowerCase() === b.replace(/\s+/g, "").toLowerCase();
  }

  function channel(part, unit) {
    var value = Number(part);
    if (unit) value *= 255;
    return Math.max(0, Math.min(255, Math.round(value))).toString(16).padStart(2, "0");
  }

  function formatChannels(parts, unit) {
    var hex = channel(parts[1], unit) + channel(parts[2], unit) + channel(parts[3], unit);
    if (parts[4] != null && Number(parts[4]) < 1) {
      return "#" + hex + " " + Math.round(Number(parts[4]) * 100) + "%";
    }
    return "#" + hex;
  }

  function formatColor(value) {
    var rgb = value.match(
      /rgba?\(\s*([\d.]+)[,\s]+([\d.]+)[,\s]+([\d.]+)(?:[,/\s]+([\d.]+))?\s*\)/i
    );
    if (rgb) return formatChannels(rgb, false);
    var srgb = value.match(
      /color\(\s*srgb\s+([\d.]+)\s+([\d.]+)\s+([\d.]+)(?:\s*\/\s*([\d.]+))?\s*\)/i
    );
    if (srgb) return formatChannels(srgb, true);
    return value;
  }

  function paint(cell, value, kind, isDefault) {
    if (!cell) return;
    cell.replaceChildren();
    if (!value) {
      cell.textContent = "—";
      return;
    }
    if (isDefault) {
      var sameLabel = document.createElement("span");
      sameLabel.className = "lib-same";
      sameLabel.textContent = "默认";
      cell.appendChild(sameLabel);
      return;
    }
    var wrap = document.createElement("span");
    wrap.className = "lib-value";
    if (kind === "color" && value) {
      var swatch = document.createElement("i");
      swatch.className = "lib-swatch";
      var token = cell.closest("[data-token]").dataset.token;
      if (token.startsWith("--toolbar-")) {
        swatch.classList.add("scope-" + cell.dataset.value);
        swatch.style.backgroundColor = "var(" + token + ")";
      } else {
        swatch.style.background = value;
      }
      wrap.appendChild(swatch);
    }
    var text = document.createElement("span");
    wrap.appendChild(text);
    cell.appendChild(wrap);
    text.textContent = kind === "color" ? formatColor(getComputedStyle(swatch).backgroundColor) : value;
  }

  function buildSpecTables() {
    document.querySelectorAll("[data-spec-table]").forEach(function (host) {
      if (host.querySelector("table")) return;
      var raw = host.getAttribute("data-tokens") || "";
      var tokens = raw.split(",").map(function (t) { return t.trim(); }).filter(Boolean);
      if (!tokens.length) return;
      var wrap = document.createElement("div");
      wrap.className = "lib-table-wrap";
      var table = document.createElement("table");
      table.className = "lib-table";
      table.innerHTML =
        "<thead><tr><th scope='col'>token</th><th scope='col'>名称</th><th scope='col'>默认值</th><th scope='col'>深色值</th></tr></thead>";
      var tbody = document.createElement("tbody");
      tokens.forEach(function (token) {
        var tr = document.createElement("tr");
        tr.setAttribute("data-token", token);
        tr.setAttribute("data-kind", "color");
        var name = NAME_HINTS[token] || token.replace(/^--/, "");
        tr.innerHTML =
          "<td><code>" + token + "</code></td>" +
          "<td>" + name + "</td>" +
          "<td data-value='light'>读取中</td>" +
          "<td data-value='dark'>读取中</td>";
        tbody.appendChild(tr);
      });
      table.appendChild(tbody);
      wrap.appendChild(table);
      host.appendChild(wrap);
    });
  }

  function fill(lightDoc, darkDoc) {
    document.querySelectorAll("[data-token]").forEach(function (row) {
      var token = row.getAttribute("data-token");
      var kind = row.getAttribute("data-kind") || "text";
      var lightValue = read(lightDoc, token, kind);
      var darkValue = read(darkDoc, token, kind);
      paint(row.querySelector("[data-value='light']"), lightValue, kind, false);
      paint(row.querySelector("[data-value='dark']"), darkValue, kind, same(lightValue, darkValue));
    });
  }

  function start() {
    buildSpecTables();
    if (!document.querySelector("[data-token]")) return;
    Promise.all([frame(probePage(false)), frame(probePage(true))]).then(function (docs) {
      fill(docs[0], docs[1]);
    });
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start);
  else start();
})();
