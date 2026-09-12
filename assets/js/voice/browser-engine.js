(function (root) {
  "use strict";

  var namespace = root.ByteVoice = root.ByteVoice || {};
  var engineNamespace = namespace.engine = namespace.engine || {};

  function languageOf(voice) {
    return String(voice && (voice.lang || voice.language) || "").replace("_", "-").toLowerCase();
  }

  function isPortuguese(language) {
    return language === "pt" || language.indexOf("pt-") === 0;
  }

  function createBrowserEngine(environment) {
    var env = environment || root;
    var synthesis = env && env.speechSynthesis;
    var Utterance = env && env.SpeechSynthesisUtterance;
    var supported = Boolean(synthesis && typeof synthesis.speak === "function" && typeof synthesis.cancel === "function" && typeof Utterance === "function");
    var setTimer = env && typeof env.setTimeout === "function" ? env.setTimeout.bind(env) : setTimeout;
    var clearTimer = env && typeof env.clearTimeout === "function" ? env.clearTimeout.bind(env) : clearTimeout;
    var listeners = [];
    var destroyed = false;
    var voiceWaiters = [];

    function voices() {
      if (!synthesis || typeof synthesis.getVoices !== "function") return [];
      try { return synthesis.getVoices().slice(); } catch (error) { return []; }
    }

    function notifyVoices() {
      var list = voices();
      listeners.slice().forEach(function (listener) {
        try { listener(list); } catch (error) { /* view listeners are isolated */ }
      });
      if (list.length) {
        var pending = voiceWaiters.splice(0);
        pending.forEach(function (resolve) { resolve(list); });
      }
    }

    function subscribeVoices(listener) {
      if (typeof listener !== "function") return function () {};
      listeners.push(listener);
      try { listener(voices()); } catch (error) { /* ignore observer errors */ }
      return function () {
        var index = listeners.indexOf(listener);
        if (index >= 0) listeners.splice(index, 1);
      };
    }

    function waitForVoices(timeoutMs) {
      var initial = voices();
      if (!supported || initial.length) return Promise.resolve(initial);
      var duration = Number.isFinite(Number(timeoutMs)) ? Math.max(0, Number(timeoutMs)) : 5000;
      return new Promise(function (resolve) {
        var settled = false;
        var timer = setTimer(function () {
          if (settled) return;
          settled = true;
          var index = voiceWaiters.indexOf(resolveOnce);
          if (index >= 0) voiceWaiters.splice(index, 1);
          resolve([]);
        }, duration);
        function resolveOnce(list) {
          if (settled) return;
          settled = true;
          clearTimer(timer);
          resolve(list);
        }
        voiceWaiters.push(resolveOnce);
      });
    }

    function scoreVoice(voice, preferences) {
      var language = languageOf(voice);
      var wanted = String(preferences && preferences.language || "pt-BR").toLowerCase();
      var score = 0;
      var savedVoice = Boolean(preferences && preferences.voiceURI && voice.voiceURI === preferences.voiceURI);
      if (savedVoice) score += 1000;
      if (language === wanted) score += 300;
      else if (language === wanted.split("-")[0]) score += 190;
      else if (isPortuguese(language)) score += 100;
      else if (!savedVoice) return -1;
      if (voice.localService === true) score += 30;
      if (voice.default === true) score += 5;
      return score;
    }

    function resolveVoice(preferences, list) {
      var available = Array.isArray(list) ? list : voices();
      if (!available.length) return null;
      var best = null;
      var bestScore = -1;
      available.forEach(function (voice) {
        var score = scoreVoice(voice, preferences || {});
        if (score > bestScore) {
          best = voice;
          bestScore = score;
        }
      });
      return best;
    }

    function normalizeError(error, fallback) {
      var code = error && (error.error || error.code || error.name);
      return { code: String(code || fallback || "unknown"), message: String(error && error.message || "") };
    }

    function speak(text, preferences, callbacks) {
      var options = callbacks || {};
      if (!supported || destroyed) {
        if (typeof options.onerror === "function") options.onerror({ code: "synthesis-unavailable", message: "Speech Synthesis indisponível." });
        return function () {};
      }
      var utterance;
      try {
        utterance = new Utterance(String(text == null ? "" : text));
        utterance.lang = String(preferences && preferences.language || "pt-BR");
        utterance.rate = Math.max(0.1, Math.min(10, Number(preferences && preferences.rate) || 1.08));
        utterance.volume = Math.max(0, Math.min(1, Number(preferences && preferences.volume) || 0));
        var voice = resolveVoice(preferences, voices());
        if (voice) utterance.voice = voice;
      } catch (error) {
        if (typeof options.onerror === "function") options.onerror(normalizeError(error, "utterance-error"));
        return function () {};
      }

      var ended = false;
      function finish(kind, value) {
        if (ended) return;
        ended = true;
        if (kind === "end" && typeof options.onend === "function") options.onend(value || {});
        if (kind === "error" && typeof options.onerror === "function") options.onerror(value || { code: "unknown", message: "" });
      }
      utterance.onstart = function (event) { if (typeof options.onstart === "function") options.onstart(event || {}); };
      utterance.onend = function (event) { finish("end", event || {}); };
      utterance.onerror = function (event) { finish("error", normalizeError(event, "synthesis-error")); };
      try {
        synthesis.speak(utterance);
      } catch (error) {
        finish("error", normalizeError(error, "synthesis-error"));
      }
      return function cancel() {
        if (ended) return;
        try { synthesis.cancel(); } catch (error) { /* cancellation is best effort */ }
      };
    }

    var voiceEventTarget = synthesis && typeof synthesis.addEventListener === "function" ? synthesis : null;
    if (voiceEventTarget) voiceEventTarget.addEventListener("voiceschanged", notifyVoices);

    return {
      supported: supported,
      voices: voices,
      subscribeVoices: subscribeVoices,
      waitForVoices: waitForVoices,
      resolveVoice: resolveVoice,
      speak: speak,
      cancel: function () { if (synthesis) { try { synthesis.cancel(); } catch (error) {} } },
      destroy: function () {
        destroyed = true;
        if (voiceEventTarget) voiceEventTarget.removeEventListener("voiceschanged", notifyVoices);
        listeners.length = 0;
        voiceWaiters.length = 0;
        if (synthesis) { try { synthesis.cancel(); } catch (error) {} }
      }
    };
  }

  engineNamespace.createBrowserEngine = createBrowserEngine;
})(typeof window === "object" ? window : globalThis);
