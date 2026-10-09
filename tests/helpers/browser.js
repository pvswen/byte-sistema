"use strict";

/* Abre o Byte em Chromium (Playwright) por file:// ou pelo servidor local, com estado inicial opcional. */
const fs = require("fs");
const path = require("path");
const { pathToFileURL } = require("url");
const { requireDev } = require("../../tools/lib/dev-deps");

const root = path.resolve(__dirname, "..", "..");
const indexUrl = pathToFileURL(path.join(root, "index.html")).href;

function playwright() {
  const lib = requireDev(process.env.BYTE_PLAYWRIGHT || "playwright", true);
  if (!lib) throw new Error("Playwright não encontrado. Rode npm install ou defina BYTE_PLAYWRIGHT / BYTE_NODE_MODULES.");
  return lib;
}

async function launch() {
  const { chromium } = playwright();
  const candidates = [process.env.BYTE_BROWSER].filter(Boolean);
  for (const executablePath of candidates) {
    if (fs.existsSync(executablePath)) return chromium.launch({ headless: true, executablePath });
  }
  try {
    return await chromium.launch({ headless: true });
  } catch (error) {
    const edge = ["C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe", "C:/Program Files/Microsoft/Edge/Application/msedge.exe"].find((file) => fs.existsSync(file));
    if (!edge) throw error;
    return chromium.launch({ headless: true, executablePath: edge });
  }
}

/* Estado salvo pronto para cada cenário. */
function seededState(overrides) {
  const base = {
    version: 2, introDone: true, tutorialDone: true, level: 1,
    settings: { sound: false, music: false, volume: 0.25, reduceMotion: false, visualDensity: "normal", responseTime: "calm", haptics: false, lessonSwipe: false, speechLock: true },
    voice: { version: 1, mode: "off", voiceURI: "", language: "pt-BR", rate: 1.08, volume: 0.75 },
    comfortBefore: null, completed: { "computer-0": true }, progress: {}, activeModule: null, finalTimes: {},
    browse: { category: "computer", query: "", filter: "all", page: 0, progressCategory: "computer", progressPage: 0 }
  };
  return Object.assign(base, overrides || {});
}

async function openApp(browser, options) {
  const o = options || {};
  const context = await browser.newContext({
    viewport: o.viewport || { width: 1366, height: 768 },
    reducedMotion: o.reducedMotion || "reduce",
    hasTouch: Boolean(o.hasTouch),
    isMobile: Boolean(o.isMobile),
    deviceScaleFactor: o.deviceScaleFactor || 1
  });
  if (o.state !== undefined || o.legacy) {
    await context.addInitScript(({ state, legacy }) => {
      if (window.sessionStorage.getItem("byte-test-seeded")) return;
      window.sessionStorage.setItem("byte-test-seeded", "1");
      window.localStorage.clear();
      if (state) window.localStorage.setItem("byte-state-v2", JSON.stringify(state));
      if (legacy) Object.keys(legacy).forEach((key) => window.localStorage.setItem(key, legacy[key]));
    }, { state: o.state || null, legacy: o.legacy || null });
  }
  if (o.speech) await context.addInitScript(o.speech);
  const page = await context.newPage();
  const errors = [];
  page.on("pageerror", (error) => errors.push("pageerror: " + (error && error.stack || error)));
  page.on("console", (message) => { if (message.type() === "error") errors.push("console: " + message.text()); });
  page.on("requestfailed", (request) => errors.push("requestfailed: " + request.url() + " " + (request.failure() && request.failure().errorText)));
  await page.goto(o.url || indexUrl, { waitUntil: "load" });
  await page.waitForFunction(() => window.Byte && window.Byte.app && window.Byte.app.ui.page);
  return { context, page, errors };
}

/* Leva o app até uma tela, preparando os pré-requisitos da etapa (como o antigo prepareModuleStage). */
async function goTo(page, route, options) {
  return page.evaluate(({ route, options }) => {
    const app = window.Byte.app;
    const o = options || {};
    const moduleId = o.module || "computer-0";
    const module = app.catalog.byId[moduleId];
    if (["lesson", "activity", "crossword", "complete"].includes(route)) {
      app.selectModule(module.area, module.index);
      const entry = app.entry(module);
      if (["activity", "crossword", "complete"].includes(route)) entry.lessons = [0, 1, 2];
      if (["crossword", "complete"].includes(route)) entry.questions = module.questions.map((_, index) => index);
      if (route === "complete") { entry.foundWords = module.words.slice(); app.state.completed[module.id] = true; app.ui.finalTime = "03:21"; }
      if (o.lessonIndex != null) entry.lessonIndex = o.lessonIndex;
      if (o.questionIndex != null) entry.questionIndex = o.questionIndex;
      app.ui.activity = null;
      app.ui.crossword = null;
    }
    if (route === "settings" && o.panel) app.ui.settingsPanel = o.panel;
    app.go(route, { skipNarration: true });
    return app.ui.page;
  }, { route, options: options || {} });
}

module.exports = { root, indexUrl, playwright, launch, seededState, openApp, goTo };
