(function () {
  var PALETTE = [
    ["#1f9d55", "#147a40"],
    ["#8be0a4", "#5fcf86"],
    ["#22c55e", "#16a34a"],
    ["#14532d", "#052e16"],
    ["#6b8f3a", "#3f6212"],
    ["#f8fafc", "#e2e8f0"],
    ["#0f172a", "#020617"],
    ["#86efac", "#4ade80"],
  ];

  function tileSvg(index) {
    var pair = PALETTE[index % PALETTE.length];
    var label = String(index + 1);
    var ink = index % PALETTE.length === 5 ? "#334155" : "#ffffff";
    return (
      "data:image/svg+xml," +
      encodeURIComponent(
        '<svg xmlns="http://www.w3.org/2000/svg" width="320" height="320" viewBox="0 0 320 320">' +
          '<defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1">' +
          '<stop offset="0" stop-color="' +
          pair[0] +
          '"/><stop offset="1" stop-color="' +
          pair[1] +
          '"/></linearGradient></defs>' +
          '<rect width="320" height="320" fill="url(#g)"/>' +
          '<text x="160" y="172" text-anchor="middle" font-size="48" font-family="sans-serif" fill="' +
          ink +
          '">' +
          label +
          "</text></svg>"
      )
    );
  }

  function images(count) {
    var list = [];
    for (var i = 0; i < count; i += 1) {
      list.push({ src: tileSvg(i), alt: "图片 " + (i + 1) });
    }
    return list;
  }

  function mount(selector, count) {
    var host = document.querySelector(selector);
    if (host) host.images = images(count);
  }

  mount("[data-grid-main]", 5);
  mount("[data-grid-two]", 2);
  mount("[data-grid-four]", 4);
  mount("[data-grid-eight]", 8);
})();
