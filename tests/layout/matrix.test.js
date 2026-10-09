"use strict";

/*
 * Matriz de layout: 15 resoluções desktop × telas e 7 cenários mobile × telas.
 * Desktop (altura ≥ 600): sem rolagem da página. Todas: sem rolagem horizontal, sem rolagem interna,
 * sem controle cortado ou encoberto, sem texto recortado, mascote 1:1 ≥ 72 px, balão contido,
 * fontes mínimas, alvos mínimos e no máximo uma ação primária visível.
 * Uso: npm run test:layout   (BYTE_LAYOUT_ROUTES=home,lesson e BYTE_LAYOUT_SIZES=1366x768 filtram)
 *      npm run test:layout -- --quick   (só os 5 extremos de QUICK; para iterar)
 */
const fs = require("fs");
const path = require("path");
const { launch, openApp, seededState, root } = require("../helpers/browser");

const DESKTOP = [[1920, 1080], [1920, 960], [1440, 900], [1366, 768], [1360, 768], [1280, 768], [1200, 768], [1280, 720],
  [1366, 657], [1280, 657], [1024, 768], [1024, 657], [1280, 600], [800, 600], [800, 500]];
const MOBILE = [[320, 568], [360, 740], [390, 844], [412, 915], [768, 1024], [1024, 1366], [844, 390]];
/* Extremos que pegam a maioria das regressões: maior, mais baixa, mais estreita sem rolagem, celular e paisagem. */
const QUICK = ["1920x1080", "1280x600", "1024x657", "320x568", "844x390"];
/* Abaixo destes limites a rolagem vertical é o fallback acessível (docs/decisoes.md). */
const MIN_NO_SCROLL_HEIGHT = 600;
const MIN_NO_SCROLL_WIDTH = 1024;

const CASES = [
  { name: "welcome", setup: "welcome" },
  { name: "home", setup: "home" },
  { name: "tutorial", setup: "tutorial", tutorialStep: 1 },
  { name: "profile", setup: "profile" },
  { name: "modules", setup: "modules" },
  { name: "lesson", setup: "lesson", module: "computer-7", lessonIndex: 1 },
  { name: "lesson-review", setup: "lesson", module: "windows-29", lessonIndex: 2 },
  { name: "activity", setup: "activity", module: "computer-7", questionIndex: 0 },
  { name: "activity-hint", setup: "activity", module: "computer-7", questionIndex: 5, hint: true, wrong: true },
  { name: "activity-correct", setup: "activity", module: "word-5", questionIndex: 1, correct: true },
  { name: "crossword", setup: "crossword", module: "computer-9" },
  { name: "complete", setup: "complete", module: "computer-0" },
  { name: "settings-visual", setup: "settings", panel: "visual" },
  { name: "settings-sound", setup: "settings", panel: "sound" },
  { name: "settings-voice", setup: "settings", panel: "voice" },
  { name: "adult", setup: "adult" }
];

function filterList(list, env, key) {
  if (!process.env[env]) return list;
  const wanted = process.env[env].split(",").map((item) => item.trim());
  return list.filter((item) => wanted.includes(key(item)));
}

async function prepare(page, item) {
  await page.evaluate((item) => {
    const app = window.Byte.app;
    app.state.introDone = item.setup !== "welcome";
    const module = app.catalog.byId[item.module || "computer-0"];
    if (["lesson", "activity", "crossword", "complete"].includes(item.setup)) {
      app.selectModule(module.area, module.index);
      const entry = app.entry(module);
      entry.lessons = item.setup === "lesson" ? [0] : [0, 1, 2];
      entry.questions = ["crossword", "complete"].includes(item.setup) ? module.questions.map((_, i) => i) : item.correct ? [item.questionIndex] : [];
      entry.lessonIndex = item.lessonIndex || 0;
      entry.questionIndex = item.questionIndex || 0;
      entry.foundWords = item.setup === "complete" ? module.words.slice() : [];
      if (item.setup === "complete") { app.state.completed[module.id] = true; app.ui.finalTime = "03:21"; }
      app.ui.activity = null;
      app.ui.crossword = null;
      app.ui.lesson = null;
    }
    if (item.setup === "settings") app.ui.settingsPanel = item.panel;
    if (item.setup === "tutorial") app.ui.tutorial = { step: item.tutorialStep || 0, done: false };
    app.go(item.setup, { skipNarration: true });
    if (item.setup === "tutorial") { app.ui.tutorial.step = item.tutorialStep || 0; app.render(); }
    if (item.hint || item.wrong) {
      app.ui.activity.hint = Boolean(item.hint);
      if (item.wrong) app.ui.activity.feedback = "wrong";
      app.render();
    }
    if (item.correct) { app.ui.activity.nextReady = true; app.render(); }
    window.scrollTo(0, 0);
  }, item);
  await page.evaluate(() => Promise.all(Array.from(document.images).map((image) => image.complete ? null : image.decode().catch(() => {}))));
}

async function measure(page, context) {
  return page.evaluate((context) => {
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    /* Elementos visualmente ocultos (só para leitores de tela) medem 1×1 px e ficam fora das verificações visuais. */
    const visible = (element) => {
      const box = element.getBoundingClientRect();
      const style = getComputedStyle(element);
      return box.width > 1 && box.height > 1 && style.visibility !== "hidden" && style.display !== "none" && Number(style.opacity) !== 0;
    };
    const id = (element) => element.tagName.toLowerCase() + (element.id ? "#" + element.id : "") + (typeof element.className === "string" && element.className ? "." + element.className.trim().split(/\s+/).slice(0, 2).join(".") : "");
    const inside = (a, b, margin) => a.left >= b.left - (margin || 1) && a.top >= b.top - (margin || 1) && a.right <= b.right + (margin || 1) && a.bottom <= b.bottom + (margin || 1);
    const failures = [];
    const add = (check, details) => failures.push({ check, details });
    const doc = document.documentElement;

    if (doc.scrollWidth > vw + 1) add("page-scroll-x", { scrollWidth: doc.scrollWidth, vw });
    if (context.noScroll && doc.scrollHeight > vh + 1) add("page-scroll-y", { scrollHeight: doc.scrollHeight, vh });

    const all = Array.from(document.querySelectorAll("#app *")).filter(visible);
    all.forEach((element) => {
      const style = getComputedStyle(element);
      if ((/auto|scroll/.test(style.overflowY) && element.scrollHeight > element.clientHeight + 2) || (/auto|scroll/.test(style.overflowX) && element.scrollWidth > element.clientWidth + 2)) add("inner-scroll", id(element));
    });

    const controls = all.filter((element) => element.matches("button, a[href], input, select, [role='button'], [role='switch'], [role='tab']"));
    const nav = document.querySelector(".mainnav");
    const navFixed = nav && getComputedStyle(nav).position === "fixed";
    controls.forEach((element) => {
      if (element.closest(".mainnav") || element.matches(".skip-link")) return;
      element.scrollIntoView({ block: "center", inline: "nearest" });
      const box = element.getBoundingClientRect();
      if (context.noScroll && !inside(box, { left: 0, top: 0, right: vw, bottom: vh })) add("control-outside", { control: id(element), box: [Math.round(box.left), Math.round(box.top), Math.round(box.right), Math.round(box.bottom)] });
      const x = Math.min(vw - 1, Math.max(0, box.left + box.width / 2));
      const y = Math.min(vh - 1, Math.max(0, box.top + box.height / 2));
      const hit = document.elementFromPoint(x, y);
      if (hit && hit !== element && !element.contains(hit) && !hit.contains(element)) add("control-covered", { control: id(element), by: id(hit) });
      if (navFixed && box.bottom > nav.getBoundingClientRect().top + 1 && box.top < nav.getBoundingClientRect().top) {
        const navTop = nav.getBoundingClientRect().top;
        const hitBottom = document.elementFromPoint(x, Math.min(vh - 1, box.bottom - 2));
        if (hitBottom && hitBottom.closest(".mainnav")) add("covered-by-nav", { control: id(element) });
        void navTop;
      }
      const isCell = element.matches(".cell");
      const textNodes = Array.from(element.querySelectorAll("*")).concat(element).some((node) => Array.from(node.childNodes).some((child) => child.nodeType === 3 && child.textContent.trim()));
      const floor = isCell ? 14 : (!textNodes ? 44 : context.compact ? 44 : 48);
      if (!element.matches("input[type='search'], select, input[type='range'], a.text-link, .skip-link") && (box.height < floor - 0.5 || (!isCell && box.width < 44 - 0.5) || (isCell && box.width < 14))) add("target-size", { control: id(element), w: Math.round(box.width), h: Math.round(box.height), floor });
    });
    window.scrollTo(0, 0);

    /* Texto recortado: fora do viewport (desktop) ou cortado por um ancestral com overflow. */
    const walker = document.createTreeWalker(document.getElementById("app"), NodeFilter.SHOW_TEXT);
    while (walker.nextNode()) {
      const node = walker.currentNode;
      const parent = node.parentElement;
      if (!node.textContent.trim() || !parent || !visible(parent) || parent.closest("[aria-hidden='true'], .sr-only, .skip-link, svg")) continue;
      const range = document.createRange();
      range.selectNodeContents(node);
      const rects = Array.from(range.getClientRects()).filter((rect) => rect.width > 0 && rect.height > 0);
      let reason = "";
      if (context.noScroll && rects.some((rect) => !inside(rect, { left: 0, top: 0, right: vw, bottom: vh }))) reason = "fora da tela";
      for (let ancestor = parent; !reason && ancestor && ancestor !== document.body; ancestor = ancestor.parentElement) {
        const style = getComputedStyle(ancestor);
        if (/hidden|clip|auto|scroll/.test(style.overflowX + style.overflowY) && rects.some((rect) => !inside(rect, ancestor.getBoundingClientRect(), 2))) reason = "cortado por " + id(ancestor);
      }
      const control = parent.closest("button, [role='button'], [role='tab']");
      if (!reason && control && !control.matches(".cell")) {
        const box = control.getBoundingClientRect();
        if (rects.some((rect) => !inside(rect, box, 1))) reason = "vaza de " + id(control);
      }
      if (reason) add("text-clip", { text: node.textContent.trim().slice(0, 40), reason });
    }

    /* Fontes: leitura ≥ 18 px (entrelinha ≥ 1,4), rótulos de controle ≥ 17 px, demais ≥ 16 px. */
    const reading = ".lesson-text, .lesson-text li, .part-text, .question-text, .bubble-text, .tutorial-text, .feedback span, .complete-text, .profile-note";
    const seen = new Set();
    const walker2 = document.createTreeWalker(document.getElementById("app"), NodeFilter.SHOW_TEXT);
    while (walker2.nextNode()) {
      const parent = walker2.currentNode.parentElement;
      if (!walker2.currentNode.textContent.trim() || !parent || seen.has(parent) || !visible(parent) || parent.closest("h1, h2, h3, .cell, [aria-hidden='true'], .sr-only, svg, .panel-number, .routine-number, .stepper-dot, .option-letter")) continue;
      seen.add(parent);
      const style = getComputedStyle(parent);
      const size = parseFloat(style.fontSize);
      const isReading = parent.closest(reading) && !parent.closest("button");
      const isControl = parent.closest("button, select, input, [role='tab']");
      const floor = isReading ? 18 : isControl ? (parent.closest(".tab-detail, .step-count, .module-card-detail, .module-card-status, .btn-choice span, .btn-choice small, .area-description, .area-status, .bubble-hint") ? 16 : 17) : 16;
      const lineHeight = parseFloat(style.lineHeight) / size;
      if (size < floor - 0.1 || (isReading && lineHeight < 1.39)) add("font", { text: walker2.currentNode.textContent.trim().slice(0, 30), size, floor, lineHeight: Math.round(lineHeight * 100) / 100 });
    }

    /* Mascote: presente, 1:1, ≥ 72 px e dentro da tela; balão contido no seu grupo. */
    const mascots = Array.from(document.querySelectorAll(".mascot")).filter(visible);
    if (!mascots.length) add("mascot", "ausente");
    mascots.forEach((mascot) => {
      const box = mascot.getBoundingClientRect();
      if (Math.abs(box.width - box.height) > 1 || Math.min(box.width, box.height) < 71.5) add("mascot", { w: box.width, h: box.height });
      if (context.noScroll && !inside(box, { left: 0, top: 0, right: vw, bottom: vh })) add("mascot", "fora da tela");
    });
    document.querySelectorAll(".bubble").forEach((bubble) => {
      if (!visible(bubble)) return;
      const group = bubble.closest(".companion, .welcome-hero");
      if (group && !inside(bubble.getBoundingClientRect(), group.getBoundingClientRect(), 2)) add("bubble", "fora do grupo");
    });

    /* Imagens carregadas e fotos educativas com texto alternativo. */
    Array.from(document.images).forEach((image) => {
      if (!image.complete || !image.naturalWidth) add("image", "não carregou: " + image.getAttribute("src"));
      if (!image.hasAttribute("alt")) add("image", "sem alt: " + image.getAttribute("src"));
      if (/photos\//.test(image.getAttribute("src") || "") && !image.getAttribute("alt").trim()) add("image", "foto sem descrição: " + image.getAttribute("src"));
    });
    if (context.noScroll) {
      document.querySelectorAll(".lesson-photo .photo, .question-photo .photo").forEach((image) => {
        const box = image.getBoundingClientRect();
        if (Math.min(box.width, box.height) < (document.querySelector(".hint-card") ? 119.5 : 159.5)) add("photo-size", { w: Math.round(box.width), h: Math.round(box.height) });
      });
    }

    const primaries = Array.from(document.querySelectorAll("main .btn-primary")).filter(visible);
    if (primaries.length > 1) add("primary-count", primaries.map((button) => button.textContent.trim()));

    return failures;
  }, context);
}

async function main() {
  const browser = await launch();
  const report = { date: new Date().toISOString(), failures: [], counts: {} };
  const viewports = filterList([...DESKTOP.map((size) => ({ size, mobile: false })), ...MOBILE.map((size) => ({ size, mobile: true }))], "BYTE_LAYOUT_SIZES", (item) => item.size.join("x"))
    .filter((item) => !process.argv.includes("--quick") || QUICK.includes(item.size.join("x")));
  const cases = filterList(CASES, "BYTE_LAYOUT_ROUTES", (item) => item.name);
  try {
    for (const viewport of viewports) {
      const [width, height] = viewport.size;
      const state = seededState({ voice: { version: 1, mode: "manual", voiceURI: "", language: "pt-BR", rate: 1.08, volume: 0.75 } });
      const { page, errors, context } = await openApp(browser, { viewport: { width, height }, state, hasTouch: viewport.mobile, isMobile: viewport.mobile && width < 1024 });
      const isDesktop = await page.evaluate(() => matchMedia("(min-width: 1200px), (orientation: landscape) and (min-width: 768px) and (min-height: 500px)").matches);
      const measureContext = { noScroll: isDesktop && height >= MIN_NO_SCROLL_HEIGHT && width >= MIN_NO_SCROLL_WIDTH, compact: height <= 700 || !isDesktop };
      for (const item of cases) {
        await prepare(page, item);
        const failures = await measure(page, measureContext);
        const key = width + "x" + height + " " + item.name;
        report.counts[key] = failures.length;
        failures.forEach((failure) => report.failures.push(Object.assign({ viewport: width + "x" + height, case: item.name }, failure)));
      }
      errors.forEach((error) => report.failures.push({ viewport: width + "x" + height, case: "*", check: "console", details: error }));
      await context.close();
    }
  } finally {
    await browser.close();
  }
  const out = path.join(root, "validation");
  fs.mkdirSync(out, { recursive: true });
  fs.writeFileSync(path.join(out, "layout-report.json"), JSON.stringify(report, null, 1));
  const summary = {};
  report.failures.forEach((failure) => { const key = failure.check; summary[key] = (summary[key] || 0) + 1; });
  const total = Object.keys(report.counts).length;
  console.log("layout: " + total + " combinações; falhas por verificação:", JSON.stringify(summary));
  if (report.failures.length) {
    const grouped = {};
    report.failures.forEach((failure) => {
      const key = failure.viewport + " " + failure.case;
      grouped[key] = grouped[key] || {};
      grouped[key][failure.check] = (grouped[key][failure.check] || 0) + 1;
    });
    Object.keys(grouped).forEach((key) => console.log(" -", key, JSON.stringify(grouped[key])));
    report.failures.filter((failure) => !/fora da tela/.test(JSON.stringify(failure.details)) && failure.check !== "page-scroll-y")
      .slice(0, Number(process.env.BYTE_LAYOUT_SHOW || 25)).forEach((failure) => console.log("   ·", failure.viewport, failure.case, failure.check, JSON.stringify(failure.details)));
    process.exitCode = 1;
  } else {
    console.log("layout: ok");
  }
}

main().catch((error) => { console.error(error); process.exitCode = 1; });
