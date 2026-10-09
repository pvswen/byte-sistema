/* Engine de síntese: Web Speech API, espera das vozes e escolha da voz por pontuação. */
(function (root) {
  "use strict";

  var Byte = root.Byte = root.Byte || {};
  var voice = Byte.voice = Byte.voice || {};

  function languageOf(item) { return String(item && (item.lang || item.language) || "").replace("_", "-").toLowerCase(); }
  function isPortuguese(language) { return language === "pt" || language.indexOf("pt-") === 0; }

  /* Voz salva +1000, pt-BR exato +300, pt +190, outro português +100, local +30, padrão +5.
     Vozes em outros idiomas são ignoradas (exceto a salva). */
  function scoreVoice(item, preferences) {
    var language = languageOf(item);
    var wanted = String(preferences && preferences.language || "pt-BR").toLowerCase();
    var saved = Boolean(preferences && preferences.voiceURI && item.voiceURI === preferences.voiceURI);
    var score = saved ? 1000 : 0;
    if (language === wanted) score += 300;
    else if (language === wanted.split("-")[0]) score += 190;
    else if (isPortuguese(language)) score += 100;
    else if (!saved) return -1;
    if (item.localService === true) score += 30;
    if (item.default === true) score += 5;
    return score;
  }

  function pickVoice(list, preferences) {
    var best = null;
    var bestScore = -1;
    (list || []).forEach(function (item) {
      var score = scoreVoice(item, preferences || {});
      if (score > bestScore) { best = item; bestScore = score; }
    });
    return best;
  }

  function createBrowserEngine(environment) {
    var env = environment || root;
    var synthesis = env && env.speechSynthesis;
    var Utterance = env && env.SpeechSynthesisUtterance;
    var supported = Boolean(synthesis && typeof synthesis.speak === "function" && typeof synthesis.cancel === "function" && typeof Utterance === "function");
    var setTimer = env && env.setTimeout ? env.setTimeout.bind(env) : setTimeout;
    var clearTimer = env && env.clearTimeout ? env.clearTimeout.bind(env) : clearTimeout;
    var listeners = [];
    var waiters = [];

    function voices() {
      if (!synthesis || typeof synthesis.getVoices !== "function") return [];
      try { return synthesis.getVoices().slice(); } catch (error) { return []; }
    }

    function notify() {
      var list = voices();
      listeners.slice().forEach(function (listener) { try { listener(list); } catch (error) { /* isolado */ } });
      if (list.length) waiters.splice(0).forEach(function (resolve) { resolve(list); });
    }

    function waitForVoices(timeoutMs) {
      var initial = voices();
      if (!supported || initial.length) return Promise.resolve(initial);
      var duration = Number.isFinite(Number(timeoutMs)) ? Math.max(0, Number(timeoutMs)) : 5000;
      return new Promise(function (resolve) {
        var settled = false;
        function done(list) { if (!settled) { settled = true; clearTimer(timer); resolve(list); } }
        var timer = setTimer(function () {
          var index = waiters.indexOf(done);
          if (index >= 0) waiters.splice(index, 1);
          done([]);
        }, duration);
        waiters.push(done);
      });
    }

    function normalizeError(error, fallback) {
      return { code: String(error && (error.error || error.code || error.name) || fallback || "unknown"), message: String(error && error.message || "") };
    }

    function speak(text, preferences, callbacks) {
      var handlers = callbacks || {};
      if (!supported) {
        if (handlers.onerror) handlers.onerror({ code: "synthesis-unavailable", message: "Leitura por voz indisponível." });
        return function () {};
      }
      var utterance;
      try {
        utterance = new Utterance(String(text == null ? "" : text));
        utterance.lang = String(preferences && preferences.language || "pt-BR");
        utterance.rate = Math.max(0.1, Math.min(10, Number(preferences && preferences.rate) || 1.08));
        utterance.volume = Math.max(0, Math.min(1, Number(preferences && preferences.volume) || 0));
        var chosen = pickVoice(voices(), preferences);
        if (chosen) utterance.voice = chosen;
      } catch (error) {
        if (handlers.onerror) handlers.onerror(normalizeError(error, "utterance-error"));
        return function () {};
      }
      var ended = false;
      utterance.onstart = function () { if (handlers.onstart) handlers.onstart(); };
      utterance.onend = function () { if (!ended) { ended = true; if (handlers.onend) handlers.onend(); } };
      utterance.onerror = function (event) { if (!ended) { ended = true; if (handlers.onerror) handlers.onerror(normalizeError(event, "synthesis-error")); } };
      try { synthesis.speak(utterance); } catch (error) { utterance.onerror(error); }
      return function cancel() { if (!ended) { try { synthesis.cancel(); } catch (error) { /* melhor esforço */ } } };
    }

    if (synthesis && typeof synthesis.addEventListener === "function") synthesis.addEventListener("voiceschanged", notify);

    return {
      supported: supported,
      voices: voices,
      waitForVoices: waitForVoices,
      pickVoice: function (preferences, list) { return pickVoice(list || voices(), preferences); },
      subscribeVoices: function (listener) {
        listeners.push(listener);
        try { listener(voices()); } catch (error) { /* isolado */ }
        return function () { var index = listeners.indexOf(listener); if (index >= 0) listeners.splice(index, 1); };
      },
      speak: speak,
      cancel: function () { if (synthesis) { try { synthesis.cancel(); } catch (error) { /* melhor esforço */ } } }
    };
  }

  voice.engine = { createBrowserEngine: createBrowserEngine, scoreVoice: scoreVoice, pickVoice: pickVoice };
  if (typeof module === "object" && module.exports) module.exports = voice.engine;
})(typeof window !== "undefined" ? window : globalThis);
