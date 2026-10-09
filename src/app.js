/*
 * Byte: estado, módulos, navegação e renderização. Voz/mascote/conforto ficam em app-voice.js;
 * ações globais, delegação de eventos e início em events.js. As telas registram Byte.screens e Byte.actions.
 */
(function (root) {
  "use strict";

  var Byte = root.Byte;
  var util = Byte.util;
  var P = Byte.progress;
  var doc = root.document;
  var actions = Byte.actions = Byte.actions || {};
  var screens = Byte.screens = Byte.screens || {};

  function localStorageOrNull() { try { return root.localStorage; } catch (error) { return null; } }
  function mediaReduced() { try { return root.matchMedia("(prefers-reduced-motion: reduce)").matches; } catch (error) { return false; } }

  var app = Byte.app = {};
  app.catalog = Byte.catalog.build(root.BYTE_CONTENT);
  app.templates = app.catalog.templates;
  app.storage = Byte.storage.createStorage(localStorageOrNull());
  app.store = Byte.store.createStore({ storage: app.storage });
  Object.defineProperty(app, "state", { get: function () { return app.store.state; } });

  /* Estado da sessão (não persistido). */
  app.ui = {
    page: null, visit: 0, current: null, pendingModule: null,
    tutorial: { step: 0, done: false },
    settingsPanel: "visual",
    activity: null,
    crossword: null,
    mascot: {},
    focusRequest: null,
    pointer: null
  };

  app.commit = function () { app.store.commit(); };

  function visitId() { return app.ui.page + "-" + app.ui.visit; }
  app.visitId = visitId;

  /* ---------- Som, música e vibração ---------- */
  var music = Byte.audio.music.createMusic();
  app.music = music;
  app.motionReduced = function () { return Boolean(app.state.settings.reduceMotion || app.state.comfortBefore || mediaReduced()); };
  app.haptic = function (kind) {
    if (app.state.settings.haptics && !app.motionReduced()) Byte.audio.haptics.vibrate(kind);
  };
  app.sound = function (kind, force) {
    if (!force && !app.state.settings.sound) return;
    Byte.audio.sfx.play(kind, Math.max(force ? 0.15 : 0, app.state.settings.volume));
  };
  app.syncMusic = function () {
    music.setVolume(app.state.settings.volume);
    if (app.state.settings.music) music.start(); else music.stop();
  };

  /* ---------- Módulos ---------- */
  app.level = function () { return P.levelConfig(app.state.level); };

  app.selectModule = function (area, index) {
    var module = app.catalog.byId[area + "-" + index];
    if (!module) return null;
    app.ui.current = { area: area, index: index };
    return module;
  };

  app.currentModule = function () {
    var current = app.ui.current;
    if (!current && app.state.activeModule) current = { area: app.state.activeModule.categoryKey, index: app.state.activeModule.index };
    return (current && app.catalog.byId[current.area + "-" + current.index]) || app.catalog.byId[P.FIRST_MODULE];
  };

  /* Registro mutável do progresso do módulo (criado na primeira abertura). */
  app.entry = function (module) {
    var target = module || app.currentModule();
    var entry = app.state.progress[target.id];
    if (!entry) {
      entry = P.emptyProgress();
      app.state.progress[target.id] = entry;
    }
    return entry;
  };

  app.currentProgress = function () { return P.readProgress(app.state, app.currentModule()); };
  app.foundWords = function () { return app.currentProgress().foundWords; };

  app.hasActiveMission = function () {
    var active = app.state.activeModule;
    if (!active) return false;
    var module = app.catalog.byId[active.categoryKey + "-" + active.index];
    return Boolean(module && !app.state.completed[module.id] && (P.isUnlocked(app.state) || module.id === P.FIRST_MODULE));
  };

  app.activeMission = function () {
    var active = app.state.activeModule;
    var module = app.catalog.byId[active.categoryKey + "-" + active.index];
    var progress = P.readProgress(app.state, module);
    return { module: module, page: P.accessiblePage(progress.page, progress.access) };
  };

  app.openModule = function (area, index, resume) {
    var module = app.catalog.byId[area + "-" + index];
    if (!module) return;
    if (!P.isUnlocked(app.state) && module.id !== P.FIRST_MODULE) { module = app.catalog.byId[P.FIRST_MODULE]; resume = true; }
    var hadEntry = Boolean(app.state.progress[module.id]);
    app.selectModule(module.area, module.index);
    app.entry(module);
    var progress = P.readProgress(app.state, module);
    var page = resume && hadEntry && !progress.done ? P.accessiblePage(progress.page, progress.access) : "lesson";
    if (progress.done) app.entry(module).lessonIndex = 0;
    app.ui.activity = null;
    app.ui.crossword = null;
    app.go(page);
  };

  /* ---------- Mensagens do mascote ---------- */
  app.mascotMessage = function (screen) {
    var list = app.templates.mascot[screen] || app.templates.mascot.home;
    return list[(app.ui.mascot[screen] || 0) % list.length];
  };

  /* ---------- Navegação e renderização ---------- */
  app.go = function (requested, options) {
    var o = options || {};
    var previous = app.ui.page;
    var previousScreen = screens[previous];
    var page = Byte.router.resolve(app, requested);
    if (previousScreen && previousScreen.leave) previousScreen.leave(app, page);
    app.ui.page = page;
    app.ui.visit += 1;
    app.ui.pointer = null;
    if (Byte.router.isModulePage(page)) {
      var module = app.currentModule();
      if (page === "complete") {
        app.state.activeModule = null;
      } else {
        app.state.activeModule = { categoryKey: module.area, index: module.index };
        app.entry(module).page = page;
      }
    }
    app.commit();
    app.voice.controller.setContext(page, visitId());
    var screen = screens[page];
    if (screen.enter) screen.enter(app, previous);
    app.render({ navigation: true, preserve: o.preserveScroll || page === previous });
    if (app.state.settings.music) app.syncMusic();
    if (!o.skipNarration && page !== "welcome") app.readPage("automatic");
  };

  function keyOf(element) {
    if (!element || element === doc.body || !doc.getElementById("app").contains(element)) return null;
    var target = element.closest("[data-key], [id]");
    if (!target) return null;
    return target.getAttribute("data-key") ? { key: target.getAttribute("data-key") } : { id: target.id };
  }

  function findByKey(saved) {
    if (!saved) return null;
    try {
      return saved.key ? doc.querySelector('[data-key="' + root.CSS.escape(saved.key) + '"]') : doc.getElementById(saved.id);
    } catch (error) { return null; }
  }

  function focusElement(element) {
    if (!element || element.disabled || element.hidden) return false;
    try { element.focus({ preventScroll: true }); } catch (error) { return false; }
    return doc.activeElement === element;
  }

  function applyBodyState() {
    var settings = app.state.settings;
    var calm = Boolean(app.state.comfortBefore);
    doc.body.dataset.calm = calm ? "1" : "0";
    doc.body.dataset.motion = settings.reduceMotion || calm || mediaReduced() ? "off" : "on";
    doc.body.dataset.density = settings.visualDensity;
    doc.body.dataset.voice = app.voiceMode();
    doc.body.dataset.level = String(app.state.level || 0);
    doc.body.dataset.page = app.ui.page || "";
  }

  /* A barra inferior fixa (mobile) nunca cobre o conteúdo: o shell reserva exatamente a altura dela. */
  function syncNavSpace() {
    var nav = doc.querySelector(".mainnav");
    var shell = doc.querySelector(".shell");
    if (!shell) return;
    var fixed = nav && root.getComputedStyle(nav).position === "fixed";
    /* A altura medida já inclui a área segura (env) do próprio menu. */
    shell.style.paddingBottom = fixed ? Math.ceil(nav.getBoundingClientRect().height) + 8 + "px" : "";
  }
  root.addEventListener("resize", syncNavSpace);

  app.render = function (options) {
    var o = options || {};
    var container = doc.getElementById("app");
    var preserve = !o.navigation || o.preserve;
    var saved = preserve ? keyOf(doc.activeElement) : null;
    var scrollX = root.scrollX, scrollY = root.scrollY;
    var screen = screens[app.ui.page];
    container.innerHTML = String(Byte.ui.frame(app, screen.render(app)));
    applyBodyState();
    syncNavSpace();
    app.syncVoice(app.voice.controller.getSnapshot());
    if (screen.after) screen.after(app);
    var request = app.ui.focusRequest;
    app.ui.focusRequest = null;
    if (preserve) {
      root.scrollTo(scrollX, scrollY);
      if (!focusElement(request && findByKey({ key: request })) && !focusElement(findByKey(saved)) && saved) focusElement(doc.getElementById("main-content"));
    } else {
      root.scrollTo(0, 0);
      if (!focusElement(request && findByKey({ key: request }))) focusElement(doc.getElementById("main-content"));
    }
  };

  app.applyBodyState = applyBodyState;
})(typeof window !== "undefined" ? window : globalThis);
