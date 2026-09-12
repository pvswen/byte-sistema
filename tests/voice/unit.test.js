"use strict";

const assert = require("assert");
const fs = require("fs");
const path = require("path");
const vm = require("vm");

const root = path.resolve(__dirname, "..", "..");

function load(file, context) {
  const source = fs.readFileSync(path.join(root, file), "utf8");
  vm.runInNewContext(source, context, { filename: file });
}

function makeContext() {
  const context = {
    console,
    Promise,
    Number,
    String,
    Boolean,
    Object,
    Array,
    Math,
    Date,
    setTimeout,
    clearTimeout
  };
  context.globalThis = context;
  context.window = context;
  return context;
}

function makeStorage(initial) {
  const values = Object.assign({}, initial || {});
  return {
    getItem(key) { return Object.prototype.hasOwnProperty.call(values, key) ? values[key] : null; },
    setItem(key, value) { values[key] = String(value); },
    removeItem(key) { delete values[key]; }
  };
}

async function flush() {
  await Promise.resolve();
  await Promise.resolve();
}

async function main() {
  const context = makeContext();
  load("assets/js/voice/preferences.js", context);
  load("assets/js/voice/reading-content.js", context);
  load("assets/js/voice/controller.js", context);
  load("assets/js/voice/browser-engine.js", context);

  const migrated = context.ByteVoice.preferences.createPreferences(makeStorage(), {
    introDone: true,
    legacy: { narration: false, voiceRate: 1.3, volume: 0.2 }
  });
  assert.strictEqual(migrated.get().mode, "off");
  assert.strictEqual(migrated.get().rate, 1.3);
  assert.strictEqual(migrated.get().volume, 0.2);

  const firstVisit = context.ByteVoice.preferences.createPreferences(makeStorage(), { introDone: false });
  assert.strictEqual(firstVisit.get().mode, "off");
  firstVisit.set({ mode: "manual", rate: 0.88, volume: 0.45 });
  assert.strictEqual(firstVisit.get().mode, "manual");
  assert.strictEqual(firstVisit.get().rate, 0.85);
  const storageFailure = context.ByteVoice.preferences.createPreferences({
    getItem() { throw new Error("storage read blocked"); },
    setItem() { throw new Error("storage write blocked"); }
  }, { introDone: true });
  assert.doesNotThrow(() => storageFailure.set({ mode: "automatic" }));

  const segments = context.ByteVoice.content.segment([
    { id: "a", text: "Observe o número 2.5 com calma. Depois escolha uma opção." },
    { id: "b", text: "Não há resposta escondida aqui." }
  ]);
  assert.deepStrictEqual(Array.from(segments, (item) => item.text), [
    "Observe o número 2.5 com calma.",
    "Depois escolha uma opção.",
    "Não há resposta escondida aqui."
  ]);

  const voices = [];
  const utterances = [];
  function Utterance(text) { this.text = text; }
  const speechSynthesis = {
    getVoices() { return voices.slice(); },
    speak(utterance) { utterances.push(utterance); },
    cancel() {}
  };
  const browserContext = makeContext();
  browserContext.SpeechSynthesisUtterance = Utterance;
  browserContext.speechSynthesis = speechSynthesis;
  load("assets/js/voice/browser-engine.js", browserContext);
  const browserEngine = browserContext.ByteVoice.engine.createBrowserEngine(browserContext);
  browserEngine.speak("teste", { language: "pt-BR", rate: 0.85, volume: 0.25 }, {});
  assert.strictEqual(utterances[0].volume, 0.25);
  assert.strictEqual(utterances[0].rate, 0.85);
  voices.push({ name: "Português local", lang: "pt-BR", voiceURI: "pt-local", localService: true });
  voices.push({ name: "English saved", lang: "en-US", voiceURI: "en-saved", localService: true });
  assert.strictEqual(browserEngine.resolveVoice({ language: "pt-BR", voiceURI: "en-saved" }).voiceURI, "en-saved");
  assert.strictEqual(browserEngine.resolveVoice({ language: "pt-BR", voiceURI: "" }).voiceURI, "pt-local");

  const fakeCallbacks = [];
  const fakeEngine = {
    supported: true,
    voices() { return []; },
    subscribeVoices(listener) { listener([]); return () => {}; },
    waitForVoices() { return Promise.resolve([]); },
    speak(text, prefs, callbacks) { fakeCallbacks.push(callbacks); return () => {}; },
    cancel() {}
  };
  const controllerPreferences = context.ByteVoice.preferences.createPreferences(makeStorage(), { introDone: true, legacy: { narration: true } });
  const controller = context.ByteVoice.controller.createController({
    engine: fakeEngine,
    preferences: controllerPreferences,
    startupTimeoutMs: 200,
    durationTimeoutMs: 1000
  });
  let snapshots = [];
  controller.subscribe((snapshot) => snapshots.push(snapshot));
  assert.strictEqual(controller.read({
    screenId: "activity",
    visitId: "activity-1",
    contentId: "question-1",
    source: "automatic",
    segments: [{ id: "q", text: "Pergunta de teste." }]
  }), true);
  assert.strictEqual(controller.read({
    screenId: "activity",
    visitId: "activity-1",
    contentId: "question-1",
    source: "automatic",
    segments: [{ id: "q", text: "Pergunta de teste." }]
  }), false);
  await flush();
  assert.strictEqual(fakeCallbacks.length, 1);
  assert.strictEqual(controller.getSnapshot().status, "preparing");
  fakeCallbacks[0].onstart();
  assert.strictEqual(controller.getSnapshot().status, "speaking");
  fakeCallbacks[0].onend();
  fakeCallbacks[0].onend();
  assert.strictEqual(controller.getSnapshot().status, "idle");
  assert.strictEqual(controller.getSnapshot().reason, "completed");
  controllerPreferences.set({ mode: "off" });
  assert.strictEqual(controller.read({ source: "manual", text: "silêncio" }), false);
  assert.ok(snapshots.some((snapshot) => snapshot.reason === "disabled"));
  controllerPreferences.set({ mode: "manual", volume: 0 });
  assert.strictEqual(controller.read({ source: "manual", text: "sem bloqueio silencioso" }), false);
  assert.strictEqual(controller.getSnapshot().reason, "volume-zero");
  controller.destroy();

  const timeoutPreferences = context.ByteVoice.preferences.createPreferences(makeStorage(), { introDone: true, legacy: { narration: true } });
  const timeoutController = context.ByteVoice.controller.createController({
    engine: {
      supported: true,
      voices() { return []; },
      subscribeVoices(listener) { listener([]); return () => {}; },
      waitForVoices() { return Promise.resolve([]); },
      speak() { return () => {}; },
      cancel() {}
    },
    preferences: timeoutPreferences,
    startupTimeoutMs: 25,
    durationTimeoutMs: 1000
  });
  timeoutController.read({ source: "manual", text: "uma leitura que não inicia" });
  await new Promise((resolve) => setTimeout(resolve, 140));
  assert.strictEqual(timeoutController.getSnapshot().status, "error");
  assert.strictEqual(timeoutController.getSnapshot().reason, "failed");
  timeoutController.destroy();

  console.log("voice unit tests: ok");
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
