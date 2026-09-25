(function (root) {
  "use strict";

  var namespace = root.ByteVoice = root.ByteVoice || {};
  var controllerNamespace = namespace.controller = namespace.controller || {};

  function makeSegments(input) {
    if (Array.isArray(input)) {
      return input.map(function (item, index) {
        if (typeof item === "string") return { id: "segment-" + index, text: item };
        var value = item || {};
        return { id: String(value.id || value.segmentId || "segment-" + index), text: String(value.text == null ? "" : value.text), target: value.target || "", blockId: value.blockId || "" };
      }).filter(function (segment) { return segment.text.trim(); });
    }
    if (input == null) return [];
    return [{ id: "segment-0", text: String(input) }].filter(function (segment) { return segment.text.trim(); });
  }

  function createController(options) {
    var config = options || {};
    var engine = config.engine;
    var preferences = config.preferences;
    var timers = config.timers || root;
    var startupTimeoutMs = Number.isFinite(Number(config.startupTimeoutMs)) ? Math.max(100, Number(config.startupTimeoutMs)) : 5000;
    var durationTimeoutMs = Number.isFinite(Number(config.durationTimeoutMs)) ? Math.max(1000, Number(config.durationTimeoutMs)) : 30000;
    var listeners = [];
    var token = 0;
    var current = null;
    var lastRequest = null;
    var autoVisits = {};
    var startTimer = null;
    var durationTimer = null;
    var context = { screenId: "", visitId: "" };
    var voiceList = engine && typeof engine.voices === "function" ? engine.voices() : [];
    var voiceNotice = "";

    function clearTimers() {
      if (startTimer !== null) timers.clearTimeout(startTimer);
      if (durationTimer !== null) timers.clearTimeout(durationTimer);
      startTimer = null;
      durationTimer = null;
    }

    function currentPreferences() {
      return preferences && typeof preferences.get === "function" ? preferences.get() : { version: 1, mode: "off", voiceURI: "", language: "pt-BR", rate: 1.08, volume: 0.75 };
    }

    var state = {
      status: "idle",
      reason: "",
      active: false,
      locked: false,
      request: null,
      segmentIndex: -1,
      segmentId: "",
      text: "",
      error: null,
      preferences: currentPreferences(),
      voices: voiceList.slice(),
      voiceNotice: voiceNotice,
      canRepeat: false
    };

    function snapshot() {
      return {
        status: state.status,
        reason: state.reason,
        active: state.active,
        locked: state.locked,
        request: state.request,
        segmentIndex: state.segmentIndex,
        segmentId: state.segmentId,
        text: state.text,
        error: state.error,
        preferences: Object.assign({}, state.preferences),
        voices: state.voices.slice(),
        voiceNotice: state.voiceNotice,
        canRepeat: state.canRepeat
      };
    }

    function publish() {
      var value = snapshot();
      listeners.slice().forEach(function (listener) {
        try { listener(value); } catch (error) { /* one view cannot break the speech state */ }
      });
    }

    function setState(patch) {
      Object.assign(state, patch || {});
      publish();
    }

    function updateVoiceNotice(list) {
      var prefs = currentPreferences();
      var portuguese = list.some(function (voice) {
        return /^pt(?:-|$)/i.test(String(voice && voice.lang || ""));
      });
      if (!list.length) voiceNotice = "Aguardando vozes do navegador. Você ainda pode tentar ouvir.";
      else if (prefs.voiceURI && !list.some(function (voice) { return voice.voiceURI === prefs.voiceURI; })) voiceNotice = "A voz escolhida não está disponível; uma voz em português será usada.";
      else if (!portuguese) voiceNotice = "Nenhuma voz em português foi encontrada. O navegador escolherá uma voz disponível.";
      else voiceNotice = "";
      state.voiceNotice = voiceNotice;
    }

    function updatePreferences() {
      state.preferences = currentPreferences();
      updateVoiceNotice(state.voices);
      publish();
    }

    function invokeCallback(request, name, value) {
      if (!request || typeof request[name] !== "function") return;
      try { request[name](value); } catch (error) { /* callbacks belong to the view */ }
    }

    function finishRequest(item, itemToken, result) {
      if (!item || item.ended || itemToken !== token) return;
      item.ended = true;
      clearTimers();
      current = null;
      lastRequest = Object.assign({}, item.request, { segments: item.segments.map(function (segment) { return Object.assign({}, segment); }) });
      var successful = result && result.reason === "completed";
      setState({
        status: result && result.status ? result.status : "idle",
        reason: result && result.reason || (successful ? "completed" : "cancelled"),
        active: false,
        locked: false,
        request: null,
        segmentIndex: -1,
        segmentId: "",
        text: "",
        error: result && result.error || null,
        preferences: currentPreferences(),
        canRepeat: true
      });
      if (result && result.error) invokeCallback(item.request, "onerror", result.error);
      invokeCallback(item.request, "onend", { reason: state.reason, error: state.error });
    }

    function fail(item, itemToken, error, unavailable) {
      var normalized = error || { code: "synthesis-error", message: "Não foi possível concluir a leitura." };
      finishRequest(item, itemToken, {
        status: unavailable ? "unavailable" : "error",
        reason: unavailable ? "unavailable" : "failed",
        error: normalized
      });
    }

    function segmentDuration(text, rate) {
      var chars = String(text || "").length;
      var speed = Math.max(0.1, Number(rate) || 1.08);
      return Math.max(durationTimeoutMs, Math.min(120000, 4500 + Math.round(chars * 180 / speed)));
    }

    function startSegment(item, itemToken, index) {
      if (!item || item.ended || itemToken !== token) return;
      var segment = item.segments[index];
      if (!segment) {
        finishRequest(item, itemToken, { status: "idle", reason: "completed" });
        return;
      }
      item.activeSegmentIndex = index;
      var segmentStarted = false;
      var segmentFinished = false;
      state.segmentIndex = index;
      state.segmentId = segment.id;
      state.text = segment.text;
      state.status = "preparing";
      state.active = true;
      state.locked = true;
      state.preferences = currentPreferences();
      publish();
      if (startTimer !== null) timers.clearTimeout(startTimer);
      startTimer = timers.setTimeout(function () {
        if (!item.ended && itemToken === token && state.status === "preparing") {
          if (engine && typeof engine.cancel === "function") engine.cancel();
          fail(item, itemToken, { code: "start-timeout", message: "A voz demorou para começar." }, false);
        }
      }, startupTimeoutMs);

      var callbacks = {
        onstart: function () {
          if (item.ended || itemToken !== token) {
            if (engine && typeof engine.cancel === "function") { try { engine.cancel(); } catch (error) {} }
            return;
          }
          if (segmentStarted) return;
          segmentStarted = true;
          if (startTimer !== null) timers.clearTimeout(startTimer);
          startTimer = null;
          state.status = "speaking";
          state.active = true;
          state.locked = true;
          publish();
          invokeCallback(item.request, "onstart", { segmentId: segment.id, index: index });
          if (durationTimer !== null) timers.clearTimeout(durationTimer);
          durationTimer = timers.setTimeout(function () {
            if (item.ended || itemToken !== token) return;
            if (engine && typeof engine.cancel === "function") engine.cancel();
            fail(item, itemToken, { code: "duration-timeout", message: "A leitura demorou mais do que o esperado." }, false);
          }, segmentDuration(segment.text, state.preferences.rate));
        },
        onend: function () {
          if (item.ended || itemToken !== token || item.activeSegmentIndex !== index || segmentFinished) return;
          segmentFinished = true;
          if (durationTimer !== null) timers.clearTimeout(durationTimer);
          durationTimer = null;
          if (index + 1 < item.segments.length) {
            startSegment(item, itemToken, index + 1);
          } else {
            finishRequest(item, itemToken, { status: "idle", reason: "completed" });
          }
        },
        onerror: function (error) {
          if (item.ended || itemToken !== token || item.activeSegmentIndex !== index || segmentFinished) return;
          segmentFinished = true;
          if (startTimer !== null) timers.clearTimeout(startTimer);
          if (durationTimer !== null) timers.clearTimeout(durationTimer);
          var code = String(error && error.code || "synthesis-error");
          fail(item, itemToken, error, code === "synthesis-unavailable" || code === "voice-unavailable");
        }
      };
      try {
        item.cancel = engine && typeof engine.speak === "function" ? engine.speak(segment.text, state.preferences, callbacks) : null;
      } catch (error) {
        fail(item, itemToken, { code: "synthesis-error", message: String(error && error.message || error) }, false);
      }
    }

    function canRead(source, force) {
      var mode = currentPreferences().mode;
      if (force && source === "manual") return mode !== "off";
      if (mode === "off") return false;
      if (mode === "manual" && source === "automatic") return false;
      return true;
    }

    function read(request) {
      var input = request && typeof request === "object" ? request : { source: "manual", segments: request };
      var source = String(input.source || "manual").toLowerCase();
      var force = Boolean(input.force);
      if (!canRead(source, force)) {
        setState({ status: "idle", reason: currentPreferences().mode === "off" ? "disabled" : "manual-mode", active: false, locked: false, request: null, segmentIndex: -1, segmentId: "", text: "", error: null, preferences: currentPreferences(), canRepeat: Boolean(lastRequest) });
        return false;
      }
      if (currentPreferences().volume <= 0) {
        setState({ status: "idle", reason: "volume-zero", active: false, locked: false, request: null, segmentIndex: -1, segmentId: "", text: "", error: null, preferences: currentPreferences(), canRepeat: Boolean(lastRequest) });
        return false;
      }
      if (!engine || !engine.supported) {
        setState({ status: "unavailable", reason: "unsupported", active: false, locked: false, request: null, segmentIndex: -1, segmentId: "", text: "", error: { code: "synthesis-unavailable", message: "Este navegador não oferece leitura por voz." }, preferences: currentPreferences(), canRepeat: Boolean(lastRequest) });
        return false;
      }
      var segments = makeSegments(input.segments == null ? input.text : input.segments);
      if (!segments.length) return false;
      var screenId = String(input.screenId || context.screenId || "");
      var visitId = String(input.visitId || context.visitId || "");
      var contentId = String(input.contentId || "");
      var visitKey = [screenId, visitId, contentId].join("|");
      if (current && current.request.source === "manual" && source === "automatic" && !force) return false;
      if (source === "automatic" && !force && visitKey && autoVisits[visitKey]) return false;
      if (source === "automatic" && visitKey) autoVisits[visitKey] = true;

      if (current) stop("replaced");
      token += 1;
      var itemToken = token;
      var item = { request: Object.assign({}, input, { screenId: screenId, visitId: visitId, contentId: contentId, source: source }), segments: segments, ended: false, cancel: null };
      current = item;
      setState({ status: "preparing", reason: "preparing", active: true, locked: true, request: { screenId: screenId, visitId: visitId, contentId: contentId, source: source }, segmentIndex: 0, segmentId: segments[0].id, text: segments[0].text, error: null, preferences: currentPreferences(), canRepeat: false });

      var wait = engine && typeof engine.waitForVoices === "function" ? engine.waitForVoices(startupTimeoutMs) : Promise.resolve(engine && typeof engine.voices === "function" ? engine.voices() : []);
      Promise.resolve(wait).then(function (list) {
        if (item.ended || itemToken !== token) return;
        if (Array.isArray(list)) {
          state.voices = list.slice();
          updateVoiceNotice(state.voices);
          publish();
        }
        startSegment(item, itemToken, 0);
      }).catch(function (error) {
        if (item.ended || itemToken !== token) return;
        fail(item, itemToken, { code: "voice-list-error", message: String(error && error.message || error) }, false);
      });
      return true;
    }

    function stop(reason) {
      if (!current) {
        if (engine && typeof engine.cancel === "function") { try { engine.cancel(); } catch (error) {} }
        if (state.active || state.status !== "idle") setState({ status: "idle", reason: reason || "cancelled", active: false, locked: false, request: null, segmentIndex: -1, segmentId: "", text: "", error: null, preferences: currentPreferences(), canRepeat: Boolean(lastRequest) });
        return false;
      }
      var item = current;
      var previousToken = token;
      token += 1;
      clearTimers();
      if (typeof item.cancel === "function") { try { item.cancel(); } catch (error) {} }
      if (engine && typeof engine.cancel === "function") { try { engine.cancel(); } catch (error) {} }
      current = null;
      if (!item.ended) {
        item.ended = true;
        lastRequest = Object.assign({}, item.request, { segments: item.segments.map(function (segment) { return Object.assign({}, segment); }) });
        invokeCallback(item.request, "onend", { reason: reason || "cancelled" });
      }
      setState({ status: "idle", reason: reason || "cancelled", active: false, locked: false, request: null, segmentIndex: -1, segmentId: "", text: "", error: null, preferences: currentPreferences(), canRepeat: true });
      return previousToken !== token;
    }

    function repeat() {
      if (!lastRequest) return false;
      var repeated = Object.assign({}, lastRequest, { source: "manual", force: true });
      return read(repeated);
    }

    function configure(patch) {
      var value = preferences && typeof preferences.set === "function" ? preferences.set(patch || {}) : currentPreferences();
      state.preferences = value;
      if (value.mode === "off" && current) stop("disabled");
      updateVoiceNotice(state.voices);
      publish();
      return value;
    }

    function setContext(screenId, visitId) {
      var next = { screenId: String(screenId || ""), visitId: String(visitId || "") };
      if (current && (next.screenId !== context.screenId || next.visitId !== context.visitId)) stop("navigation");
      context = next;
      return context;
    }

    var unsubscribePreferences = preferences && typeof preferences.subscribe === "function" ? preferences.subscribe(updatePreferences) : function () {};
    var unsubscribeVoices = engine && typeof engine.subscribeVoices === "function" ? engine.subscribeVoices(function (list) {
      voiceList = Array.isArray(list) ? list.slice() : [];
      state.voices = voiceList.slice();
      updateVoiceNotice(state.voices);
      publish();
    }) : function () {};
    updateVoiceNotice(state.voices);

    return {
      read: read,
      stop: stop,
      repeat: repeat,
      configure: configure,
      subscribe: function (listener) {
        if (typeof listener !== "function") return function () {};
        listeners.push(listener);
        try { listener(snapshot()); } catch (error) {}
        return function () {
          var index = listeners.indexOf(listener);
          if (index >= 0) listeners.splice(index, 1);
        };
      },
      getSnapshot: snapshot,
      setContext: setContext,
      destroy: function () {
        stop("destroyed");
        unsubscribePreferences();
        unsubscribeVoices();
        listeners.length = 0;
        if (engine && typeof engine.destroy === "function") engine.destroy();
      }
    };
  }

  controllerNamespace.createController = createController;
})(typeof window === "object" ? window : globalThis);
