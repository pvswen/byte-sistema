"use strict";

const assert = require("assert");
const fs = require("fs");
const path = require("path");
const crypto = require("crypto");
const { pathToFileURL } = require("url");
const root = path.resolve(__dirname, "../..");
const baseline = require("../helpers/catalog-baseline.json");
let chromium;
for (const candidate of [process.env.BYTE_PLAYWRIGHT, "playwright", "C:/Users/Pedro/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright/index.js"].filter(Boolean)) {
  try { chromium = require(candidate).chromium; break; } catch (_) {}
}

function files(directory) {
  return fs.readdirSync(directory, { withFileTypes: true }).flatMap(entry => entry.name === ".git" ? [] : entry.isDirectory() ? files(path.join(directory, entry.name)) : [path.join(directory, entry.name)]);
}

async function main() {
  assert.ok(chromium, "Playwright obrigatório");
  assert.deepStrictEqual(files(root).filter(file => /\.svg$/i.test(file)), [], "Nenhum SVG deve permanecer no projeto");
  const executablePath = [process.env.BYTE_BROWSER, "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe", "C:/Program Files/Microsoft/Edge/Application/msedge.exe"].filter(Boolean).find(file => fs.existsSync(file));
  const browser = await chromium.launch({ headless: true, ...(executablePath ? { executablePath } : {}) });
  const report = { status: "running", routes: [], contrast: [], errors: [] };
  try {
    const context = await browser.newContext({ viewport: { width: 1366, height: 768 }, reducedMotion: "reduce" });
    await context.addInitScript(() => {
      localStorage.setItem("byte-intro-done", "1");
      localStorage.setItem("byte-tutorial-done", "1");
      localStorage.setItem("byte-level", "1");
      localStorage.setItem("byte-completed", JSON.stringify({ "computer-0": true }));
      localStorage.setItem("byte-voice-settings", JSON.stringify({ version: 1, mode: "off", rate: 1.08, volume: .75 }));
    });
    await context.addInitScript(require("../helpers/module-stage-fixture"));
    const page = await context.newPage();
    page.on("pageerror", error => report.errors.push(String(error)));
    page.on("console", message => { if (message.type() === "error") report.errors.push(message.text()); });
    page.on("requestfailed", request => { if (!request.failure().errorText.includes("ERR_ABORTED")) report.errors.push(request.url() + ": " + request.failure().errorText); });
    await page.goto(pathToFileURL(path.join(root, "index.html")).href);

    const catalog = await page.evaluate(() => categories.map(category => ({ key: category.key, modules: category.modules.map(module => ({
      id: module.id, title: module.title,
      topic: (({ name, term, meaning, action, example, safe }) => ({ name, term, meaning, action, example, safe }))(module.topic),
      lessons: module.lessons.map(({ title, text }) => ({ title, text })),
      questions: module.questions.map(({ text, options, answer, hint, topicName }) => ({ text, options, answer, hint, topicName })),
      words: module.words, gameType: module.game?.data?.type
    })) })));
    assert.strictEqual(catalog.reduce((sum, category) => sum + category.modules.length, 0), 131, "131 módulos preservados");
    for (const category of catalog) for (const module of category.modules) {
      const expected = baseline.categories.find(item => item.key === category.key).modules.find(item => item.id === module.id);
      assert.ok(expected, "Módulo esperado: " + module.id);
      assert.strictEqual(crypto.createHash("sha256").update(JSON.stringify(module)).digest("hex"), expected.hash, "Conteúdo pedagógico preservado: " + module.id);
      assert.strictEqual(module.lessons.length, 3);
      assert.strictEqual(module.questions.length, 16);
      assert.strictEqual(module.words.length, 5);
      for (const question of module.questions) {
        assert.strictEqual(new Set(question.options).size, 4);
        assert.ok(question.options.includes(question.answer));
      }
    }
    assert.strictEqual(crypto.createHash("sha256").update(JSON.stringify(catalog)).digest("hex"), baseline.hash, "Ordem e conteúdo do catálogo preservados");

    const routes = ["welcome", "home", "profile", "tutorial", "modules", "lesson", "activity", "game", "crossword", "complete", "settings", "adult"];
    for (const width of [1366, 390]) {
      await page.setViewportSize({ width, height: width === 1366 ? 768 : 844 });
      for (const route of routes) {
        await page.evaluate(destination => go(prepareModuleStage(destination), { skipNarration: true }), route);
        const result = await page.evaluate(async () => {
          await Promise.all(Array.from(document.images).map(image => image.decode().catch(() => {})));
          const visible = element => { const box = element.getBoundingClientRect(); return box.width > 0 && box.height > 0 && getComputedStyle(element).visibility !== "hidden"; };
          const images = Array.from(document.images);
          return {
            svg: document.querySelectorAll("svg, img[src$='.svg'], use").length,
            broken: images.filter(image => !image.naturalWidth).map(image => image.getAttribute("src")),
            missingAlt: images.filter(image => !(image.getAttribute("alt") || "").trim()).map(image => image.getAttribute("src")),
            primary: Array.from(document.querySelectorAll("main button.primary, main a.primary")).filter(visible).map(button => button.textContent.trim()),
            removedMenu: Boolean(document.querySelector(".progress-powers-col, .power-card, .progress-view-toggle")),
            mascot: Boolean(document.querySelector("img.mascot")),
            grid: state.page === "crossword" ? document.querySelectorAll(".puzzle-cell").length : null
          };
        });
        assert.strictEqual(result.svg, 0, "Nenhum SVG no DOM: " + route);
        assert.deepStrictEqual(result.broken, [], "Imagens carregadas: " + route);
        assert.deepStrictEqual(result.missingAlt, [], "Imagens com texto alternativo: " + route);
        assert.ok(result.primary.length <= 1, "Uma ação primária por estado: " + route + ": " + result.primary.join(" / "));
        if (route === "home") assert.strictEqual(result.primary.length, 1, "Início tem continuidade clara");
        assert.strictEqual(result.removedMenu, false, "Menu removido: " + route);
        assert.ok(result.mascot, "Mascote raster presente: " + route);
        if (result.grid !== null) assert.strictEqual(result.grid, 100, "Grade 10×10 preservada");
        report.routes.push({ width, route, primary: result.primary.length });
      }
    }

    await page.setViewportSize({ width: 1366, height: 768 });
    // Every authored game variant must load its artwork in both start and end states.
    const games = await page.evaluate(() => categories.flatMap(category => category.modules.map((module, index) => ({ category: category.key, index }))));
    for (const entry of games) {
      for (const solved of [false, true]) {
        const outcome = await page.evaluate(async ({ entry, solved }) => {
          openModule(entry.category, entry.index);
          state.gameSolved = solved;
          go(prepareModuleStage("game"), { skipNarration: true });
          await Promise.all(Array.from(document.images).map(image => image.decode().catch(() => {})));
          return {
            images: Array.from(document.images).filter(image => !image.naturalWidth).map(image => image.src),
            primary: document.querySelectorAll("main button.primary").length,
            arena: Boolean(document.querySelector(".game-arena-stage"))
          };
        }, { entry, solved });
        assert.deepStrictEqual(outcome.images, [], "Recursos do jogo " + entry.category + ":" + entry.index);
        assert.ok(outcome.primary <= 1, "Uma ação primária no jogo " + entry.category + ":" + entry.index);
        assert.ok(outcome.arena, "Arena preservada em todos os módulos");
      }
    }
    report.gameStates = games.length * 2;
    await page.evaluate(() => go("settings", { skipNarration: true }));
    await page.locator("#settings-tab-visual").focus();
    await page.keyboard.press("ArrowRight");
    assert.strictEqual(await page.locator("#settings-tab-sound").getAttribute("aria-selected"), "true", "Seta direita seleciona próxima aba");
    assert.ok(await page.locator("#settings-tab-sound").evaluate(element => element === document.activeElement), "Foco acompanha a aba");
    await page.keyboard.press("End");
    assert.strictEqual(await page.locator("#settings-tab-voice").getAttribute("aria-selected"), "true");
    await page.keyboard.press("Home");
    assert.strictEqual(await page.locator("#settings-tab-visual").getAttribute("aria-selected"), "true");

    for (const calm of [false, true]) {
      const pairs = await page.evaluate(isCalm => {
        document.body.dataset.calm = isCalm ? "1" : "0";
        const color = token => {
          const probe = document.createElement("span"); probe.style.color = "var(" + token + ")"; document.body.append(probe);
          const canvas = document.createElement("canvas"); canvas.width = canvas.height = 1; const ctx = canvas.getContext("2d");
          ctx.fillStyle = getComputedStyle(probe).color; ctx.fillRect(0, 0, 1, 1); probe.remove();
          return Array.from(ctx.getImageData(0, 0, 1, 1).data).slice(0, 3);
        };
        const luminance = rgb => rgb.map(v => v / 255).map(v => v <= .04045 ? v / 12.92 : Math.pow((v + .055) / 1.055, 2.4)).reduce((sum, v, i) => sum + v * [.2126, .7152, .0722][i], 0);
        return [["--ink", "--bg"], ["--ink-2", "--surface"], ["--on-primary", "--primary"], ["--ok", "--ok-soft"], ["--retry-ink", "--retry-soft"], ["--color-error", "--color-error-soft"]].map(([fg, bg]) => {
          const a = luminance(color(fg)), b = luminance(color(bg)); return { fg, bg, ratio: (Math.max(a, b) + .05) / (Math.min(a, b) + .05) };
        });
      }, calm);
      for (const pair of pairs) assert.ok(pair.ratio >= 4.5, "Contraste " + pair.fg + "/" + pair.bg + " calmo=" + calm + ": " + pair.ratio.toFixed(2));
      report.contrast.push({ calm, pairs });
    }
    assert.deepStrictEqual(report.errors, [], "Sem erros de execução, console ou recurso");
    report.status = "passed";
    console.log("redesign browser test: ok (131 módulos íntegros, 24 telas raster, ações primárias, contraste e abas por teclado)");
  } catch (error) { report.status = "failed"; report.failure = String(error.stack || error); throw error; }
  finally { await browser.close(); fs.writeFileSync(path.join(root, "validation/remodelagem-report.json"), JSON.stringify(report, null, 2) + "\n"); }
}
main().catch(error => { console.error(error); process.exitCode = 1; });
