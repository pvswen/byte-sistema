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
const report = { status: "running", checks: [], layouts: [], sizes: {}, pageErrors: [], consoleErrors: [], resourceFailures: [] };
const settle = page => page.evaluate(() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve))));
const diagnostics = page => page.evaluate(() => window.byteGameDiagnostics());
const snapshot = async page => (await diagnostics(page)).snapshot;
const screen = page => page.evaluate(() => state.page);
const check = label => report.checks.push(label);

async function newSession(browser, { viewport = { width: 1280, height: 720 }, hasTouch = false, unlocked = true, reducedMotion = "no-preference", holdSpeech = false } = {}) {
  const context = await browser.newContext({ viewport, hasTouch, reducedMotion });
  if (holdSpeech) await context.addInitScript(() => {
    // Keep the browser voice active until cancellation; the app controller stays real.
    let utterance = null;
    window.__byteTestSpeech = { speaks: 0, cancels: 0 };
    Object.defineProperty(window, "SpeechSynthesisUtterance", { configurable: true, value: class { constructor(text) { this.text = text; } } });
    Object.defineProperty(window, "speechSynthesis", { configurable: true, value: {
      getVoices() { return [{ name: "Português de teste", lang: "pt-BR", voiceURI: "byte-test-pt", localService: true, default: true }]; },
      speak(value) {
        utterance = value;
        window.__byteTestSpeech.speaks++;
        queueMicrotask(() => { if (utterance === value) value.onstart?.({}); });
      },
      cancel() { utterance = null; window.__byteTestSpeech.cancels++; }
    } });
  });
  await context.addInitScript(({ unlocked }) => {
    if (localStorage.getItem("byte-games-test-seeded")) return;
    localStorage.setItem("byte-games-test-seeded", "1");
    localStorage.setItem("byte-intro-done", "1");
    localStorage.setItem("byte-tutorial-done", "1");
    localStorage.setItem("byte-level", "1");
    localStorage.setItem("byte-completed", JSON.stringify(unlocked ? { "computer-0": true } : {}));
    localStorage.setItem("byte-voice-settings", JSON.stringify({ version: 1, mode: "off", language: "pt-BR", rate: 1.08, volume: .75 }));
  }, { unlocked });
  const page = await context.newPage();
  page.setDefaultTimeout(10000);
  page.on("pageerror", error => report.pageErrors.push(String(error.stack || error)));
  page.on("console", message => { if (message.type() === "error") report.consoleErrors.push(message.text()); });
  page.on("requestfailed", request => {
    const error = request.failure()?.errorText || "unknown";
    if (!error.includes("ERR_ABORTED")) report.resourceFailures.push({ url: request.url(), error });
  });
  await page.goto(baseURL, { waitUntil: "load" });
  await page.waitForFunction(() => typeof window.byteGameDiagnostics === "function");
  return { context, page };
}

// Exercise the app's real prerequisite gates; do not replace finishModule or the engine.
async function openGame(page, category = "powerpoint", index = 0, elapsedSeconds = 0) {
  await page.evaluate(({ category, index, elapsedSeconds }) => {
    openModule(category, index);
    const module = currentModule();
    state.lessonsCompleted = module.lessons.map((_, number) => number);
    state.questionsCompleted = module.questions.map((_, number) => number);
    go("crossword", { skipNarration: true });
    state.foundWords = module.words.slice();
    if (elapsedSeconds) state.crosswordStartedAt = Date.now() - elapsedSeconds * 1000;
    finishModule();
  }, { category, index, elapsedSeconds });
  assert.strictEqual(await screen(page), "game", "Caça-palavras concluído encaminha ao jogo");
  await page.waitForFunction(() => window.byteGameDiagnostics().active);
  await settle(page);
}

async function startGame(page) {
  await page.locator("#canvas-game-start").click();
  await page.waitForFunction(() => window.byteGameDiagnostics().snapshot?.status === "running");
  await page.locator("#byte-game-canvas").focus();
}

async function move(page, key = "ArrowRight", milliseconds = 250) {
  await page.locator("#byte-game-canvas").focus();
  await page.keyboard.down(key);
  await page.waitForTimeout(milliseconds);
  await page.keyboard.up(key);
  return snapshot(page);
}

async function assertDisposed(page) {
  await page.waitForFunction(() => !window.byteGameDiagnostics().active && !window.byteGameDiagnostics().pending);
  const value = await diagnostics(page);
  assert.ok(value.created === value.destroyed, "Toda instância criada foi descartada");
  if (value.created) {
    assert.strictEqual(value.lastDisposed?.activeLoop, false, "Nenhum RAF do jogo após a saída");
    assert.strictEqual(value.lastDisposed?.listenerCount, 0, "Listeners removidos após a saída");
  }
  await page.keyboard.press("ArrowRight");
  await page.keyboard.press("Enter");
  await page.waitForTimeout(100);
  assert.deepStrictEqual(await diagnostics(page), value, "Controles da tela anterior não reativam uma instância");
}

async function checkGatesAndLazyLoading(browser) {
  const { context, page } = await newSession(browser, { unlocked: false });
  const requests = [];
  page.on("request", request => { if (/\/games\//.test(request.url())) requests.push(request.url()); });
  try {
    assert.deepStrictEqual(await page.evaluate(() => performance.getEntriesByType("resource").filter(entry => /\/games\//.test(entry.name)).map(entry => entry.name)), [], "A página inicial não carrega os jogos");
    await page.evaluate(() => { openModule("powerpoint", 0); go("game", { skipNarration: true }); });
    assert.strictEqual(await page.evaluate(() => state.activeCategory), "computer", "Primeiro módulo continua obrigatório");
    assert.notStrictEqual(await screen(page), "game");
    assert.strictEqual(await page.locator(".macro-step-pill").count(), 3, "Computador conserva três etapas");
    await page.evaluate(() => {
      state.completed["computer-0"] = true;
      saveProgress();
      openModule("powerpoint", 0);
      go("game", { skipNarration: true });
    });
    assert.strictEqual(await screen(page), "lesson", "Jogo bloqueado antes das lições");
    await page.evaluate(() => {
      state.lessonsCompleted = currentModule().lessons.map((_, index) => index);
      go("game", { skipNarration: true });
    });
    assert.strictEqual(await screen(page), "activity", "Jogo bloqueado antes das perguntas");
    await page.evaluate(() => {
      state.questionsCompleted = currentModule().questions.map((_, index) => index);
      go("game", { skipNarration: true });
    });
    assert.strictEqual(await screen(page), "crossword", "Jogo bloqueado antes das cinco palavras");
    await page.evaluate(() => finishModule());
    assert.strictEqual(await screen(page), "crossword", "Conclusão também exige as palavras");
    assert.deepStrictEqual(requests, [], "Nenhum módulo de jogo carregado nas outras telas");
    assert.strictEqual((await diagnostics(page)).created, 0);
    await openGame(page);
    assert.ok(requests.length > 0, "Importação dinâmica somente ao abrir a tela");
    assert.strictEqual(await page.locator(".macro-step-pill").count(), 4, "Aplicativos recebem a quarta etapa");
    assert.strictEqual(await page.evaluate(() => Boolean(state.completed["powerpoint-0"])), false, "Caça-palavras não conclui o aplicativo antes do jogo");
    assert.strictEqual((await snapshot(page)).status, "ready", "Fase não começa automaticamente");
    assert.strictEqual((await snapshot(page)).activeLoop, false);
    await page.locator("#canvas-game-exit").click();
    await assertDisposed(page);
    for (const category of ["windows", "word", "excel"]) {
      await openGame(page, category);
      assert.strictEqual(await page.locator(".macro-step-pill").count(), 4);
      await page.locator("#canvas-game-exit").click();
      await assertDisposed(page);
    }
    await page.evaluate(() => {
      openModule("computer", 1);
      const module = currentModule();
      state.lessonsCompleted = module.lessons.map((_, index) => index);
      state.questionsCompleted = module.questions.map((_, index) => index);
      go("crossword", { skipNarration: true });
      state.foundWords = module.words.slice();
      finishModule();
    });
    assert.strictEqual(await screen(page), "complete", "Computador conclui pelo fluxo original");
    assert.strictEqual(await page.evaluate(() => Boolean(state.completed["computer-1"])), true);
    check("Gates, primeiro módulo, quatro áreas, computador e importação tardia");
  } finally { await context.close(); }
}

async function checkInputPauseResumeAndCompletion(browser) {
  const { context, page } = await newSession(browser, { holdSpeech: true });
  try {
    await openGame(page, "powerpoint", 0, 83);
    const crosswordTime = await page.evaluate(() => state.finalTime);
    assert.strictEqual(crosswordTime, "01:23", "Tempo do caça-palavras capturado antes do jogo");
    assert.deepStrictEqual(await page.evaluate(() => {
      const progress = JSON.parse(localStorage.getItem("byte-module-progress"))["powerpoint-0"];
      return [progress.canvasStageVersion, progress.finalTime];
    }), [1, crosswordTime], "Tempo persiste junto à versão da etapa Canvas");
    const canvas = page.locator("#byte-game-canvas");
    assert.strictEqual(await canvas.getAttribute("role"), "img");
    assert.strictEqual(await canvas.getAttribute("tabindex"), "0");
    assert.ok((await canvas.getAttribute("aria-label") || "").length > 20, "Canvas com descrição contextual");
    assert.strictEqual(await page.locator("#canvas-game-status").getAttribute("aria-live"), "polite");
    assert.strictEqual(await page.locator("#canvas-game-skip").isVisible(), false, "Pular só após três resultados incorretos");
    await page.locator("#canvas-game-listen").click();
    assert.strictEqual(await page.evaluate(() => voiceController.getSnapshot().preferences?.mode || state.voiceMode), "off", "Ouvir respeita voz desligada");
    await startGame(page);
    let previous = await snapshot(page);
    let current = await move(page);
    assert.ok(current.player.x > previous.player.x + 5, "Seta movimenta o personagem");
    previous = current;
    current = await move(page, "a");
    assert.ok(current.player.x < previous.player.x - 5, "WASD usa a mesma entrada");
    await page.keyboard.press("p");
    await page.waitForFunction(() => window.byteGameDiagnostics().snapshot.status === "paused");
    previous = await snapshot(page);
    await move(page, "ArrowRight", 300);
    assert.deepStrictEqual((await snapshot(page)).player, previous.player, "Pausa preserva a posição");
    assert.strictEqual((await snapshot(page)).activeLoop, false);
    await startGame(page);
    await page.locator("#canvas-game-pause").click();
    assert.strictEqual((await snapshot(page)).status, "paused");
    await startGame(page);
    await page.keyboard.press("Escape");
    await page.waitForFunction(() => window.byteGameDiagnostics().snapshot.status === "paused");
    await page.evaluate(() => voiceController.configure({ mode: "manual" }));
    await page.locator("#canvas-game-listen").click();
    await page.waitForFunction(() => state.speaking && voiceController.getSnapshot().status === "speaking");
    const voicePaused = await snapshot(page);
    const cancellations = await page.evaluate(() => window.__byteTestSpeech.cancels);
    assert.strictEqual(voicePaused.status, "paused", "Ouvir manual conserva a pausa");
    assert.strictEqual(voicePaused.activeLoop, false);
    await canvas.focus();
    await page.keyboard.press("Escape");
    await page.waitForFunction(() => !state.speaking && voiceController.getSnapshot().status === "idle");
    assert.ok(await page.evaluate(() => window.__byteTestSpeech.cancels) > cancellations, "Escape alcança cancelSpeech do controlador real");
    assert.strictEqual((await snapshot(page)).status, "paused", "Escape consumido pela voz não retoma o jogo");
    assert.strictEqual((await snapshot(page)).activeLoop, false, "Cancelamento da fala não inicia RAF");
    await page.waitForTimeout(150);
    assert.deepStrictEqual((await snapshot(page)).player, voicePaused.player);
    await page.evaluate(() => voiceController.configure({ mode: "off" }));
    check("Escape cancela voz manual sem retomar jogo ou iniciar RAF");
    await startGame(page);

    // Chromium has no stable visibility override in every supported Edge build.
    const cdp = await context.newCDPSession(page);
    let nativeVisibility = true;
    try { await cdp.send("Emulation.setPageVisibilityOverride", { visibilityState: "hidden" }); }
    catch (_) {
      nativeVisibility = false;
      await page.evaluate(() => {
        Object.defineProperty(document, "hidden", { configurable: true, value: true });
        document.dispatchEvent(new Event("visibilitychange"));
      });
    }
    await page.waitForFunction(() => window.byteGameDiagnostics().snapshot.status === "paused");
    assert.strictEqual((await snapshot(page)).activeLoop, false, "Aba oculta pausa e suspende o loop");
    if (nativeVisibility) await cdp.send("Emulation.setPageVisibilityOverride", { visibilityState: "visible" });
    else await page.evaluate(() => { delete document.hidden; document.dispatchEvent(new Event("visibilitychange")); });
    await cdp.detach();
    assert.strictEqual((await snapshot(page)).status, "paused", "Voltar à aba não reinicia sozinho");
    check("Entrada teclado, pausa explícita e automática (" + (nativeVisibility ? "CDP" : "evento visibilitychange controlado") + ")");

    await startGame(page);
    await move(page, "ArrowRight", 350);
    await page.locator("#canvas-game-pause").click();
    const saved = await snapshot(page);
    await page.locator("#canvas-game-exit").click();
    await assertDisposed(page);
    assert.strictEqual(await page.locator(".session-return small").innerText(), "(Jogo)", "Retomar fora da tela identifica a etapa Jogo");
    await page.reload();
    assert.strictEqual(await page.locator(".session-return small").innerText(), "(Jogo)", "Etapa Jogo persiste na navegação após recarregar");
    await page.evaluate(() => resumeSession());
    assert.strictEqual(await screen(page), "game", "Retomada mantém a etapa de jogo");
    await page.waitForFunction(() => window.byteGameDiagnostics().active);
    const restored = await snapshot(page);
    assert.ok(Math.abs(restored.player.x - saved.player.x) <= 1 && Math.abs(restored.player.y - saved.player.y) <= 1, "Checkpoint/posição preservado ao recarregar");
    assert.strictEqual(restored.phaseIndex, saved.phaseIndex);
    assert.ok(["ready", "paused"].includes(restored.status), "Retomada espera ação do participante");
    assert.strictEqual(await page.evaluate(() => state.finalTime), crosswordTime, "Retomada restaura o tempo do caça-palavras");
    check("Persistência, tempo e rótulo Jogo na retomada sem iniciar automaticamente");

    await startGame(page);
    await page.locator("#byte-game-canvas").focus();
    for (let attempt = 1; attempt <= 3; attempt++) {
      await page.keyboard.press("Enter");
      await page.waitForFunction(attempt => window.byteGameDiagnostics().snapshot.attempts === attempt, attempt);
      assert.strictEqual((await snapshot(page)).canSkip, attempt >= 3);
      assert.strictEqual(await page.locator("#canvas-game-skip").isVisible(), attempt >= 3);
    }
    assert.ok((await page.locator("#canvas-game-status").innerText()).trim().length > 8, "Erro possui orientação textual");
    await page.locator("#canvas-game-skip").click();
    if (await screen(page) === "game") await page.locator("#canvas-game-start").click();
    await page.waitForFunction(() => state.page === "complete");
    assert.strictEqual(await page.evaluate(() => Boolean(state.completed["powerpoint-0"])), true, "Pular usa a conclusão central do módulo");
    assert.strictEqual(await page.locator(".completion-time strong").innerText(), crosswordTime, "Conclusão conserva o tempo do caça-palavras após recarregar");
    await assertDisposed(page);
    check("Três tentativas por ação, ajuda textual, pular e conclusão central");

    await openGame(page, "powerpoint", 1);
    await startGame(page);
    await page.keyboard.down("ArrowRight");
    try { await page.waitForFunction(() => window.byteGameDiagnostics().snapshot.player.x >= 550, null, { timeout: 9000 }); }
    finally { await page.keyboard.up("ArrowRight"); }
    await page.keyboard.press("Space");
    await page.waitForFunction(() => state.page === "complete");
    const result = await diagnostics(page);
    assert.strictEqual(result.lastCompleted?.status, "complete", "Motor confirmou a fase");
    assert.strictEqual(result.lastCompleted?.activeLoop, false, "Fase concluída não mantém RAF");
    assert.strictEqual(await page.evaluate(() => Boolean(state.completed["powerpoint-1"])), true, "Última fase usa finishModule automaticamente");
    await assertDisposed(page);
    check("Objetivo pelo teclado, confirmação, ausência de loop após sucesso");
  } finally { await context.close(); }
}

async function checkLateImport(browser) {
  const { context, page } = await newSession(browser);
  let release;
  const pending = new Promise(resolve => { release = resolve; });
  await page.route("**/games/*.js", async route => { await pending; await route.continue(); });
  try {
    const loaded = page.waitForResponse(response => /\/games\/engine\.js(?:\?|$)/.test(response.url()));
    await page.evaluate(() => {
      openModule("powerpoint", 0);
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
    await assertDisposed(page);
    assert.strictEqual(await screen(page), "home", "Carregamento atrasado não altera a navegação");
    assert.strictEqual(await page.locator("#byte-game-canvas").count(), 0);
    check("Importação atrasada invalidada após navegar rapidamente");
  } finally { release(); await context.close(); }
}

async function checkLayoutsTouchAndComfort(browser) {
  for (const viewport of [{ width: 1280, height: 720 }, { width: 1024, height: 768 }, { width: 854, height: 480 }, { width: 320, height: 844 }, { width: 390, height: 844 }, { width: 768, height: 1024 }]) {
    const { context, page } = await newSession(browser, { viewport, hasTouch: true, reducedMotion: "reduce" });
    try {
      await openGame(page);
      const layout = await page.evaluate(() => {
        const controls = [...document.querySelectorAll("#canvas-game-start,#canvas-game-pause,#canvas-game-listen,#canvas-game-exit,[data-game-input]")].filter(element => element.getBoundingClientRect().width);
        const root = document.documentElement;
        return {
          horizontalOverflow: Math.max(root.scrollWidth, document.body.scrollWidth) - innerWidth,
          verticalOverflow: Math.max(root.scrollHeight, document.body.scrollHeight) - innerHeight,
          canvas: (() => { const box = document.querySelector("#byte-game-canvas").getBoundingClientRect(); return { left: box.left, right: box.right, top: box.top, bottom: box.bottom }; })(),
          controls: controls.map(element => { const box = element.getBoundingClientRect(); return { id: element.id || element.dataset.gameInput, width: box.width, height: box.height, left: box.left, right: box.right, top: box.top, bottom: box.bottom }; }),
          internalScroll: [...document.querySelectorAll("#app *")].filter(element => /auto|scroll/.test(getComputedStyle(element).overflowY) && element.scrollHeight > element.clientHeight + 2).map(element => element.className)
        };
      });
      report.layouts.push({ ...viewport, ...layout });
      assert.ok(layout.horizontalOverflow <= 2, "Sem rolagem horizontal em " + viewport.width);
      assert.ok(layout.canvas.left >= -1 && layout.canvas.right <= viewport.width + 1);
      assert.ok(layout.canvas.bottom > layout.canvas.top && layout.controls.length >= 8, "Canvas e controles disponíveis");
      for (const control of layout.controls) assert.ok(control.width >= 47.5 && control.height >= 47.5, "Alvo 48px: " + control.id + " em " + viewport.width);
      if (viewport.width >= 854) {
        assert.ok(layout.verticalOverflow <= 2, "Sem rolagem de página em " + viewport.width + "×" + viewport.height);
        assert.deepStrictEqual(layout.internalScroll, [], "Sem rolagem de painel interno");
        assert.ok(layout.canvas.bottom <= viewport.height + 1, "Canvas inteiro na tela");
        for (const control of layout.controls) assert.ok(control.top >= -1 && control.bottom <= viewport.height + 1, "Controle visível: " + control.id);
      }
      await startGame(page);
      const before = await snapshot(page);
      const right = page.locator('[data-game-input="right"]');
      await right.scrollIntoViewIfNeeded();
      const target = await right.boundingBox();
      const cdp = await context.newCDPSession(page);
      await cdp.send("Input.dispatchTouchEvent", { type: "touchStart", touchPoints: [{ x: target.x + target.width / 2, y: target.y + target.height / 2 }] });
      try { await page.waitForTimeout(300); }
      finally {
        await cdp.send("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] });
        await cdp.detach();
      }
      const after = await snapshot(page);
      assert.ok(after.player.x > before.player.x + 5, "Botão de toque movimenta em " + viewport.width);
      const still = after.player.x;
      await page.waitForTimeout(200);
      assert.ok(Math.abs((await snapshot(page)).player.x - still) <= 1, "Soltar botão encerra o movimento");
      assert.ok(after.player.x - before.player.x < 50, "Movimento reduzido diminui a velocidade");
      await page.locator("#canvas-game-pause").click();
      const statusText = await page.locator("#canvas-game-status").innerText();
      await page.waitForTimeout(250);
      assert.strictEqual(await page.locator("#canvas-game-status").innerText(), statusText, "Região live não recebe atualizações por frame");
      await page.evaluate(() => applySuperCalmMode());
      await page.waitForFunction(() => document.body.dataset.calm === "1");
      assert.strictEqual(await screen(page), "settings", "Atalho de conforto abre as configurações atuais");
      await assertDisposed(page);
      await page.evaluate(() => resumeSession());
      await page.waitForFunction(() => window.byteGameDiagnostics().active);
      assert.ok(["ready", "paused"].includes((await snapshot(page)).status), "Conforto não inicia o jogo sozinho");
      await page.locator("#canvas-game-exit").click();
      await assertDisposed(page);
    } finally { await context.close(); }
  }
  check("Seis layouts, controles de toque, movimento reduzido e Super Tranquilo");
}

async function main() {
  assert.ok(chromium, "Playwright obrigatório");
  const executablePath = [process.env.BYTE_BROWSER, "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe", "C:/Program Files/Microsoft/Edge/Application/msedge.exe"].filter(Boolean).find(file => fs.existsSync(file));
  const browser = await chromium.launch({ headless: true, ...(executablePath ? { executablePath } : {}) });
  try {
    await checkGatesAndLazyLoading(browser);
    await checkInputPauseResumeAndCompletion(browser);
    await checkLateImport(browser);
    await checkLayoutsTouchAndComfort(browser);
    const gameFiles = fs.readdirSync(path.join(root, "games")).filter(name => name.endsWith(".js"));
    for (const name of gameFiles) {
      const bytes = fs.statSync(path.join(root, "games", name)).size;
      report.sizes[name] = bytes;
      if (!name.endsWith("-data.js")) assert.ok(bytes <= (name === "engine.js" ? 15000 : 25000), "Orçamento sem minificação: " + name + " (" + bytes + " bytes)");
    }
    assert.ok(Object.hasOwn(report.sizes, "engine.js"), "Motor existe");
    assert.deepStrictEqual(report.pageErrors, [], "Sem erros JavaScript");
    assert.deepStrictEqual(report.consoleErrors, [], "Sem erros de console");
    assert.deepStrictEqual(report.resourceFailures, [], "Recursos carregados");
    check("Motor ≤15KB, prova ≤25KB, console e recursos sem erros");
    report.status = "passed";
    console.log("games browser test: ok (" + report.checks.length + " grupos, " + report.layouts.length + " layouts)");
  } finally { await browser.close(); }
}

main().catch(error => {
  report.status = "failed";
  report.error = String(error.stack || error);
  console.error(error);
  process.exitCode = 1;
}).finally(() => {
  fs.mkdirSync(path.join(root, "validation"), { recursive: true });
  fs.writeFileSync(path.join(root, "validation/games-block1.json"), JSON.stringify(report, null, 2) + "\n");
});
