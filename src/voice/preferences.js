/* Preferências da voz: normalização, migração das chaves antigas e persistência tolerante a falhas. */
(function (root) {
  "use strict";

  var Byte = root.Byte = root.Byte || {};
  var voice = Byte.voice = Byte.voice || {};
  var RATES = [0.85, 1.08, 1.3];
  var DEFAULTS = { version: 1, mode: "off", voiceURI: "", language: "pt-BR", rate: 1.08, volume: 0.75 };

  function clamp(value, min, max, fallback) {
    var number = Number(value);
    if (value === null || value === "" || !Number.isFinite(number)) return fallback;
    return Math.max(min, Math.min(max, number));
  }

  function normalizeMode(value, fallback) {
    var mode = String(value == null ? "" : value).toLowerCase();
    if (["automatic", "auto", "on", "ligada", "ligado", "automatica", "automática"].indexOf(mode) >= 0) return "automatic";
    if (mode === "manual") return "manual";
    if (["off", "false", "silence", "silent", "desligada", "desligado"].indexOf(mode) >= 0) return "off";
    return fallback || DEFAULTS.mode;
  }

  /* A velocidade sempre cai em um dos três ritmos: Tartaruga, Byte Amigo ou Coelho. */
  function normalizeRate(value, fallback) {
    var number = Number(value);
    if (value === null || value === "" || !Number.isFinite(number)) return fallback || DEFAULTS.rate;
    return RATES.reduce(function (closest, rate) {
      return Math.abs(rate - number) < Math.abs(closest - number) ? rate : closest;
    }, RATES[1]);
  }

  function normalizeLanguage(value) {
    var language = String(value || "").trim();
    return /^[a-z]{2,3}(?:-[A-Z]{2})?$/.test(language) ? language : DEFAULTS.language;
  }

  function normalize(raw, fallback) {
    var source = raw && typeof raw === "object" ? raw : {};
    var base = Object.assign({}, DEFAULTS, fallback || {});
    return {
      version: 1,
      mode: normalizeMode(source.mode, base.mode),
      voiceURI: typeof source.voiceURI === "string" ? source.voiceURI.slice(0, 300) : base.voiceURI,
      language: normalizeLanguage(source.language || base.language),
      rate: normalizeRate(source.rate, base.rate),
      volume: clamp(source.volume, 0, 1, base.volume)
    };
  }

  /* Chaves antigas: byte-voice-settings (versão 1) ou o espelho dentro de byte-settings. */
  function fromLegacy(voiceSettings, legacySettings, introDone) {
    if (voiceSettings && typeof voiceSettings === "object") return normalize(voiceSettings);
    var legacy = legacySettings && typeof legacySettings === "object" ? legacySettings : {};
    var mode = "off";
    if (introDone) {
      if (legacy.voiceMode) mode = normalizeMode(legacy.voiceMode, "automatic");
      else if (Object.prototype.hasOwnProperty.call(legacy, "narration")) mode = legacy.narration === false ? "off" : "automatic";
      else mode = "automatic";
    }
    return normalize({
      mode: mode,
      voiceURI: legacy.voiceURI,
      language: legacy.language,
      rate: legacy.voiceRate,
      volume: legacy.voiceVolume == null ? (legacy.volume == null ? undefined : legacy.volume) : legacy.voiceVolume
    });
  }

  /*
   * backend: { load(): objeto|null, save(objeto) }. Se salvar falhar, o valor continua em memória
   * e a sessão segue normalmente.
   */
  function createPreferences(backend) {
    var store = backend || {};
    var current;
    try { current = normalize(typeof store.load === "function" ? store.load() : null); } catch (error) { current = normalize(null); }
    var listeners = [];

    function snapshot() { return Object.assign({}, current); }

    function set(patch) {
      current = normalize(Object.assign({}, current, patch && typeof patch === "object" ? patch : {}));
      try { if (typeof store.save === "function") store.save(snapshot()); } catch (error) { /* fica em memória */ }
      var value = snapshot();
      listeners.slice().forEach(function (listener) { try { listener(value); } catch (error) { /* isola a tela */ } });
      return value;
    }

    return {
      get: snapshot,
      set: set,
      subscribe: function (listener) {
        if (typeof listener !== "function") return function () {};
        listeners.push(listener);
        return function () { var index = listeners.indexOf(listener); if (index >= 0) listeners.splice(index, 1); };
      },
      rates: RATES.slice()
    };
  }

  voice.preferences = {
    RATES: RATES, DEFAULTS: DEFAULTS, normalize: normalize, normalizeRate: normalizeRate,
    normalizeMode: normalizeMode, fromLegacy: fromLegacy, createPreferences: createPreferences
  };
  if (typeof module === "object" && module.exports) module.exports = voice.preferences;
})(typeof window !== "undefined" ? window : globalThis);
