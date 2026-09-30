"use strict";

const assert = require("assert");
const fs = require("fs");
const path = require("path");

let chromium = null;
for (const candidate of [
  process.env.BYTE_PLAYWRIGHT,
  "playwright",
  "C:/Users/Pedro/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright/index.js"
].filter(Boolean)) {
  try {
    chromium = require(candidate).chromium;
    if (chromium) break;
  } catch (error) {}
}

const validationDirectory = path.resolve(__dirname, "..", "..", "validation");
const report = {
  status: "running",
  validationDate: "2026-09-29",
  viewports: [],
  fillChecks: [],
  dynamicChecks: [],
  pageErrors: [],
  consoleErrors: [],
  resourceFailures: []
};
const viewports = [
  { width: 1024, height: 768 },
  { width: 1280, height: 720 },
  { width: 1366, height: 768 },
  { width: 1440, height: 900 },
  { width: 1920, height: 960 },
  { width: 1920, height: 1080 }
];
const routes = ["welcome", "home", "profile", "tutorial", "modules", "lesson", "activity", "game", "crossword", "settings", "adult", "complete"];

async function settle(page) {
  await page.evaluate(() => new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve))));
}

async function openRoute(page, name) {
  await page.evaluate((destination) => {
    if (destination === "lesson") openModule("computer", 0);
    if (destination === "activity") { state.questionsCompleted = []; state.questionIndex = 0; }
    go(prepareModuleStage(destination), { skipNarration: true });
  }, name);
  await settle(page);
  assert.strictEqual(await page.evaluate(() => state.page), name, "Rota desktop inacessível: " + name);
}

async function geometry(page, label, checkImages) {
  await settle(page);
  const metrics = await page.evaluate(async ({ verifyImages }) => {
    const visible = (element) => {
      const style = getComputedStyle(element);
      const rect = element.getBoundingClientRect();
      return style.display !== "none" && style.visibility !== "hidden" && Number(style.opacity) !== 0 && rect.width > 0 && rect.height > 0;
    };
    let brokenImages = [];
    if (verifyImages) {
      const images = Array.from(document.images).filter((image) => visible(image) && image.getAttribute("src"));
      await Promise.all(images.map((image) => image.decode().catch(() => {})));
      brokenImages = images.filter((image) => image.naturalWidth === 0).map((image) => image.getAttribute("src"));
    }
    const controls = Array.from(document.querySelectorAll("button, a[href], input, select, [tabindex]:not([tabindex='-1'])"))
      .filter((element) => visible(element) && !element.matches(".skip-link:not(:focus)") && getComputedStyle(element).position !== "fixed");
    const outside = controls.map((element) => {
      const rect = element.getBoundingClientRect();
      return {
        label: (element.innerText || element.getAttribute("aria-label") || element.tagName).trim().replace(/\s+/g, " ").slice(0, 42),
        left: Math.round(rect.left),
        top: Math.round(rect.top),
        right: Math.round(rect.right),
        bottom: Math.round(rect.bottom)
      };
    }).filter((rect) => rect.left < -1 || rect.top < -1 || rect.right > innerWidth + 1 || rect.bottom > innerHeight + 1);
    const blocked = controls.filter((element) => {
      const rect = element.getBoundingClientRect();
      const x = Math.max(0, Math.min(innerWidth - 1, rect.left + rect.width / 2));
      const y = Math.max(0, Math.min(innerHeight - 1, rect.top + rect.height / 2));
      const hit = document.elementFromPoint(x, y);
      return hit && hit !== element && !element.contains(hit);
    }).map((element) => (element.innerText || element.getAttribute("aria-label") || element.tagName).trim().replace(/\s+/g, " ").slice(0, 42));
    const innerScrollers = Array.from(document.querySelectorAll("main *")).filter((element) => {
      if (!visible(element)) return false;
      const style = getComputedStyle(element);
      return (/auto|scroll/.test(style.overflowX) && element.scrollWidth > element.clientWidth + 2) ||
        (/auto|scroll/.test(style.overflowY) && element.scrollHeight > element.clientHeight + 2);
    }).map((element) => element.tagName.toLowerCase() + "." + String(element.className).trim().replace(/\s+/g, "."));
    const root = document.documentElement;
    return {
      route: state.page,
      scrollX: Math.round(window.scrollX),
      scrollY: Math.round(window.scrollY),
      documentOverflowX: Math.max(root.scrollWidth, document.body.scrollWidth) - innerWidth,
      documentOverflowY: Math.max(root.scrollHeight, document.body.scrollHeight) - innerHeight,
      outside,
      blocked,
      innerScrollers,
      brokenImages,
      visibleControls: controls.length
    };
  }, { verifyImages: Boolean(checkImages) });
  assert.ok(metrics.documentOverflowX <= 2, label + ": rolagem horizontal de " + metrics.documentOverflowX + "px");
  assert.ok(metrics.documentOverflowY <= 2, label + ": rolagem vertical de " + metrics.documentOverflowY + "px");
  assert.ok(Math.abs(metrics.scrollX) <= 2, label + ": viewport deslocado " + metrics.scrollX + "px no eixo X");
  assert.ok(Math.abs(metrics.scrollY) <= 2, label + ": viewport deslocado " + metrics.scrollY + "px no eixo Y");
  assert.deepStrictEqual(metrics.outside, [], label + ": controles fora do viewport");
  assert.deepStrictEqual(metrics.blocked, [], label + ": controles encobertos");
  assert.deepStrictEqual(metrics.innerScrollers, [], label + ": rolagem interna encontrada");
  assert.deepStrictEqual(metrics.brokenImages, [], label + ": imagens quebradas");
  return metrics;
}

async function fillGeometry(page, route, label) {
  const result = await page.evaluate((currentRoute) => {
    const rect = (selector) => {
      const element = document.querySelector(selector);
      if (!element) return null;
      const box = element.getBoundingClientRect();
      return { left: box.left, top: box.top, right: box.right, bottom: box.bottom, width: box.width, height: box.height };
    };
    const compare = (childSelector, parentSelector, sides, tolerance) => {
      const child = rect(childSelector);
      const parent = rect(parentSelector);
      if (!child || !parent) return { childSelector, parentSelector, missing: !child ? childSelector : parentSelector };
      const inset = {
        left: Math.round(child.left - parent.left),
        top: Math.round(child.top - parent.top),
        right: Math.round(parent.right - child.right),
        bottom: Math.round(parent.bottom - child.bottom)
      };
      const parentStyle = getComputedStyle(document.querySelector(parentSelector));
      const failures = sides.filter((side) => inset[side] < -2 || inset[side] > Math.max(tolerance, parseFloat(parentStyle.getPropertyValue("padding-" + side)) + 2));
      return { childSelector, parentSelector, inset, failures };
    };

    const rootByRoute = {
      welcome: [".welcome-desktop-grid", ".welcome-card-modern", ["left", "top", "right", "bottom"], 26],
      home: [".home-dashboard", ".page-home", ["left", "right", "bottom"], 26],
      profile: [".profile-desktop-grid", ".profile-card", ["left", "top", "right", "bottom"], 26],
      tutorial: [".tutorial-desktop-grid", ".tutorial-card-modern", ["left", "top", "right", "bottom"], 26],
      modules: [".map-desktop-grid", ".module-picker", ["left", "right", "bottom"], 18],
      lesson: [".lesson-desktop-split", ".lesson-card", ["left", "right", "bottom"], 18],
      activity: [".activity-desktop-split", ".question-card", ["left", "right", "bottom"], 18],
      game: [".game-desktop-workspace", ".game-card", ["left", "right", "bottom"], 18],
      crossword: [".crossword-desktop-layout", ".crossword-card", ["left", "right", "bottom"], 18],
      settings: ["#settings-panel", ".settings-section", ["left", "right"], 2],
      adult: [".progress-desktop-body", ".progress-dashboard", ["left", "right"], 2],
      complete: [".complete-desktop-grid", ".completion-card", ["left", "top", "right", "bottom"], 26]
    };
    const checks = [];
    const rootSpec = rootByRoute[currentRoute];
    if (rootSpec) checks.push(compare(rootSpec[0], rootSpec[1], rootSpec[2], rootSpec[3]));

    const pairedColumns = {
      activity: [".activity-visual-col", ".activity-options-col", ".activity-desktop-split"],
      game: [".game-guide-panel", ".game-stage-wrapper", ".game-desktop-workspace"],
      settings: [".settings-comfort-hero", ".settings-card-visual", "#settings-panel"]
    };
    const pair = pairedColumns[currentRoute];
    if (pair) {
      checks.push(compare(pair[0], pair[2], ["top", "bottom"], 2));
      checks.push(compare(pair[1], pair[2], ["top", "bottom"], 2));
    }
    if (currentRoute === "adult") {
      checks.push(compare(".progress-categories-col", ".progress-desktop-body", ["left", "top", "bottom"], 2));
      checks.push(compare(".progress-resume-col", ".progress-desktop-body", ["right", "top", "bottom"], 2));
    }
    return checks;
  }, route);
  const failures = result.filter((check) => check.missing || (check.failures && check.failures.length));
  assert.deepStrictEqual(failures, [], label + ": painéis não preenchem suas trilhas");
  return result;
}

async function matrix(page) {
  for (const viewport of viewports) {
    await page.setViewportSize(viewport);
    for (const name of routes) {
      await openRoute(page, name);
      const metrics = await geometry(page, viewport.width + "x" + viewport.height + " / " + name, true);
      const fills = await fillGeometry(page, name, viewport.width + "x" + viewport.height + " / " + name);
      if (name !== "welcome") {
        assert.strictEqual(await page.locator(".app-navigation .nav-destination").count(), 4, "Quatro destinos no desktop");
        const currentDestinations = await page.locator(".app-navigation [aria-current=page]").count();
        if (["profile", "tutorial"].includes(name)) assert.strictEqual(currentDestinations, 0, "Tela auxiliar sem destino falso em " + name);
        else assert.strictEqual(currentDestinations, 1, "Um destino atual em " + name);
        assert.ok(await page.locator(".desktop-toolbar").isVisible(), "Barra de contexto visível em " + name);
      }
      report.viewports.push({ width: viewport.width, height: viewport.height, route: name, controls: metrics.visibleControls });
      report.fillChecks.push({ width: viewport.width, height: viewport.height, route: name, checks: fills.length });
    }
  }
}

async function dynamicStates(page) {
  await page.setViewportSize({ width: 1024, height: 768 });

  await openRoute(page, "home");
  const homeMascotGeometry = await page.evaluate(() => {
    const zone = document.querySelector(".home-feature").getBoundingClientRect();
    const mascot = document.querySelector(".home-mascot").getBoundingClientRect();
    return {
      mascotWidth: mascot.width,
      contained: mascot.left >= zone.left && mascot.right <= zone.right && mascot.top >= zone.top && mascot.bottom <= zone.bottom,
      primary: document.querySelectorAll(".home-dashboard .primary").length
    };
  });
  assert.ok(homeMascotGeometry.mascotWidth >= 110, "Mascote inicial deve ter destaque no desktop compacto");
  assert.ok(homeMascotGeometry.contained, "Mascote deve estar contido na região de orientação da tela inicial");
  assert.strictEqual(homeMascotGeometry.primary, 1, "Início deve ter uma ação primária");
  report.dynamicChecks.push("mascote raster e continuidade clara na tela inicial");

  await openRoute(page, "settings");
  for (const panel of ["visual", "sound", "voice"]) {
    await page.evaluate((value) => setSettingsPanel(value), panel);
    await geometry(page, "ajustes / " + panel, true);
    assert.strictEqual(await page.locator(".settings-tab[aria-selected=true]").count(), 1);
    assert.strictEqual(await page.locator("#settings-panel").getAttribute("aria-labelledby"), "settings-tab-" + panel);
  }
  report.dynamicChecks.push("3 painéis de ajustes");

  const categoryKeys = await page.evaluate(() => categories.map((category) => category.key));
  let modulePages = 0;
  for (const key of categoryKeys) {
    await page.evaluate((value) => setCategory(value), key);
    const pages = await page.evaluate(() => Math.ceil(currentCategory().modules.length / 6));
    for (let index = 0; index < pages; index += 1) {
      await page.evaluate((value) => setModulePage(value), index);
      await geometry(page, "mapa / " + key + " / " + (index + 1), index === 0);
      const cards = await page.locator(".trail-node").count();
      assert.ok(cards >= 1 && cards <= 6, "Cada página do mapa deve mostrar até seis fases");
      modulePages += 1;
    }
  }
  report.dynamicChecks.push(modulePages + " páginas de mapas em 5 áreas");

  await openRoute(page, "adult");
  let progressPages = 0;
  for (const key of categoryKeys) {
    await page.evaluate((value) => setProgressCategory(value), key);
    const pages = await page.evaluate(() => Math.ceil((categories.find((category) => category.key === state.progressCategory) || categories[0]).modules.length / 6));
    for (let index = 0; index < pages; index += 1) {
      await page.evaluate((value) => setProgressPage(value), index);
      await geometry(page, "progresso / " + key + " / " + (index + 1), index === 0);
      assert.ok(await page.locator(".progress-page-card").count() <= 6, "Cada página de progresso deve mostrar até seis fases");
      progressPages += 1;
    }
  }
  report.dynamicChecks.push(progressPages + " páginas de progresso em 5 áreas");

  await page.evaluate(() => { openModule("computer", 0); state.questionsCompleted = []; state.questionIndex = 0; go(prepareModuleStage("activity"), { skipNarration: true }); });
  assert.strictEqual(await page.locator(".question-dots-track").isVisible(), false, "Trilha de 16 pontos deve ser removida do desktop");
  assert.strictEqual(await page.locator(".activity-options-actions").count(), 0, "Área de áudio vazia não deve ocupar espaço");
  await page.evaluate(() => { state.voiceMode = "manual"; go(prepareModuleStage("activity"), { skipNarration: true }); });
  assert.ok((await page.locator(".activity-mascot").boundingBox()).width >= 80, "Mascote do questionário deve ficar maior no desktop");
  assert.strictEqual(await page.locator(".answer-speaker-btn").count(), 4, "Áudios individuais continuam disponíveis no mobile");
  assert.strictEqual(await page.locator(".answer-speaker-btn:visible").count(), 0, "Áudios individuais redundantes ficam ocultos no desktop");
  assert.ok(await page.locator(".alternatives-listen-button").isVisible(), "Áudio consolidado das alternativas deve ficar visível");
  await page.locator("#helpButton").click();
  assert.ok(await page.locator("#helpButton").isHidden(), "A ação de dica deve desaparecer após abrir a dica");
  await geometry(page, "atividade / dica", false);
  await page.evaluate(() => {
    const question = currentModule().questions[state.questionIndex];
    const buttons = Array.from(document.querySelectorAll(".answer-option"));
    const wrongIndex = question.options.findIndex((option) => option !== question.answer);
    answer(encodeURIComponent(question.options[wrongIndex]), buttons[wrongIndex]);
  });
  await geometry(page, "atividade / tentativa", false);
  await page.evaluate(() => {
    const question = currentModule().questions[state.questionIndex];
    const buttons = Array.from(document.querySelectorAll(".answer-option"));
    const correctIndex = question.options.indexOf(question.answer);
    answer(encodeURIComponent(question.answer), buttons[correctIndex]);
  });
  await page.waitForTimeout(520);
  await geometry(page, "atividade / acerto", false);
  report.dynamicChecks.push("atividade com dica, tentativa e acerto");

  for (const key of categoryKeys) {
    await page.evaluate((value) => { openModule(value, 0); go("lesson", { skipNarration: true }); }, key);
    await geometry(page, "lição / " + key, true);
    await page.evaluate(() => go(prepareModuleStage("game"), { skipNarration: true }));
    await geometry(page, "jogo / " + key, true);
    await page.evaluate(() => go(prepareModuleStage("crossword"), { skipNarration: true }));
    assert.strictEqual(await page.locator(".crossword-touch-preview").isVisible(), false, "Instrução de toque redundante deve ficar oculta no desktop");
    const remainingTag = page.locator(".words-remaining-tag");
    if (await remainingTag.count()) assert.strictEqual(await remainingTag.isVisible(), false, "Contador redundante não deve competir com o progresso principal");
    assert.strictEqual(await page.locator(".word-chip").count(), 5, "Banco deve preservar as cinco palavras");
    const crosswordFlow = await page.evaluate(() => {
      const instruction = document.querySelector(".crossword-instruction").getBoundingClientRect();
      const layout = document.querySelector(".crossword-desktop-layout").getBoundingClientRect();
      return { instructionBottom: instruction.bottom, layoutTop: layout.top };
    });
    assert.ok(crosswordFlow.instructionBottom <= crosswordFlow.layoutTop + 1, "Instrução não deve sobrepor a grade");
    await geometry(page, "caça-palavras / " + key, false);
  }
  report.dynamicChecks.push("lição, jogo e caça-palavras nas 5 áreas");

  const gameArchetypes = await page.evaluate(() => {
    const seen = new Set();
    return categories.flatMap((category) => category.modules.map((module, index) => ({
      category: category.key,
      index,
      type: module.game && module.game.data && module.game.data.type
    }))).filter((entry) => entry.type && !seen.has(entry.type) && seen.add(entry.type));
  });
  assert.deepStrictEqual(gameArchetypes.map((entry) => entry.type).sort(), ["sim-action", "slot-puzzle", "spot-finder", "step-sequence"], "Os quatro arquétipos de jogo devem existir");

  for (const archetype of gameArchetypes) {
    await page.evaluate(({ category, index }) => {
      openModule(category, index);
      state.gameSolved = false;
      state.gameStep = 0;
      state.gameHintActive = false;
      state.lastMessage = "";
      state.lastMessageClass = "";
      go(prepareModuleStage("game"), { skipNarration: true });
    }, archetype);
    assert.ok(await page.locator(".game-guide-panel").isVisible(), "Painel-guia visível em " + archetype.type);
    assert.ok(await page.locator(".game-arena-stage").isVisible(), "Arena visível em " + archetype.type);
    assert.strictEqual(await page.locator(".game-guide-steps > div").count(), 3, "Roteiro de três passos em " + archetype.type);
    await geometry(page, "jogo / arquétipo / " + archetype.type, true);

    if (archetype.type === "sim-action") {
      await page.evaluate(() => gameProvideHint());
      await geometry(page, "jogo / dica / " + archetype.type, false);
      await page.evaluate(() => gameAction("validation"));
    } else if (archetype.type === "slot-puzzle") {
      await page.evaluate(() => {
        const choices = currentModule().game.data.choices;
        gameChoose(choices.findIndex((choice) => !choice.correct));
      });
      await geometry(page, "jogo / tentativa / " + archetype.type, false);
      await page.evaluate(() => {
        const choices = currentModule().game.data.choices;
        gameChoose(choices.findIndex((choice) => choice.correct));
      });
    } else if (archetype.type === "spot-finder") {
      await page.evaluate(() => {
        const zones = currentModule().game.data.zones;
        gameChoose(zones.findIndex((zone) => !zone.correct));
      });
      await geometry(page, "jogo / tentativa / " + archetype.type, false);
      await page.evaluate(() => {
        const zones = currentModule().game.data.zones;
        gameChoose(zones.findIndex((zone) => zone.correct));
      });
    } else if (archetype.type === "step-sequence") {
      await page.evaluate(() => gameChoose(1));
      await geometry(page, "jogo / tentativa / " + archetype.type, false);
      const stepCount = await page.evaluate(() => currentModule().game.data.steps.length);
      for (let step = 0; step < stepCount; step += 1) await page.evaluate((index) => gameChoose(index), step);
    }

    assert.ok(await page.locator(".game-advance-button").isVisible(), "Conclusão visível em " + archetype.type);
    await geometry(page, "jogo / conclusão / " + archetype.type, false);
  }
  report.dynamicChecks.push("4 arquétipos de jogo em estado inicial, tentativa, dica e conclusão");

  assert.strictEqual(await page.locator('button[role="listitem"]').count(), 0, "Botões devem preservar a semântica nativa");
}

async function screenshots(page) {
  await page.setViewportSize({ width: 1920, height: 960 });
  await openRoute(page, "activity");
  await page.evaluate(() => window.scrollTo(0, 0));
  await page.screenshot({ path: path.join(validationDirectory, "desktop-question-redesign.png"), fullPage: false });

  const screenshotArchetypes = await page.evaluate(() => {
    const seen = new Set();
    return categories.flatMap((category) => category.modules.map((module, index) => ({
      category: category.key,
      index,
      type: module.game && module.game.data && module.game.data.type
    }))).filter((entry) => entry.type && !seen.has(entry.type) && seen.add(entry.type));
  });
  for (const archetype of screenshotArchetypes) {
    await page.evaluate(({ category, index }) => {
      openModule(category, index);
      state.gameSolved = false;
      state.gameStep = 0;
      state.gameHintActive = false;
      state.lastMessage = "";
      state.lastMessageClass = "";
      go(prepareModuleStage("game"), { skipNarration: true });
    }, archetype);
    await settle(page);
    await page.screenshot({ path: path.join(validationDirectory, "desktop-game-redesign-" + archetype.type + ".png"), fullPage: false });
  }

  await openRoute(page, "activity");
  await page.locator("#helpButton").click();
  await settle(page);
  await page.screenshot({ path: path.join(validationDirectory, "desktop-question-hint-redesign.png"), fullPage: false });
}

async function main() {
  assert.ok(chromium, "Playwright obrigatório. Instale playwright ou defina BYTE_PLAYWRIGHT.");
  const executablePath = [
    process.env.BYTE_BROWSER,
    "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe",
    "C:/Program Files/Microsoft/Edge/Application/msedge.exe"
  ].filter(Boolean).find((candidate) => fs.existsSync(candidate));
  const browser = await chromium.launch({ headless: true, ...(executablePath ? { executablePath } : {}) });
  try {
    const context = await browser.newContext({ viewport: viewports[0], reducedMotion: "reduce" });
    await context.addInitScript(() => {
      localStorage.setItem("byte-intro-done", "1");
      localStorage.setItem("byte-tutorial-done", "1");
      localStorage.setItem("byte-level", "1");
      localStorage.setItem("byte-completed", JSON.stringify({ "computer-0": true }));
      localStorage.setItem("byte-voice-settings", JSON.stringify({ version: 1, mode: "off", voiceURI: "", language: "pt-BR", rate: 1.08, volume: 0.75 }));
    });
    await context.addInitScript(require("../helpers/module-stage-fixture"));
    const page = await context.newPage();
    page.setDefaultTimeout(8000);
    page.on("pageerror", (error) => report.pageErrors.push(String(error.stack || error)));
    page.on("console", (message) => {
      if (message.type() === "error") report.consoleErrors.push({ text: message.text(), location: message.location() });
    });
    page.on("requestfailed", (request) => {
      const error = request.failure()?.errorText || "unknown";
      if (!error.includes("ERR_ABORTED")) report.resourceFailures.push({ url: request.url(), error });
    });
    const file = path.resolve(__dirname, "..", "..", "index.html").replace(/\\/g, "/");
    await page.goto("file:///" + file, { waitUntil: "load" });
    fs.mkdirSync(validationDirectory, { recursive: true });
    await matrix(page);
    await dynamicStates(page);
    if (process.env.BYTE_SCREENSHOTS === "1") await screenshots(page);
    assert.deepStrictEqual(report.pageErrors, [], "Erros JavaScript encontrados");
    assert.deepStrictEqual(report.consoleErrors, [], "Erros de console encontrados");
    assert.deepStrictEqual(report.resourceFailures, [], "Falhas de recursos encontradas");
    report.status = "passed";
    console.log("desktop browser test: ok (" + report.viewports.length + " layouts; " + report.dynamicChecks.join("; ") + ")");
  } finally {
    await browser.close();
  }
}

main().catch((error) => {
  report.status = "failed";
  report.error = String(error.stack || error);
  console.error(error);
  process.exitCode = 1;
}).finally(() => {
  fs.mkdirSync(validationDirectory, { recursive: true });
  fs.writeFileSync(path.join(validationDirectory, "desktop-report.json"), JSON.stringify(report, null, 2) + "\n");
});
