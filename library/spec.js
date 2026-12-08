/* 规格表：从 tokens.css 读默认值和深色值。深色与默认相同则写「默认」。 */
(function () {
  var lightSrc =
    "<!DOCTYPE html><html><head><link rel='stylesheet' href='../tokens/tokens.css'></head><body><div id='p'></div></body></html>";
  var darkSrc =
    "<!DOCTYPE html><html class='dark theme-dark'><head><link rel='stylesheet' href='../tokens/tokens.css'></head><body><div id='p'></div></body></html>";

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
    if (kind !== "color") {
      return getComputedStyle(doc.documentElement).getPropertyValue(token).trim();
    }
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
    cell.replaceChildren();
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
      swatch.style.background = value;
      wrap.appendChild(swatch);
    }
    var text = document.createElement("span");
    text.textContent = kind === "color" ? formatColor(value) : value || "—";
    wrap.appendChild(text);
    cell.appendChild(wrap);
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
    if (!document.querySelector("[data-token]")) return;
    Promise.all([frame(lightSrc), frame(darkSrc)]).then(function (docs) {
      fill(docs[0], docs[1]);
    });
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start);
  else start();
})();
