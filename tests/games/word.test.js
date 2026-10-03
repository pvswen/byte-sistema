"use strict";

const assert = require("assert");
const fs = require("fs");
const path = require("path");
let chromium;
for (const candidate of [process.env.BYTE_PLAYWRIGHT, "playwright", "C:/Users/Pedro/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright/index.js"].filter(Boolean)) {
  try { chromium = require(candidate).chromium; break; } catch (_) {}
}
const root = path.resolve(__dirname, "../..");
const baseURL = process.env.BYTE_URL || "http://127.0.0.1:4173/";
const report = { status: "running", checks: [], catalog: {}, simulation: {}, layouts: [], sizes: {}, pageErrors: [], consoleErrors: [], resourceFailures: [] };
const check = text => report.checks.push(text);
const diagnostics = page => page.evaluate(() => window.byteGameDiagnostics());
const snapshot = async page => (await diagnostics(page)).snapshot;
const settle = page => page.evaluate(() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve))));

async function session(browser, { viewport = { width: 1280, height: 720 }, hasTouch = false, reducedMotion = "no-preference", storage = null, holdSpeech = false } = {}) {
  const context = await browser.newContext({ viewport, hasTouch, reducedMotion });
  await context.addInitScript(({ storage, holdSpeech }) => {
    if (holdSpeech) {
      let current = null;
      window.__wordSpeech = { speaks: 0, cancels: 0, texts: [], finish() { const value = current; current = null; value?.onend?.({}); } };
      Object.defineProperty(window, "SpeechSynthesisUtterance", { configurable: true, value: class { constructor(text) { this.text = text; } } });
      Object.defineProperty(window, "speechSynthesis", { configurable: true, value: {
        getVoices() { return [{ name: "Português de teste", lang: "pt-BR", voiceURI: "word-test", localService: true }]; },
        speak(value) { current = value; window.__wordSpeech.speaks++; window.__wordSpeech.texts.push(value.text); queueMicrotask(() => { if (current === value) value.onstart?.({}); }); },
        cancel() { current = null; window.__wordSpeech.cancels++; }
      } });
    }
    if (localStorage.getItem("word-test-seeded")) return;
    localStorage.setItem("word-test-seeded", "1");
    localStorage.setItem("byte-intro-done", "1");
    localStorage.setItem("byte-tutorial-done", "1");
    localStorage.setItem("byte-level", "1");
    localStorage.setItem("byte-completed", JSON.stringify({ "computer-0": true }));
    localStorage.setItem("byte-voice-settings", JSON.stringify({ version: 1, mode: "off", language: "pt-BR", rate: 1.08, volume: .75 }));
    for (const [key, value] of Object.entries(storage || {})) localStorage.setItem(key, value);
  }, { storage, holdSpeech });
  const page = await context.newPage();
  page.setDefaultTimeout(10000);
  page.on("pageerror", error => report.pageErrors.push(String(error.stack || error)));
  page.on("console", message => { if (message.type() === "error") report.consoleErrors.push(message.text()); });
  page.on("requestfailed", request => {
    const error = request.failure()?.errorText || "unknown";
    if (!error.includes("ERR_ABORTED")) report.resourceFailures.push({ url: request.url(), error });
  });
  await page.goto(baseURL, { waitUntil: "load" });
  return { context, page };
}

async function phases(page, index = 4) {
  return page.evaluate(async index => {
    const { createWordPhases } = await import("/games/word-data.js");
    return createWordPhases(categories.find(category => category.key === "word").modules[index]);
  }, index);
}

async function openWord(page, index = 4) {
  await page.evaluate(index => {
    openModule("word", index);
    const module = currentModule();
    state.lessonsCompleted = module.lessons.map((_, number) => number);
    state.questionsCompleted = module.questions.map((_, number) => number);
    go("crossword", { skipNarration: true });
    state.foundWords = module.words.slice();
    state.crosswordStartedAt = Date.now() - 37000;
    finishModule();
  }, index);
  await page.waitForFunction(() => state.page === "game" && window.byteGameDiagnostics().active && !window.byteGameDiagnostics().pending);
  assert.strictEqual((await snapshot(page)).status, "ready");
}

async function start(page) {
  await page.locator("#canvas-game-start").click();
  await page.waitForFunction(() => window.byteGameDiagnostics().snapshot?.status === "running");
  await page.locator("#byte-game-canvas").focus();
}

async function walk(page, destination) {
  await page.locator("#byte-game-canvas").focus();
  const right = (await snapshot(page)).player.x < destination;
  const key = right ? "ArrowRight" : "ArrowLeft";
  await page.keyboard.down(key);
  try {
    await page.waitForFunction(({ destination, right }) => {
      const x = window.byteGameDiagnostics().snapshot.player.x;
      return right ? x >= destination : x <= destination;
    }, { destination, right }, { timeout: 12000 });
  } finally { await page.keyboard.up(key); }
}

async function disposed(page) {
  await page.waitForFunction(() => !window.byteGameDiagnostics().active && !window.byteGameDiagnostics().pending);
  const value = await diagnostics(page);
  assert.strictEqual(value.created, value.destroyed);
  assert.strictEqual(value.lastDisposed.activeLoop, false);
  assert.strictEqual(value.lastDisposed.listenerCount, 0);
  await page.keyboard.press("ArrowRight");
  await page.keyboard.press("Space");
  await page.waitForTimeout(100);
  assert.deepStrictEqual(await diagnostics(page), value, "Entrada antiga não reativa Word");
}

async function catalogAndSimulation(browser) {
  const { context, page } = await session(browser, { reducedMotion: "reduce" });
  try {
    const result = await page.evaluate(async () => {
      const [{ createEngine }, { createWordGame }, { createWordPhases }] = await Promise.all([
        import("/games/engine.js"), import("/games/word365.js"), import("/games/word-data.js")
      ]);
      const ensure = (value, message) => { if (!value) throw new Error(message); };
      const canonical = value => JSON.stringify(Object.fromEntries(Object.entries(value).sort(([a], [b]) => a.localeCompare(b))));
      const equal = (a, b) => canonical(a) === canonical(b);
      const modules = categories.find(category => category.key === "word").modules;
      const catalog = { modules: modules.length, phases: 0, topics: {}, ids: [] };
      const support = new Map();
      ensure(modules.length === 30, "Trinta módulos Word");
      for (const [index, module] of modules.entries()) {
        const game = createWordGame(module);
        await game.ready;
        const data = createWordPhases(module);
        ensure(module.id === "word-" + index && data.length === 3, "IDs/três fases preservados");
        ensure(JSON.stringify(data) === JSON.stringify(game.phases), "Configuração usa o conteúdo do módulo");
        ensure(game.spriteUrl === "assets/images/characters/byte-mascot.webp", "Byte raster atual");
        catalog.ids.push(module.id);
        catalog.topics[module.topic.term] = (catalog.topics[module.topic.term] || 0) + 1;
        for (const [phaseIndex, phase] of data.entries()) {
          const tag = module.id + "/" + phaseIndex;
          ensure(phase.context.moduleId === module.id && phase.context.topic === module.topic.name && phase.context.topicTerm === module.topic.term, tag + ": alinhamento curricular");
          ensure(phase.context.stageIndex === Math.floor(index / 10) && phase.context.phaseIndex === phaseIndex, tag + ": passagem/fase");
          ensure(phase.title.includes(module.topic.name) && phase.title.includes((phaseIndex + 1) + "/3"), tag + ": título do tema/fase");
          ensure(phase.instruction.includes(module.topic.name) && phase.instruction.length <= 100 && phase.instruction.split(/[.!?]+/).filter(part => part.trim()).length <= 2, tag + ": instrução previsível");
          ensure(phase.width === 1000 && phase.height === 320 && phase.mode === "platform" && phase.obstacles.length === 0, tag + ": coleta horizontal sem obstáculos");
          ensure(phase.collectibles.length === 5 && new Set(phase.collectibles.map(item => item.id)).size === 5, tag + ": cinco ferramentas únicas");
          const correct = phase.collectibles.filter(item => item.correct).sort((a, b) => a.x - b.x);
          const wrong = phase.collectibles.filter(item => !item.correct);
          ensure(correct.length === 3 && wrong.length === 2, tag + ": três úteis e duas escolhas incorretas");
          ensure(JSON.stringify(correct.map(item => item.x)) === JSON.stringify([180, 460, 740]) && JSON.stringify(wrong.map(item => item.x).sort((a, b) => a - b)) === JSON.stringify([320, 600]), tag + ": percurso comum");
          ensure(phase.collectibles.every(item => item.y === 280 && item.w === 40 && item.h === 40 && item.label && /^assets\/images\/(?:icons|logos)\/.+\.webp$/.test(item.spritePath)), tag + ": ferramentas acessíveis com sprites atuais");
          ensure(phase.previewFields.length && phase.previewFields.every(field => Object.hasOwn(phase.documentInitial, field) && Object.hasOwn(phase.documentTarget, field)), tag + ": campos de documento definidos");
          const document = { ...phase.documentInitial };
          for (const tool of correct) {
            ensure(Object.entries(tool.requires || {}).every(([field, expected]) => document[field] === expected), tag + ": ordem curricular solucionável");
            ensure(Object.keys(tool.effect).length > 0, tag + ": ferramenta transforma o documento");
            Object.assign(document, tool.effect);
          }
          ensure(equal(document, phase.documentTarget), tag + ": efeitos resultam exatamente no alvo");
          ensure(wrong.every(tool => !tool.effect || Object.keys(tool.effect).length === 0), tag + ": erro não aplica efeito");
          const key = module.topic.term + "/" + phaseIndex;
          const instructions = support.get(key) || new Set(); instructions.add(phase.instruction); support.set(key, instructions);
          catalog.phases++;
        }
        game.extension.destroy();
      }
      ensure(catalog.phases === 90 && Object.keys(catalog.topics).length === 10 && Object.values(catalog.topics).every(count => count === 3), "Dez temas em três passagens");
      ensure([...support.values()].every(instructions => instructions.size === 3), "Apoios por passagem");

      const originalRAF = window.requestAnimationFrame;
      const originalCancel = window.cancelAnimationFrame;
      const callbacks = new Map();
      let nextId = 0, time = 0, engine = null;
      window.requestAnimationFrame = callback => { const id = ++nextId; callbacks.set(id, callback); return id; };
      window.cancelAnimationFrame = id => callbacks.delete(id);
      const canvas = document.createElement("canvas"); canvas.style.cssText = "position:fixed;left:-10000px;width:640px;height:320px"; document.body.append(canvas);
      const controls = document.createElement("div"); document.body.append(controls);
      const simulation = { reachablePhases: 0, transformedDocuments: 0, incorrectPickups: 0, skippedPhases: 0, frames: 0, completed: 0, disposed: 0, wrongOrder: 0, invalidSavedOrder: 0 };
      const key = (code, down) => canvas.dispatchEvent(new KeyboardEvent(down ? "keydown" : "keyup", { code, key: code === "Space" ? " " : code, bubbles: true, cancelable: true }));
      const press = code => { key(code, true); key(code, false); };
      const step = () => { time += 1000 / 60; const queued = [...callbacks.values()]; callbacks.clear(); queued.forEach(callback => callback(time)); simulation.frames++; };
      const walk = destination => {
        const initial = engine.getSnapshot().player;
        const right = initial.x < destination;
        const code = right ? "ArrowRight" : "ArrowLeft";
        key(code, true);
        let count = 0;
        while (right ? engine.getSnapshot().player.x < destination : engine.getSnapshot().player.x > destination) {
          ensure(++count < 1600, "Ferramenta/portal alcançável pelo teclado");
          step();
          const value = engine.getSnapshot();
          ensure(value.player.y === 288 && !value.interaction && value.activeLoop, "Arcade no chão, sem salto ou pergunta");
          // A previous walk can leave less than one fixed step in the accumulator.
          ensure(Math.abs(value.player.x - initial.x) <= 150 * (count + 1) / 60 + .05, "Velocidade física limitada com um passo acumulado");
        }
        key(code, false);
      };
      try {
        for (const module of modules) {
          for (const skip of [false, true]) {
            const game = createWordGame(module); await game.ready;
            let completed = 0;
            engine = createEngine({ ...game, canvas, controls, onComplete() { completed++; } }); await engine.ready; engine.start();
            for (const [phaseIndex, phase] of game.phases.entries()) {
              const correct = phase.collectibles.filter(item => item.correct).sort((a, b) => a.x - b.x);
              const wrong = phase.collectibles.find(item => !item.correct);
              ensure(engine.getSnapshot().phaseIndex === phaseIndex && engine.getSnapshot().attempts === 0 && !completed, "Nova fase limpa tentativas e não conclui antes da terceira");
              const initial = engine.getSnapshot();
              ensure(initial.extra.supportCue === phase.supportCue, "Apoio curricular preservado para leitura manual");
              if (phase.previewFields.includes("cursor") && phase.documentInitial.cursor < 0) ensure(/sem cursor/i.test(initial.extra.documentSummary), "Cursor inválido não aparece como presente");
              press("Space");
              ensure(engine.getSnapshot().attempts === 0 && equal(engine.getSnapshot().extra.document, initial.extra.document), "Ação fora de ferramenta é orientação sem penalidade");
              for (const [index, tool] of (skip ? correct.slice(0, 1) : correct).entries()) {
                const attempts = engine.getSnapshot().attempts;
                walk(tool.x); press("Space");
                ensure(engine.getSnapshot().extra.collected.length === index + 1 && engine.getSnapshot().attempts === attempts, "Space coleta apenas a ferramenta correta");
                const picked = engine.getSnapshot();
                ensure(Object.entries(tool.effect).every(([field, expected]) => picked.extra.document[field] === expected), "Efeito real aplicado");
                press("Space");
                ensure(engine.getSnapshot().extra.collected.length === index + 1 && engine.getSnapshot().attempts === attempts && equal(engine.getSnapshot().extra.document, picked.extra.document), "Coleta repetida idempotente");
              }
              if (skip) {
                const saved = engine.getSnapshot();
                for (let attempt = 1; attempt <= 3; attempt++) {
                  walk(wrong.x);
                  ensure(engine.getSnapshot().attempts === attempt - 1, "Passar por ferramenta incorreta sem agir é inócuo");
                  press("Space");
                  const failed = engine.getSnapshot();
                  ensure(failed.attempts === attempt && failed.canSkip === (attempt === 3), "Erro por coleta, pular após três");
                  ensure(equal(failed.extra.document, saved.extra.document) && JSON.stringify(failed.extra.collected) === JSON.stringify(saved.extra.collected), "Erro preserva documento e úteis coletadas");
                  ensure(failed.player.x === saved.checkpoint.x && failed.player.y === saved.checkpoint.y, "Erro retorna à última coleta correta");
                  simulation.incorrectPickups++;
                }
                engine.skip(); simulation.skippedPhases++;
              } else {
                const value = engine.getSnapshot();
                ensure(equal(value.extra.document, phase.documentTarget) && value.extra.documentSummary === value.extra.targetSummary, "Documento coincide com o alvo");
                if (phase.previewFields.includes("color")) ensure(!value.extra.targetSummary.includes("#"), "Cor é apresentada pelo nome, sem detalhes de implementação");
                ensure(value.extra.collected.length === 3 && value.attempts === 0, "Passagem por decoys não causou erro");
                walk(phase.goal.x); press("Enter");
                simulation.reachablePhases++; simulation.transformedDocuments++;
              }
              ensure(completed === (phaseIndex === 2 ? 1 : 0), "Conclusão exige todas as três fases");
            }
            ensure(engine.getSnapshot().status === "complete" && !engine.getSnapshot().activeLoop, "Objetivo encerra RAF");
            engine.destroy(); ensure(engine.getSnapshot().listenerCount === 0 && !engine.getSnapshot().activeLoop && !callbacks.size, "Descarte do Word remove listeners e RAF");
            engine = null; simulation.completed++; simulation.disposed++;
          }
        }
        const game = createWordGame(modules[6]); await game.ready;
        const phase = game.phases[0];
        const late = phase.collectibles.find(tool => tool.correct && Object.keys(tool.requires || {}).length);
        ensure(late, "Formatação tem pré-condição de seleção");
        engine = createEngine({ ...game, canvas, controls }); await engine.ready; engine.start();
        walk(late.x); press("Space");
        ensure(engine.getSnapshot().attempts === 1 && !engine.getSnapshot().extra.collected.length && equal(engine.getSnapshot().extra.document, phase.documentInitial), "Formatação fora de ordem exige seleção sem aplicar efeito");
        simulation.wrongOrder++;
        for (const tool of phase.collectibles.filter(tool => tool.correct).sort((a, b) => a.x - b.x)) { walk(tool.x); press("Space"); }
        ensure(equal(engine.getSnapshot().extra.document, phase.documentTarget), "Ordem correta após erro ainda alcança o alvo");
        engine.destroy(); engine = null;
        const forged = createWordGame(modules[6]); await forged.ready;
        engine = createEngine({ ...forged, canvas, controls, saved: { phaseIndex: 0, extra: { collected: [late.id], document: phase.documentTarget } } }); await engine.ready;
        ensure(!engine.getSnapshot().extra.collected.length && equal(engine.getSnapshot().extra.document, phase.documentInitial), "ID de formatação salvo sem seleção não aplica efeito nem valida coleta");
        simulation.invalidSavedOrder++;
        engine.destroy(); engine = null;
      } finally {
        engine?.destroy(); canvas.remove(); controls.remove();
        window.requestAnimationFrame = originalRAF; window.cancelAnimationFrame = originalCancel;
      }
      return { catalog, simulation };
    });
    report.catalog = result.catalog; report.simulation = result.simulation;
    assert.strictEqual(result.simulation.reachablePhases, 90);
    assert.strictEqual(result.simulation.incorrectPickups, 270);
    assert.strictEqual(result.simulation.skippedPhases, 90);
    check("30 IDs/90 fases: currículo, dados, ferramentas, pré-condições e documento-alvo");
    check("90 percursos físicos/transformações, coletas idempotentes, 270 erros/90 fases puladas e ordem curricular");
  } finally { await context.close(); }
}

async function integrationAndResume(browser) {
  const { context, page } = await session(browser, { holdSpeech: true });
  let earnedStorage;
  try {
    await openWord(page);
    const data = await phases(page);
    await start(page);
    for (const [phaseIndex, phase] of data.entries()) {
      assert.strictEqual((await snapshot(page)).phaseIndex, phaseIndex);
      assert.strictEqual(await page.evaluate(() => Boolean(state.completed["word-4"])), false);
      const correct = phase.collectibles.filter(item => item.correct).sort((a, b) => a.x - b.x);
      for (const [index, tool] of correct.entries()) {
        await walk(page, tool.x); await page.keyboard.press("Space");
        await page.waitForFunction(count => window.byteGameDiagnostics().snapshot.extra.collected.length === count, index + 1);
        const value = await snapshot(page);
        for (const [field, expected] of Object.entries(tool.effect)) assert.strictEqual(value.extra.document[field], expected);
        const help = await page.locator("#canvas-game-help").innerText();
        assert.ok(help.includes(value.extra.documentSummary) && help.includes(value.extra.targetSummary), "Guia mostra estado real e alvo");
        if (phaseIndex === 0 && index === 0) {
          await page.evaluate(() => voiceController.configure({ mode: "manual" }));
          await page.locator("#canvas-game-listen").click();
          await page.waitForFunction(() => state.speaking);
          assert.strictEqual((await snapshot(page)).extra.supportCue, phase.supportCue);
          assert.ok(await page.evaluate(cue => voicePageContent("game").text.includes(cue), phase.supportCue), "Ouvir inclui exatamente o apoio curricular da fase");
          const normalizedCue = phase.supportCue.replace(/\s+/g, " ").trim();
          for (let segment = 0; segment < 10; segment++) {
            if (await page.evaluate(cue => window.__wordSpeech.texts.join(" ").replace(/\s+/g, " ").includes(cue), normalizedCue)) break;
            const count = await page.evaluate(() => window.__wordSpeech.texts.length);
            await page.evaluate(() => window.__wordSpeech.finish());
            await page.waitForFunction(count => window.__wordSpeech.texts.length > count || !state.speaking, count);
          }
          assert.ok(await page.evaluate(cue => window.__wordSpeech.texts.join(" ").replace(/\s+/g, " ").includes(cue), normalizedCue), "Síntese real do controlador recebe o apoio curricular completo");
          assert.strictEqual((await snapshot(page)).status, "paused");
          const count = await page.evaluate(() => window.__wordSpeech.cancels);
          await page.locator("#byte-game-canvas").focus(); await page.keyboard.press("Escape");
          await page.waitForFunction(() => !state.speaking);
          assert.ok(await page.evaluate(() => window.__wordSpeech.cancels) > count);
          assert.strictEqual((await snapshot(page)).status, "paused");
          assert.strictEqual((await snapshot(page)).activeLoop, false);
          await page.evaluate(() => voiceController.configure({ mode: "off" })); await start(page);
        }
        if (phaseIndex === 0 && index === 1) {
          await page.locator("#canvas-game-pause").click();
          const saved = await snapshot(page);
          await page.locator("#canvas-game-exit").click(); await disposed(page);
          earnedStorage = await page.evaluate(() => Object.fromEntries(["byte-module-progress", "byte-canvas-games-v1", "byte-active-module", "byte-completed"].map(key => [key, localStorage.getItem(key)])));
          await page.evaluate(() => {
            const saved = JSON.parse(localStorage.getItem("byte-canvas-games-v1"));
            const extra = saved["word-4"].snapshot.extra;
            extra.document = { text: "documento inválido", bold: true };
            extra.collected.push(extra.collected[0], "foreign-tool");
            localStorage.setItem("byte-canvas-games-v1", JSON.stringify(saved));
          });
          await page.reload();
          assert.strictEqual(await page.locator(".session-return small").innerText(), "(Jogo)");
          await page.evaluate(() => resumeSession());
          await page.waitForFunction(() => window.byteGameDiagnostics().active && !window.byteGameDiagnostics().pending);
          const restored = await snapshot(page);
          assert.strictEqual(restored.status, "ready");
          assert.deepStrictEqual(restored.player, saved.player);
          assert.deepStrictEqual(restored.checkpoint, saved.checkpoint);
          assert.deepStrictEqual(restored.extra.collected, saved.extra.collected);
          assert.deepStrictEqual(restored.extra.document, saved.extra.document, "Documento rederivado das coletas válidas; JSON adulterado ignorado");
          assert.strictEqual(await page.evaluate(() => state.finalTime), "00:37");
          await start(page);
        }
      }
      assert.deepStrictEqual((await snapshot(page)).extra.document, phase.documentTarget);
      await walk(page, phase.goal.x); await page.keyboard.press("Enter");
      if (phaseIndex < 2) await page.waitForFunction(phaseIndex => window.byteGameDiagnostics().snapshot.phaseIndex === phaseIndex + 1, phaseIndex);
    }
    await page.waitForFunction(() => state.page === "complete");
    assert.strictEqual(await page.evaluate(() => Boolean(state.completed["word-4"])), true);
    assert.strictEqual(await page.locator(".completion-time strong").innerText(), "00:37");
    await disposed(page);
    check("DOM: ferramentas/efeitos reais nas três fases, estado/alvo e conclusão central");
    check("Ouvir transmite apoio curricular/Escape mantém pausa; reload restaura coletas e rederiva documento válido");
    return earnedStorage;
  } finally { await context.close(); }
}

async function layoutsAndTouch(browser, storage) {
  for (const viewport of [{ width: 1280, height: 720 }, { width: 1024, height: 768 }, { width: 854, height: 480 }, { width: 320, height: 844 }, { width: 390, height: 844 }, { width: 768, height: 1024 }]) {
    const { context, page } = await session(browser, { viewport, hasTouch: true, reducedMotion: "reduce", storage });
    try {
      await page.evaluate(() => resumeSession());
      await page.waitForFunction(() => window.byteGameDiagnostics().active && !window.byteGameDiagnostics().pending);
      assert.strictEqual((await snapshot(page)).extra.collected.length, 2, "Layout retoma documento parcial conquistado na UI");
      const layout = await page.evaluate(() => {
        const root = document.documentElement;
        const controls = [...document.querySelectorAll("#canvas-game-start,#canvas-game-pause,#canvas-game-listen,#canvas-game-exit,[data-game-input]")].filter(element => element.getBoundingClientRect().width > 0).map(element => {
          const box = element.getBoundingClientRect(); return { id: element.id || element.dataset.gameInput, width: box.width, height: box.height, top: box.top, bottom: box.bottom };
        });
        return { horizontalOverflow: Math.max(root.scrollWidth, document.body.scrollWidth) - innerWidth,
          verticalOverflow: Math.max(root.scrollHeight, document.body.scrollHeight) - innerHeight,
          helper: document.querySelector("#canvas-game-help").textContent,
          controls,
          primary: [...document.querySelectorAll(".canvas-game-screen .primary")].filter(element => element.getBoundingClientRect().width > 0).length,
          internalScroll: [...document.querySelectorAll("#app *")].filter(element => /auto|scroll/.test(getComputedStyle(element).overflowY) && element.scrollHeight > element.clientHeight + 2).map(element => element.className)
        };
      });
      report.layouts.push({ ...viewport, ...layout });
      assert.ok(layout.horizontalOverflow <= 2 && layout.helper.includes("Alvo:") && layout.helper.includes("Agora:"));
      assert.strictEqual(layout.primary, 1, "Um botão primário em estado pronto");
      for (const control of layout.controls) assert.ok(control.width >= 47.5 && control.height >= 47.5, "Alvo de controle 48px");
      if (viewport.width >= 854) {
        assert.ok(layout.verticalOverflow <= 2, "Documento/guia sem scroll em " + viewport.width + "×" + viewport.height);
        assert.deepStrictEqual(layout.internalScroll, []);
        for (const control of layout.controls) assert.ok(control.top >= -1 && control.bottom <= viewport.height + 1, "Controle visível: " + control.id);
      }
      await start(page);
      const before = (await snapshot(page)).player.x;
      const right = page.locator('[data-game-input="right"]'); await right.scrollIntoViewIfNeeded(); const box = await right.boundingBox();
      const cdp = await context.newCDPSession(page);
      await cdp.send("Input.dispatchTouchEvent", { type: "touchStart", touchPoints: [{ x: box.x + box.width / 2, y: box.y + box.height / 2 }] });
      await page.waitForTimeout(350); await cdp.send("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] }); await cdp.detach();
      const after = (await snapshot(page)).player.x;
      assert.ok(after > before + 10 && after < before + 48, "Toque movimenta horizontalmente com redução de movimento");
      await page.waitForTimeout(200); assert.ok(Math.abs((await snapshot(page)).player.x - after) <= 1);
      const phase = (await phases(page))[0]; const lastTool = phase.collectibles.find(item => item.correct && item.x === 740);
      await walk(page, lastTool.x);
      assert.strictEqual(await page.locator('[data-game-input="action"]').innerText(), "Coletar");
      await page.locator('[data-game-input="action"]').tap();
      await page.waitForFunction(() => window.byteGameDiagnostics().snapshot.extra.collected.length === 3);
      assert.deepStrictEqual((await snapshot(page)).extra.document, phase.documentTarget);
      await walk(page, phase.goal.x); await page.locator('[data-game-input="confirm"]').tap();
      await page.waitForFunction(() => window.byteGameDiagnostics().snapshot.phaseIndex === 1);
      assert.strictEqual(await page.evaluate(() => Boolean(state.completed["word-4"])), false);
      await page.locator("#canvas-game-exit").click(); await disposed(page);
    } finally { await context.close(); }
  }
  check("Seis layouts de documento, 48px/um primário, zero scroll desktop e coleta/confirmar por toque real");
}

async function lateImport(browser) {
  const { context, page } = await session(browser);
  let release; const held = new Promise(resolve => { release = resolve; });
  await page.route("**/games/word*.js", async route => { await held; await route.continue(); });
  try {
    const loaded = page.waitForResponse(response => /\/games\/word365\.js(?:\?|$)/.test(response.url()));
    await page.evaluate(() => {
      openModule("word", 0); const module = currentModule();
      state.lessonsCompleted = module.lessons.map((_, index) => index); state.questionsCompleted = module.questions.map((_, index) => index); state.foundWords = module.words.slice(); go("game", { skipNarration: true });
    });
    await page.waitForFunction(() => window.byteGameDiagnostics().pending);
    await page.evaluate(() => go("home", { skipNarration: true })); release();
    await (await loaded).finished(); await settle(page);
    const value = await diagnostics(page);
    assert.strictEqual(value.active, false); assert.strictEqual(value.pending, false); assert.strictEqual(value.created, value.destroyed);
    assert.strictEqual(await page.evaluate(() => state.page), "home");
    assert.strictEqual(await page.locator("#byte-game-canvas").count(), 0);
    check("Importação Word atrasada não cria personagem, jogo ou listeners após sair");
  } finally { release(); await context.close(); }
}

async function main() {
  assert.ok(chromium, "Playwright obrigatório");
  const executablePath = [process.env.BYTE_BROWSER, "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe", "C:/Program Files/Microsoft/Edge/Application/msedge.exe"].filter(Boolean).find(file => fs.existsSync(file));
  const browser = await chromium.launch({ headless: true, ...(executablePath ? { executablePath } : {}) });
  try {
    await catalogAndSimulation(browser);
    const earnedStorage = await integrationAndResume(browser);
    await layoutsAndTouch(browser, earnedStorage); await lateImport(browser);
    for (const file of ["engine.js", "word365.js", "word-data.js"]) report.sizes[file] = fs.statSync(path.join(root, "games", file)).size;
    assert.ok(report.sizes["engine.js"] <= 15000 && report.sizes["word365.js"] <= 25000, "Orçamentos sem minificação; dados separados");
    assert.deepStrictEqual(report.pageErrors, []); assert.deepStrictEqual(report.consoleErrors, []); assert.deepStrictEqual(report.resourceFailures, []);
    check("Motor ≤15.000 bytes/Word ≤25.000 bytes e ausência de erros");
    report.status = "passed";
    console.log("word browser test: ok (30 módulos/90 fases, " + report.checks.length + " grupos, " + report.layouts.length + " layouts)");
  } finally { await browser.close(); }
}
main().catch(error => { report.status = "failed"; report.error = String(error.stack || error); console.error(error); process.exitCode = 1; }).finally(() => {
  fs.mkdirSync(path.join(root, "validation"), { recursive: true });
  fs.writeFileSync(path.join(root, "validation/games-word-block3.json"), JSON.stringify(report, null, 2) + "\n");
});
