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
const cellId = ([x, y]) => String.fromCharCode(65 + x) + (y + 1);
const keyNames = { left: "ArrowLeft", right: "ArrowRight", up: "ArrowUp", down: "ArrowDown", action: "Space", confirm: "Enter", undo: "z" };
const directions = [["up", 0, -1], ["right", 1, 0], ["down", 0, 1], ["left", -1, 0]];

// Independent search produces a route; only real game input executes it.
function solve(phase, extra = null) {
  const grid = phase.grid;
  const start = { cursor: [...(extra?.cursor || grid.cursor)], crates: (extra?.crates || grid.crates).map(item => ({ ...item })) };
  const same = (a, b) => a[0] === b[0] && a[1] === b[1];
  const free = ([x, y]) => x >= 0 && y >= 0 && x < grid.cols && y < grid.rows && !grid.walls.some(wall => same(wall, [x, y]));
  const stateKey = state => state.cursor.join(",") + "|" + state.crates.map(item => item.id + ":" + item.x + "," + item.y).sort().join("|");
  function search(initial, goal, push) {
    const nodes = [{ state: initial, previous: -1, action: null }];
    const seen = new Set([stateKey(initial)]);
    for (let index = 0; index < nodes.length; index++) {
      const node = nodes[index];
      if (goal(node.state)) {
        const actions = [];
        let cursor = index;
        while (nodes[cursor].previous >= 0) { actions.push(nodes[cursor].action); cursor = nodes[cursor].previous; }
        return { actions: actions.reverse(), state: node.state };
      }
      for (const [action, dx, dy] of directions) {
        const next = [node.state.cursor[0] + dx, node.state.cursor[1] + dy];
        if (!free(next)) continue;
        const crates = node.state.crates.map(item => ({ ...item }));
        const crate = crates.find(item => item.x === next[0] && item.y === next[1]);
        if (crate) {
          const beyond = [next[0] + dx, next[1] + dy];
          if (!push || !free(beyond) || crates.some(item => item.x === beyond[0] && item.y === beyond[1])) continue;
          crate.x = beyond[0]; crate.y = beyond[1];
        }
        const state = { cursor: next, crates };
        const key = stateKey(state);
        if (seen.has(key)) continue;
        seen.add(key); nodes.push({ state, previous: index, action });
        assert.ok(nodes.length < 200000, "Busca finita do puzzle");
      }
    }
    throw new Error(phase.id + ": objetivo sem percurso");
  }
  if (phase.objective.placements) return search(start, state => phase.objective.placements.every(target => state.crates.some(item => item.id === target.id && item.x === target.x && item.y === target.y && item.value === target.value)), true).actions;
  let current = start;
  const actions = [];
  for (const target of phase.objective.targets) {
    if (extra?.marks?.includes(cellId(target))) continue;
    const route = search(current, state => same(state.cursor, target), false);
    actions.push(...route.actions, "action"); current = route.state;
  }
  return actions;
}

async function session(browser, { viewport = { width: 1280, height: 720 }, hasTouch = false, reducedMotion = "no-preference", storage = null, holdSpeech = false } = {}) {
  const context = await browser.newContext({ viewport, hasTouch, reducedMotion });
  await context.addInitScript(({ storage, holdSpeech }) => {
    if (holdSpeech) {
      let current = null;
      window.__excelSpeech = { texts: [], cancels: 0, finish() { const value = current; current = null; value?.onend?.({}); } };
      Object.defineProperty(window, "SpeechSynthesisUtterance", { configurable: true, value: class { constructor(text) { this.text = text; } } });
      Object.defineProperty(window, "speechSynthesis", { configurable: true, value: {
        getVoices() { return [{ name: "Português de teste", lang: "pt-BR", voiceURI: "excel-test", localService: true }]; },
        speak(value) { current = value; window.__excelSpeech.texts.push(value.text); queueMicrotask(() => { if (current === value) value.onstart?.({}); }); },
        cancel() { current = null; window.__excelSpeech.cancels++; }
      } });
    }
    if (localStorage.getItem("excel-test-seeded")) return;
    localStorage.setItem("excel-test-seeded", "1");
    localStorage.setItem("byte-intro-done", "1"); localStorage.setItem("byte-tutorial-done", "1"); localStorage.setItem("byte-level", "1");
    localStorage.setItem("byte-completed", JSON.stringify({ "computer-0": true }));
    localStorage.setItem("byte-voice-settings", JSON.stringify({ version: 1, mode: "off", language: "pt-BR", rate: 1.08, volume: .75 }));
    for (const [key, value] of Object.entries(storage || {})) localStorage.setItem(key, value);
  }, { storage, holdSpeech });
  const page = await context.newPage(); page.setDefaultTimeout(10000);
  page.on("pageerror", error => report.pageErrors.push(String(error.stack || error)));
  page.on("console", message => { if (message.type() === "error") report.consoleErrors.push(message.text()); });
  page.on("requestfailed", request => { const error = request.failure()?.errorText || "unknown"; if (!error.includes("ERR_ABORTED")) report.resourceFailures.push({ url: request.url(), error }); });
  await page.goto(baseURL, { waitUntil: "load" });
  return { context, page };
}

async function phases(page, index = 9) {
  return page.evaluate(async index => {
    const { createExcelPhases } = await import("/games/excel-data.js");
    return createExcelPhases(categories.find(category => category.key === "excel").modules[index]);
  }, index);
}
async function openExcel(page, index = 9) {
  await page.evaluate(index => {
    openModule("excel", index); const module = currentModule();
    state.lessonsCompleted = module.lessons.map((_, i) => i); state.questionsCompleted = module.questions.map((_, i) => i);
    go("crossword", { skipNarration: true }); state.foundWords = module.words.slice(); state.crosswordStartedAt = Date.now() - 37000; finishModule();
  }, index);
  await page.waitForFunction(() => state.page === "game" && window.byteGameDiagnostics().active && !window.byteGameDiagnostics().pending);
  assert.strictEqual((await snapshot(page)).status, "ready");
}
async function start(page) {
  await page.locator("#canvas-game-start").click(); await page.waitForFunction(() => window.byteGameDiagnostics().snapshot?.status === "running");
  await page.locator("#byte-game-canvas").focus();
}
async function input(page, action, touch = false) {
  if (touch) await page.locator(action === "undo" ? "#canvas-game-undo" : '[data-game-input="' + action + '"]').tap();
  else { await page.locator("#byte-game-canvas").focus(); await page.keyboard.press(keyNames[action]); }
}
async function disposed(page) {
  await page.waitForFunction(() => !window.byteGameDiagnostics().active && !window.byteGameDiagnostics().pending);
  const value = await diagnostics(page);
  assert.strictEqual(value.created, value.destroyed);
  if (value.created) { assert.strictEqual(value.lastDisposed.activeLoop, false); assert.strictEqual(value.lastDisposed.listenerCount, 0); }
  await page.keyboard.press("ArrowRight"); await page.keyboard.press("z"); await page.waitForTimeout(100);
  assert.deepStrictEqual(await diagnostics(page), value, "Grade antiga não recebe comandos após sair");
}

async function catalogAndSimulation(browser) {
  const { context, page } = await session(browser, { reducedMotion: "reduce" });
  try {
    const cases = await page.evaluate(async () => {
      const { createExcelPhases } = await import("/games/excel-data.js");
      return categories.find(category => category.key === "excel").modules.map(module => ({ module: { id: module.id, name: module.topic.name, term: module.topic.term }, phases: createExcelPhases(module) }));
    });
    assert.strictEqual(cases.length, 30);
    const routes = Object.fromEntries(cases.flatMap(entry => entry.phases.map(phase => [phase.id, solve(phase)])));
    const result = await page.evaluate(async ({ cases, routes }) => {
      const [{ createEngine }, { createExcelGame }] = await Promise.all([import("/games/engine.js"), import("/games/excel365.js")]);
      const ensure = (value, message) => { if (!value) throw new Error(message); };
      const copy = extra => ({ cursor: [...extra.cursor], crates: extra.crates.map(item => ({ ...item })).sort((a, b) => a.id.localeCompare(b.id)), marks: [...extra.marks].sort(), opened: extra.opened, observed: extra.observed });
      const equal = (a, b) => JSON.stringify(copy(a)) === JSON.stringify(copy(b));
      const cell = ([x, y]) => String.fromCharCode(65 + x) + (y + 1);
      const catalog = { modules: 30, phases: 0, topics: {}, sums: 0, rows: 0, columns: 0 };
      const simulation = { solved: 0, undone: 0, replayed: 0, wrong: 0, skipped: 0, completed: 0, disposed: 0, unlimitedUndo: 0 };
      const support = new Map();
      for (const [index, entry] of cases.entries()) {
        ensure(entry.module.id === "excel-" + index && entry.phases.length === 3, "Excel IDs/três fases");
        catalog.topics[entry.module.term] = (catalog.topics[entry.module.term] || 0) + 1;
        for (const [phaseIndex, phase] of entry.phases.entries()) {
          ensure(phase.context.moduleId === entry.module.id && phase.context.topic === entry.module.name && phase.context.topicTerm === entry.module.term && phase.context.stageIndex === Math.floor(index / 10) && phase.context.phaseIndex === phaseIndex, "Tema/passagem/fase correta");
          ensure(phase.title.includes(entry.module.name) && phase.title.includes((phaseIndex + 1) + "/3") && phase.instruction.split(/[.!?]+/).filter(part => part.trim()).length <= 2, "Título e orientação em duas frases");
          ensure(phase.grid.cols === 6 && phase.grid.rows === 4 && new Set(phase.grid.cells.map(item => cell([item.x, item.y]))).size === phase.grid.cells.length, "Grade/células únicas");
          ensure(phase.objective.targets.every(target => !phase.grid.walls.some(wall => wall[0] === target[0] && wall[1] === target[1])), "Alvos acessíveis");
          if (phase.objective.kind === "row") { ensure(new Set(phase.objective.targets.map(target => target[1])).size === 1 && phase.objective.targets.length === 3, "Linha horizontal e três células indicadas"); catalog.rows++; }
          if (phase.objective.kind === "column") { ensure(new Set(phase.objective.targets.map(target => target[0])).size === 1 && phase.objective.targets.length === 3, "Coluna vertical e três células indicadas"); catalog.columns++; }
          if (phase.objective.kind === "sum") {
            const total = phase.objective.operands.reduce((sum, value) => sum + value, 0);
            ensure(phase.objective.operands.length === 2 && phase.objective.operands.every(Number.isInteger), "Dois operandos reais");
            ensure(phase.objective.placements[0].value === total && phase.grid.crates.find(item => item.id === phase.objective.placements[0].id).value === total, "Resultado numérico da soma");
            ensure(phase.grid.cells.filter(item => typeof item.value === "number").map(item => item.value).join(",") === phase.objective.operands.join(","), "Células mostram os mesmos operandos");
            ensure(phase.grid.crates.some(item => item.value !== total), "Alternativa diferente do total"); catalog.sums++;
          }
          const key = entry.module.term + "/" + phaseIndex; const cues = support.get(key) || new Set(); cues.add(phase.supportCue); support.set(key, cues);
          catalog.phases++;
        }
      }
      ensure(catalog.phases === 90 && Object.keys(catalog.topics).length === 10 && Object.values(catalog.topics).every(count => count === 3), "Dez temas em três passagens");
      const canvas = document.createElement("canvas"); canvas.style.cssText = "position:fixed;left:-10000px;width:640px;height:320px"; document.body.append(canvas);
      const controls = document.createElement("div"); document.body.append(controls);
      let engine = null;
      const codes = { left: "ArrowLeft", right: "ArrowRight", up: "ArrowUp", down: "ArrowDown", action: "Space", confirm: "Enter" };
      const key = (action, repeat = false) => {
        const code = codes[action];
        canvas.dispatchEvent(new KeyboardEvent("keydown", { code, key: code === "Space" ? " " : code, repeat, bubbles: true, cancelable: true }));
        if (!repeat) canvas.dispatchEvent(new KeyboardEvent("keyup", { code, key: code === "Space" ? " " : code, bubbles: true }));
      };
      const solved = phase => {
        const extra = engine.getSnapshot().extra;
        if (phase.objective.placements) return phase.objective.placements.every(target => extra.crates.some(item => item.id === target.id && item.x === target.x && item.y === target.y && item.value === target.value));
        return phase.objective.targets.every(target => extra.marks.includes(cell(target))) && (phase.objective.kind !== "open" || extra.opened) && (phase.objective.kind !== "observe" || extra.observed);
      };
      try {
        for (const [moduleIndex, entry] of cases.entries()) {
          for (const skip of [false, true]) {
            const module = categories.find(category => category.key === "excel").modules[moduleIndex];
            const game = createExcelGame(module); await game.ready;
            let completed = 0;
            engine = createEngine({ ...game, canvas, controls, onComplete() { completed++; } }); await engine.ready; engine.start();
            for (const [phaseIndex, phase] of entry.phases.entries()) {
              const initial = engine.getSnapshot();
              ensure(initial.phaseIndex === phaseIndex && initial.attempts === 0 && initial.interaction.kind === "grid" && !initial.activeLoop, "Grade discreta sem RAF");
              ensure(initial.extra.supportCue === phase.supportCue && !initial.extra.canUndo && initial.extra.history.length === 0, "Apoio e histórico inicial");
              if (skip) {
                for (let attempt = 1; attempt <= 3; attempt++) {
                  key("confirm"); const failed = engine.getSnapshot();
                  ensure(failed.attempts === attempt && failed.canSkip === (attempt === 3) && equal(failed.extra, initial.extra), "Erro conta tentativa e preserva grade");
                  ensure(failed.interaction.kind === "grid" && !failed.activeLoop, "Erro preserva controle discreto"); simulation.wrong++;
                }
                engine.skip(); simulation.skipped++;
              } else {
                if (moduleIndex === 0 && phaseIndex === 0) {
                  for (let index = 0; index < 200; index++) { key("right"); key("left"); }
                  ensure(engine.getSnapshot().extra.history.length === 400, "Mais de 400 passos sem limite de histórico");
                  for (let index = 400; index > 0; index--) { engine.interact("undo"); ensure(engine.getSnapshot().extra.history.length === index - 1, "Undo remove exatamente um passo"); }
                  ensure(equal(engine.getSnapshot().extra, initial.extra) && !engine.getSnapshot().extra.canUndo, "Undo ilimitado retorna ao início"); simulation.unlimitedUndo = 400;
                  key("right"); const once = engine.getSnapshot(); key("right", true);
                  ensure(equal(engine.getSnapshot().extra, once.extra), "Autorrepetição não duplica passo discreto"); engine.interact("undo");
                }
                for (const action of routes[phase.id]) key(action);
                ensure(solved(phase) && !completed && engine.getSnapshot().attempts === 0, "Ações reais solucionam a fase sem concluir módulo");
                simulation.solved++;
                let undone = 0;
                while (engine.getSnapshot().extra.canUndo) { engine.interact("undo"); ensure(++undone < 1000, "Histórico finito"); simulation.undone++; }
                ensure(equal(engine.getSnapshot().extra, initial.extra) && engine.getSnapshot().attempts === 0, "Undo restaura valores/cursor/flags");
                key("confirm");
                ensure(engine.getSnapshot().attempts === 1 && equal(engine.getSnapshot().extra, initial.extra), "Erro após undo não altera grade");
                key("right"); engine.interact("undo");
                ensure(engine.getSnapshot().attempts === 1, "Undo não apaga tentativa incorreta");
                for (const action of routes[phase.id]) key(action);
                ensure(solved(phase), "Replay após undo alcança mesmo objetivo"); simulation.replayed++;
                key("confirm");
              }
              ensure(completed === (phaseIndex === 2 ? 1 : 0), "Conclusão somente após três fases");
            }
            ensure(engine.getSnapshot().status === "complete" && !engine.getSnapshot().activeLoop, "Concluído sem loop");
            engine.destroy(); ensure(!engine.getSnapshot().listenerCount && !engine.getSnapshot().activeLoop, "Descarte remove listeners/RAF"); engine = null;
            simulation.completed++; simulation.disposed++;
          }
        }
        const game = createExcelGame(categories.find(category => category.key === "excel").modules[9]); await game.ready;
        const invalid = { cursor: [0, 3], crates: game.phases[0].grid.crates.map(item => ({ ...item, value: 999 })), marks: [], history: [] };
        engine = createEngine({ ...game, canvas, controls, saved: { extra: invalid } }); await engine.ready;
        ensure(engine.getSnapshot().extra.crates.every(item => item.value !== 999), "Número adulterado no progresso é rejeitado"); engine.destroy(); engine = null;
      } finally { engine?.destroy(); canvas.remove(); controls.remove(); }
      return { catalog, simulation };
    }, { cases, routes });
    report.catalog = result.catalog; report.simulation = result.simulation;
    assert.strictEqual(result.simulation.solved, 90); assert.strictEqual(result.simulation.wrong, 270); assert.strictEqual(result.simulation.skipped, 90);
    check("30 IDs/90 fases: células, linhas, colunas, dados, números e somas corretas");
    check("90 soluções/replays, 400 undos contínuos, erros preservam grade e três fases concluem");
  } finally { await context.close(); }
}

async function integrationAndResume(browser) {
  const { context, page } = await session(browser, { holdSpeech: true });
  let earnedStorage;
  try {
    await openExcel(page); const data = await phases(page);
    assert.strictEqual(await page.evaluate(() => window.__excelSpeech.texts.length), 0, "Voz desligada não narra");
    await start(page);
    for (const [phaseIndex, phase] of data.entries()) {
      assert.strictEqual((await snapshot(page)).phaseIndex, phaseIndex);
      assert.strictEqual(await page.evaluate(() => Boolean(state.completed["excel-9"])), false);
      const actions = solve(phase, (await snapshot(page)).extra);
      for (const [index, action] of actions.entries()) {
        await input(page, action);
        if (phaseIndex === 0 && index === 2) {
          await page.locator("#canvas-game-pause").click(); const saved = await snapshot(page);
          assert.ok(saved.extra.history.length >= 3 && saved.extra.canUndo);
          await page.evaluate(() => voiceController.configure({ mode: "manual" }));
          await page.locator("#canvas-game-listen").click(); await page.waitForFunction(() => state.speaking);
          assert.ok(await page.evaluate(cue => voicePageContent("game").text.includes(cue), phase.supportCue), "Ouvir inclui apoio curricular");
          await page.locator("#byte-game-canvas").focus(); await page.keyboard.press("Escape"); await page.waitForFunction(() => !state.speaking);
          assert.strictEqual((await snapshot(page)).status, "paused"); assert.strictEqual((await snapshot(page)).activeLoop, false);
          await page.evaluate(() => voiceController.configure({ mode: "off" }));
          await page.locator("#canvas-game-exit").click(); await disposed(page);
          earnedStorage = await page.evaluate(() => Object.fromEntries(["byte-module-progress", "byte-canvas-games-v1", "byte-active-module", "byte-completed"].map(key => [key, localStorage.getItem(key)])));
          await page.reload(); assert.strictEqual(await page.locator(".session-return small").innerText(), "(Jogo)");
          await page.evaluate(() => resumeSession()); await page.waitForFunction(() => window.byteGameDiagnostics().active && !window.byteGameDiagnostics().pending);
          const restored = await snapshot(page);
          assert.strictEqual(restored.status, "ready"); assert.deepStrictEqual(restored.extra.cursor, saved.extra.cursor); assert.deepStrictEqual(restored.extra.crates, saved.extra.crates);
          assert.deepStrictEqual(restored.extra.history, saved.extra.history); assert.deepStrictEqual(restored.checkpoint, saved.checkpoint);
          assert.strictEqual(await page.evaluate(() => state.finalTime), "00:37");
          await start(page); await input(page, "undo");
          assert.strictEqual((await snapshot(page)).extra.history.length, saved.extra.history.length - 1, "Z desfaz histórico restaurado");
          await input(page, action); assert.deepStrictEqual((await snapshot(page)).extra.crates, saved.extra.crates, "Replay refaz empurrão desfeito");
          await page.evaluate(() => voiceController.configure({ mode: "automatic" }));
          await page.evaluate(() => go("home", { skipNarration: true })); await disposed(page);
          await page.evaluate(() => resumeSession()); await page.waitForFunction(() => state.speaking && window.byteGameDiagnostics().active);
          assert.strictEqual(await page.evaluate(() => voiceController.getSnapshot().request.source), "automatic");
          assert.strictEqual((await snapshot(page)).status, "ready"); assert.strictEqual((await snapshot(page)).activeLoop, false, "Voz automática não inicia o jogo");
          await page.keyboard.press("Escape"); await page.waitForFunction(() => !state.speaking);
          await page.evaluate(() => voiceController.configure({ mode: "off" })); await start(page);
        }
      }
      assert.strictEqual((await snapshot(page)).extra.history.length >= actions.length, true);
      assert.ok(await page.locator("#canvas-game-help").innerText());
      await input(page, "confirm");
      if (phaseIndex < 2) await page.waitForFunction(phaseIndex => window.byteGameDiagnostics().snapshot.phaseIndex === phaseIndex + 1, phaseIndex);
    }
    await page.waitForFunction(() => state.page === "complete");
    assert.strictEqual(await page.evaluate(() => Boolean(state.completed["excel-9"])), true);
    assert.strictEqual(await page.locator(".completion-time strong").innerText(), "00:37"); await disposed(page);
    check("DOM: três somas por teclado, histórico/valores/checkpoint/tempo retomados e Undo/Z real");
    check("Voz desligada/manual/automática, apoio curricular e Escape preservam pausa");
    return earnedStorage;
  } finally { await context.close(); }
}

async function layoutsAndTouch(browser, storage) {
  for (const viewport of [{ width: 1280, height: 720 }, { width: 1024, height: 768 }, { width: 854, height: 480 }, { width: 320, height: 844 }, { width: 390, height: 844 }, { width: 768, height: 1024 }]) {
    const { context, page } = await session(browser, { viewport, hasTouch: true, reducedMotion: "reduce", storage });
    try {
      await page.evaluate(() => resumeSession()); await page.waitForFunction(() => window.byteGameDiagnostics().active && !window.byteGameDiagnostics().pending);
      assert.ok((await snapshot(page)).extra.canUndo, "Layout restaura histórico conquistado pela UI");
      const layout = await page.evaluate(() => {
        const root = document.documentElement;
        const controls = [...document.querySelectorAll("#canvas-game-start,#canvas-game-pause,#canvas-game-listen,#canvas-game-exit,#canvas-game-undo,[data-game-input]")].filter(element => element.getBoundingClientRect().width > 0).map(element => {
          const box = element.getBoundingClientRect(); return { id: element.id || element.dataset.gameInput, width: box.width, height: box.height, top: box.top, bottom: box.bottom };
        });
        return { horizontalOverflow: Math.max(root.scrollWidth, document.body.scrollWidth) - innerWidth, verticalOverflow: Math.max(root.scrollHeight, document.body.scrollHeight) - innerHeight, controls,
          canvasLabel: document.querySelector("#byte-game-canvas").getAttribute("aria-label"),
          internalScroll: [...document.querySelectorAll("#app *")].filter(element => /auto|scroll/.test(getComputedStyle(element).overflowY) && element.scrollHeight > element.clientHeight + 2).map(element => element.className) };
      });
      report.layouts.push({ ...viewport, ...layout });
      assert.ok(layout.horizontalOverflow <= 2 && layout.canvasLabel.length > 30);
      for (const control of layout.controls) assert.ok(control.width >= 47.5 && control.height >= 47.5, "Controle 48px: " + control.id);
      if (viewport.width >= 854) {
        assert.ok(layout.verticalOverflow <= 2, "Grade sem scroll em " + viewport.width + "×" + viewport.height); assert.deepStrictEqual(layout.internalScroll, []);
        for (const control of layout.controls) assert.ok(control.top >= -1 && control.bottom <= viewport.height + 1, "Controle visível: " + control.id);
      }
      await start(page);
      const saved = await snapshot(page); await input(page, "undo", true);
      assert.strictEqual((await snapshot(page)).extra.history.length, saved.extra.history.length - 1, "Toque em Desfazer remove um passo");
      const phase = (await phases(page))[0];
      for (const action of solve(phase, (await snapshot(page)).extra)) await input(page, action, true);
      await input(page, "confirm", true);
      await page.waitForFunction(() => window.byteGameDiagnostics().snapshot.phaseIndex === 1);
      assert.strictEqual(await page.evaluate(() => Boolean(state.completed["excel-9"])), false);
      assert.strictEqual((await snapshot(page)).activeLoop, false, "Grid reduzido não anima continuamente");
      await page.evaluate(() => applySuperCalmMode()); await page.waitForFunction(() => document.body.dataset.calm === "1");
      await page.evaluate(() => cancelSpeech("test-calm")); await disposed(page);
      await page.evaluate(() => resumeSession()); await page.waitForFunction(() => window.byteGameDiagnostics().active && !window.byteGameDiagnostics().pending);
      assert.strictEqual((await snapshot(page)).status, "ready"); assert.strictEqual((await snapshot(page)).activeLoop, false);
      await page.locator("#canvas-game-exit").click(); await disposed(page);
    } finally { await context.close(); }
  }
  check("Seis layouts de grade, controles 48px/Undo por toque, sem scroll desktop e Super Tranquilo");
}

async function lateImport(browser) {
  const { context, page } = await session(browser);
  let release; const held = new Promise(resolve => { release = resolve; });
  await page.route("**/games/excel*.js", async route => { await held; await route.continue(); });
  try {
    const loaded = page.waitForResponse(response => /\/games\/excel365\.js(?:\?|$)/.test(response.url()));
    await page.evaluate(() => { openModule("excel", 0); const module = currentModule(); state.lessonsCompleted = module.lessons.map((_, index) => index); state.questionsCompleted = module.questions.map((_, index) => index); state.foundWords = module.words.slice(); go("game", { skipNarration: true }); });
    await page.waitForFunction(() => window.byteGameDiagnostics().pending); await page.evaluate(() => go("home", { skipNarration: true })); release();
    await (await loaded).finished(); await settle(page); await disposed(page);
    assert.strictEqual(await page.evaluate(() => state.page), "home"); assert.strictEqual(await page.locator("#byte-game-canvas").count(), 0);
    check("Importação Excel atrasada e saída removem grade/listeners sem reentrada fantasma");
  } finally { release(); await context.close(); }
}
async function main() {
  assert.ok(chromium, "Playwright obrigatório");
  const executablePath = [process.env.BYTE_BROWSER, "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe", "C:/Program Files/Microsoft/Edge/Application/msedge.exe"].filter(Boolean).find(file => fs.existsSync(file));
  const browser = await chromium.launch({ headless: true, ...(executablePath ? { executablePath } : {}) });
  try {
    await catalogAndSimulation(browser); const earnedStorage = await integrationAndResume(browser);
    await layoutsAndTouch(browser, earnedStorage); await lateImport(browser);
    for (const file of ["engine.js", "excel365.js", "excel-data.js"]) report.sizes[file] = fs.statSync(path.join(root, "games", file)).size;
    assert.ok(report.sizes["engine.js"] <= 15000 && report.sizes["excel365.js"] <= 25000, "Orçamentos; dados separados");
    assert.deepStrictEqual(report.pageErrors, []); assert.deepStrictEqual(report.consoleErrors, []); assert.deepStrictEqual(report.resourceFailures, []);
    check("Motor ≤15.000 bytes/Excel ≤25.000 bytes e zero erros");
    report.status = "passed"; console.log("excel browser test: ok (30 módulos/90 fases, " + report.checks.length + " grupos, " + report.layouts.length + " layouts)");
  } finally { await browser.close(); }
}
main().catch(error => { report.status = "failed"; report.error = String(error.stack || error); console.error(error); process.exitCode = 1; }).finally(() => {
  fs.mkdirSync(path.join(root, "validation"), { recursive: true }); fs.writeFileSync(path.join(root, "validation/games-excel-block4.json"), JSON.stringify(report, null, 2) + "\n");
});
