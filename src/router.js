/*
 * Roteador: decide a tela final de go(page) aplicando as guardas de acesso.
 * Boas-vindas → tutorial → perfil → primeiro módulo obrigatório → mapa liberado.
 * Dentro do módulo: Veja → Pratique (3 lições vistas) → Caça-palavras (16 acertos) → Conclusão.
 */
(function (root) {
  "use strict";

  var Byte = root.Byte = root.Byte || {};
  var P = Byte.progress;
  var PAGES = ["welcome", "home", "tutorial", "profile", "modules", "lesson", "activity", "crossword", "complete", "settings", "adult"];
  var MODULE_PAGES = ["lesson", "activity", "crossword", "complete"];

  function isModulePage(page) { return MODULE_PAGES.indexOf(page) >= 0; }

  function resolve(app, requested) {
    var state = app.state;
    var page = PAGES.indexOf(requested) >= 0 ? requested : "home";
    if (!state.introDone) return "welcome";
    if (page === "modules" && !P.isUnlocked(state)) {
      app.selectModule("computer", 0);
      page = "lesson";
    }
    if (!isModulePage(page)) return page;

    var module = app.currentModule();
    if (!P.isUnlocked(state) && module.id !== P.FIRST_MODULE) {
      app.selectModule("computer", 0);
      module = app.currentModule();
    }
    if (!state.tutorialDone) {
      app.ui.pendingModule = { area: module.area, index: module.index };
      return "tutorial";
    }
    if (!state.level) {
      app.ui.pendingModule = { area: module.area, index: module.index };
      return "profile";
    }
    var access = app.currentProgress().access;
    if (page === "complete") return access.complete ? "complete" : P.firstPending(access);
    return P.accessiblePage(page, access);
  }

  Byte.router = { PAGES: PAGES, MODULE_PAGES: MODULE_PAGES, isModulePage: isModulePage, resolve: resolve };
})(typeof window !== "undefined" ? window : globalThis);
