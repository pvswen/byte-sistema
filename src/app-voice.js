/*
 * Voz, mascote e conforto na interface: leitura (say/readPage), estado do Byte e do painel de voz,
 * Menos estímulos / Modo Super Tranquilo e as ações voice.*, mascot e comfort.toggle.
 */
(function (root) {
  "use strict";

  var Byte = root.Byte;
  var app = Byte.app;
  var doc = root.document;
  var actions = Byte.actions;

  var screens = Byte.screens;
  var music = app.music;
  var visitId = app.visitId;

  /* ---------- Voz ---------- */
  var prefs = Byte.voice.preferences.createPreferences({
    load: function () { return app.state.voice; },
    save: function (value) { app.state.voice = value; app.store.save(); }
  });
  var engine = Byte.voice.engine.createBrowserEngine(root);
  var controller = Byte.voice.controller.createController({ engine: engine, preferences: prefs, startupTimeoutMs: 5000, durationTimeoutMs: 30000 });
  app.voice = { prefs: prefs, engine: engine, controller: controller };
  app.speaking = false;
  app.voiceMode = function () { return prefs.get().mode; };

  function visitId() { return app.ui.page + "-" + app.ui.visit; }

  /* Lê um texto. source: "manual" (a pessoa pediu), "automatic" (orientação da tela) ou "feedback" (retornos). */
  app.say = function (text, options) {
    var o = options || {};
    var value = String(text == null ? "" : text).trim();
    if (!value) return false;
    return controller.read({
      screenId: app.ui.page, visitId: visitId(), contentId: o.id || "say-" + app.ui.page,
      source: o.source || "manual", force: o.force !== false, preview: Boolean(o.preview),
      segments: Byte.voice.content.segment([{ id: o.id || "say", text: value }], { maxLength: 240 })
    });
  };
  app.feedback = function (text, id) { return app.say(text, { source: "feedback", id: id }); };
  app.stopSpeech = function (reason) { return controller.stop(reason || "cancelled"); };

  app.readPage = function (source) {
    var screen = screens[app.ui.page];
    var content = screen && screen.voice ? screen.voice(app) : null;
    if (!content) return false;
    var blocks = content.blocks || [{ id: content.id, text: content.text }];
    return controller.read({
      screenId: app.ui.page, visitId: visitId(), contentId: content.id, source: source || "manual", force: source !== "automatic",
      segments: Byte.voice.content.segment(blocks, { maxLength: 240 })
    });
  };

  /* ---------- Voz na interface ---------- */
  var lastVoiceCount = -1;
  function syncVoice(snapshot) {
    app.speaking = Boolean(snapshot.active);
    music.setDucked(app.speaking);
    var request = snapshot.request;
    var mine = request && request.screenId === app.ui.page && request.visitId === visitId();
    var status = mine && snapshot.status === "speaking" ? "speaking" : mine && snapshot.status === "preparing" ? "preparing" : "idle";
    doc.body.classList.toggle("is-speaking", app.speaking);
    var duration = Byte.ui.mascotTalkDuration(snapshot.preferences.rate) + "ms";
    doc.querySelectorAll(".mascot").forEach(function (element) {
      if (element.dataset.state !== "interacting" || status !== "idle") element.dataset.state = status;
      element.style.setProperty("--talk-duration", duration);
    });
    var panel = doc.querySelector("[data-voice-panel]");
    if (panel) {
      var text = snapshot.status === "preparing" ? "Preparando a leitura…" : snapshot.status === "speaking" ? "Lendo… (Esc para parar)" :
        snapshot.status === "unavailable" ? "Leitura por voz indisponível neste navegador." : snapshot.status === "error" ? "Não foi possível ler. Tente de novo." :
        snapshot.reason === "volume-zero" ? "O volume da voz está em zero." : snapshot.reason === "completed" ? "Leitura concluída." :
        app.voiceMode() === "automatic" ? "A orientação é lida uma vez ao entrar." : "Toque em Ouvir quando quiser.";
      var statusNode = panel.querySelector("[data-voice-status]");
      if (statusNode && statusNode.textContent !== text) statusNode.textContent = text;
      panel.classList.toggle("is-active", app.speaking);
      var read = panel.querySelector('[data-action="voice.read"]');
      var again = panel.querySelector('[data-action="voice.repeat"]');
      var stop = panel.querySelector('[data-action="voice.stop"]');
      if (read) read.disabled = app.speaking;
      if (again) again.disabled = app.speaking || !snapshot.canRepeat;
      if (stop) stop.disabled = !app.speaking;
    }
    if (app.ui.page === "settings" && snapshot.voices.length !== lastVoiceCount && lastVoiceCount >= 0 && !app.speaking) {
      lastVoiceCount = snapshot.voices.length;
      app.render();
      return;
    }
    lastVoiceCount = snapshot.voices.length;
  }
  controller.subscribe(function (snapshot) { if (app.ui.page) syncVoice(snapshot); });
  app.voiceSnapshot = function () { return controller.getSnapshot(); };

  function pulseVoicePanel() {
    var panel = doc.querySelector("[data-voice-panel]") || doc.querySelector(".voice-tools");
    if (!panel) return;
    panel.classList.remove("is-waiting");
    void panel.offsetWidth;
    panel.classList.add("is-waiting");
  }
  app.syncVoice = syncVoice;
  app.pulseVoicePanel = pulseVoicePanel;

  /* ---------- Conforto ---------- */
  app.setComfort = function (on, superCalm) {
    var state = app.state;
    var settings = state.settings;
    if (!on) {
      var before = state.comfortBefore;
      state.comfortBefore = null;
      if (before) {
        settings.reduceMotion = before.reduceMotion;
        settings.visualDensity = before.visualDensity;
        settings.sound = before.sound;
        settings.music = before.music;
        settings.haptics = before.haptics;
        if (before.responseTime) settings.responseTime = before.responseTime;
        if (before.volume != null) settings.volume = before.volume;
        var restore = { mode: before.voiceMode };
        if (before.voiceRate != null) restore.rate = before.voiceRate;
        if (before.voiceVolume != null) restore.volume = before.voiceVolume;
        controller.configure(restore);
      }
    } else {
      /* Menos estímulos também silencia a fala em andamento. */
      controller.stop("comfort");
      var voiceNow = prefs.get();
      if (!state.comfortBefore) {
        state.comfortBefore = {
          reduceMotion: settings.reduceMotion, visualDensity: settings.visualDensity, sound: settings.sound, music: settings.music,
          haptics: settings.haptics, voiceMode: voiceNow.mode, voiceRate: null, voiceVolume: null, responseTime: null, volume: null
        };
      }
      var before = state.comfortBefore;
      settings.reduceMotion = true;
      settings.visualDensity = "low";
      settings.sound = false;
      settings.music = false;
      settings.haptics = false;
      var patch = voiceNow.mode === "off" ? {} : { mode: "manual" };
      if (superCalm) {
        if (before.voiceRate == null) before.voiceRate = voiceNow.rate;
        if (before.voiceVolume == null) before.voiceVolume = voiceNow.volume;
        if (before.responseTime == null) before.responseTime = settings.responseTime;
        patch.rate = 0.85;
        patch.volume = 0.75;
        settings.responseTime = "calm";
      }
      controller.configure(patch);
    }
    app.commit();
    app.syncMusic();
    app.render();
  };

  actions["comfort.toggle"] = function (app) { app.setComfort(!app.state.comfortBefore, false); };

  actions["voice.toggle"] = function (app) {
    var next = app.voiceMode() === "off" ? "manual" : "off";
    controller.stop("voice-mode");
    controller.configure({ mode: next });
    app.commit();
    app.render();
    if (next !== "off") app.say("Voz ligada no modo manual. Toque em Ouvir quando quiser escutar.", { id: "voice-on" });
  };
  actions["voice.read"] = function (app) { app.readPage("manual"); };
  actions["voice.repeat"] = function () { controller.repeat(); };
  actions["voice.stop"] = function () { controller.stop("user"); };

  /* Mascote: interrompe a fala, mostra a próxima mensagem, som de recompensa, pulo de 200 ms e fala. */
  actions.mascot = function (app, element) {
    var screen = app.ui.page;
    if (app.speaking) controller.stop("mascot");
    app.ui.mascot[screen] = (app.ui.mascot[screen] || 0) + 1;
    var message = app.mascotMessage(screen);
    var text = doc.querySelector("#byte-bubble .bubble-text");
    if (text) text.textContent = message;
    var bubble = doc.getElementById("byte-bubble");
    if (bubble && bubble.hasAttribute("aria-label")) bubble.setAttribute("aria-label", "Ouvir de novo: " + message);
    app.sound("reward");
    if (!app.motionReduced() && !doc.hidden) {
      element.dataset.state = "interacting";
      root.setTimeout(function () { if (element.dataset.state === "interacting") element.dataset.state = "idle"; }, 200);
    }
    app.say(message, { id: "mascot-" + screen + "-" + app.ui.mascot[screen], preview: screen === "welcome" });
  };
  actions["mascot.repeat"] = function (app) {
    var text = doc.querySelector("#byte-bubble .bubble-text");
    if (!text) return;
    var bubble = doc.getElementById("byte-bubble");
    bubble.classList.remove("is-pulsing");
    void bubble.offsetWidth;
    bubble.classList.add("is-pulsing");
    app.sound("reward");
    app.say(text.textContent, { id: "bubble-" + app.ui.page, preview: app.ui.page === "welcome" });
  };
})(typeof window !== "undefined" ? window : globalThis);
