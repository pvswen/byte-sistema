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
      window.__windowsSpeech = { speaks: 0, cancels: 0 };
      Object.defineProperty(window, "SpeechSynthesisUtterance", { configurable: true, value: class { constructor(text) { this.text = text; } } });
      Object.defineProperty(window, "speechSynthesis", { configurable: true, value: {
        getVoices() { return [{ name: "Português de teste", lang: "pt-BR", voiceURI: "windows-test", localService: true }]; },
        speak(value) { current = value; window.__windowsSpeech.speaks++; queueMicrotask(() => { if (current === value) value.onstart?.({}); }); },
        cancel() { current = null; window.__windowsSpeech.cancels++; }
      } });
    }
    if (localStorage.getItem("windows-test-seeded")) return;
    localStorage.setItem("windows-test-seeded", "1");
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

async function openWindows(page, index = 0) {
  await page.evaluate(index => {
    openModule("windows", index);
    const module = currentModule();
    state.lessonsCompleted = module.lessons.map((_, position) => position);
    state.questionsCompleted = module.questions.map((_, position) => position);
    go("crossword", { skipNarration: true });
    state.foundWords = module.words.slice();
    state.crosswordStartedAt = Date.now() - 37000;
    finishModule();
  }, index);
  await page.waitForFunction(() => state.page === "game" && window.byteGameDiagnostics().active && !window.byteGameDiagnostics().pending);
  assert.strictEqual((await snapshot(page)).status, "ready", "Windows espera Iniciar");
}

async function start(page) {
  await page.locator("#canvas-game-start").click();
  await page.waitForFunction(() => window.byteGameDiagnostics().snapshot?.status === "running");
  await page.locator("#byte-game-canvas").focus();
}

async function getPhases(page, index = 0) {
  return page.evaluate(async index => {
    const { createWindowsPhases } = await import("/games/windows-data.js");
    return createWindowsPhases(categories.find(category => category.key === "windows").modules[index]);
  }, index);
}

async function walkCourse(page, phase) {
  await page.locator("#byte-game-canvas").focus();
  await page.keyboard.down("ArrowRight");
  try {
    for (const obstacle of phase.obstacles) {
      await page.waitForFunction(obstacle => {
        const value = window.byteGameDiagnostics().snapshot;
        return value.player.x >= obstacle.x - 60 && value.player.y + value.player.h >= 319;
      }, obstacle, { timeout: 12000 });
      const y = (await snapshot(page)).player.y;
      await page.keyboard.press("Space");
      await page.waitForFunction(y => window.byteGameDiagnostics().snapshot.player.y < y - 5, y);
      await page.waitForFunction(obstacle => window.byteGameDiagnostics().snapshot.player.x >= obstacle.x + 15, obstacle);
    }
    await page.waitForFunction(() => window.byteGameDiagnostics().snapshot.player.x >= 1150, null, { timeout: 12000 });
  } finally { await page.keyboard.up("ArrowRight"); }
  assert.deepStrictEqual((await snapshot(page)).extra.collected.slice().sort(), phase.collectibles.map(item => item.id).sort(), "Percurso físico recolheu as três pistas");
  await page.keyboard.press("Enter");
  await page.waitForFunction(() => Boolean(window.byteGameDiagnostics().snapshot.interaction));
  assert.strictEqual((await snapshot(page)).activeLoop, false, "Pergunta suspende RAF");
}

async function returnToQuestion(page) {
  await page.locator("#byte-game-canvas").focus();
  await page.keyboard.down("ArrowRight");
  try { await page.waitForFunction(() => window.byteGameDiagnostics().snapshot.player.x >= 1150); }
  finally { await page.keyboard.up("ArrowRight"); }
  await page.keyboard.press("Enter");
  await page.waitForFunction(() => Boolean(window.byteGameDiagnostics().snapshot.interaction));
}

async function disposed(page) {
  await page.waitForFunction(() => !window.byteGameDiagnostics().active && !window.byteGameDiagnostics().pending);
  const value = await diagnostics(page);
  assert.strictEqual(value.created, value.destroyed, "Instâncias descartadas");
  if (value.created) {
    assert.strictEqual(value.lastDisposed.activeLoop, false);
    assert.strictEqual(value.lastDisposed.listenerCount, 0);
  }
  await page.keyboard.press("ArrowRight");
  await page.keyboard.press("Enter");
  await page.waitForTimeout(100);
  assert.deepStrictEqual(await diagnostics(page), value, "Sem reativação ou callbacks da tela descartada");
}

async function catalogAndPhysics(browser) {
  const { context, page } = await session(browser, { reducedMotion: "reduce" });
  try {
    const result = await page.evaluate(async () => {
      const [{ createEngine }, { createWindowsGame }, { createWindowsPhases }] = await Promise.all([
        import("/games/engine.js"), import("/games/windows11.js"), import("/games/windows-data.js")
      ]);
      const ensure = (value, message) => { if (!value) throw new Error(message); };
      const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
      const modules = categories.find(category => category.key === "windows").modules;
      ensure(modules.length === 30, "Trinta módulos Windows");
      const catalog = { modules: 30, phases: 0, ids: [], topics: {}, stages: [0, 1, 2] };
      const support = new Map();
      let firstGeometry = null;
      for (const [index, module] of modules.entries()) {
        ensure(module.id === "windows-" + index, "ID preservado: " + index);
        const game = createWindowsGame(module);
        const phases = createWindowsPhases(module);
        ensure(same(game.phases, phases), module.id + ": configuração usa os dados curriculares");
        ensure(game.spriteUrl === "assets/images/characters/byte-mascot.webp", "Sprite Byte local");
        ensure(phases.length === 3, module.id + ": três fases");
        catalog.ids.push(module.id);
        catalog.topics[module.topic.term] = (catalog.topics[module.topic.term] || 0) + 1;
        for (const [phaseIndex, phase] of phases.entries()) {
          const tag = module.id + "/" + phaseIndex;
          const metadata = phase.context;
          ensure(metadata.moduleId === module.id && metadata.topic === module.topic.name && metadata.topicTerm === module.topic.term, tag + ": tema correto");
          ensure(metadata.stageIndex === Math.floor(index / 10) && metadata.phaseIndex === phaseIndex, tag + ": passagem/fase correta");
          ensure(phase.title.includes(module.topic.name) && phase.instruction.includes(module.topic.name), tag + ": tema visível");
          ensure(phase.title.includes((phaseIndex + 1) + "/3"), tag + ": fase numerada");
          ensure(phase.instruction.length <= 90 && phase.instruction.split(/[.!?]+/).filter(part => part.trim()).length <= 2, tag + ": orientação curta");
          ensure(phase.mode === "platform" && phase.width > 640 && phase.height === 320, tag + ": plataforma lateral");
          ensure(phase.collectibles.length === 3 && new Set(phase.collectibles.map(item => item.id)).size === 3, tag + ": três pistas únicas");
          ensure(phase.collectibles.every(item => item.label && /^assets\/images\/icons\/.+\.webp$/.test(item.spritePath)), tag + ": sprites existentes sem geração");
          ensure(phase.question.prompt && phase.question.options.length === 4 && new Set(phase.question.options).size === 4, tag + ": pergunta e quatro opções");
          ensure(Number.isInteger(phase.question.answer) && phase.question.answer >= 0 && phase.question.answer < 4 && phase.question.explanation, tag + ": resposta verificável");
          ensure(phase.question.prompt.length <= 90 && phase.question.options.every(option => option.length <= 50), tag + ": pergunta legível");
          ensure(/meaning|action|safe/.test(metadata.source), tag + ": origem curricular");
          const geometry = { width: phase.width, height: phase.height, start: phase.start, goal: phase.goal, checkpoint: phase.checkpoint, obstacles: phase.obstacles, collectibles: phase.collectibles.map(({ x, y, w, h }) => ({ x, y, w, h })) };
          if (!firstGeometry) firstGeometry = geometry;
          ensure(same(geometry, firstGeometry), tag + ": percurso comum determinístico");
          const supportKey = module.topic.term + "/" + phaseIndex;
          const instructions = support.get(supportKey) || new Set();
          instructions.add(phase.instruction);
          support.set(supportKey, instructions);
          catalog.phases++;
        }
      }
      ensure(catalog.phases === 90 && Object.keys(catalog.topics).length === 10 && Object.values(catalog.topics).every(count => count === 3), "Dez temas em três passagens");
      ensure([...support.values()].every(instructions => instructions.size === 3), "Apoio varia entre conhecer/praticar/revisar");

      // Run the actual engine with its RAF scheduler under deterministic time.
      // Keyboard events drive movement; neither player nor simulation state is assigned.
      const originalRAF = window.requestAnimationFrame;
      const originalCancel = window.cancelAnimationFrame;
      const frames = new Map();
      let frameId = 0;
      let time = 0;
      window.requestAnimationFrame = callback => { const id = ++frameId; frames.set(id, callback); return id; };
      window.cancelAnimationFrame = id => frames.delete(id);
      const canvas = document.createElement("canvas");
      canvas.style.cssText = "position:fixed;left:-10000px;width:640px;height:320px";
      document.body.append(canvas);
      const controls = document.createElement("div");
      document.body.append(controls);
      let engine = null;
      const simulation = { modules: 30, reachablePhases: 0, correctAnswers: 0, incorrectAnswers: 0, skippedPhases: 0, frames: 0, jumps: 0, completed: 0, disposed: 0 };
      const key = (code, down) => canvas.dispatchEvent(new KeyboardEvent(down ? "keydown" : "keyup", { code, key: code === "Space" ? " " : code === "Enter" ? "Enter" : code, bubbles: true, cancelable: true }));
      const step = (count = 1, elapsed = 1000 / 60) => {
        for (let index = 0; index < count; index++) {
          time += elapsed;
          const queued = [...frames.values()];
          frames.clear();
          queued.forEach(callback => callback(time));
          simulation.frames++;
        }
      };
      const overlaps = (a, b) => a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
      const play = phase => {
        const jumped = new Set();
        const collectedIds = phase.collectibles.map(item => item.id).sort();
        key("ArrowRight", true);
        let steps = 0;
        let last = engine.getSnapshot().player;
        const originX = last.x;
        while (engine.getSnapshot().player.x < phase.goal.x) {
          ensure(++steps < 1600, phase.id + ": percurso alcançável sem teleporte");
          const state = engine.getSnapshot();
          for (const [index, obstacle] of phase.obstacles.entries()) {
            if (!jumped.has(index) && state.player.x >= obstacle.x - 60 && state.player.x + state.player.w <= obstacle.x + 1 && state.player.y + state.player.h >= phase.height - .1) {
              key("Space", true); key("Space", false); jumped.add(index); simulation.jumps++;
            }
          }
          step();
          const next = engine.getSnapshot();
          ensure(next.activeLoop && !next.interaction, phase.id + ": simulação em execução");
          ensure(!phase.obstacles.some(obstacle => overlaps(next.player, obstacle)), phase.id + ": AABB impede atravessar plataformas");
          ensure(next.player.x >= 0 && next.player.x + next.player.w <= phase.width + .01 && next.player.y + next.player.h <= phase.height + .01, phase.id + ": limites do mundo");
          // Floating point RAF timestamps can accumulate two fixed steps after one idle frame.
          ensure(Math.abs(next.player.x - last.x) <= phase.speed / 30 + .05, phase.id + ": deslocamento limitado a dois passos fixos");
          ensure(next.player.x - originX <= phase.speed * steps / 60 + .05, phase.id + ": velocidade acumulada respeita 150px/s");
          last = next.player;
        }
        key("ArrowRight", false);
        ensure(jumped.size === phase.obstacles.length, phase.id + ": três saltos reais");
        ensure(same(engine.getSnapshot().extra.collected.slice().sort(), collectedIds), phase.id + ": coleta no percurso");
        ensure(same(engine.getSnapshot().checkpoint, phase.checkpoint), phase.id + ": checkpoint conquistado");
        key("Enter", true); key("Enter", false);
        ensure(engine.getSnapshot().interaction && !engine.getSnapshot().activeLoop, phase.id + ": pergunta no checkpoint suspende RAF");
      };
      const retry = phase => {
        key("ArrowRight", true);
        let steps = 0;
        while (engine.getSnapshot().player.x < phase.goal.x) { ensure(++steps < 120, "Checkpoint próximo do portal"); step(); }
        key("ArrowRight", false);
        key("Enter", true); key("Enter", false);
        ensure(Boolean(engine.getSnapshot().interaction), "Retentativa abre a pergunta");
      };
      try {
        for (const module of modules) {
          for (const skip of [false, true]) {
            const game = createWindowsGame(module);
            await game.ready;
            let completed = 0;
            engine = createEngine({ ...game, canvas, controls, onComplete() { completed++; } });
            await engine.ready;
            engine.start();
            for (const [phaseIndex, phase] of game.phases.entries()) {
              ensure(engine.getSnapshot().phaseIndex === phaseIndex && engine.getSnapshot().attempts === 0, phase.id + ": fase/tentativas reiniciadas");
              ensure(!completed, phase.id + ": sem concluir antes das três fases");
              play(phase);
              if (skip) {
                const wrong = (phase.question.answer + 1) % 4;
                for (let attempt = 1; attempt <= 3; attempt++) {
                  engine.interact("answer:" + wrong);
                  const state = engine.getSnapshot();
                  ensure(state.attempts === attempt && state.canSkip === (attempt === 3), phase.id + ": três erros por resultado");
                  ensure(same({ x: state.player.x, y: state.player.y }, phase.checkpoint), phase.id + ": erro retorna ao checkpoint");
                  ensure(state.extra.collected.length === 3 && !state.interaction, phase.id + ": pistas preservadas e pergunta fechada");
                  simulation.incorrectAnswers++;
                  if (attempt < 3) retry(phase);
                }
                engine.skip(); simulation.skippedPhases++;
              } else {
                if (phaseIndex === 0) {
                  const before = engine.getSnapshot().extra.selected;
                  key("ArrowRight", true); key("ArrowRight", false);
                  ensure(engine.getSnapshot().extra.selected !== before, phase.id + ": setas escolhem uma opção sem mover Byte");
                }
                let selections = 0;
                while (engine.getSnapshot().extra.selected !== phase.question.answer) {
                  ensure(++selections <= 4, "Todas as opções alcançáveis pelo teclado");
                  key("ArrowRight", true); key("ArrowRight", false);
                }
                key("Enter", true); key("Enter", false);
                simulation.correctAnswers++; simulation.reachablePhases++;
              }
              ensure(completed === (phaseIndex === 2 ? 1 : 0), phase.id + ": conclusão somente na terceira fase");
            }
            ensure(engine.getSnapshot().status === "complete" && !engine.getSnapshot().activeLoop, module.id + ": concluído sem RAF");
            engine.destroy();
            ensure(engine.getSnapshot().listenerCount === 0 && !engine.getSnapshot().activeLoop && frames.size === 0, module.id + ": descarte completo");
            simulation.completed++; simulation.disposed++;
            engine = null;
          }
        }
        const game = createWindowsGame(modules[0]);
        await game.ready;
        engine = createEngine({ ...game, phases: [game.phases[0]], canvas, controls });
        await engine.ready;
        engine.start();
        key("ArrowRight", true); step(150);
        ensure(Math.abs(engine.getSnapshot().player.x - 168) <= .01, "Sem salto, a primeira plataforma bloqueia Byte");
        step(1, 5000);
        ensure(Math.abs(engine.getSnapshot().player.x - 168) <= .01, "Frame longo não atravessa a plataforma");
        key("Space", true); key("Space", false); step(45);
        ensure(engine.getSnapshot().player.x > 200 && engine.getSnapshot().player.y < 288, "Salto ultrapassa a plataforma de verdade");
        key("ArrowRight", false);
        engine.destroy(); engine = null;
        ensure(frames.size === 0, "Sem callbacks RAF após último descarte");
      } finally {
        engine?.destroy();
        canvas.remove(); controls.remove();
        window.requestAnimationFrame = originalRAF;
        window.cancelAnimationFrame = originalCancel;
      }
      return { catalog, simulation };
    });
    report.catalog = result.catalog;
    report.simulation = result.simulation;
    assert.strictEqual(result.simulation.reachablePhases, 90);
    assert.strictEqual(result.simulation.incorrectAnswers, 270);
    assert.strictEqual(result.simulation.skippedPhases, 90);
    check("30 IDs, 90 fases, dez temas, três apoios e currículo alinhado");
    check("90 percursos físicos, saltos/AABB/frames longos, coleção, checkpoint e respostas pelo teclado");
    check("270 respostas incorretas, 90 saltos de fase, conclusão na terceira fase e descarte completo");
  } finally { await context.close(); }
}

async function integrationAndResume(browser) {
  const { context, page } = await session(browser, { holdSpeech: true });
  let earnedStorage;
  try {
    await openWindows(page);
    const phases = await getPhases(page);
    await start(page);
    for (const [phaseIndex, phase] of phases.entries()) {
      assert.strictEqual((await snapshot(page)).phaseIndex, phaseIndex);
      assert.strictEqual(await page.evaluate(() => Boolean(state.completed["windows-0"])), false, "Módulo espera três fases");
      await walkCourse(page, phase);
      assert.strictEqual(await page.locator("#canvas-game-question-prompt").innerText(), phase.question.prompt);
      assert.deepStrictEqual(await page.locator("[data-game-answer]").allTextContents(), phase.question.options.map((option, index) => String.fromCharCode(65 + index) + " · " + option));
      assert.strictEqual(await page.locator("#canvas-game-skip").isVisible(), false);
      if (phaseIndex === 0) {
        const selected = (await snapshot(page)).extra.selected;
        await page.keyboard.press("ArrowDown");
        assert.notStrictEqual((await snapshot(page)).extra.selected, selected, "Teclado escolhe a resposta");
        await page.evaluate(() => voiceController.configure({ mode: "manual" }));
        await page.locator("#canvas-game-listen").click();
        await page.waitForFunction(() => state.speaking);
        assert.strictEqual((await snapshot(page)).status, "paused");
        const cancellations = await page.evaluate(() => window.__windowsSpeech.cancels);
        await page.locator("#byte-game-canvas").focus();
        await page.keyboard.press("Escape");
        await page.waitForFunction(() => !state.speaking);
        assert.ok(await page.evaluate(() => window.__windowsSpeech.cancels) > cancellations);
        assert.strictEqual((await snapshot(page)).status, "paused");
        assert.strictEqual((await snapshot(page)).activeLoop, false);
        await page.evaluate(() => voiceController.configure({ mode: "off" }));
        await start(page);
      }
      const wrong = (phase.question.answer + 1) % 4;
      for (let attempt = 1; attempt <= 3; attempt++) {
        await page.locator('[data-game-answer="' + wrong + '"]').click();
        await page.waitForFunction(attempt => window.byteGameDiagnostics().snapshot.attempts === attempt, attempt);
        assert.strictEqual((await snapshot(page)).extra.collected.length, 3);
        assert.strictEqual((await snapshot(page)).canSkip, attempt === 3);
        assert.strictEqual(await page.locator("#canvas-game-skip").isVisible(), attempt === 3);
        if (phaseIndex === 0 && attempt === 1) {
          await page.locator("#canvas-game-pause").click();
          const saved = await snapshot(page);
          await page.locator("#canvas-game-exit").click();
          await disposed(page);
          earnedStorage = await page.evaluate(() => Object.fromEntries(["byte-module-progress", "byte-canvas-games-v1", "byte-active-module", "byte-completed"].map(key => [key, localStorage.getItem(key)])));
          await page.reload();
          assert.strictEqual(await page.locator(".session-return small").innerText(), "(Jogo)");
          await page.evaluate(() => resumeSession());
          await page.waitForFunction(() => window.byteGameDiagnostics().active && !window.byteGameDiagnostics().pending);
          const restored = await snapshot(page);
          assert.strictEqual(restored.status, "ready", "Retomada espera ação");
          assert.strictEqual(restored.phaseIndex, 0);
          assert.strictEqual(restored.attempts, 1);
          assert.deepStrictEqual(restored.extra.collected, saved.extra.collected);
          assert.deepStrictEqual(restored.checkpoint, saved.checkpoint);
          assert.deepStrictEqual(restored.player, saved.player);
          assert.strictEqual(await page.evaluate(() => state.finalTime), "00:37");
          await start(page);
        }
        if (attempt < 3) await returnToQuestion(page);
      }
      await page.locator("#canvas-game-skip").click();
      if (phaseIndex < 2) await page.waitForFunction(phaseIndex => window.byteGameDiagnostics().snapshot.phaseIndex === phaseIndex + 1, phaseIndex);
    }
    await page.waitForFunction(() => state.page === "complete");
    assert.strictEqual(await page.evaluate(() => Boolean(state.completed["windows-0"])), true);
    assert.strictEqual(await page.locator(".completion-time strong").innerText(), "00:37");
    await disposed(page);
    check("DOM: percurso real nas três fases, quatro respostas, três erros por fase e conclusão central");
    check("Pergunta pausa, voz manual/Escape, retomada de pistas/checkpoint/tentativas/tempo após reload");
    return earnedStorage;
  } finally { await context.close(); }
}

async function layoutsAndTouch(browser, storage) {
  for (const viewport of [{ width: 1280, height: 720 }, { width: 1024, height: 768 }, { width: 854, height: 480 }, { width: 320, height: 844 }, { width: 390, height: 844 }, { width: 768, height: 1024 }]) {
    const { context, page } = await session(browser, { viewport, hasTouch: true, reducedMotion: "reduce", storage });
    try {
      await page.evaluate(() => resumeSession());
      await page.waitForFunction(() => window.byteGameDiagnostics().active && !window.byteGameDiagnostics().pending);
      assert.strictEqual((await snapshot(page)).extra.collected.length, 3, "Layout restaura checkpoint conquistado no percurso real");
      await start(page);
      const before = (await snapshot(page)).player.x;
      const button = page.locator('[data-game-input="right"]');
      await button.scrollIntoViewIfNeeded();
      const target = await button.boundingBox();
      const cdp = await context.newCDPSession(page);
      await cdp.send("Input.dispatchTouchEvent", { type: "touchStart", touchPoints: [{ x: target.x + target.width / 2, y: target.y + target.height / 2 }] });
      await page.waitForTimeout(350);
      await cdp.send("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] });
      await cdp.detach();
      const after = (await snapshot(page)).player.x;
      assert.ok(after > before + 10 && after < before + 48, "Toque movimenta com velocidade reduzida");
      await page.waitForTimeout(200);
      assert.ok(Math.abs((await snapshot(page)).player.x - after) <= 1, "Soltar encerra movimento");
      await returnToQuestion(page);
      const layout = await page.evaluate(() => {
        const visible = element => element.getBoundingClientRect().width > 0;
        const box = element => { const r = element.getBoundingClientRect(); return { width: r.width, height: r.height, left: r.left, right: r.right, top: r.top, bottom: r.bottom }; };
        const root = document.documentElement;
        return {
          horizontalOverflow: Math.max(root.scrollWidth, document.body.scrollWidth) - innerWidth,
          verticalOverflow: Math.max(root.scrollHeight, document.body.scrollHeight) - innerHeight,
          controls: [...document.querySelectorAll("[data-game-answer],#canvas-game-exit,#canvas-game-pause,#canvas-game-listen")].filter(visible).map(element => ({ id: element.id || element.dataset.gameAnswer, ...box(element) })),
          internalScroll: [...document.querySelectorAll("#app *")].filter(element => /auto|scroll/.test(getComputedStyle(element).overflowY) && element.scrollHeight > element.clientHeight + 2).map(element => element.className)
        };
      });
      report.layouts.push({ ...viewport, ...layout });
      assert.ok(layout.horizontalOverflow <= 2, "Windows sem overflow horizontal");
      assert.strictEqual(await page.locator("[data-game-answer]:visible").count(), 4);
      for (const control of layout.controls) assert.ok(control.width >= 47.5 && control.height >= 47.5, "Alvo de resposta/controle 48px: " + control.id);
      if (viewport.width >= 854) {
        assert.ok(layout.verticalOverflow <= 2, "Pergunta desktop sem scroll: " + viewport.width + "×" + viewport.height);
        assert.deepStrictEqual(layout.internalScroll, [], "Sem scroll em painel interno");
        for (const control of layout.controls) assert.ok(control.top >= -1 && control.bottom <= viewport.height + 1, "Resposta/controle cabe na tela: " + control.id);
      }
      const phase = (await getPhases(page))[0];
      await page.locator('[data-game-answer="' + phase.question.answer + '"]').tap();
      await page.waitForFunction(() => window.byteGameDiagnostics().snapshot.phaseIndex === 1);
      assert.strictEqual(await page.evaluate(() => Boolean(state.completed["windows-0"])), false, "Resposta por toque avança uma fase");
      await page.locator("#canvas-game-exit").click();
      await disposed(page);
    } finally { await context.close(); }
  }
  check("Seis layouts de pergunta, toque real, movimento reduzido, alvos 48px e desktop sem scroll");
}

async function lateWindowsImport(browser) {
  const { context, page } = await session(browser);
  let release;
  const held = new Promise(resolve => { release = resolve; });
  await page.route("**/games/windows*.js", async route => { await held; await route.continue(); });
  try {
    const loaded = page.waitForResponse(response => /\/games\/windows11\.js(?:\?|$)/.test(response.url()));
    await page.evaluate(() => {
      openModule("windows", 0);
      const module = currentModule();
      state.lessonsCompleted = module.lessons.map((_, index) => index);
      state.questionsCompleted = module.questions.map((_, index) => index);
      state.foundWords = module.words.slice();
      go("game", { skipNarration: true });
    });
    await page.waitForFunction(() => window.byteGameDiagnostics().pending);
    await page.evaluate(() => go("home", { skipNarration: true }));
    release();
    await (await loaded).finished();
    await settle(page);
    await disposed(page);
    assert.strictEqual(await page.evaluate(() => state.page), "home");
    assert.strictEqual(await page.locator("#byte-game-canvas").count(), 0);
    check("Importação Windows atrasada, navegação rápida e descarte sem jogo fantasma");
  } finally { release(); await context.close(); }
}

async function main() {
  assert.ok(chromium, "Playwright obrigatório");
  const executablePath = [process.env.BYTE_BROWSER, "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe", "C:/Program Files/Microsoft/Edge/Application/msedge.exe"].filter(Boolean).find(file => fs.existsSync(file));
  const browser = await chromium.launch({ headless: true, ...(executablePath ? { executablePath } : {}) });
  try {
    await catalogAndPhysics(browser);
    const earnedStorage = await integrationAndResume(browser);
    await layoutsAndTouch(browser, earnedStorage);
    await lateWindowsImport(browser);
    for (const file of ["engine.js", "windows11.js", "windows-data.js"]) report.sizes[file] = fs.statSync(path.join(root, "games", file)).size;
    assert.ok(report.sizes["engine.js"] <= 15000, "Motor ≤15.000 bytes");
    assert.ok(report.sizes["windows11.js"] <= 25000, "Windows ≤25.000 bytes; dados registrados separadamente");
    assert.deepStrictEqual(report.pageErrors, []);
    assert.deepStrictEqual(report.consoleErrors, []);
    assert.deepStrictEqual(report.resourceFailures, []);
    check("Orçamentos de JS e ausência de erros de console/recursos");
    report.status = "passed";
    console.log("windows browser test: ok (30 módulos/90 fases, " + report.checks.length + " grupos, " + report.layouts.length + " layouts)");
  } finally { await browser.close(); }
}
main().catch(error => {
  report.status = "failed";
  report.error = String(error.stack || error);
  console.error(error);
  process.exitCode = 1;
}).finally(() => {
  fs.mkdirSync(path.join(root, "validation"), { recursive: true });
  fs.writeFileSync(path.join(root, "validation/games-windows-block2.json"), JSON.stringify(report, null, 2) + "\n");
});
