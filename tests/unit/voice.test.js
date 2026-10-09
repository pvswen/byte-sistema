"use strict";

const assert = require("assert");
const { load, run } = require("../helpers/load");

const Byte = load();
const { preferences, content, engine, controller } = Byte.voice;
const flush = () => new Promise((resolve) => setImmediate(resolve));
const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

/* Engine falso: registra as falas e deixa o teste disparar onstart/onend/onerror. */
function fakeEngine(options) {
  const o = options || {};
  const calls = [];
  return {
    calls,
    supported: o.supported !== false,
    voices: () => [],
    waitForVoices: () => Promise.resolve([]),
    subscribeVoices: (listener) => { listener([]); return () => {}; },
    speak(text, prefs, callbacks) { calls.push({ text, prefs, callbacks }); return () => { calls[calls.length - 1].cancelled = true; }; },
    cancel() { calls.forEach((call) => { call.engineCancel = true; }); }
  };
}

function setup(mode, extra) {
  const prefs = preferences.createPreferences({ load: () => ({ mode: mode || "automatic" }), save: () => {} });
  const eng = fakeEngine(extra);
  const ctl = controller.createController(Object.assign({ engine: eng, preferences: prefs, startupTimeoutMs: 40, durationTimeoutMs: 1000 }, extra));
  return { prefs, eng, ctl };
}

run("voz", {
  "preferências: normalização, ritmo arredondado e padrões": () => {
    const value = preferences.normalize({ mode: "ligada", rate: 1.2, volume: 3, language: "xx_bad" });
    assert.deepStrictEqual(value, { version: 1, mode: "automatic", voiceURI: "", language: "pt-BR", rate: 1.3, volume: 1 });
    assert.strictEqual(preferences.normalizeRate(0.7), 0.85);
    assert.strictEqual(preferences.normalizeRate(1.1), 1.08);
    assert.strictEqual(preferences.normalize(null).mode, "off", "voz desligada por padrão");
    assert.strictEqual(preferences.normalize(null).volume, 0.75);
  },
  "preferências: migração de byte-voice-settings e do espelho em byte-settings": () => {
    assert.strictEqual(preferences.fromLegacy({ version: 1, mode: "manual", rate: 0.85 }, null, true).mode, "manual");
    const mirror = preferences.fromLegacy(null, { narration: false, voiceRate: 1.3, volume: 0.2 }, true);
    assert.deepStrictEqual([mirror.mode, mirror.rate, mirror.volume], ["off", 1.3, 0.2]);
    assert.strictEqual(preferences.fromLegacy(null, {}, true).mode, "automatic");
    assert.strictEqual(preferences.fromLegacy(null, { narration: true }, false).mode, "off", "antes das boas-vindas fica desligada");
  },
  "preferências: falha ao salvar mantém o valor em memória": () => {
    const prefs = preferences.createPreferences({ load: () => { throw new Error("bloqueado"); }, save: () => { throw new Error("bloqueado"); } });
    assert.doesNotThrow(() => prefs.set({ mode: "manual", rate: 0.9 }));
    assert.deepStrictEqual([prefs.get().mode, prefs.get().rate], ["manual", 0.85]);
  },
  "segmentação: limpa HTML, não corta decimais e respeita 240 caracteres": () => {
    const segments = content.segment([{ id: "a", text: "<b>Observe</b> o número 2.5 com calma. Depois escolha!" }, { id: "b", text: "Sem\u0007 controle?" }]);
    assert.deepStrictEqual(segments.map((s) => s.text), ["Observe o número 2.5 com calma.", "Depois escolha!", "Sem controle?"]);
    const long = content.segment("palavra ".repeat(80), { maxLength: 240 });
    assert.ok(long.length > 1 && long.every((s) => s.text.length <= 240));
  },
  "engine: pontuação de vozes (salva, pt-BR, pt, outro português, local)": () => {
    const voices = [
      { voiceURI: "en", lang: "en-US", localService: true, default: true },
      { voiceURI: "pt-PT", lang: "pt-PT", localService: false },
      { voiceURI: "pt", lang: "pt", localService: false },
      { voiceURI: "br-remote", lang: "pt-BR", localService: false },
      { voiceURI: "br-local", lang: "pt-BR", localService: true }
    ];
    assert.strictEqual(engine.pickVoice(voices, { language: "pt-BR" }).voiceURI, "br-local");
    assert.strictEqual(engine.pickVoice(voices, { language: "pt-BR", voiceURI: "en" }).voiceURI, "en");
    assert.strictEqual(engine.pickVoice([voices[0]], { language: "pt-BR" }), null, "ignora outros idiomas");
    assert.strictEqual(engine.scoreVoice(voices[2], { language: "pt-BR" }), 190);
    assert.strictEqual(engine.scoreVoice(voices[1], { language: "pt-BR" }), 100);
  },
  "engine do navegador: aplica idioma, ritmo e volume": () => {
    const spoken = [];
    function Utterance(text) { this.text = text; }
    const env = { SpeechSynthesisUtterance: Utterance, speechSynthesis: { getVoices: () => [], speak: (u) => spoken.push(u), cancel() {} }, setTimeout, clearTimeout };
    engine.createBrowserEngine(env).speak("teste", { language: "pt-BR", rate: 0.85, volume: 0.4 }, {});
    assert.deepStrictEqual([spoken[0].lang, spoken[0].rate, spoken[0].volume], ["pt-BR", 0.85, 0.4]);
  },
  "controlador: fila de segmentos e estados preparing → speaking → idle": async () => {
    const { eng, ctl } = setup("manual");
    const states = [];
    ctl.subscribe((s) => states.push(s.status));
    assert.ok(ctl.read({ source: "manual", segments: [{ id: "1", text: "Um." }, { id: "2", text: "Dois." }] }));
    await flush();
    assert.strictEqual(ctl.getSnapshot().status, "preparing");
    eng.calls[0].callbacks.onstart();
    assert.strictEqual(ctl.getSnapshot().status, "speaking");
    eng.calls[0].callbacks.onend();
    assert.strictEqual(eng.calls[1].text, "Dois.");
    eng.calls[1].callbacks.onstart();
    eng.calls[1].callbacks.onend();
    assert.strictEqual(ctl.getSnapshot().status, "idle");
    assert.strictEqual(ctl.getSnapshot().reason, "completed");
    assert.ok(states.includes("speaking"));
  },
  "controlador: automático lê uma única vez por visita": async () => {
    const { eng, ctl } = setup("automatic");
    const req = { source: "automatic", screenId: "lesson", visitId: "lesson-1", contentId: "c", text: "Orientação." };
    assert.ok(ctl.read(req));
    await flush();
    eng.calls[0].callbacks.onstart(); eng.calls[0].callbacks.onend();
    assert.strictEqual(ctl.read(req), false, "mesma visita");
    assert.ok(ctl.read(Object.assign({}, req, { visitId: "lesson-2" })), "nova visita lê de novo");
  },
  "controlador: manual só lê sob demanda; desligada nunca fala": () => {
    const manual = setup("manual");
    assert.strictEqual(manual.ctl.read({ source: "automatic", text: "Auto." }), false);
    assert.strictEqual(manual.ctl.read({ source: "feedback", text: "Muito bem!" }), false);
    assert.ok(manual.ctl.read({ source: "manual", text: "Pedido." }));
    const off = setup("off");
    assert.strictEqual(off.ctl.read({ source: "manual", text: "Nada." }), false);
    assert.strictEqual(off.ctl.getSnapshot().reason, "disabled");
    assert.ok(off.ctl.read({ source: "manual", text: "Prévia.", preview: true }), "prévia explícita das boas-vindas");
  },
  "controlador: leitura manual não é interrompida por uma automática": async () => {
    const { eng, ctl } = setup("automatic");
    ctl.read({ source: "manual", text: "Lendo a pedido." });
    await flush();
    eng.calls[0].callbacks.onstart();
    assert.strictEqual(ctl.read({ source: "automatic", screenId: "x", visitId: "1", contentId: "y", text: "Automática." }), false);
    assert.strictEqual(ctl.getSnapshot().request.source, "manual");
  },
  "controlador: token de cancelamento ignora retornos antigos; navegação e Esc param a fala": async () => {
    const { eng, ctl } = setup("automatic");
    ctl.setContext("lesson", "lesson-1");
    ctl.read({ source: "manual", text: "Primeira." });
    await flush();
    const first = eng.calls[0];
    first.callbacks.onstart();
    ctl.setContext("activity", "activity-2");
    assert.strictEqual(ctl.getSnapshot().status, "idle");
    assert.strictEqual(ctl.getSnapshot().reason, "navigation");
    first.callbacks.onend();
    assert.strictEqual(ctl.getSnapshot().reason, "navigation", "retorno antigo não muda o estado");
    ctl.read({ source: "manual", text: "Segunda." });
    await flush();
    eng.calls[1].callbacks.onstart();
    ctl.stop("escape");
    assert.strictEqual(ctl.getSnapshot().reason, "escape");
    assert.ok(ctl.repeat(), "repetir reaproveita a última fala");
  },
  "controlador: timeout de início vira erro": async () => {
    const { ctl } = setup("manual", { startupTimeoutMs: 30 });
    ctl.read({ source: "manual", text: "Não começa." });
    await wait(80);
    assert.strictEqual(ctl.getSnapshot().status, "error");
    assert.strictEqual(ctl.getSnapshot().error.code, "start-timeout");
  },
  "controlador: timeout de duração = max(30 s, 4,5 s + 180 ms × caracteres / ritmo)": async () => {
    const timers = [];
    const fakeTimers = { setTimeout: (fn, ms) => { timers.push({ fn, ms }); return timers.length; }, clearTimeout: () => {} };
    const { eng, ctl } = setup("manual", { timers: fakeTimers, durationTimeoutMs: 30000 });
    ctl.read({ source: "manual", text: "a".repeat(1000) });
    await flush();
    eng.calls[0].callbacks.onstart();
    const duration = timers[timers.length - 1].ms;
    assert.strictEqual(duration, Math.max(30000, Math.min(120000, 4500 + Math.round(1000 * 180 / 1.08))));
    timers[timers.length - 1].fn();
    assert.strictEqual(ctl.getSnapshot().error.code, "duration-timeout");
  },
  "controlador: volume zero e navegador sem voz": () => {
    const zero = setup("manual");
    zero.prefs.set({ volume: 0 });
    assert.strictEqual(zero.ctl.read({ source: "manual", text: "x" }), false);
    assert.strictEqual(zero.ctl.getSnapshot().reason, "volume-zero");
    const none = setup("manual", { supported: false });
    assert.strictEqual(none.ctl.read({ source: "manual", text: "x" }), false);
    assert.strictEqual(none.ctl.getSnapshot().status, "unavailable");
  },
  "controlador: desligar a voz durante a fala interrompe": async () => {
    const { eng, ctl } = setup("manual");
    ctl.read({ source: "manual", text: "Falando." });
    await flush();
    eng.calls[0].callbacks.onstart();
    ctl.configure({ mode: "off" });
    assert.strictEqual(ctl.getSnapshot().active, false);
    assert.strictEqual(ctl.getSnapshot().reason, "disabled");
  }
});
