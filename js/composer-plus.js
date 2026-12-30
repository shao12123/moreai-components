/**
 * Chat「+」更多功能菜单：主项 + 工具/专家/技能/连接器二级面板。
 * 用法：容器加 data-composer-plus；可预置 .composer-plus-menu，否则自动注入。
 * initComposerPlus(root, { onSelect(key) }) — onSelect Back false 时保持菜单打开。
 */
(function (global) {
  var MENU_HTML = "<div class=\"composer-plus-menu\" role=\"menu\" hidden>\n                  <button type=\"button\" role=\"menuitem\" data-plus=\"upload\">\n                    <svg class=\"composer-plus-ico\" viewBox=\"0 0 14 14\" fill=\"currentColor\" aria-hidden=\"true\"><path d=\"M12.25 6.417c.322 0 .583.261.583.583V12.25c0 .322-.261.583-.583.583H1.75A.583.583 0 0 1 1.167 12.25V7.002c0-.322.261-.583.583-.583s.583.261.583.583V11.667H11.667V7c0-.322.261-.583.583-.583ZM7.101 1.177l.017.003a.875.875 0 0 1 .294.158L10.037 3.963a.583.583 0 1 1-.824.824L7.581 3.155V9.333a.583.583 0 0 1-1.167 0V3.16L4.787 4.787a.583.583 0 1 1-.824-.824L6.57 1.354a.9.9 0 0 1 .044-.041l.018-.016a.875.875 0 0 1 .469-.12Z\"/></svg>\n                    <span>Upload files</span>\n                  </button>\n                  <div class=\"composer-plus-divider\" aria-hidden=\"true\"></div>\n                  <button type=\"button\" role=\"menuitem\" data-plus=\"kb\">\n                    <svg class=\"composer-plus-ico\" viewBox=\"0 0 14 14\" fill=\"currentColor\" aria-hidden=\"true\"><path d=\"M11.04 8.15625C11.1863 7.86937 11.5372 7.75528 11.8242 7.90137C12.3729 8.18096 12.819 8.62711 13.0986 9.17578C13.2747 9.52128 13.3481 9.89515 13.3828 10.3203C13.417 10.7386 13.417 11.2568 13.417 11.9004V12.25C13.4168 12.572 13.1551 12.834 12.833 12.834C12.5112 12.8337 12.2501 12.5719 12.25 12.25V11.9004C12.25 11.2376 12.2501 10.7748 12.2207 10.415C12.1919 10.0625 12.1377 9.85961 12.0596 9.70605C11.8918 9.37685 11.6241 9.10823 11.2949 8.94043C11.008 8.79414 10.8939 8.44324 11.04 8.15625ZM6.18359 7.58301C6.82712 7.58301 7.34543 7.58302 7.76367 7.61719C8.18861 7.65193 8.56187 7.72545 8.90723 7.90137C9.45598 8.18099 9.90299 8.62703 10.1826 9.17578C10.3586 9.52123 10.4321 9.89523 10.4668 10.3203C10.5009 10.7386 10.5 11.2568 10.5 11.9004V12.25C10.5 12.5721 10.239 12.8328 9.91699 12.833H1.16699C0.844825 12.833 0.583007 12.5722 0.583007 12.25V11.9004C0.583007 11.2568 0.583032 10.7386 0.617186 10.3203C0.651917 9.89523 0.725397 9.52123 0.901366 9.17578C1.18095 8.62724 1.62723 8.18096 2.17578 7.90137C2.52123 7.72541 2.89523 7.65192 3.32031 7.61719C3.73861 7.58303 4.25679 7.58301 4.90039 7.58301H6.18359ZM4.90039 8.75C4.23747 8.75 3.77484 8.74991 3.41504 8.7793C3.06206 8.80814 2.8587 8.86216 2.70508 8.94043C2.37598 9.10818 2.10818 9.37597 1.94043 9.70508C1.86216 9.8587 1.80814 10.0621 1.7793 10.415C1.75349 10.731 1.75144 11.1264 1.75098 11.667H9.33203C9.33156 11.1264 9.32952 10.731 9.30371 10.415C9.27487 10.0621 9.22084 9.8587 9.14258 9.70508C8.97482 9.37603 8.707 9.10816 8.37793 8.94043C8.22433 8.86222 8.02081 8.80812 7.66797 8.7793C7.30829 8.74994 6.84608 8.75 6.18359 8.75H4.90039ZM5.54199 1.16699C6.99159 1.16717 8.16699 2.34235 8.16699 3.79199C8.16682 5.24148 6.99148 6.41682 5.54199 6.41699C4.09235 6.41699 2.91717 5.24159 2.91699 3.79199C2.91699 2.34225 4.09224 1.16699 5.54199 1.16699ZM9.01074 1.74121C9.17698 1.46533 9.53561 1.37587 9.81152 1.54199C10.5722 2.00044 11.083 2.83653 11.083 3.79199C11.0829 4.74726 10.572 5.5826 9.81152 6.04102C9.53568 6.20709 9.17703 6.11849 9.01074 5.84277C8.84462 5.56686 8.93408 5.20823 9.20996 5.04199C9.63463 4.78588 9.91688 4.32144 9.91699 3.79199C9.91699 3.26235 9.6348 2.79716 9.20996 2.54102C8.93417 2.37483 8.84484 2.01709 9.01074 1.74121ZM5.54199 2.33301C4.73657 2.33301 4.08301 2.98658 4.08301 3.79199C4.08318 4.59726 4.73668 5.25 5.54199 5.25C6.34715 5.24982 6.99982 4.59715 7 3.79199C7 2.98669 6.34726 2.33318 5.54199 2.33301Z\"/></svg>\n                    <span>Knowledge base</span>\n                  </button>\n                  <button type=\"button\" role=\"menuitem\" data-plus=\"template\">\n                    <svg class=\"composer-plus-ico\" viewBox=\"0 0 14 14\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.17\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><path d=\"M1.167 1.75h11.666\"/><path d=\"M12.25 1.75v6.417a1.167 1.167 0 0 1-1.167 1.166H2.917A1.167 1.167 0 0 1 1.75 8.167V1.75\"/><path d=\"m4.083 12.25 2.917-2.917 2.917 2.917\"/></svg>\n                    <span>Inspiration</span>\n                  </button>\n                  <button type=\"button\" role=\"menuitem\" data-plus=\"tools\" data-has-sub>\n                    <svg class=\"composer-plus-ico\" viewBox=\"0 0 14 14\" fill=\"currentColor\" aria-hidden=\"true\"><path d=\"M8.458 1.458a1.167 1.167 0 0 1 1.167 1.167v.583h2.333A1.167 1.167 0 0 1 13.125 4.375v2.333a1.167 1.167 0 0 1-.875 1.128V11.083a1.75 1.75 0 0 1-1.458 1.459H3.208A1.75 1.75 0 0 1 1.75 11.083V7.836A1.167 1.167 0 0 1 .875 6.708V4.375A1.167 1.167 0 0 1 2.042 3.208H4.375v-.583a1.167 1.167 0 0 1 1.167-1.167h2.916Zm-5.541 9.625h7.875V7.875H10.208v.583a.583.583 0 1 1-1.166 0v-.583H4.958v.583a.583.583 0 1 1-1.166 0v-.583H2.917v3.208ZM2.042 6.708h1.75a.583.583 0 0 1 1.166 0h4.084a.583.583 0 0 1 1.166 0h1.75V4.375H2.042v2.333Zm3.5-3.5h2.916v-.583H5.542v.583Z\"/></svg>\n                    <span>Tools</span>\n                    <svg class=\"composer-plus-chev\" viewBox=\"0 0 16 16\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.5\" aria-hidden=\"true\"><path d=\"m6 4 4 4-4 4\"/></svg>\n                  </button>\n                  <button type=\"button\" role=\"menuitem\" data-plus=\"expert\" data-has-sub>\n                    <svg class=\"composer-plus-ico\" viewBox=\"64 48 896 896\" fill=\"currentColor\" aria-hidden=\"true\"><path d=\"M768 469.333a192 192 0 1 1-191.744 201.856L576 661.333c0-29.739-6.827-51.627-16.853-64.981-8.619-11.52-22.187-20.352-47.147-20.352s-38.528 8.832-47.147 20.352c-9.984 13.355-16.853 35.243-16.853 64.981l-.256 9.856A192 192 0 1 1 402.688 537.6c25.984-29.995 63.403-46.891 109.312-46.891 45.867 0 83.285 16.896 109.227 46.891A191.573 191.573 0 0 1 768 469.333zM256 554.667a106.667 106.667 0 1 0 0 213.333 106.667 106.667 0 0 0 0-213.333zm512 0a106.667 106.667 0 1 0 0 213.333 106.667 106.667 0 0 0 0-213.333z\"/><path d=\"M298.667 170.667H256a85.333 85.333 0 0 0-85.333 85.333v170.667H85.333V256A170.667 170.667 0 0 1 256 85.333h42.667v85.334zM768 85.333A170.667 170.667 0 0 1 938.667 256v170.667h-85.334V256A85.333 85.333 0 0 0 768 170.667h-42.667V85.333H768z\"/></svg>\n                    <span>Experts</span>\n                    <svg class=\"composer-plus-chev\" viewBox=\"0 0 16 16\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.5\" aria-hidden=\"true\"><path d=\"m6 4 4 4-4 4\"/></svg>\n                  </button>\n                  <button type=\"button\" role=\"menuitem\" data-plus=\"skill\" data-has-sub>\n                    <svg class=\"composer-plus-ico\" viewBox=\"48 48 928 928\" fill=\"currentColor\" aria-hidden=\"true\"><path d=\"M811.179 649.6c4.053-15.36 26.027-15.36 30.037 0v.085c7.893 30.208 21.163 54.443 39.851 73.173 18.603 18.646 42.923 32 73.216 39.851 15.36 4.053 15.36 25.984 0 29.995-30.293 7.893-54.613 21.163-73.216 39.851-18.645 18.602-32 42.965-39.851 73.258-4.053 15.36-26.027 15.36-30.037 0-7.893-30.293-21.205-54.613-39.851-73.258-18.645-18.603-42.965-32-73.216-39.851-15.402-4.011-15.402-25.941 0-29.995 30.293-7.893 54.613-21.205 73.216-39.851 18.603-18.645 32-43.008 39.851-73.258z\"/><path d=\"M398.336 146.048c21.248-80.939 136.405-80.939 157.653 0l.085.683c18.133 69.162 47.957 122.624 88.32 163.2l7.723 7.424c36.779 34.133 83.883 60.245 143.104 77.397l12.885 3.541v.043c80.981 21.205 80.981 136.405 0 157.611-69.632 18.133-123.349 48.042-163.627 88.448h-.042c-40.32 40.363-70.358 94.08-88.449 163.669-21.248 80.981-136.405 80.981-157.653.085v-.085c-18.176-69.589-48.085-123.307-88.533-163.584v-.043c-40.363-40.32-94.08-70.4-163.67-88.491h-.085c-80.981-21.205-80.896-136.405 0-157.61l.085-.043c69.632-18.133 123.307-48.085 163.584-88.491l.043-.042c40.362-40.363 70.4-94.038 88.533-163.627l.043-.085zm78.763 35.285c-21.76 75.734-57.259 138.923-107.008 188.672h.042c-49.835 50.049-113.152 85.419-188.885 107.094 75.733 21.76 139.008 57.173 188.8 106.965l9.771 10.069c44.842 48.214 77.056 108.118 97.28 178.774 21.76-75.734 57.173-139.009 107.008-188.8 49.835-50.006 113.152-85.291 188.843-106.966-75.734-21.76-139.051-57.088-188.843-106.88l-.043-.042c-49.92-50.091-85.248-113.281-106.965-188.886z\"/></svg>\n                    <span>Skills</span>\n                    <svg class=\"composer-plus-chev\" viewBox=\"0 0 16 16\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.5\" aria-hidden=\"true\"><path d=\"m6 4 4 4-4 4\"/></svg>\n                  </button>\n                  <button type=\"button\" role=\"menuitem\" data-plus=\"connector\" data-has-sub>\n                    <svg class=\"composer-plus-ico\" viewBox=\"0 0 14 14\" fill=\"currentColor\" aria-hidden=\"true\"><path d=\"M2.917 7.875A2.917 2.917 0 0 1 5.833 4.958H8.75a.583.583 0 1 1 0 1.167H5.833a1.75 1.75 0 0 0 0 3.5H10.5a1.75 1.75 0 0 0 1.312-2.908.583.583 0 1 1 .825-.823A2.917 2.917 0 0 1 10.5 10.792H5.833a2.917 2.917 0 0 1-2.916-2.917Z\"/><path d=\"M9.917 5.542A1.75 1.75 0 0 0 8.167 3.792H3.5a1.75 1.75 0 0 0-1.313 2.907.583.583 0 1 1-.824.823A2.917 2.917 0 0 1 3.5 2.625h4.667a2.917 2.917 0 0 1 0 5.833H5.25a.583.583 0 1 1 0-1.166h2.917a1.75 1.75 0 0 0 1.75-1.75Z\"/></svg>\n                    <span>Connectors</span>\n                    <svg class=\"composer-plus-chev\" viewBox=\"0 0 16 16\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.5\" aria-hidden=\"true\"><path d=\"m6 4 4 4-4 4\"/></svg>\n                  </button>\n\n                  <div class=\"composer-plus-sub composer-plus-panel\" data-sub=\"tools\" hidden>\n                    <button type=\"button\" role=\"menuitem\">Web search</button>\n                    <button type=\"button\" role=\"menuitem\">Terminal</button>\n                    <div class=\"composer-plus-panel-foot\">\n                      <button type=\"button\" role=\"menuitem\">\n                        <svg viewBox=\"0 0 16 16\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.5\" aria-hidden=\"true\"><path d=\"M4 12 12 4M7 4h5v5\"/></svg>\n                        <span>Manage tools</span>\n                      </button>\n                    </div>\n                  </div>\n\n                  <div class=\"composer-plus-sub composer-plus-panel is-resource\" data-sub=\"expert\" hidden>\n                    <label class=\"composer-plus-search\">\n                      <svg viewBox=\"0 0 16 16\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.5\" aria-hidden=\"true\"><circle cx=\"7\" cy=\"7\" r=\"4.5\"/><path d=\"m10.5 10.5 3 3\"/></svg>\n                      <input type=\"search\" placeholder=\"Search experts…\" data-plus-filter=\"expert\" autocomplete=\"off\">\n                    </label>\n                    <div class=\"composer-plus-list\" data-plus-list=\"expert\">\n                      <button type=\"button\" role=\"menuitem\" data-filter-text=\"Web development expert\">\n                        <span class=\"composer-plus-avatar\" style=\"--tone:#3C6EE8\">W</span>\n                        <span>Web development expert</span>\n                      </button>\n                      <button type=\"button\" role=\"menuitem\" data-filter-text=\"Web novel expert team\">\n                        <span class=\"composer-plus-avatar\" style=\"--tone:#E85D9A\">N</span>\n                        <span>Web novel expert team</span>\n                      </button>\n                      <button type=\"button\" role=\"menuitem\" data-filter-text=\"Paper workflow expert team\">\n                        <span class=\"composer-plus-avatar\" style=\"--tone:#6B7CFF\">P</span>\n                        <span>Paper workflow expert team</span>\n                      </button>\n                      <button type=\"button\" role=\"menuitem\" data-filter-text=\"UI UX frontend engineer\">\n                        <span class=\"composer-plus-avatar\" style=\"--tone:#1FA97A\">UI</span>\n                        <span>UI / UX / frontend engineer</span>\n                      </button>\n                      <button type=\"button\" role=\"menuitem\" data-filter-text=\"Trading analysis team\">\n                        <span class=\"composer-plus-avatar\" style=\"--tone:#F0A020\">T</span>\n                        <span>Trading analysis team</span>\n                      </button>\n                    </div>\n                    <div class=\"composer-plus-panel-foot\">\n                      <button type=\"button\" role=\"menuitem\">\n                        <svg viewBox=\"0 0 16 16\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.5\" aria-hidden=\"true\"><path d=\"M4 12 12 4M7 4h5v5\"/></svg>\n                        <span>Browse more experts</span>\n                      </button>\n                    </div>\n                  </div>\n\n                  <div class=\"composer-plus-sub composer-plus-panel is-resource is-wide\" data-sub=\"skill\" hidden>\n                    <label class=\"composer-plus-search\">\n                      <svg viewBox=\"0 0 16 16\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.5\" aria-hidden=\"true\"><circle cx=\"7\" cy=\"7\" r=\"4.5\"/><path d=\"m10.5 10.5 3 3\"/></svg>\n                      <input type=\"search\" placeholder=\"Search skills…\" data-plus-filter=\"skill\" autocomplete=\"off\">\n                    </label>\n                    <div class=\"composer-plus-list\" data-plus-list=\"skill\">\n                      <button type=\"button\" role=\"menuitem\" data-filter-text=\"Full-page text-to-image slides\">\n                        <span class=\"composer-plus-avatar\" style=\"--tone:#8B5CF6\">S</span>\n                        <span>Full-page text-to-image slides</span>\n                      </button>\n                      <button type=\"button\" role=\"menuitem\" data-filter-text=\"Webpage capture & annotate\">\n                        <span class=\"composer-plus-avatar\" style=\"--tone:#0EA5E9\">C</span>\n                        <span>Webpage capture & annotate</span>\n                      </button>\n                      <button type=\"button\" role=\"menuitem\" data-filter-text=\"Spreadsheet cleanup assistant\">\n                        <span class=\"composer-plus-avatar\" style=\"--tone:#10B981\">D</span>\n                        <span>Spreadsheet cleanup assistant</span>\n                      </button>\n                    </div>\n                    <div class=\"composer-plus-panel-foot\">\n                      <button type=\"button\" role=\"menuitem\">\n                        <svg viewBox=\"0 0 16 16\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.5\" aria-hidden=\"true\"><path d=\"M8 3v7M5 6.5 8 3.5l3 3\"/><path d=\"M3.5 12.5h9\"/></svg>\n                        <span>Upload local skill</span>\n                      </button>\n                      <button type=\"button\" role=\"menuitem\">\n                        <svg viewBox=\"0 0 16 16\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.5\" aria-hidden=\"true\"><circle cx=\"8\" cy=\"8\" r=\"2\"/><path d=\"M8 2.5v1.2M8 12.3v1.2M2.5 8h1.2M12.3 8h1.2M4.1 4.1l.85.85M11.05 11.05l.85.85M11.9 4.1l-.85.85M4.95 11.05l-.85.85\"/></svg>\n                        <span>Manage skills</span>\n                      </button>\n                    </div>\n                  </div>\n\n                  <div class=\"composer-plus-sub composer-plus-panel is-resource\" data-sub=\"connector\" hidden>\n                    <label class=\"composer-plus-search\">\n                      <svg viewBox=\"0 0 16 16\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.5\" aria-hidden=\"true\"><circle cx=\"7\" cy=\"7\" r=\"4.5\"/><path d=\"m10.5 10.5 3 3\"/></svg>\n                      <input type=\"search\" placeholder=\"Search connectors…\" data-plus-filter=\"connector\" autocomplete=\"off\">\n                    </label>\n                    <div class=\"composer-plus-list\" data-plus-list=\"connector\">\n                      <button type=\"button\" role=\"menuitem\" data-filter-text=\"Feishu Docs\">\n                        <span class=\"composer-plus-avatar\" style=\"--tone:#3370FF\">F</span>\n                        <span>Feishu Docs</span>\n                      </button>\n                      <button type=\"button\" role=\"menuitem\" data-filter-text=\"GitHub\">\n                        <span class=\"composer-plus-avatar\" style=\"--tone:#24292F\">GH</span>\n                        <span>GitHub</span>\n                      </button>\n                      <button type=\"button\" role=\"menuitem\" data-filter-text=\"Notion\">\n                        <span class=\"composer-plus-avatar\" style=\"--tone:#111111\">No</span>\n                        <span>Notion</span>\n                      </button>\n                    </div>\n                    <div class=\"composer-plus-panel-foot\">\n                      <button type=\"button\" role=\"menuitem\">\n                        <svg viewBox=\"0 0 16 16\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.5\" aria-hidden=\"true\"><path d=\"M4 12 12 4M7 4h5v5\"/></svg>\n                        <span>Manage connectors</span>\n                      </button>\n                    </div>\n                  </div>\n                </div>\n";

  var PLUS_KEYS = {
    "Upload files": "composerPlus.upload",
    "Knowledge base": "composerPlus.kb",
    Inspiration: "composerPlus.template",
    Tools: "composerPlus.tools",
    Experts: "composerPlus.expert",
    Skills: "composerPlus.skill",
    Connectors: "composerPlus.connector",
    "Manage tools": "composerPlus.manageTools",
    "Web development expert": "composerPlus.expert.web",
    "Web novel expert team": "composerPlus.expert.novel",
    "Paper workflow expert team": "composerPlus.expert.paper",
    "UI / UX / frontend engineer": "composerPlus.expert.ui",
    "Trading analysis team": "composerPlus.expert.trading",
    "Browse more experts": "composerPlus.expert.more",
    "Full-page text-to-image slides": "composerPlus.skill.slides",
    "Webpage capture & annotate": "composerPlus.skill.capture",
    "Spreadsheet cleanup assistant": "composerPlus.skill.sheet",
    "Upload local skill": "composerPlus.skill.upload",
    "Manage skills": "composerPlus.skill.manage",
    "Feishu Docs": "composerPlus.connector.feishu",
    GitHub: "composerPlus.connector.github",
    Notion: "composerPlus.connector.notion",
    "Manage connectors": "composerPlus.connector.manage",
    "Search experts…": "composerPlus.search.expert",
    "Search skills…": "composerPlus.search.skill",
    "Search connectors…": "composerPlus.search.connector",
  };

  function plusText(key, fallback, el) {
    var api = globalThis.__MAI_I18N__;
    if (!api || typeof api.t !== "function") return fallback;
    var host = el && el.closest ? el.closest("[locale]") : null;
    var override = host && host.getAttribute("locale");
    var text = override ? api.t(key, null, override) : api.t(key);
    return text && text !== key ? text : fallback;
  }

  function applyPlusLabels(menu) {
    if (!menu) return;
    menu.querySelectorAll("span").forEach(function (span) {
      var key = span.getAttribute("data-i18n");
      if (!key) {
        key = PLUS_KEYS[(span.textContent || "").trim()];
        if (key) span.setAttribute("data-i18n", key);
      }
      if (!key) return;
      if (!span.hasAttribute("data-i18n-fallback")) {
        span.setAttribute("data-i18n-fallback", (span.textContent || "").trim());
      }
      span.textContent = plusText(key, span.getAttribute("data-i18n-fallback"), menu);
    });
    menu.querySelectorAll("input[placeholder]").forEach(function (input) {
      var key = input.getAttribute("data-i18n");
      if (!key) {
        key = PLUS_KEYS[input.getAttribute("placeholder") || ""];
        if (key) input.setAttribute("data-i18n", key);
      }
      if (!key) return;
      if (!input.hasAttribute("data-i18n-fallback")) {
        input.setAttribute("data-i18n-fallback", input.getAttribute("placeholder") || "");
      }
      input.setAttribute("placeholder", plusText(key, input.getAttribute("data-i18n-fallback"), menu));
    });
  }

  function initComposerPlus(root, options) {
    if (!root || root.dataset.composerPlusReady === "1") return null;
    root.dataset.composerPlusReady = "1";
    options = options || {};

    var plusBtn = root.querySelector(".composer-plus, [data-composer-plus-trigger], .home-icon-btn");
    if (!plusBtn) return null;

    var plusMenu = root.querySelector(".composer-plus-menu");
    if (!plusMenu) {
      root.insertAdjacentHTML("beforeend", MENU_HTML);
      plusMenu = root.querySelector(".composer-plus-menu");
    }
    if (!plusMenu) return null;
    applyPlusLabels(plusMenu);

    if (!plusBtn.hasAttribute("aria-expanded")) plusBtn.setAttribute("aria-expanded", "false");
    if (!plusBtn.hasAttribute("aria-haspopup")) plusBtn.setAttribute("aria-haspopup", "menu");

    function closePlusSubs() {
      plusMenu.querySelectorAll(".composer-plus-sub").forEach(function (el) {
        el.hidden = true;
      });
      plusMenu.querySelectorAll("[data-has-sub]").forEach(function (el) {
        el.classList.remove("is-on");
      });
    }

    function openPlusSub(key) {
      closePlusSubs();
      var item = plusMenu.querySelector('[data-plus="' + key + '"]');
      var sub = plusMenu.querySelector('[data-sub="' + key + '"]');
      if (!item || !sub) return;
      sub.hidden = false;
      item.classList.add("is-on");
    }

    function closePlus() {
      plusMenu.hidden = true;
      plusBtn.setAttribute("aria-expanded", "false");
      closePlusSubs();
    }

    function openPlus() {
      plusMenu.hidden = false;
      plusBtn.setAttribute("aria-expanded", "true");
    }

    var listeners = new AbortController();
    function listen(target, type, handler) {
      target.addEventListener(type, handler, { signal: listeners.signal });
    }

    listen(plusBtn, "click", function (e) {
      e.preventDefault();
      e.stopPropagation();
      if (plusMenu.hidden) openPlus();
      else closePlus();
    });

    plusMenu.querySelectorAll("[data-plus]").forEach(function (item) {
      var key = item.getAttribute("data-plus");
      if (item.hasAttribute("data-has-sub")) {
        listen(item, "mouseenter", function () {
          openPlusSub(key);
        });
        listen(item, "focus", function () {
          openPlusSub(key);
        });
      } else {
        listen(item, "mouseenter", closePlusSubs);
      }
      listen(item, "click", function (e) {
        e.preventDefault();
        e.stopPropagation();
        if (item.hasAttribute("data-has-sub")) {
          openPlusSub(key);
          return;
        }
        if (typeof options.onSelect === "function") {
          var keep = options.onSelect(key, item) === false;
          if (keep) return;
        }
        closePlus();
      });
    });

    plusMenu.querySelectorAll(".composer-plus-sub").forEach(function (sub) {
      listen(sub, "mouseenter", function () {
        openPlusSub(sub.getAttribute("data-sub"));
      });
    });

    plusMenu.querySelectorAll(".composer-plus-sub button[role=menuitem]").forEach(function (btn) {
      listen(btn, "click", function (e) {
        e.preventDefault();
        e.stopPropagation();
        if (typeof options.onSelect === "function") {
          var subKey = btn.closest("[data-sub]");
          options.onSelect(subKey ? subKey.getAttribute("data-sub") : "sub", btn);
        }
        closePlus();
      });
    });

    plusMenu.querySelectorAll("[data-plus-filter]").forEach(function (input) {
      listen(input, "input", function () {
        var key = input.getAttribute("data-plus-filter");
        var list = plusMenu.querySelector('[data-plus-list="' + key + '"]');
        if (!list) return;
        var q = (input.value || "").trim().toLowerCase();
        list.querySelectorAll("[data-filter-text]").forEach(function (row) {
          var text = (row.getAttribute("data-filter-text") || "").toLowerCase();
          row.hidden = q !== "" && text.indexOf(q) === -1;
        });
      });
      listen(input, "click", function (e) {
        e.stopPropagation();
      });
      listen(input, "keydown", function (e) {
        e.stopPropagation();
      });
    });

    listen(document, "click", function (e) {
      if (!root.contains(e.target)) closePlus();
    });
    listen(document, "keydown", function (e) {
      if (e.key === "Escape") closePlus();
    });

    function destroy() {
      listeners.abort();
      closePlus();
      delete root.dataset.composerPlusReady;
    }
    return { close: closePlus, open: openPlus, openSub: openPlusSub, destroy: destroy };
  }

  function autoInit() {
    document.querySelectorAll("[data-composer-plus]:not([data-composer-plus-manual])").forEach(function (el) {
      initComposerPlus(el);
    });
  }

  document.addEventListener("mai-locale", function () {
    document.querySelectorAll(".composer-plus-menu").forEach(applyPlusLabels);
  });

  global.initComposerPlus = initComposerPlus;
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", autoInit);
  } else {
    autoInit();
  }
})(typeof window !== "undefined" ? window : this);
