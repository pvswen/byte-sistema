/*
 * Controlador da voz: fila de segmentos com token de cancelamento.
 * Estados: idle, preparing, speaking, error, unavailable.
 * Automático lê a orientação uma vez por visita; manual só sob demanda; desligada nunca emite som.
 * Uma leitura manual não é interrompida por uma automática.
 */
(function (root) {
  "use strict";

  var Byte = root.Byte = root.Byte || {};
  var voice = Byte.voice = Byte.voice || {};

  function toSegments(input) {
    if (Array.isArray(input)) {
      return input.map(function (item, index) {
        if (typeof item === "string") return { id: "segment-" + index, text: item };
        return { id: String(item && item.id || "segment-" + index), text: String(item && item.text != null ? item.text : "") };
      }).filter(function (segment) { return segment.text.trim(); });
    }
    return input == null || !String(input).trim() ? [] : [{ id: "segment-0", text: String(input) }];
  }

  function createController(options) {
    var config = options || {};
    var engine = config.engine;
    var preferences = config.preferences;
    var timers = config.timers || { setTimeout: setTimeout.bind(root), clearTimeout: clearTimeout.bind(root) };
    var startupTimeoutMs = Math.max(25, Number(config.startupTimeoutMs) || 5000);
    var durationTimeoutMs = Math.max(1000, Number(config.durationTimeoutMs) || 30000);
    var listeners = [];
    var token = 0;
    var current = null;
    var lastRequest = null;
    var autoVisits = {};
    var startTimer = null;
    var durationTimer = null;
    var context = { screenId: "", visitId: "" };

    function prefs() { return preferences ? preferences.get() : { mode: "off", rate: 1.08, volume: 0.75, language: "pt-BR", voiceURI: "" }; }

    var state = {
      status: "idle", reason: "", active: false, request: null, segmentIndex: -1, text: "", error: null,
      preferences: prefs(), voices: engine && engine.voices ? engine.voices() : [], voiceNotice: "", canRepeat: false
    };

    function snapshot() {
      return Object.assign({}, state, { preferences: Object.assign({}, state.preferences), voices: state.voices.slice() });
    }

    function publish() {
      var value = snapshot();
      listeners.slice().forEach(function (listener) { try { listener(value); } catch (error) { /* uma tela não quebra a voz */ } });
    }

    function setState(patch) { Object.assign(state, patch); publish(); }

    function updateNotice() {
      var list = state.voices;
      var current = prefs();
      var portuguese = list.some(function (item) { return /^pt(?:-|_|$)/i.test(String(item && item.lang || "")); });
      if (!list.length) state.voiceNotice = "Aguardando as vozes do navegador. Você ainda pode tentar ouvir.";
      else if (current.voiceURI && !list.some(function (item) { return item.voiceURI === current.voiceURI; })) state.voiceNotice = "A voz escolhida não está disponível; uma voz em português será usada.";
      else if (!portuguese) state.voiceNotice = "Nenhuma voz em português foi encontrada neste navegador. Ele escolherá uma voz disponível.";
      else state.voiceNotice = "";
    }

    function clearTimers() {
      if (startTimer !== null) timers.clearTimeout(startTimer);
      if (durationTimer !== null) timers.clearTimeout(durationTimer);
      startTimer = null;
      durationTimer = null;
    }

    function call(request, name, value) {
      if (request && typeof request[name] === "function") { try { request[name](value); } catch (error) { /* callback da tela */ } }
    }

    function remember(item) {
      lastRequest = Object.assign({}, item.request, { segments: item.segments.slice() });
    }

    function finish(item, itemToken, result) {
      if (!item || item.ended || itemToken !== token) return;
      item.ended = true;
      clearTimers();
      current = null;
      remember(item);
      setState({ status: result.status || "idle", reason: result.reason, active: false, request: null, segmentIndex: -1, text: "", error: result.error || null, preferences: prefs(), canRepeat: true });
      if (result.error) call(item.request, "onerror", result.error);
      call(item.request, "onend", { reason: result.reason });
    }

    function fail(item, itemToken, error, unavailable) {
      finish(item, itemToken, { status: unavailable ? "unavailable" : "error", reason: unavailable ? "unavailable" : "failed", error: error || { code: "synthesis-error", message: "" } });
    }

    /* Tempo máximo de um segmento: max(30 s, 4,5 s + 180 ms por caractere / velocidade). */
    function segmentDuration(text, rate) {
      var speed = Math.max(0.1, Number(rate) || 1.08);
      return Math.max(durationTimeoutMs, Math.min(120000, 4500 + Math.round(String(text || "").length * 180 / speed)));
    }

    function startSegment(item, itemToken, index) {
      if (item.ended || itemToken !== token) return;
      var segment = item.segments[index];
      if (!segment) { finish(item, itemToken, { reason: "completed" }); return; }
      var started = false;
      var finished = false;
      item.index = index;
      setState({ status: "preparing", active: true, segmentIndex: index, text: segment.text, preferences: prefs() });
      if (startTimer !== null) timers.clearTimeout(startTimer);
      startTimer = timers.setTimeout(function () {
        if (!item.ended && itemToken === token && !started) {
          if (engine && engine.cancel) engine.cancel();
          fail(item, itemToken, { code: "start-timeout", message: "A voz demorou para começar." }, false);
        }
      }, startupTimeoutMs);
      var callbacks = {
        onstart: function () {
          if (item.ended || itemToken !== token || started) return;
          started = true;
          if (startTimer !== null) timers.clearTimeout(startTimer);
          startTimer = null;
          setState({ status: "speaking", active: true });
          call(item.request, "onstart", { index: index });
          durationTimer = timers.setTimeout(function () {
            if (item.ended || itemToken !== token) return;
            if (engine && engine.cancel) engine.cancel();
            fail(item, itemToken, { code: "duration-timeout", message: "A leitura demorou mais do que o esperado." }, false);
          }, segmentDuration(segment.text, state.preferences.rate));
        },
        onend: function () {
          if (item.ended || itemToken !== token || item.index !== index || finished) return;
          finished = true;
          clearTimers();
          if (index + 1 < item.segments.length) startSegment(item, itemToken, index + 1);
          else finish(item, itemToken, { reason: "completed" });
        },
        onerror: function (error) {
          if (item.ended || itemToken !== token || item.index !== index || finished) return;
          finished = true;
          var code = String(error && error.code || "");
          if (code === "interrupted" || code === "canceled") { finish(item, itemToken, { reason: "cancelled" }); return; }
          fail(item, itemToken, error, code === "synthesis-unavailable" || code === "voice-unavailable");
        }
      };
      try { item.cancel = engine.speak(segment.text, state.preferences, callbacks); }
      catch (error) { fail(item, itemToken, { code: "synthesis-error", message: String(error && error.message || error) }, false); }
    }

    /* Desligada: nunca fala. Manual: só o que a pessoa pediu ("manual"). Automática: orientação e retornos. */
    function allowed(source) {
      var mode = prefs().mode;
      if (mode === "off") return false;
      if (mode === "manual" && source !== "manual") return false;
      return true;
    }

    function idle(reason, extra) {
      setState(Object.assign({ status: "idle", reason: reason, active: false, request: null, segmentIndex: -1, text: "", error: null, preferences: prefs(), canRepeat: Boolean(lastRequest) }, extra || {}));
    }

    function read(request) {
      var input = request && typeof request === "object" && !Array.isArray(request) ? request : { source: "manual", segments: request };
      var source = String(input.source || "manual");
      var force = Boolean(input.force);
      /* preview: prévia pedida explicitamente na tela de boas-vindas, antes da escolha do modo. */
      if (!allowed(source) && !input.preview) {
        if (!current) idle(prefs().mode === "off" ? "disabled" : "manual-mode");
        return false;
      }
      if (prefs().volume <= 0) { if (!current) idle("volume-zero"); return false; }
      if (!engine || !engine.supported) {
        idle("unsupported", { status: "unavailable", error: { code: "synthesis-unavailable", message: "Este navegador não oferece leitura por voz." } });
        return false;
      }
      var segments = toSegments(input.segments == null ? input.text : input.segments);
      if (!segments.length) return false;
      var screenId = String(input.screenId || context.screenId);
      var visitId = String(input.visitId || context.visitId);
      var contentId = String(input.contentId || "");
      var visitKey = [screenId, visitId, contentId].join("|");
      if (source === "automatic" && !force) {
        if (current && current.request.source !== "automatic") return false;
        if (autoVisits[visitKey]) return false;
        autoVisits[visitKey] = true;
      }
      if (current) stop("replaced");
      token += 1;
      var itemToken = token;
      var item = { request: Object.assign({}, input, { screenId: screenId, visitId: visitId, contentId: contentId, source: source }), segments: segments, ended: false, cancel: null, index: -1 };
      current = item;
      setState({ status: "preparing", reason: "preparing", active: true, request: { screenId: screenId, visitId: visitId, contentId: contentId, source: source }, segmentIndex: 0, text: segments[0].text, error: null, preferences: prefs(), canRepeat: false });
      Promise.resolve(engine.waitForVoices ? engine.waitForVoices(startupTimeoutMs) : []).then(function (list) {
        if (item.ended || itemToken !== token) return;
        if (Array.isArray(list) && list.length) { state.voices = list.slice(); updateNotice(); }
        startSegment(item, itemToken, 0);
      }, function (error) {
        fail(item, itemToken, { code: "voice-list-error", message: String(error && error.message || error) }, false);
      });
      return true;
    }

    function stop(reason) {
      var item = current;
      token += 1;
      clearTimers();
      current = null;
      if (item && typeof item.cancel === "function") { try { item.cancel(); } catch (error) { /* melhor esforço */ } }
      if (engine && engine.cancel) engine.cancel();
      if (item && !item.ended) {
        item.ended = true;
        remember(item);
        call(item.request, "onend", { reason: reason || "cancelled" });
      }
      if (item || state.active || state.status === "preparing" || state.status === "speaking") idle(reason || "cancelled");
      return Boolean(item);
    }

    function repeat() {
      if (!lastRequest) return false;
      return read(Object.assign({}, lastRequest, { source: "manual", force: true }));
    }

    function configure(patch) {
      var value = preferences ? preferences.set(patch || {}) : prefs();
      if (value.mode === "off" && current) stop("disabled");
      state.preferences = value;
      updateNotice();
      publish();
      return value;
    }

    function setContext(screenId, visitId) {
      var next = { screenId: String(screenId || ""), visitId: String(visitId || "") };
      if (current && (next.screenId !== context.screenId || next.visitId !== context.visitId)) stop("navigation");
      context = next;
      return context;
    }

    if (engine && engine.subscribeVoices) {
      engine.subscribeVoices(function (list) {
        state.voices = Array.isArray(list) ? list.slice() : [];
        updateNotice();
        publish();
      });
    }
    updateNotice();

    return {
      read: read,
      stop: stop,
      repeat: repeat,
      configure: configure,
      setContext: setContext,
      getSnapshot: snapshot,
      subscribe: function (listener) {
        if (typeof listener !== "function") return function () {};
        listeners.push(listener);
        try { listener(snapshot()); } catch (error) { /* isolado */ }
        return function () { var index = listeners.indexOf(listener); if (index >= 0) listeners.splice(index, 1); };
      },
      destroy: function () { stop("destroyed"); listeners.length = 0; }
    };
  }

  voice.controller = { createController: createController };
  if (typeof module === "object" && module.exports) module.exports = voice.controller;
})(typeof window !== "undefined" ? window : globalThis);
