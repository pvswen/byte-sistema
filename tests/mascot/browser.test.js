"use strict";

const assert = require("assert");
const fs = require("fs");
const path = require("path");
const { pathToFileURL } = require("url");
let chromium;
for (const candidate of [process.env.BYTE_PLAYWRIGHT, "playwright", "C:/Users/Pedro/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright/index.js"].filter(Boolean)) {
  try { chromium = require(candidate).chromium; break; } catch (_) {}
}

async function main() {
  assert.ok(chromium, "Playwright obrigatório");
  const executablePath = [process.env.BYTE_BROWSER, "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe", "C:/Program Files/Microsoft/Edge/Application/msedge.exe"].filter(Boolean).find(file => fs.existsSync(file));
  const browser = await chromium.launch({ headless: true, ...(executablePath ? { executablePath } : {}) });
  try {
    const context = await browser.newContext({ viewport: { width: 1280, height: 720 } });
    await context.addInitScript(() => {
      localStorage.setItem("byte-intro-done", "1");
      localStorage.setItem("byte-tutorial-done", "1");
      localStorage.setItem("byte-level", "1");
      localStorage.setItem("byte-completed", JSON.stringify({ "computer-0": true }));
      localStorage.setItem("byte-voice-settings", JSON.stringify({ version: 1, mode: "off", volume: 0.75, rate: 1.08 }));
      window.byteTestUtterances = [];
      Object.defineProperty(window, "SpeechSynthesisUtterance", { configurable: true, value: function (text) { this.text = text; } });
      Object.defineProperty(window, "speechSynthesis", { configurable: true, value: {
        getVoices: () => [{ name: "Português local", voiceURI: "test-pt", lang: "pt-BR", localService: true, default: true }],
        speak: utterance => window.byteTestUtterances.push(utterance),
        cancel() {}, addEventListener() {}, removeEventListener() {}
      } });
    });
    await context.addInitScript(require("../helpers/module-stage-fixture"));
    const page = await context.newPage();
    const errors = [];
    page.on("pageerror", error => errors.push(String(error)));
    page.on("console", message => { if (message.type() === "error") errors.push(message.text()); });
    await page.goto(pathToFileURL(path.resolve(__dirname, "../../index.html")).href);
    const settle = () => page.evaluate(() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve))));
    const routes = ["welcome", "home", "profile", "tutorial", "modules", "lesson", "activity", "crossword", "complete", "settings", "adult"];
    for (const width of [1280, 390]) {
      await page.setViewportSize({ width, height: width === 1280 ? 720 : 844 });
      for (const route of routes) {
        await page.evaluate(destination => go(prepareModuleStage(destination), { skipNarration: true }), route);
        await settle();
        const mascot = page.locator(".mascot:visible").first();
        assert.ok(await mascot.count(), "Byte presente: " + route);
        const bounds = await mascot.boundingBox();
        assert.ok(bounds.width >= 48 && bounds.height >= 48, "Byte legível: " + route);
        assert.ok(Math.abs(bounds.width - bounds.height) <= 1, "Proporção quadrada do Byte: " + route);
        assert.ok(bounds.x >= 0 && bounds.x + bounds.width <= width + 1, "Byte dentro da tela: " + route);
        if (width >= 1200) assert.ok(bounds.y >= 0 && bounds.y + bounds.height <= 721, "Byte sem corte: " + route);
      }
    }
    await page.setViewportSize({ width: 1280, height: 720 });
    await page.evaluate(() => { go("home", { skipNarration: true }); voiceController.configure({ mode: "manual", volume: .75 }); });

    async function read(segments = 1, source = "manual") {
      const before = await page.evaluate(() => byteTestUtterances.length);
      const accepted = await page.evaluate(({ segments, source }) => voiceController.read({
        screenId: state.page, visitId: currentVoiceVisit, source, force: true,
        contentId: "mascot-test-" + Date.now(),
        segments: Array.from({ length: segments }, (_, index) => ({ id: "part-" + index, text: "Vamos aprender com calma." }))
      }), { segments, source });
      assert.strictEqual(accepted, true, "leitura aceita");
      await page.waitForFunction(index => byteTestUtterances.length > index, before);
      return before;
    }
    async function event(index, kind) {
      await page.evaluate(({ index, kind }) => byteTestUtterances[index]["on" + kind]({ error: "synthesis-failed" }), { index, kind });
    }
    async function face() {
      return page.locator(".mascot-button .mascot").first().evaluate(svg => {
        const mouth = getComputedStyle(svg.querySelector(".byte-mouth-speaking"));
        return {
          state: svg.closest("[data-byte-state]").dataset.byteState,
          open: mouth.display !== "none", animation: mouth.animationName, duration: mouth.animationDuration,
          eyes: getComputedStyle(svg.querySelector(".byte-eyes")).animationName,
          idle: getComputedStyle(svg.querySelector(".byte-character")).animationName,
          closed: getComputedStyle(svg.querySelector(".byte-mouth-closed")).display !== "none"
        };
      });
    }

    async function resting(label) {
      const value = await face();
      assert.strictEqual(value.open, false, label + ": boca fechada");
      assert.strictEqual(value.closed, true, label + ": sorriso visível");
    }

    assert.strictEqual((await face()).idle, "byte-idle", "movimento ocioso disponível");
    const idleBounds = await page.locator(".home-mascot").boundingBox();
    await page.locator(".home-mascot .byte-character").evaluate(el => {
      const animation = el.getAnimations().find(item => item.animationName === "byte-idle");
      if (animation) animation.currentTime = 11000;
    });
    await settle();
    assert.notStrictEqual(await page.locator(".home-mascot .byte-character").evaluate(el => getComputedStyle(el).transform), "matrix(1, 0, 0, 1, 0, 0)", "corpo se movimenta");
    assert.deepStrictEqual(await page.locator(".home-mascot").boundingBox(), idleBounds, "movimento não desloca controles");
    const first = await read(2);
    assert.strictEqual((await face()).state, "preparing");
    assert.strictEqual((await face()).idle, "none", "repouso interrompido ao preparar leitura");
    await resting("preparação sem áudio");
    await event(first, "start");
    assert.strictEqual((await face()).animation, "byte-talk");
    assert.strictEqual((await face()).open, true);
    const bounds = await page.locator(".home-mascot").boundingBox();
    const transform = () => page.locator(".mascot-button .byte-mouth-speaking").first().evaluate(el => getComputedStyle(el).transform);
    const frame = await transform();
    await page.waitForFunction(previous => getComputedStyle(document.querySelector(".mascot-button .byte-mouth-speaking")).transform !== previous, frame);
    assert.deepStrictEqual(await page.locator(".home-mascot").boundingBox(), bounds, "fala não desloca o layout");
    await event(first, "end");
    await page.waitForFunction(index => byteTestUtterances.length > index + 1, first);
    await resting("intervalo entre trechos");
    await event(first + 1, "start");
    for (const rate of [.85, 1.08, 1.3]) {
      await page.evaluate(rate => voiceController.configure({ rate }), rate);
      assert.strictEqual((await face()).duration, Math.round(Math.max(480, Math.min(900, 720 * 1.08 / rate))) / 1000 + "s");
    }
    await event(first + 1, "end");
    await resting("fim da leitura");

    let current = await read();
    await event(current, "start");
    await page.keyboard.press("Escape");
    await resting("Escape");
    await event(current, "start");
    await resting("evento antigo após cancelar");
    current = await read();
    await event(current, "start");
    await event(current, "error");
    await resting("erro de síntese");
    current = await read();
    await event(current, "start");
    await page.evaluate(() => go("profile", { skipNarration: true }));
    await event(current, "start");
    await event(current, "end");
    await resting("evento atrasado de outra tela");

    current = await read();
    await event(current, "start");
    await page.evaluate(() => voiceController.configure({ volume: 0 }));
    await resting("volume zero");
    await page.evaluate(() => { voiceController.stop(); voiceController.configure({ volume: .75, mode: "auto" }); });
    current = await read(1, "automatic");
    await event(current, "start");
    assert.strictEqual((await face()).open, true, "voz automática");
    await page.emulateMedia({ reducedMotion: "reduce" });
    await settle();
    await resting("movimento reduzido durante a fala");
    assert.strictEqual((await face()).eyes, "none");
    assert.strictEqual((await face()).idle, "none");
    await page.emulateMedia({ reducedMotion: "no-preference" });
    await page.evaluate(() => { document.body.dataset.calm = "1"; syncMascotPresentation(); });
    await resting("Super Tranquilo");
    assert.strictEqual((await face()).eyes, "none");
    await page.evaluate(() => { document.body.dataset.calm = "0"; voiceController.configure({ mode: "off" }); });
    await resting("voz desligada");

    await page.evaluate(() => go("home", { skipNarration: true }));
    const repeated = await page.evaluate(() => {
      mascotInteract();
      const timer = mascotJumpTimer;
      mascotInteract(); mascotInteract();
      return { oneTimer: timer === mascotJumpTimer, state: document.querySelector(".mascot-button").dataset.byteState };
    });
    assert.deepStrictEqual(repeated, { oneTimer: true, state: "interacting" }, "cliques não acumulam animações");
    await page.waitForFunction(() => !document.querySelector(".mascot-jumping"));
    await resting("fim do pulo");
    assert.strictEqual((await face()).idle, "byte-idle", "retoma repouso após interagir");
    await page.emulateMedia({ reducedMotion: "reduce" });
    await settle();
    assert.strictEqual((await face()).idle, "none", "repouso desativado por preferência do sistema");
    await page.emulateMedia({ reducedMotion: "no-preference" });
    await page.evaluate(() => { document.body.dataset.calm = "1"; syncMascotPresentation(); });
    assert.strictEqual((await face()).idle, "none", "repouso desativado no Super Tranquilo");
    await page.evaluate(() => { document.body.dataset.calm = "0"; syncMascotPresentation(); });
    await page.evaluate(() => { mascotInteract(); go("settings", { skipNarration: true }); setSettingsPanel("voice"); });
    assert.strictEqual(await page.evaluate(() => mascotJumpTimer), null, "navegação limpa o pulo");
    await page.evaluate(() => voiceController.configure({ mode: "manual" }));
    current = await read();
    await event(current, "start");
    const staticIcons = await page.locator(".byte-static").evaluateAll(icons => icons.every(icon => getComputedStyle(icon.querySelector(".byte-mouth-speaking")).display === "none" && getComputedStyle(icon.querySelector(".byte-eyes")).animationName === "none"));
    assert.strictEqual(staticIcons, true, "ícones de ajustes permanecem estáticos");
    await page.evaluate(() => voiceController.stop());
    await page.setViewportSize({ width: 390, height: 844 });
    await page.evaluate(() => go("home", { skipNarration: true }));
    current = await read();
    await event(current, "start");
    assert.strictEqual((await face()).animation, "byte-talk", "boca animada também no mobile");
    await event(current, "end");
    await resting("fim da leitura mobile");
    assert.deepStrictEqual(errors, [], "nenhum erro de console");
    console.log("OK: 22 telas, fala, intervalos, velocidade, cancelamento, falhas, navegação, movimento reduzido e cliques repetidos");
  } finally { await browser.close(); }
}
main().catch(error => { console.error("FAIL: " + error.stack); process.exitCode = 1; });
