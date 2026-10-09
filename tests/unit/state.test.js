"use strict";

const assert = require("assert");
const { load, content, run } = require("../helpers/load");

const Byte = load();
const schema = Byte.stateSchema;
const P = Byte.progress;
const catalog = Byte.catalog.build(content());

function backend(initial) {
  const values = Object.assign({}, initial || {});
  return {
    values,
    getItem: (key) => (Object.prototype.hasOwnProperty.call(values, key) ? values[key] : null),
    setItem: (key, value) => { values[key] = String(value); },
    removeItem: (key) => { delete values[key]; }
  };
}

const LEGACY = {
  "byte-intro-done": "1",
  "byte-tutorial-done": "1",
  "byte-level": "2",
  "byte-settings": JSON.stringify({ sound: true, music: false, volume: 0.4, reduceMotion: true, visualDensity: "low", responseTime: "short", haptics: true, lessonSwipe: true, narration: true, voiceRate: 1.3 }),
  "byte-voice-settings": JSON.stringify({ version: 1, mode: "manual", voiceURI: "voz-x", language: "pt-BR", rate: 0.85, volume: 0.5 }),
  "byte-comfort-before": JSON.stringify({ reduceMotion: false, visualDensity: "normal", sound: true, music: true, haptics: false, voiceMode: "automatic" }),
  "byte-completed": JSON.stringify({ "computer-0": true, "windows-3": true, "bad key": true }),
  "byte-module-progress": JSON.stringify({
    "word-4": { lessons: [0, 1, 2, 2, 9], questions: [0, 1, 2], lessonIndex: 2, questionIndex: 3, foundWords: [], foundPaths: {}, round: 1, crosswordStartedAt: 0, page: "activity" },
    "excel-1": { lessons: [0, 1, 2], questions: Array.from({ length: 16 }, (_, i) => i), foundWords: ["EXCEL", "excel"], foundPaths: { EXCEL: [{ row: 0, col: 0 }] }, page: "game", gameStep: 3 }
  }),
  "byte-active-module": JSON.stringify({ categoryKey: "word", index: 4, page: "game" }),
  "byte-browse": JSON.stringify({ category: "excel", query: "x".repeat(200), filter: "started", page: 2, progressCategory: "word", progressPage: 1 })
};

run("estado", {
  "migração: todas as chaves antigas viram byte-state-v2 sem perder progresso": () => {
    const storage = Byte.storage.createStorage(backend(LEGACY));
    const store = Byte.store.createStore({ storage });
    const s = store.state;
    assert.ok(store.migrated);
    assert.strictEqual(s.version, 2);
    assert.deepStrictEqual([s.introDone, s.tutorialDone, s.level], [true, true, 2]);
    assert.deepStrictEqual(s.settings, { sound: true, music: false, volume: 0.4, reduceMotion: true, visualDensity: "low", responseTime: "short", haptics: true, lessonSwipe: true, speechLock: true });
    assert.deepStrictEqual(s.voice, { version: 1, mode: "manual", voiceURI: "voz-x", language: "pt-BR", rate: 0.85, volume: 0.5 });
    assert.strictEqual(s.comfortBefore.voiceMode, "automatic");
    assert.deepStrictEqual(s.completed, { "computer-0": true, "windows-3": true });
    assert.deepStrictEqual(s.progress["word-4"].lessons, [0, 1, 2, 9], "índices fora do módulo são filtrados depois, pelo seletor");
    assert.strictEqual(s.progress["excel-1"].page, "crossword", "etapa antiga 'game' vira caça-palavras");
    assert.ok(!("gameStep" in s.progress["excel-1"]));
    assert.deepStrictEqual(s.progress["excel-1"].foundWords, ["EXCEL"]);
    assert.deepStrictEqual(s.activeModule, { categoryKey: "word", index: 4 });
    assert.strictEqual(s.browse.query.length, 80);
    assert.strictEqual(s.browse.filter, "started");
    const saved = JSON.parse(storage.get("byte-state-v2"));
    assert.strictEqual(saved.version, 2);
    assert.strictEqual(storage.get("byte-completed"), LEGACY["byte-completed"], "chaves antigas ficam intactas");
  },
  "migração: o espelho de voz em byte-settings vale quando não há byte-voice-settings": () => {
    const legacy = Object.assign({}, LEGACY);
    delete legacy["byte-voice-settings"];
    const store = Byte.store.createStore({ storage: Byte.storage.createStorage(backend(legacy)) });
    assert.deepStrictEqual([store.state.voice.mode, store.state.voice.rate], ["automatic", 1.3]);
  },
  "byte-state-v2 tem prioridade sobre as chaves antigas": () => {
    const store = Byte.store.createStore({ storage: Byte.storage.createStorage(backend(Object.assign({ "byte-state-v2": JSON.stringify({ version: 2, introDone: true, level: 3 }) }, LEGACY))) });
    assert.ok(!store.migrated);
    assert.strictEqual(store.state.level, 3);
    assert.deepStrictEqual(store.state.completed, {});
  },
  "primeira visita: padrões sem som, sem música, sem vibração e voz desligada": () => {
    const s = Byte.store.createStore({ storage: Byte.storage.createStorage(backend()) }).state;
    assert.deepStrictEqual([s.introDone, s.settings.sound, s.settings.music, s.settings.haptics, s.voice.mode], [false, false, false, false, "off"]);
  },
  "armazenamento indisponível (modo privado) usa memória sem lançar erro": () => {
    const blocked = { getItem() { throw new Error("SecurityError"); }, setItem() { throw new Error("SecurityError"); }, removeItem() { throw new Error("SecurityError"); } };
    const storage = Byte.storage.createStorage(blocked);
    assert.ok(!storage.isPersistent());
    const store = Byte.store.createStore({ storage });
    store.state.level = 2;
    assert.doesNotThrow(() => store.commit());
    assert.strictEqual(JSON.parse(storage.get("byte-state-v2")).level, 2);
    const quota = backend();
    quota.setItem = () => { throw new Error("QuotaExceeded"); };
    const limited = Byte.storage.createStorage(quota);
    assert.strictEqual(limited.set("a", "1"), false);
    assert.strictEqual(limited.get("a"), "1");
  },
  "estado corrompido é normalizado": () => {
    const s = schema.normalizeState({ version: 2, level: 9, settings: { volume: "alto", visualDensity: "xx" }, completed: [1, 2], progress: { "x-1": "nada", "word-2": { lessons: "0,1", page: "outra" } }, browse: { filter: "?" } });
    assert.strictEqual(s.level, null);
    assert.strictEqual(s.settings.volume, 0.25);
    assert.strictEqual(s.settings.visualDensity, "normal");
    assert.deepStrictEqual(s.completed, {});
    assert.ok(!s.progress["x-1"]);
    assert.deepStrictEqual(s.progress["word-2"].lessons, []);
    assert.strictEqual(s.progress["word-2"].page, "lesson");
    assert.strictEqual(s.browse.filter, "all");
  },
  "guardas de etapa: Pratique exige as 3 lições; Caça-palavras exige as 16 respostas": () => {
    const state = schema.defaults();
    const module = catalog.byId["windows-2"];
    state.progress[module.id] = Object.assign(P.emptyProgress(), { lessons: [0, 1] });
    let progress = P.readProgress(state, module);
    assert.deepStrictEqual(progress.access, { lesson: true, activity: false, crossword: false, complete: false });
    assert.strictEqual(P.accessiblePage("crossword", progress.access), "lesson");
    state.progress[module.id].lessons = [0, 1, 2];
    state.progress[module.id].questions = [0, 1, 2];
    progress = P.readProgress(state, module);
    assert.strictEqual(P.accessiblePage("crossword", progress.access), "activity");
    state.progress[module.id].questions = Array.from({ length: 16 }, (_, i) => i);
    assert.strictEqual(P.accessiblePage("crossword", P.readProgress(state, module).access), "crossword");
    state.completed[module.id] = true;
    assert.ok(P.readProgress(state, module).access.complete);
  },
  "primeiro módulo obrigatório: tudo bloqueado até concluir computer-0": () => {
    const state = schema.defaults();
    assert.ok(P.overview(state, catalog.byId["windows-0"]).locked);
    assert.ok(!P.overview(state, catalog.byId["computer-0"]).locked);
    assert.strictEqual(P.recommended(catalog, state).module.id, "computer-0");
    state.completed["computer-0"] = true;
    assert.ok(!P.overview(state, catalog.byId["windows-0"]).locked);
  },
  "módulo recomendado: missão ativa → em andamento → primeiro não concluído": () => {
    const state = schema.defaults();
    state.completed["computer-0"] = true;
    assert.strictEqual(P.recommended(catalog, state).module.id, "computer-1");
    state.progress["excel-5"] = P.emptyProgress();
    assert.strictEqual(P.recommended(catalog, state).module.id, "excel-5");
    state.progress["word-7"] = P.emptyProgress();
    state.activeModule = { categoryKey: "word", index: 7 };
    assert.strictEqual(P.recommended(catalog, state).module.id, "word-7");
    assert.strictEqual(P.recommended(catalog, state, "windows").module.id, "windows-0");
  },
  "resumo do cartão: detalhe da etapa e status": () => {
    const state = schema.defaults();
    state.completed["computer-0"] = true;
    const module = catalog.byId["word-3"];
    state.progress[module.id] = Object.assign(P.emptyProgress(), { lessons: [0, 1, 2], questions: [0, 1, 2, 3, 4], page: "activity" });
    const item = P.overview(state, module);
    assert.deepStrictEqual([item.status, item.action, item.detail], ["Em andamento", "Continuar", "Pratique · 5/16 respostas"]);
    assert.strictEqual(P.journey(module, item.progress), Math.round((1 + 5 / 16 + 0) / 3 * 100));
    assert.deepStrictEqual(P.totals(catalog, state), { done: 1, started: 1, total: 131 });
  },
  "perfis mudam a experiência": () => {
    assert.deepStrictEqual([1, 2, 3].map((level) => P.levelConfig(level).options), [4, 3, 2]);
    assert.deepStrictEqual([1, 2, 3].map((level) => P.levelConfig(level).directions), ["all", "forward", "straight"]);
    assert.ok(P.levelConfig(3).hintFromStart && P.levelConfig(3).reduceMotion);
    assert.ok(P.levelConfig(2).splitLessons && !P.levelConfig(1).splitLessons);
  }
});
