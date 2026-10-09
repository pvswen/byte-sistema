/*
 * Ações globais de navegação, delegação de eventos (data-action, data-input, data-change, data-submit,
 * data-keydown, ponteiro), trava de fala e início do app.
 */
(function (root) {
  "use strict";

  var Byte = root.Byte;
  var app = Byte.app;
  var doc = root.document;
  var actions = Byte.actions;

  var controller = app.voice.controller;
  var music = app.music;

  /* ---------- Ações globais ---------- */
  actions.nav = function (app, element) { app.go(element.dataset.page); };
  actions.skip = function (app, element, event) {
    event.preventDefault();
    var main = doc.getElementById("main-content");
    if (main) { main.focus({ preventScroll: true }); main.scrollIntoView({ block: "start" }); }
  };
  actions["mission.resume"] = function (app) {
    if (!app.hasActiveMission()) return app.go("modules");
    var mission = app.activeMission();
    app.selectModule(mission.module.area, mission.module.index);
    app.go(mission.page);
  };
  actions["module.first"] = function (app) { app.openModule("computer", 0, true); };
  actions["module.open"] = function (app, element) { app.openModule(element.dataset.area, Number(element.dataset.index), true); };
  actions["module.stage"] = function (app, element) { app.go(element.dataset.page); };

  /* ---------- Delegação de eventos ---------- */
  function isLockedTarget(target) {
    if (!app.speaking || !app.state.settings.speechLock) return false;
    var control = target.closest && target.closest("button, a[href], input, select, textarea, [role='button'], [role='switch'], [role='tab']");
    return Boolean(control && !control.closest("[data-voice-control]"));
  }

  /* Enquanto o Byte fala, controles que não são de voz ficam bloqueados (opção desligável em Ajustes). */
  ["pointerdown", "click"].forEach(function (type) {
    doc.addEventListener(type, function (event) {
      if (!isLockedTarget(event.target)) return;
      event.preventDefault();
      event.stopImmediatePropagation();
      if (type === "click") app.pulseVoicePanel();
    }, true);
  });

  /* Todo botão toca "select" (exceto alternativas, células e mascote) e vibra levemente. */
  doc.addEventListener("click", function (event) {
    var button = event.target.closest && event.target.closest("button");
    if (!button || button.disabled || button.hasAttribute("data-no-sound")) return;
    app.sound("select");
    app.haptic("tap");
  }, true);

  function run(name, element, event) {
    var handler = actions[name];
    if (typeof handler === "function") handler(app, element, event);
  }

  function bind() {
    var container = doc.getElementById("app");
    container.addEventListener("click", function (event) {
      var element = event.target.closest("[data-action]");
      if (!element || !container.contains(element) || element.disabled || element.getAttribute("aria-disabled") === "true") return;
      run(element.dataset.action, element, event);
    });
    container.addEventListener("input", function (event) {
      var element = event.target.closest("[data-input]");
      if (element) run(element.dataset.input, element, event);
    });
    container.addEventListener("change", function (event) {
      var element = event.target.closest("[data-change]");
      if (element) run(element.dataset.change, element, event);
    });
    container.addEventListener("submit", function (event) {
      var form = event.target.closest("form[data-submit]");
      if (!form) return;
      event.preventDefault();
      run(form.dataset.submit, form, event);
    });
    container.addEventListener("keydown", function (event) {
      var custom = event.target.closest("[data-keydown]");
      if (custom) { run(custom.dataset.keydown, custom, event); if (event.defaultPrevented) return; }
      var tab = event.target.closest("[role='tab']");
      if (tab && ["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown", "Home", "End"].indexOf(event.key) >= 0) {
        var list = Array.prototype.slice.call(tab.closest("[role='tablist']").querySelectorAll("[role='tab']:not([disabled])"));
        var index = list.indexOf(tab);
        var next = event.key === "Home" ? 0 : event.key === "End" ? list.length - 1 :
          (index + (event.key === "ArrowRight" || event.key === "ArrowDown" ? 1 : -1) + list.length) % list.length;
        event.preventDefault();
        if (list[next] && list[next] !== tab) {
          app.ui.focusRequest = list[next].getAttribute("data-key");
          list[next].click();
        }
        return;
      }
      var pseudo = event.target.closest("[role='button'][data-action]");
      if (pseudo && pseudo.tagName !== "BUTTON" && (event.key === "Enter" || event.key === " ")) {
        event.preventDefault();
        run(pseudo.dataset.action, pseudo, event);
      }
    });
    ["pointerdown", "pointermove", "pointerup", "pointercancel"].forEach(function (type) {
      doc.addEventListener(type, function (event) {
        var handler = app.ui.pointer && app.ui.pointer[type];
        if (handler) handler(event);
      });
    });
    doc.addEventListener("keydown", function (event) {
      if (event.key !== "Escape" || !app.speaking) return;
      if (event.target.matches && event.target.matches("input, textarea, select")) return;
      controller.stop("escape");
    }, true);
    doc.addEventListener("visibilitychange", function () {
      doc.body.dataset.hidden = doc.hidden ? "1" : "0";
      if (doc.hidden) controller.stop("hidden");
    });
    root.addEventListener("pagehide", function () { controller.stop("pagehide"); });
    try {
      root.matchMedia("(prefers-reduced-motion: reduce)").addEventListener("change", app.applyBodyState);
    } catch (error) { /* navegador antigo */ }
    /* WebP com fallback: JPEG para fotografias, PNG para ícones e logos. */
    doc.addEventListener("error", function (event) {
      var image = event.target;
      if (!image || image.tagName !== "IMG") return;
      var fallback = Byte.photos.fallbackFor(image.getAttribute("src") || "");
      if (fallback && !image.dataset.fallback) { image.dataset.fallback = "1"; image.src = fallback; }
    }, true);
    /* Música só pode começar depois de um gesto da pessoa. */
    doc.addEventListener("pointerdown", function () { if (app.state.settings.music && !music.isRunning()) app.syncMusic(); }, { passive: true });
  }

  app.start = function () {
    bind();
    var state = app.state;
    var page = "welcome";
    if (state.introDone) {
      page = "home";
      if (app.hasActiveMission()) {
        var mission = app.activeMission();
        app.selectModule(mission.module.area, mission.module.index);
        page = mission.page;
      }
    }
    app.go(page);
  };
})(typeof window !== "undefined" ? window : globalThis);
