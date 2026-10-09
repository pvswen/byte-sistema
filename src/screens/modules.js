/* Mapa de Aventuras: sugestão da área, abas das 5 áreas, busca sem acentos, filtro e 6 cartões por página. */
(function (root) {
  "use strict";

  var Byte = root.Byte;
  var util = Byte.util;
  var html = util.html;
  var ui = Byte.ui;
  var P = Byte.progress;
  var PAGE_SIZE = 6;
  var FILTERS = [["all", "Todos"], ["available", "Disponíveis"], ["started", "Em andamento"], ["done", "Concluídos"]];

  function currentArea(app) {
    return app.catalog.areas.find(function (area) { return area.key === app.state.browse.category; }) || app.catalog.areas[0];
  }

  function entries(app, area) {
    var browse = app.state.browse;
    var query = util.normalizeSearch(browse.query);
    return area.modules.map(function (module) { return P.overview(app.state, module); }).filter(function (entry) {
      var matches = !query || util.normalizeSearch(entry.module.title + " " + entry.module.topic.name).indexOf(query) >= 0;
      var filter = browse.filter;
      var status = filter === "all" || (filter === "done" && entry.done) || (filter === "started" && entry.started) ||
        (filter === "available" && !entry.done && !entry.started && !entry.locked);
      return matches && status;
    });
  }

  function heroCard(app, area) {
    var next = P.recommended(app.catalog, app.state, area.key);
    var eyebrow = P.areaDoneCount(app.state, area) === area.modules.length ? "Área concluída" : next.started ? "Continue de onde parou" : "Sugestão para começar";
    return html`<section class="card stack hero-card" aria-labelledby="hero-title">
      ${ui.photo(next.module.photo, "hero-photo")}
      <div><p class="eyebrow">${eyebrow}</p><h2 id="hero-title">${next.module.title}</h2><p class="muted">${next.detail}</p></div>
      ${ui.button({ variant: "primary", action: "module.open", data: { area: next.module.area, index: next.module.index }, icon: next.done ? "replay" : "play_arrow", label: next.action + " módulo", key: "hero-open" })}
    </section>`;
  }

  function render(app) {
    var area = currentArea(app);
    var browse = app.state.browse;
    var list = entries(app, area);
    var pageCount = Math.max(1, Math.ceil(list.length / PAGE_SIZE));
    browse.page = Math.max(0, Math.min(pageCount - 1, browse.page));
    var visible = list.slice(browse.page * PAGE_SIZE, browse.page * PAGE_SIZE + PAGE_SIZE);
    var tabs = ui.tabs({
      label: "Áreas de aprendizagem", action: "modules.area", controls: "modules-panel", cls: "area-tabs",
      items: app.catalog.areas.map(function (item) {
        return { id: "area-tab-" + item.key, label: item.label, detail: P.areaDoneCount(app.state, item) + " de " + item.modules.length, image: item.logo, selected: item.key === area.key, data: { area: item.key } };
      })
    });
    return html`<div class="split modules">
      <div class="stack">
        ${ui.companion(app, "modules", { text: "Escolha um tema ou continue de onde parou." })}
        <h1 class="sr-only">Mapa de Aventuras</h1>
        ${heroCard(app, area)}
      </div>
      <div class="stack">
        ${tabs}
        <section class="stack" id="modules-panel" role="tabpanel" aria-labelledby="area-tab-${area.key}">
          <form class="row" role="search" aria-label="Buscar módulos" data-submit="modules.search">
            <label class="fill"><span class="sr-only">Buscar tema em ${area.label}</span>
              <input class="field" id="module-search" name="query" type="search" maxlength="80" value="${browse.query}" placeholder="Buscar tema" autocomplete="off" data-key="module-search"></label>
            <label><span class="sr-only">Situação dos módulos</span>
              <select class="field" id="module-filter" name="filter" data-change="modules.filter" data-key="module-filter">${FILTERS.map(function (item) {
                return html`<option value="${item[0]}"${util.raw(browse.filter === item[0] ? " selected" : "")}>${item[1]}</option>`;
              })}</select></label>
            ${ui.button({ cls: "search-button", icon: "search", label: "Buscar", type: "submit", key: "module-search-submit" })}
          </form>
          <p class="results-count small muted" role="status">${list.length} ${list.length === 1 ? "módulo encontrado" : "módulos encontrados"} em ${area.label}</p>
          ${visible.length ? html`<ul class="grid module-grid">${visible.map(function (entry) { return html`<li>${ui.moduleCard(entry)}</li>`; })}</ul>`
            : html`<div class="empty-state stack"><strong>Nenhum módulo encontrado</strong><p>Tente outro tema ou limpe os filtros.</p>${ui.button({ action: "modules.clear", label: "Limpar filtros", icon: "close" })}</div>`}
          ${ui.pager({ page: browse.page, count: pageCount, action: "modules.page", label: "Páginas de módulos" })}
        </section>
      </div>
    </div>`;
  }

  var actions = Byte.actions;
  actions["modules.area"] = function (app, element) {
    var browse = app.state.browse;
    if (browse.category === element.dataset.area) return;
    browse.category = element.dataset.area;
    browse.page = 0;
    app.commit();
    app.render();
  };
  actions["modules.search"] = function (app, form) {
    var browse = app.state.browse;
    browse.query = String(form.elements.query.value || "").slice(0, 80).trim();
    browse.filter = form.elements.filter.value;
    browse.page = 0;
    app.commit();
    app.render();
  };
  actions["modules.filter"] = function (app, select) {
    var browse = app.state.browse;
    browse.filter = select.value;
    var input = root.document.getElementById("module-search");
    if (input) browse.query = String(input.value || "").slice(0, 80).trim();
    browse.page = 0;
    app.commit();
    app.render();
  };
  actions["modules.clear"] = function (app) {
    var browse = app.state.browse;
    browse.query = "";
    browse.filter = "all";
    browse.page = 0;
    app.ui.focusRequest = "module-search";
    app.commit();
    app.render();
  };
  actions["modules.page"] = function (app, element) {
    app.state.browse.page = Math.max(0, Number(element.dataset.page) || 0);
    app.commit();
    app.render();
  };

  Byte.screens.modules = {
    render: render,
    voice: function (app) {
      var area = currentArea(app);
      var next = P.recommended(app.catalog, app.state, area.key);
      return { id: "modules-" + area.key, text: "Mapa de Aventuras. Área " + area.label + ". Sugestão: " + next.module.title + ". Use as abas para trocar de área, a busca para encontrar um tema e os botões de página para ver mais módulos." };
    }
  };
})(typeof window !== "undefined" ? window : globalThis);
