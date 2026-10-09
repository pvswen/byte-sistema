/* Moldura comum (todas as telas exceto welcome): pular para o conteúdo, marca, título, voz, Menos estímulos,
   navegação (trilho no desktop, barra inferior no mobile) e, dentro de um módulo, as etapas. */
(function (root) {
  "use strict";

  var Byte = root.Byte = root.Byte || {};
  var util = Byte.util;
  var html = util.html;
  var raw = util.raw;
  var ui = Byte.ui;

  var PAGE_LABELS = {
    home: "Início", modules: "Mapa de Aventuras", lesson: "Veja", activity: "Pratique", crossword: "Caça-palavras",
    complete: "Módulo concluído", profile: "Perfil de apoio", tutorial: "Tutorial", settings: "Ajustes", adult: "Progresso"
  };
  var STAGE_LABELS = { lesson: "Lição", activity: "Pratique", crossword: "Caça-palavras" };

  function navigation(app) {
    var page = app.ui.page;
    var inModule = Byte.router.isModulePage(page);
    var activities = app.hasActiveMission() ? { action: "mission.resume", label: "Ati­vi­dade atual" }
      : !Byte.progress.isUnlocked(app.state) ? { action: "module.first", label: "1ª Aventura" } : { action: "nav", label: "Ati­vi­dades", page: "modules" };
    var items = [
      { action: "nav", page: "home", label: "Início", icon: "home", current: page === "home" },
      { action: activities.action, page: activities.page, label: activities.label, icon: "extension", current: page === "modules" || inModule, key: "nav:activities" },
      { action: "nav", page: "adult", label: "Pro­gres­so", icon: "insights", current: page === "adult" },
      { action: "nav", page: "settings", label: "Ajustes", icon: "settings", current: page === "settings" }
    ];
    return html`<nav class="mainnav" aria-label="Navegação principal"><ul>${items.map(function (item) {
      return raw("<li>" + '<button type="button" class="nav-item" data-action="' + item.action + '"' + (item.page ? ' data-page="' + item.page + '"' : "") +
        (item.current ? ' aria-current="page"' : "") + ' data-key="' + (item.key || "nav:" + item.page) + '">' + ui.icon(item.icon, "btn-glyph") + util.esc(item.label) + "</button></li>");
    })}</ul></nav>`;
  }

  /* Voz: interruptor sempre visível; Ouvir, Repetir e Parar só com a voz ligada. O estado é lido por leitores de tela. */
  function voiceTools(app) {
    var on = app.voiceMode() !== "off";
    var mode = !on ? "desligada" : app.voiceMode() === "manual" ? "manual" : "automática";
    var toggle = raw('<button type="button" class="btn btn-secondary btn-sq voice-switch" role="switch" aria-checked="' + on + '" aria-label="Voz do Byte (' + mode + ')" title="Voz do Byte: ' + mode +
      '" data-action="voice.toggle" data-voice-control data-key="voice-toggle">' + ui.icon(on ? "volume_up" : "volume_off", "btn-glyph") + "</button>");
    if (!on) return html`<div class="voice-tools">${toggle}</div>`;
    return html`<div class="voice-tools">${toggle}
      <div class="voice-tools" data-voice-panel role="group" aria-label="Leitura em voz alta">
        <span class="sr-only" data-voice-status aria-live="polite">Pronto para ler</span>
        ${ui.button({ action: "voice.read", label: "Ouvir", icon: "play_arrow", voiceControl: true, title: "Ouvir a orientação desta tela", cls: "voice-read" })}
        ${ui.button({ action: "voice.repeat", square: true, icon: "replay", voiceControl: true, ariaLabel: "Repetir", title: "Repetir a última fala" })}
        ${ui.button({ action: "voice.stop", square: true, icon: "stop", voiceControl: true, ariaLabel: "Parar", title: "Parar a fala (Esc)" })}
      </div>
    </div>`;
  }

  function title(app, page) {
    if (Byte.router.isModulePage(page)) {
      var module = app.currentModule();
      var area = app.catalog.areas.find(function (item) { return item.key === module.area; });
      return html`<strong>${String(module.number).padStart(2, "0")}. ${module.title}</strong><span class="muted">${area ? area.label : ""}</span>`;
    }
    var shortcut = "";
    if (app.hasActiveMission() && ["modules", "settings", "adult"].indexOf(page) >= 0) {
      var mission = app.activeMission();
      shortcut = ui.button({ variant: "ghost", cls: "resume-shortcut", action: "mission.resume", icon: "play_arrow", key: "resume-shortcut",
        label: "Retomar missão: " + mission.module.title + " (" + (STAGE_LABELS[mission.page] || "Lição") + ")" });
    }
    return html`<strong>${PAGE_LABELS[page] || "Byte"}</strong>${shortcut}`;
  }

  function frame(app, content) {
    var page = app.ui.page;
    var skip = raw('<a class="skip-link" href="#main-content" data-action="skip">Ir para a atividade</a>');
    if (page === "welcome") {
      return html`${skip}<div class="shell shell-bare" data-page="welcome"><main id="main-content" class="screen screen-welcome" tabindex="-1">${content}</main></div>`;
    }
    var inModule = Byte.router.isModulePage(page);
    return html`${skip}<div class="shell${inModule ? " shell-module" : ""}" data-page="${page}">
      <header class="appbar">
        <button type="button" class="brand" data-action="nav" data-page="home" data-key="brand" aria-label="byte. Ir para o início">
          <img class="brand-logo" src="assets/images/logos/byte.webp" alt="" width="231" height="99">
        </button>
        <p class="appbar-title">${title(app, page)}</p>
        ${voiceTools(app)}
        ${ui.button({ cls: "comfort-toggle", action: "comfort.toggle", icon: "spa", label: "Menos estímulos", pressed: Boolean(app.state.comfortBefore), key: "comfort", voiceControl: true })}
      </header>
      ${navigation(app)}
      <main id="main-content" class="screen screen-${page}" tabindex="-1">${inModule ? ui.journey(app, page) : ""}${content}</main>
    </div>`;
  }

  Byte.ui.frame = frame;
  Byte.ui.PAGE_LABELS = PAGE_LABELS;
  Byte.ui.STAGE_LABELS = STAGE_LABELS;
})(typeof window !== "undefined" ? window : globalThis);
