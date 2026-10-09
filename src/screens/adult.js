/* Progresso: métricas gerais, abas das 5 áreas com contagem, 6 cartões por página e o próximo passo. */
(function (root) {
  "use strict";

  var Byte = root.Byte;
  var html = Byte.util.html;
  var ui = Byte.ui;
  var icon = ui.icon;
  var P = Byte.progress;
  var PAGE_SIZE = 6;

  function render(app) {
    var state = app.state;
    var browse = state.browse;
    var area = app.catalog.areas.find(function (item) { return item.key === browse.progressCategory; }) || app.catalog.areas[0];
    var totals = P.totals(app.catalog, state);
    var allDone = totals.done === totals.total;
    var pageCount = Math.ceil(area.modules.length / PAGE_SIZE);
    browse.progressPage = Math.max(0, Math.min(pageCount - 1, browse.progressPage));
    var visible = area.modules.slice(browse.progressPage * PAGE_SIZE, browse.progressPage * PAGE_SIZE + PAGE_SIZE);
    var areaDone = P.areaDoneCount(state, area);
    var next = P.recommended(app.catalog, state);
    var message = allDone ? "Você concluiu todos os módulos. Escolha um para revisar." : app.mascotMessage("adult");
    return html`<div class="split progress-screen">
      <div class="stack">
        <h1 class="sr-only">Meu progresso</h1>
        ${ui.companion(app, "adult", { text: message })}
        <div class="row">
          <span class="chip is-ok">${icon("check_circle", "btn-glyph")}Concluídos: ${totals.done} de ${totals.total}</span>
          <span class="chip">${icon("play_circle", "btn-glyph")}Em andamento: ${totals.started}</span>
        </div>
        <section class="card stack" aria-labelledby="resume-title">
          <div><h2 id="resume-title" class="eyebrow">${allDone ? "Tudo concluído" : next.started ? "Continue de onde parou" : "Seu próximo módulo"}</h2>
            <p><strong>${next.module.title}</strong></p><p class="small muted">${next.detail}</p></div>
          ${ui.button({ variant: "primary", action: "module.open", data: { area: next.module.area, index: next.module.index }, icon: next.done ? "replay" : "play_arrow", label: next.action + " módulo", key: "resume-open" })}
        </section>
        <div class="row">
          ${ui.button({ action: "nav", data: { page: "modules" }, icon: "apps", label: "Escolher módulo", key: "adult-modules" })}
          ${ui.button({ variant: "ghost", action: "nav", data: { page: "home" }, icon: "home", label: "Início", key: "adult-home" })}
        </div>
      </div>
      <div class="stack">
        ${ui.tabs({ label: "Áreas do progresso", action: "adult.area", controls: "progress-panel", cls: "area-tabs",
          items: app.catalog.areas.map(function (item) {
            return { id: "progress-tab-" + item.key, label: item.label, detail: P.areaDoneCount(state, item) + "/" + item.modules.length, image: item.logo, selected: item.key === area.key, data: { area: item.key } };
          }) })}
        <section class="stack" id="progress-panel" role="tabpanel" aria-labelledby="progress-tab-${area.key}">
          <p class="small muted"><strong>${area.title}</strong> · ${areaDone} de ${area.modules.length} concluídos</p>
          <ul class="grid module-grid">${visible.map(function (module) { return html`<li>${ui.moduleCard(P.overview(state, module))}</li>`; })}</ul>
          ${ui.pager({ page: browse.progressPage, count: pageCount, action: "adult.page", label: "Páginas do progresso" })}
        </section>
      </div>
    </div>`;
  }

  Byte.actions["adult.area"] = function (app, element) {
    var browse = app.state.browse;
    if (browse.progressCategory === element.dataset.area) return;
    browse.progressCategory = element.dataset.area;
    browse.progressPage = 0;
    app.commit();
    app.render();
  };
  Byte.actions["adult.page"] = function (app, element) {
    app.state.browse.progressPage = Math.max(0, Number(element.dataset.page) || 0);
    app.commit();
    app.render();
  };

  Byte.screens.adult = {
    render: render,
    voice: function (app) {
      var totals = P.totals(app.catalog, app.state);
      return { id: "adult-" + totals.done, text: "Meu progresso. Você concluiu " + totals.done + " de " + totals.total + " módulos e tem " + totals.started + " em andamento. Use as abas para ver cada área." };
    }
  };
})(typeof window !== "undefined" ? window : globalThis);
