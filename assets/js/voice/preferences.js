(function (root) {
  "use strict";

  var namespace = root.ByteVoice = root.ByteVoice || {};
  var preferencesNamespace = namespace.preferences = namespace.preferences || {};
  var STORAGE_KEY = "byte-voice-settings";
  var LEGACY_KEY = "byte-settings";
  var RATES = [0.85, 1.08, 1.3];

  function memoryStorage() {
    var values = {};
    return {
      getItem: function (key) { return Object.prototype.hasOwnProperty.call(values, key) ? values[key] : null; },
      setItem: function (key, value) { values[key] = String(value); },
      removeItem: function (key) { delete values[key]; }
    };
  }

  function resolveStorage(storage) {
    if (storage && typeof storage.getItem === "function" && typeof storage.setItem === "function") return storage;
    try {
      if (root.localStorage) {
        root.localStorage.getItem("__byte_voice_probe__");
        return root.localStorage;
      }
    } catch (error) { /* private browsing or a blocked storage area */ }
    return memoryStorage();
  }

  function readObject(storage, key) {
    try {
      var value = JSON.parse(storage.getItem(key) || "null");
      return value && typeof value === "object" && !Array.isArray(value) ? value : null;
    } catch (error) {
      return null;
    }
  }

  function clamp(value, min, max, fallback) {
    var number = Number(value);
    if (!Number.isFinite(number)) return fallback;
    return Math.max(min, Math.min(max, number));
  }

  function normalizeMode(value, fallback) {
    var mode = String(value || "").toLowerCase();
    if (mode === "automatic" || mode === "auto" || mode === "on" || mode === "ligada" || mode === "ligado") return "automatic";
    if (mode === "manual") return "manual";
    if (mode === "off" || mode === "false" || mode === "silence" || mode === "silent" || mode === "desligada" || mode === "desligado") return "off";
    return fallback || "off";
  }

  function normalizeRate(value, fallback) {
    var number = Number(value);
    if (!Number.isFinite(number)) return fallback;
    return RATES.reduce(function (closest, rate) {
      return Math.abs(rate - number) < Math.abs(closest - number) ? rate : closest;
    }, fallback);
  }

  function normalizeLanguage(value) {
    var language = String(value || "pt-BR").trim();
    return /^[a-z]{2,3}(?:-[A-Z]{2})?$/.test(language) ? language : "pt-BR";
  }

  function normalize(raw, fallback) {
    var source = raw || {};
    return {
      version: 1,
      mode: normalizeMode(source.mode, fallback.mode),
      voiceURI: typeof source.voiceURI === "string" ? source.voiceURI.slice(0, 300) : "",
      language: normalizeLanguage(source.language || fallback.language),
      rate: normalizeRate(source.rate, fallback.rate),
      volume: clamp(source.volume, 0, 1, fallback.volume)
    };
  }

  function createPreferences(storage, options) {
    var config = options || {};
    var store = resolveStorage(storage);
    var introDone = Boolean(config.introDone);
    var legacy = config.legacy && typeof config.legacy === "object" ? config.legacy : (readObject(store, LEGACY_KEY) || {});
    var hasLegacyNarration = Object.prototype.hasOwnProperty.call(legacy, "narration");
    var fallbackMode = introDone ? (hasLegacyNarration ? (legacy.narration === false ? "off" : "automatic") : "automatic") : "off";
    var defaults = { mode: fallbackMode, voiceURI: "", language: "pt-BR", rate: 1.08, volume: 0.75 };
    var persisted = readObject(store, STORAGE_KEY);
    var current = normalize(persisted || {
      mode: fallbackMode,
      voiceURI: legacy.voiceURI,
      language: legacy.language,
      rate: legacy.voiceRate,
      volume: legacy.voiceVolume == null ? legacy.volume : legacy.voiceVolume
    }, defaults);
    var listeners = [];

    function snapshot() {
      return {
        version: current.version,
        mode: current.mode,
        voiceURI: current.voiceURI,
        language: current.language,
        rate: current.rate,
        volume: current.volume
      };
    }

    function persist() {
      try { store.setItem(STORAGE_KEY, JSON.stringify(snapshot())); } catch (error) { return false; }
      return true;
    }

    function notify() {
      var value = snapshot();
      listeners.slice().forEach(function (listener) {
        try { listener(value); } catch (error) { /* a view listener must not break persistence */ }
      });
    }

    function set(patch) {
      var next = patch && typeof patch === "object" ? patch : {};
      current = normalize(Object.assign({}, current, next), defaults);
      persist();
      notify();
      return snapshot();
    }

    return {
      get: snapshot,
      set: set,
      subscribe: function (listener) {
        if (typeof listener !== "function") return function () {};
        listeners.push(listener);
        return function () {
          var index = listeners.indexOf(listener);
          if (index >= 0) listeners.splice(index, 1);
        };
      },
      storageKey: STORAGE_KEY,
      rates: RATES.slice(),
      hasStoredValue: Boolean(persisted)
    };
  }

  preferencesNamespace.createPreferences = createPreferences;
})(typeof window === "object" ? window : globalThis);
