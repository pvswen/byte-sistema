/* Ajustes: visual, som e voz. Tudo fica salvo neste navegador. */
(function (root) {
  "use strict";

  var Byte = root.Byte;
  var util = Byte.util;
  var html = util.html;
  var raw = util.raw;
  var ui = Byte.ui;
  var icon = ui.icon;

  var RATES = [
    { rate: 0.85, name: "Tartaruga", text: "Calmo · 0,85×", icon: "spa" },
    { rate: 1.08, name: "Byte Amigo", text: "Padrão · 1,08×", icon: "record_voice_over" },
    { rate: 1.3, name: "Coelho", text: "Ágil · 1,30×", icon: "cruelty_free" }
  ];
  var MODES = [
    { mode: "automatic", name: "Automático", text: "Lê a orientação uma vez ao abrir cada tela." },
    { mode: "manual", name: "Manual", text: "Lê só quando você tocar em Ouvir." },
    { mode: "off", name: "Desligada", text: "Nenhuma fala até você ligar de novo." }
  ];
  /* chave → [rótulo, descrição, ligado, desligado, valor ligado, valor desligado]; sem valores = booleano. */
  var TOGGLES = {
    reduceMotion: ["Movimento", "Transições calmas, sem animações.", "Mais calmo", "Normal"],
    visualDensity: ["Espaço visual", "Mais espaço entre os botões.", "Mais espaço", "Padrão", "low", "normal"],
    responseTime: ["Tempo de resposta", "Pausa antes do botão de seguir.", "Pausa maior", "Pausa curta", "calm", "short"],
    lessonSwipe: ["Deslizar lições", "Trocar de etapa com o dedo.", "Ligado", "Desligado"],
    speechLock: ["Esperar o fim da fala", "Outros botões esperam a fala acabar.", "Ligado", "Desligado"],
    sound: ["Sons suaves", "Som curto ao tocar. Desligados por padrão.", "Ligados", "Desligados"],
    music: ["Música de fundo", "Melodia calma. Abaixa quando o Byte fala.", "Ligada", "Desligada"],
    haptics: ["Resposta tátil", "Vibração suave no celular.", "Ligada", "Desligada"]
  };

  function toggles(app, keys) {
    var s = app.state.settings;
    return html`<div class="span">${keys.map(function (key) {
      var t = TOGGLES[key];
      return ui.toggle({ id: "set-" + key, action: "settings.flip", label: t[0], description: t[1], onLabel: t[2], offLabel: t[3], on: t[4] ? s[key] === t[4] : Boolean(s[key]) });
    })}</div>`;
  }

  function range(id, label, value, action) {
    var percent = Math.round(value * 100);
    return html`<div class="setting-row">
      <label class="setting-title" for="${id}">${label}</label>
      <span class="row range"><input id="${id}" type="range" min="0" max="1" step="0.05" value="${value}" data-input="${action}" data-key="${id}" aria-valuetext="${percent}%" data-voice-control><output id="${id}-value" for="${id}">${percent}%</output></span>
    </div>`;
  }

  /* Grupo de botões alternáveis; a descrição da opção escolhida fica embaixo. */
  function choices(title, id, items, isOn, button) {
    var current = items.find(isOn) || items[0];
    return html`<section class="stack" aria-labelledby="${id}" style="--gap:6px"><h2 id="${id}" class="eyebrow">${title}</h2>
      <div class="row" role="group" aria-labelledby="${id}" style="--gap:6px">${items.map(button)}</div><p class="small muted">${current.text}</p></section>`;
  }

  function visualPanel(app) {
    var calm = Boolean(app.state.comfortBefore);
    return html`<section class="card card-soft row span calm-card${calm ? " is-active" : ""}" aria-labelledby="calm-title">
        <div class="fill"><h2 id="calm-title" class="row">${icon("favorite", "btn-glyph")}Modo Super Tranquilo</h2><p class="small">Sem sons nem música, voz pausada e mais espaço. Um toque desfaz tudo.</p></div>
        ${ui.button({ action: "settings.superCalm", icon: calm ? "check_circle" : "volunteer_activism", label: calm ? "Modo Tranquilo: ativo" : "Ativar Modo Tranquilo", pressed: calm, key: "super-calm", voiceControl: true })}
      </section>
      ${toggles(app, ["reduceMotion", "visualDensity", "responseTime", "lessonSwipe", "speechLock"])}`;
  }

  function soundPanel(app) {
    return html`${toggles(app, ["sound", "music", "haptics"])}
      <div class="stack">
        ${range("set-volume", "Volume geral", app.state.settings.volume, "settings.volume")}
        <div class="row">
          ${ui.button({ action: "settings.testSounds", icon: "hearing", label: "Testar sons" })}
          ${ui.button({ action: "settings.previewMusic", icon: "music_note", label: app.ui.musicPreview ? "Parar trecho" : "Ouvir a melodia", key: "music-preview" })}
        </div>
      </div>`;
  }

  function voicePanel(app) {
    var snapshot = app.voiceSnapshot();
    var prefs = app.voice.prefs.get();
    var modes = choices("Como o Byte lê", "modes-title", MODES, function (item) { return prefs.mode === item.mode; }, function (item) {
      return ui.button({ action: "settings.voiceMode", data: { mode: item.mode }, pressed: prefs.mode === item.mode, voiceControl: true, label: item.name, key: "mode:" + item.mode });
    });
    if (prefs.mode === "off") return html`${modes}<p class="feedback">${icon("volume_off", "btn-glyph")}A voz está desligada. Escolha Automático ou Manual para ouvir o Byte e ajustar o ritmo da fala.</p>`;
    var voices = snapshot.voices.filter(function (voice) { return voice && voice.voiceURI; });
    var rateOn = function (item) { return Math.abs(prefs.rate - item.rate) < 0.01; };
    return html`<div class="stack">${modes}${choices("Ritmo da fala", "rate-title", RATES, rateOn, function (item) {
        return ui.button({ action: "settings.rate", data: { rate: item.rate }, pressed: rateOn(item), icon: item.icon, voiceControl: true, label: item.name, key: "rate:" + item.rate });
      })}</div>
      <div class="stack">
        ${range("set-voice-volume", "Volume da voz", prefs.volume, "settings.voiceVolume")}
        ${voices.length ? html`<label class="stack" for="set-voice" style="--gap:4px"><span class="setting-title">Voz do navegador</span>
            <select class="field" id="set-voice" data-change="settings.voiceUri" data-key="set-voice" data-voice-control><option value="">Escolha automática</option>${voices.map(function (voice) {
              return html`<option value="${voice.voiceURI}"${raw(voice.voiceURI === prefs.voiceURI ? " selected" : "")}>${voice.name} · ${voice.lang}</option>`;
            })}</select></label>`
          : html`<p class="setting-description">O navegador ainda não informou as vozes. A escolha automática será usada.</p>`}
        ${snapshot.voiceNotice ? html`<p class="feedback" role="status">${icon("info", "btn-glyph")}${snapshot.voiceNotice}</p>` : ""}
        <div class="row">
          ${ui.button({ action: "settings.testVoice", icon: "hearing", label: "Testar voz", voiceControl: true })}
        </div>
      </div>`;
  }

  var PANELS = { visual: ["Visual e conforto", "visibility", visualPanel], sound: ["Som e vibração", "music_note", soundPanel], voice: ["Voz e leitura", "record_voice_over", voicePanel] };

  function render(app) {
    var panel = PANELS[app.ui.settingsPanel] ? app.ui.settingsPanel : (app.ui.settingsPanel = "visual");
    return html`<div class="split settings">
      <div class="stack">
        <h1 class="sr-only">Ajustes</h1>
        ${ui.companion(app, "settings")}
        <p>Deixe o Byte do seu jeito. <a href="credits.html" class="text-link" data-key="credits">Créditos das imagens</a></p>
        <div class="stack settings-links">
          ${ui.button({ action: "nav", data: { page: "profile" }, icon: "volunteer_activism", label: "Trocar perfil de apoio", key: "settings-profile" })}
          ${ui.button({ action: "nav", data: { page: "tutorial" }, icon: "touch_app", label: "Rever tutorial", key: "settings-tutorial" })}
          ${ui.button({ variant: "primary", action: "nav", data: { page: "home" }, icon: "check_circle", label: "Pronto", key: "settings-done" })}
        </div>
      </div>
      <div class="stack">
      ${ui.tabs({ label: "Grupos de ajustes", action: "settings.panel", controls: "settings-panel", cls: "settings-tabs", items: Object.keys(PANELS).map(function (key) {
        return { id: "settings-tab-" + key, label: PANELS[key][0], icon: PANELS[key][1], selected: panel === key, data: { panel: key } };
      }) })}
      <div class="card grid settings-panel" id="settings-panel" role="tabpanel" aria-labelledby="settings-tab-${panel}" style="--min:260px">${PANELS[panel][2](app)}</div>
      </div>
    </div>`;
  }

  var actions = Byte.actions;
  actions["settings.panel"] = function (app, element) { app.ui.settingsPanel = element.dataset.panel; app.render(); };

  actions["settings.flip"] = function (app, element) {
    var key = element.id.slice(4);
    var t = TOGGLES[key];
    var s = app.state.settings;
    s[key] = t[4] ? (s[key] === t[4] ? t[5] : t[4]) : !s[key];
    if (key === "music") app.ui.musicPreview = false;
    app.commit();
    app.render();
    if (key === "music") app.syncMusic();
    if (key === "sound" && s.sound) app.sound("select");
    if (key === "haptics") app.haptic("tap");
  };

  function setPercent(input, value) {
    input.setAttribute("aria-valuetext", Math.round(value * 100) + "%");
    var output = root.document.getElementById(input.id + "-value");
    if (output) output.textContent = Math.round(value * 100) + "%";
  }

  actions["settings.volume"] = function (app, input) {
    var value = util.clamp(input.value, 0, 1, 0.25);
    app.state.settings.volume = value;
    app.store.save();
    app.music.setVolume(value);
    setPercent(input, value);
  };
  actions["settings.testSounds"] = function (app) {
    app.sound("select", true);
    root.setTimeout(function () { app.sound("reward", true); }, 400);
  };

  /* Trecho de 6 s da melodia, sem ligar a música. */
  var previewTimer = null;
  function stopPreview(app) {
    if (previewTimer) root.clearTimeout(previewTimer);
    previewTimer = null;
    app.ui.musicPreview = false;
    app.syncMusic();
  }
  actions["settings.previewMusic"] = function (app) {
    if (app.ui.musicPreview) { stopPreview(app); return app.render(); }
    app.ui.musicPreview = true;
    app.music.setVolume(Math.max(0.25, app.state.settings.volume));
    app.music.start();
    app.render();
    previewTimer = root.setTimeout(function () { stopPreview(app); if (app.ui.page === "settings") app.render(); }, 6000);
  };

  actions["settings.superCalm"] = function (app) {
    var on = !app.state.comfortBefore;
    app.setComfort(on, true);
    if (app.voiceMode() !== "off") app.say(on ? "Modo super tranquilo ativado. Tudo ajustado para um ritmo calmo." : "Modo normal restaurado.", { id: "super-calm-" + on });
  };

  actions["settings.voiceMode"] = function (app, element) {
    var mode = element.dataset.mode;
    app.voice.controller.stop("voice-mode");
    app.voice.controller.configure({ mode: mode });
    app.commit();
    app.render();
    if (mode !== "off") app.say(mode === "automatic" ? "Modo automático: eu leio a orientação ao abrir cada tela." : "Modo manual: toque em Ouvir quando quiser.", { id: "mode-" + mode });
  };
  actions["settings.rate"] = function (app, element) {
    var rate = Number(element.dataset.rate);
    app.voice.controller.configure({ rate: rate });
    app.commit();
    app.render();
    app.say("Ritmo " + (rate < 1 ? "tartaruga, calmo e pausado." : rate > 1.2 ? "coelho, mais ágil." : "Byte Amigo, o padrão."), { id: "rate-" + rate });
  };
  actions["settings.voiceVolume"] = function (app, input) {
    var value = util.clamp(input.value, 0, 1, 0.75);
    app.voice.controller.configure({ volume: value });
    setPercent(input, value);
  };
  actions["settings.voiceUri"] = function (app, select) {
    app.voice.controller.configure({ voiceURI: select.value });
    app.commit();
  };
  actions["settings.testVoice"] = function (app) { app.say("Esta é uma frase de teste. Se você me ouve com clareza, o volume e o ritmo estão prontos.", { id: "voice-test" }); };

  Byte.screens.settings = {
    render: render,
    leave: function (app) { if (app.ui.musicPreview) stopPreview(app); },
    voice: function () {
      return { id: "settings", text: "Ajustes do Byte. Use as abas para escolher entre visual e conforto, som e vibração, ou voz e leitura. O Modo Super Tranquilo reduz os estímulos com um toque." };
    }
  };
})(typeof window !== "undefined" ? window : globalThis);
