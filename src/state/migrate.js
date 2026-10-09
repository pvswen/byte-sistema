/* Estado persistido do Byte (byte-state-v2): valores padrão, normalização e migração das chaves antigas. */
(function (root) {
  "use strict";

  var Byte = root.Byte = root.Byte || {};
  var prefs = (Byte.voice && Byte.voice.preferences) || (typeof require === "function" ? require("../voice/preferences.js") : null);

  var STATE_KEY = "byte-state-v2";
  var LEGACY_KEYS = ["byte-intro-done", "byte-tutorial-done", "byte-level", "byte-settings", "byte-voice-settings",
    "byte-comfort-before", "byte-completed", "byte-module-progress", "byte-active-module", "byte-browse"];
  var STAGE_PAGES = ["lesson", "activity", "crossword"];
  var FILTERS = ["all", "available", "started", "done"];
  var MODULE_KEY = /^[a-z]+-\d{1,3}$/;

  function defaultSettings() {
    return { sound: false, music: false, volume: 0.25, reduceMotion: false, visualDensity: "normal", responseTime: "calm", haptics: false, lessonSwipe: false, speechLock: true };
  }

  function defaults() {
    return {
      version: 2,
      introDone: false,
      tutorialDone: false,
      level: null,
      settings: defaultSettings(),
      voice: prefs.normalize(null),
      comfortBefore: null,
      completed: {},
      progress: {},
      activeModule: null,
      finalTimes: {},
      browse: { category: "computer", query: "", filter: "all", page: 0, progressCategory: "computer", progressPage: 0 }
    };
  }

  function obj(value) { return value && typeof value === "object" && !Array.isArray(value) ? value : null; }
  function num(value, min, max, fallback) {
    var n = Number(value);
    return value === null || value === "" || !Number.isFinite(n) ? fallback : Math.max(min, Math.min(max, n));
  }
  function int(value, fallback) { return Number.isSafeInteger(value) && value >= 0 ? value : fallback; }
  function intList(value) {
    if (!Array.isArray(value)) return [];
    var seen = {};
    return value.filter(function (item) {
      if (!Number.isSafeInteger(item) || item < 0 || seen[item]) return false;
      seen[item] = true;
      return true;
    });
  }
  function wordList(value) {
    if (!Array.isArray(value)) return [];
    var seen = {};
    return value.filter(function (item) {
      if (typeof item !== "string" || !/^[A-Z]{2,12}$/.test(item) || seen[item]) return false;
      seen[item] = true;
      return true;
    });
  }

  function normalizeSettings(raw) {
    var source = obj(raw) || {};
    var base = defaultSettings();
    return {
      sound: source.sound === true,
      music: source.music === true,
      volume: num(source.volume, 0, 1, base.volume),
      reduceMotion: source.reduceMotion === true,
      visualDensity: source.visualDensity === "low" ? "low" : "normal",
      responseTime: source.responseTime === "short" ? "short" : "calm",
      haptics: source.haptics === true,
      lessonSwipe: source.lessonSwipe === true,
      speechLock: source.speechLock !== false
    };
  }

  function normalizePaths(raw) {
    var source = obj(raw) || {};
    var out = {};
    Object.keys(source).forEach(function (word) {
      var cells = source[word];
      if (!/^[A-Z]{2,12}$/.test(word) || !Array.isArray(cells)) return;
      var valid = cells.every(function (cell) { return cell && Number.isInteger(cell.row) && Number.isInteger(cell.col); });
      if (valid) out[word] = cells.map(function (cell) { return { row: cell.row, col: cell.col }; });
    });
    return out;
  }

  function normalizeProgressEntry(raw) {
    var source = obj(raw);
    if (!source) return null;
    var page = source.page === "game" ? "crossword" : source.page;
    return {
      lessons: intList(source.lessons),
      questions: intList(source.questions),
      lessonIndex: int(source.lessonIndex, 0),
      questionIndex: int(source.questionIndex, 0),
      foundWords: wordList(source.foundWords),
      foundPaths: normalizePaths(source.foundPaths),
      round: int(source.round, 0),
      crosswordStartedAt: Number.isFinite(source.crosswordStartedAt) && source.crosswordStartedAt > 0 ? source.crosswordStartedAt : 0,
      page: STAGE_PAGES.indexOf(page) >= 0 ? page : "lesson"
    };
  }

  function normalizeActive(raw) {
    var source = obj(raw);
    if (!source || typeof source.categoryKey !== "string" || !Number.isSafeInteger(source.index) || source.index < 0) return null;
    return { categoryKey: source.categoryKey, index: source.index };
  }

  function normalizeBrowse(raw) {
    var source = obj(raw) || {};
    return {
      category: typeof source.category === "string" ? source.category : "computer",
      query: typeof source.query === "string" ? source.query.slice(0, 80) : "",
      filter: FILTERS.indexOf(source.filter) >= 0 ? source.filter : "all",
      page: int(source.page, 0),
      progressCategory: typeof source.progressCategory === "string" ? source.progressCategory : "computer",
      progressPage: int(source.progressPage, 0)
    };
  }

  function normalizeComfort(raw) {
    var source = obj(raw);
    if (!source) return null;
    return {
      reduceMotion: source.reduceMotion === true,
      visualDensity: source.visualDensity === "low" ? "low" : "normal",
      sound: source.sound === true,
      music: source.music === true,
      haptics: source.haptics === true,
      voiceMode: prefs.normalizeMode(source.voiceMode, "off"),
      voiceRate: source.voiceRate == null ? null : prefs.normalizeRate(source.voiceRate),
      voiceVolume: source.voiceVolume == null ? null : num(source.voiceVolume, 0, 1, 0.75),
      responseTime: source.responseTime === "short" ? "short" : source.responseTime === "calm" ? "calm" : null,
      volume: source.volume == null ? null : num(source.volume, 0, 1, 0.25)
    };
  }

  function normalizeState(raw) {
    var source = obj(raw) || {};
    var state = defaults();
    state.introDone = source.introDone === true;
    state.tutorialDone = source.tutorialDone === true;
    state.level = [1, 2, 3].indexOf(source.level) >= 0 ? source.level : null;
    state.settings = normalizeSettings(source.settings);
    state.voice = prefs.normalize(source.voice);
    state.comfortBefore = normalizeComfort(source.comfortBefore);
    var completed = obj(source.completed) || {};
    Object.keys(completed).forEach(function (key) { if (MODULE_KEY.test(key) && completed[key] === true) state.completed[key] = true; });
    var progress = obj(source.progress) || {};
    Object.keys(progress).forEach(function (key) {
      var entry = MODULE_KEY.test(key) ? normalizeProgressEntry(progress[key]) : null;
      if (entry) state.progress[key] = entry;
    });
    state.activeModule = normalizeActive(source.activeModule);
    var times = obj(source.finalTimes) || {};
    Object.keys(times).forEach(function (key) { if (MODULE_KEY.test(key) && /^\d{2,}:\d{2}$/.test(times[key])) state.finalTimes[key] = times[key]; });
    state.browse = normalizeBrowse(source.browse);
    return state;
  }

  function parse(value) {
    if (value == null) return null;
    try { return JSON.parse(value); } catch (error) { return null; }
  }

  /* read(key) devolve a string guardada (ou null). Nenhuma chave antiga é apagada. */
  function hasLegacy(read) {
    return LEGACY_KEYS.some(function (key) { return read(key) != null; });
  }

  function migrateLegacy(read) {
    var introDone = read("byte-intro-done") === "1";
    var settings = obj(parse(read("byte-settings"))) || {};
    var level = Number(read("byte-level"));
    var raw = {
      introDone: introDone,
      tutorialDone: read("byte-tutorial-done") === "1",
      level: [1, 2, 3].indexOf(level) >= 0 ? level : null,
      settings: settings,
      voice: prefs.fromLegacy(obj(parse(read("byte-voice-settings"))), settings, introDone),
      comfortBefore: parse(read("byte-comfort-before")),
      completed: parse(read("byte-completed")),
      progress: parse(read("byte-module-progress")),
      activeModule: parse(read("byte-active-module")),
      browse: parse(read("byte-browse"))
    };
    return normalizeState(raw);
  }

  Byte.stateSchema = {
    STATE_KEY: STATE_KEY, LEGACY_KEYS: LEGACY_KEYS, STAGE_PAGES: STAGE_PAGES, FILTERS: FILTERS,
    defaults: defaults, defaultSettings: defaultSettings, normalizeState: normalizeState,
    normalizeProgressEntry: normalizeProgressEntry, hasLegacy: hasLegacy, migrateLegacy: migrateLegacy
  };
  if (typeof module === "object" && module.exports) module.exports = Byte.stateSchema;
})(typeof window !== "undefined" ? window : globalThis);
