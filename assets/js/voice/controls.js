(function (root) {
  "use strict";

  var namespace = root.ByteVoice = root.ByteVoice || {};
  var controlsNamespace = namespace.controls = namespace.controls || {};

  function icon(name) {
    return '<img class="sym" src="assets/images/icons/' + name + '.webp" alt="' + name.replace(/_/g, ' ') + '" aria-hidden="true" width="24" height="24">';
  }

  function escapeHtml(value) {
    return String(value == null ? "" : value).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  }

  function panelHTML() {
    return "<section class=\"voice-panel voice-panel-minimal\" data-voice-panel aria-live=\"polite\" aria-label=\"Controles de leitura do Byte\">" +
      "<div class=\"voice-panel-left\">" +
        "<span class=\"voice-panel-indicator\" aria-hidden=\"true\">" + icon("graphic_eq") + "</span>" +
        "<div class=\"voice-panel-info\">" +
          "<strong data-voice-status class=\"voice-panel-status\">Pronto para ler</strong>" +
          "<span data-voice-notice class=\"voice-panel-notice\">Toque em Ouvir para escutar esta tela</span>" +
        "</div>" +
      "</div>" +
      "<div class=\"voice-panel-actions\" role=\"group\" aria-label=\"Controles de voz\">" +
        "<button type=\"button\" class=\"voice-control-button voice-read-button\" data-voice-control data-voice-action=\"read\" title=\"Ouvir orientação desta tela\">" + icon("volume_up") + "<span>Ouvir</span></button>" +
        "<button type=\"button\" class=\"voice-control-button voice-repeat-button\" data-voice-control data-voice-action=\"repeat\" title=\"Repetir fala\">" + icon("replay") + "<span>Repetir</span></button>" +
        "<button type=\"button\" class=\"voice-control-button voice-stop-button\" data-voice-control data-voice-action=\"stop\" title=\"Parar fala\">" + icon("stop_circle") + "<span>Parar</span></button>" +
      "</div>" +
      "<div class=\"voice-panel-mode\"><span data-voice-mode-label>Modo automático</span><button type=\"button\" class=\"voice-mode-link\" data-voice-control data-voice-action=\"enable\">Manual</button></div>" +
    "</section>";
  }

  function settingsHTML(snapshot) {
    var raw = snapshot || {};
    var value = raw.preferences || raw;
    var mode = String(value.mode || "automatic");
    var voices = Array.isArray(raw.voices) ? raw.voices : [];
    var savedVoice = String(value.voiceURI || "");
    var voiceField = voices.length ? "<label for=\"voice-choice\"><span>Voz do navegador</span><select id=\"voice-choice\" data-voice-control data-voice-setting=\"voiceURI\"><option value=\"\">Escolha automática</option>" + voices.map(function (voice) {
      var uri = escapeHtml(voice.voiceURI || "");
      var label = escapeHtml((voice.name || "Voz sem nome") + " · " + (voice.lang || "idioma não informado"));
      return "<option value=\"" + uri + "\"" + (voice.voiceURI === savedVoice ? " selected" : "") + ">" + label + "</option>";
    }).join("") + "</select></label>" : "<p class=\"voice-no-voices\">O navegador ainda não informou vozes. A escolha automática será usada.</p>";
    return "<div class=\"voice-settings\" data-voice-settings>" +
      "<div class=\"voice-settings-heading\"><span class=\"eyebrow\">LEITURA E VOZ</span><h2>Como o Byte lê para você</h2><p>Você pode ouvir automaticamente ao entrar em uma etapa ou tocar em Ouvir somente quando precisar.</p></div>" +
      "<div class=\"voice-mode-options\" role=\"group\" aria-label=\"Modo de leitura\">" +
        "<button type=\"button\" data-voice-control data-voice-action=\"mode\" data-voice-mode=\"automatic\" class=\"voice-mode-option\" aria-pressed=\"" + (mode === "automatic") + "\"><strong>Automático</strong><span>O Byte lê a orientação uma vez ao abrir cada etapa.</span></button>" +
        "<button type=\"button\" data-voice-control data-voice-action=\"mode\" data-voice-mode=\"manual\" class=\"voice-mode-option\" aria-pressed=\"" + (mode === "manual") + "\"><strong>Manual</strong><span>Você escolhe quando ouvir uma instrução ou pergunta.</span></button>" +
        "<button type=\"button\" data-voice-control data-voice-action=\"mode\" data-voice-mode=\"off\" class=\"voice-mode-option\" aria-pressed=\"" + (mode === "off") + "\"><strong>Desligada</strong><span>Nenhuma fala será emitida até você ativar novamente.</span></button>" +
      "</div>" +
      "<div class=\"voice-setting-fields\"><label for=\"voice-volume\"><span>Volume da voz</span><output data-voice-volume-value>" + Math.round(Number(value.volume || 0) * 100) + "%</output></label><input id=\"voice-volume\" type=\"range\" min=\"0\" max=\"1\" step=\"0.05\" value=\"" + Number(value.volume || 0) + "\" data-voice-control data-voice-setting=\"volume\"><label for=\"voice-rate\"><span>Velocidade da voz</span><output data-voice-rate-value>" + Number(value.rate || 1.08).toFixed(2).replace(".", ",") + "×</output></label><input id=\"voice-rate\" type=\"range\" min=\"0.7\" max=\"1.5\" step=\"0.01\" value=\"" + Number(value.rate || 1.08) + "\" data-voice-control data-voice-setting=\"rate\">" + voiceField + "</div>" +
      "<button type=\"button\" class=\"secondary-button\" data-voice-control data-voice-action=\"test\">" + icon("hearing") + " Testar voz</button>" +
    "</div>";
  }

  function bind(controller, options) {
    var config = options || {};
    var rootElement = config.root || root.document;
    var panel = rootElement.querySelector ? rootElement.querySelector("[data-voice-panel]") : null;
    var settingsRoot = rootElement.querySelector ? rootElement.querySelector("[data-voice-settings]") : null;
    var unsubscribe = function () {};

    function getSnapshot() {
      return controller && typeof controller.getSnapshot === "function" ? controller.getSnapshot() : { status: "idle", preferences: { mode: "off", volume: 0.75, rate: 1.08 }, canRepeat: false };
    }

    function action(event) {
      var target = event.target && event.target.closest ? event.target.closest("[data-voice-action]") : null;
      if (!target || !rootElement.contains(target)) return;
      var name = target.getAttribute("data-voice-action");
      if (name === "read") {
        if (typeof config.onRead === "function") config.onRead("manual");
        else if (controller && typeof controller.repeat === "function") controller.repeat();
      } else if (name === "repeat") {
        if (controller && typeof controller.repeat === "function") controller.repeat();
      } else if (name === "stop") {
        if (controller && typeof controller.stop === "function") controller.stop("user");
      } else if (name === "enable") {
        if (typeof config.onEnable === "function") config.onEnable();
        else if (controller && typeof controller.configure === "function") controller.configure({ mode: "manual" });
      } else if (name === "mode") {
        if (controller && typeof controller.configure === "function") controller.configure({ mode: target.getAttribute("data-voice-mode") || "off" });
      } else if (name === "test") {
        if (typeof config.onTest === "function") config.onTest();
      }
      if (name !== "read" && name !== "repeat" && name !== "stop") event.preventDefault();
    }

    function setting(event) {
      var target = event.target;
      if (!target || !target.matches || !target.matches("[data-voice-setting]")) return;
      if (!controller || typeof controller.configure !== "function") return;
      var patch = {};
      var name = target.getAttribute("data-voice-setting");
      patch[name] = name === "voiceURI" ? String(target.value) : Number(target.value);
      controller.configure(patch);
    }

    function refresh(snapshot) {
      var value = snapshot || getSnapshot();
      var prefs = value.preferences || {};
      if (panel) {
        var status = panel.querySelector("[data-voice-status]");
        var notice = panel.querySelector("[data-voice-notice]");
        var modeLabel = panel.querySelector("[data-voice-mode-label]");
        var modeButton = panel.querySelector("[data-voice-action=enable]");
        if (status) status.textContent = value.status === "preparing" ? "Preparando leitura…" : value.status === "speaking" ? "Lendo…" : value.status === "unavailable" || value.status === "error" ? "Não foi possível ler. Tente novamente." : value.reason === "disabled" ? "Leitura desligada" : value.reason === "manual-mode" ? "Leitura automática pausada" : value.reason === "volume-zero" ? "Volume da voz está em zero" : value.reason === "completed" ? "Leitura concluída" : "Pronto para ler";
        if (notice) notice.textContent = value.active ? "Aguarde o Byte terminar de falar para continuar." : value.voiceNotice || (value.reason === "volume-zero" ? "Aumente o volume da voz para ouvir o Byte." : prefs.mode === "automatic" ? "A orientação será lida uma vez ao entrar." : prefs.mode === "manual" ? "Toque em Ouvir para escutar quando quiser." : "Ative a leitura manual quando quiser usar a voz.");
        if (modeLabel) modeLabel.textContent = prefs.mode === "automatic" ? "Modo automático" : prefs.mode === "manual" ? "Modo manual" : "Leitura desligada";
        if (modeButton) modeButton.hidden = prefs.mode !== "off";
        panel.classList.toggle("is-speaking", value.active);
        panel.classList.toggle("is-unavailable", value.status === "unavailable" || value.status === "error");
        panel.setAttribute("aria-busy", value.active ? "true" : "false");
        var stopButton = panel.querySelector("[data-voice-action=stop]");
        if (stopButton) stopButton.disabled = !value.active;
        var readButton = panel.querySelector("[data-voice-action=read]");
        if (readButton) readButton.disabled = Boolean(value.active);
        var repeatButton = panel.querySelector("[data-voice-action=repeat]");
        if (repeatButton) repeatButton.disabled = !value.canRepeat || value.active;
      }
      if (settingsRoot) {
        var volume = settingsRoot.querySelector("[data-voice-setting=volume]");
        var volumeValue = settingsRoot.querySelector("[data-voice-volume-value]");
        var rate = settingsRoot.querySelector("[data-voice-setting=rate]");
        var rateValue = settingsRoot.querySelector("[data-voice-rate-value]");
        var voice = settingsRoot.querySelector("[data-voice-setting=voiceURI]");
        if (volume && root.document.activeElement !== volume) volume.value = Number(prefs.volume == null ? 0.75 : prefs.volume);
        if (volumeValue) volumeValue.textContent = Math.round(Number(prefs.volume || 0) * 100) + "%";
        if (rate && root.document.activeElement !== rate) rate.value = Number(prefs.rate || 1.08);
        if (rateValue) rateValue.textContent = Number(prefs.rate || 1.08).toFixed(2).replace(".", ",") + "×";
        if (voice && root.document.activeElement !== voice) voice.value = prefs.voiceURI || "";
        settingsRoot.querySelectorAll("[data-voice-mode]").forEach(function (button) {
          var selected = button.getAttribute("data-voice-mode") === prefs.mode;
          button.setAttribute("aria-pressed", selected ? "true" : "false");
          button.classList.toggle("selected", selected);
        });
      }
    }

    if (rootElement.addEventListener) {
      rootElement.addEventListener("click", action);
      rootElement.addEventListener("input", setting);
    }
    if (controller && typeof controller.subscribe === "function") unsubscribe = controller.subscribe(refresh);
    refresh(getSnapshot());
    return {
      refresh: refresh,
      destroy: function () {
        unsubscribe();
        if (rootElement.removeEventListener) {
          rootElement.removeEventListener("click", action);
          rootElement.removeEventListener("input", setting);
        }
      }
    };
  }

  controlsNamespace.panelHTML = panelHTML;
  controlsNamespace.settingsHTML = settingsHTML;
  controlsNamespace.bind = bind;
})(typeof window === "object" ? window : globalThis);
