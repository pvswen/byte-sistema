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
  validationDate: new Date().toISOString().slice(0, 10),
  viewports: [],
  fillChecks: [],
  dynamicChecks: [],
  stateChecks: [],
  pageErrors: [],
  consoleErrors: [],
  resourceFailures: [],
  backlog: [],
  scope: process.env.BYTE_LAYOUT_ROUTES || "all"
};
const viewports = [
  { width: 1200, height: 768 },
  { width: 1280, height: 720 },
  { width: 1366, height: 768 },
  { width: 1440, height: 900 },
  { width: 1920, height: 960 },
  { width: 1920, height: 1080 },
  { width: 1360, height: 768 },
  { width: 1280, height: 768 },
  { width: 1280, height: 600 },
  { width: 1024, height: 768 },
  { width: 800, height: 600 },
  { width: 1366, height: 657 },
  { width: 1280, height: 657 },
  { width: 1024, height: 657 },
  { width: 800, height: 500 }
];
const routes = ["welcome", "home", "profile", "tutorial", "modules", "lesson", "activity", "crossword", "settings", "adult", "complete"];
const selectedRoutes = process.env.BYTE_LAYOUT_ROUTES ? process.env.BYTE_LAYOUT_ROUTES.split(",").map((name) => name.trim()).filter(Boolean) : routes;
for (const name of selectedRoutes) assert.ok(routes.includes(name), "Rota de teste desconhecida: " + name);
let currentCase = {};

function recordFailure(check, details) {
  report.backlog.push({ ...currentCase, check, details });
}

const softAssert = Object.fromEntries(["ok", "strictEqual", "deepStrictEqual"].map((method) => [method, (...args) => {
  try { assert[method](...args); } catch (error) { recordFailure("state", error.message); }
}]));

async function settle(page) {
  await page.evaluate(() => new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve))));
}

async function openRoute(page, name) {
  currentCase = { ...page.viewportSize(), route: name };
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
  await page.evaluate(() => document.querySelector("main").focus({ preventScroll: true }));
  await page.keyboard.press("Tab");
  await page.evaluate(() => document.querySelector("main").focus({ preventScroll: true }));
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
      .filter((element) => visible(element) && !element.matches(".skip-link"));
    const identify = (element) => element.id ? "#" + element.id : element.tagName.toLowerCase() + "." + String(element.getAttribute("class") || "").trim().replace(/\s+/g, ".");
    const inside = (child, parent, margin = 0) => child.left - margin >= parent.left - 1 && child.top - margin >= parent.top - 1 && child.right + margin <= parent.right + 1 && child.bottom + margin <= parent.bottom + 1;
    const viewport = { left: 0, top: 0, right: innerWidth, bottom: innerHeight };
    const textNodes = (element) => {
      const walker = document.createTreeWalker(element, NodeFilter.SHOW_TEXT);
      const result = [];
      while (walker.nextNode()) {
        const node = walker.currentNode;
        const parent = node.parentElement;
        if (node.textContent.trim() && parent && visible(parent) && !parent.closest("svg, [aria-hidden='true'], .sr-only, .skip-link, script, style")) result.push(parent);
      }
      return [...new Set(result)];
    };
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
    const blocked = controls.flatMap((element) => {
      const rect = element.getBoundingClientRect();
      const x = Math.max(0, Math.min(innerWidth - 1, rect.left + rect.width / 2));
      const y = Math.max(0, Math.min(innerHeight - 1, rect.top + rect.height / 2));
      const hit = document.elementFromPoint(x, y);
      return hit && hit !== element && !element.contains(hit) ? [{ element: identify(element), label: (element.innerText || element.getAttribute("aria-label") || element.tagName).trim().replace(/\s+/g, " ").slice(0, 42), coveredBy: identify(hit) }] : [];
    });
    const innerScrollers = Array.from(document.querySelectorAll("main *")).filter((element) => {
      if (!visible(element)) return false;
      const style = getComputedStyle(element);
      return (/auto|scroll/.test(style.overflowX) && element.scrollWidth > element.clientWidth + 2) ||
        (/auto|scroll/.test(style.overflowY) && element.scrollHeight > element.clientHeight + 2);
    }).map((element) => element.tagName.toLowerCase() + "." + String(element.className).trim().replace(/\s+/g, "."));
    const root = document.documentElement;
    const readingSelector = ".instruction, .lesson-main-text, .byte-tip-text, .hint-spotlight-text, .feedback, .welcome-dialog-text, .bubble-text, [class*='speech-bubble'] > b, .tutorial-header-text p, .tutorial-feedback-text, .tutorial-waiting-pill, .comfort-zone-header p, .profile-left-col > p, .routine-info p, .home-feature-copy p, .home-greeting p";
    const controlOverlap = [];
    for (let index = 0; index < controls.length; index++) {
      const a = controls[index], box = a.getBoundingClientRect();
      for (const b of controls.slice(index + 1)) {
        if (a.contains(b) || b.contains(a)) continue;
        const other = b.getBoundingClientRect();
        if (Math.min(box.right, other.right) - Math.max(box.left, other.left) > 1 && Math.min(box.bottom, other.bottom) - Math.max(box.top, other.top) > 1) controlOverlap.push({ first: identify(a), second: identify(b) });
      }
    }
    const fontFailures = [];
    for (const element of textNodes(document.querySelector("main"))) {
      if (element.closest("h1, h2, h3, h4, h5, h6, .puzzle-cell")) continue;
      const control = element.closest("button, a[href], input, select, [role='button'], [role='switch']");
      const secondaryTip = element.closest(".hint-spotlight-text");
      const reading = !secondaryTip && !element.closest("button, a[href], input, select") && element.closest(readingSelector);
      const floor = reading ? 18 : control ? 17 : 16;
      const style = getComputedStyle(element);
      const font = parseFloat(style.fontSize);
      const lineHeight = parseFloat(style.lineHeight) / font;
      if (font < floor - 0.01 || ((reading || secondaryTip) && (!Number.isFinite(lineHeight) || lineHeight < 1.4 - 0.01))) {
        fontFailures.push({ element: identify(element), text: element.textContent.trim().slice(0, 48), font, floor, ...(reading ? { lineHeight } : {}) });
      }
    }
    for (const control of controls.filter((element) => !element.matches(".puzzle-cell"))) {
      for (const element of textNodes(control)) {
        const font = parseFloat(getComputedStyle(element).fontSize);
        if (font < 16.99 && !fontFailures.some((failure) => failure.element === identify(element))) fontFailures.push({ element: identify(element), text: element.textContent.trim().slice(0, 48), font, floor: 17 });
      }
      if (control.matches("input, select") && parseFloat(getComputedStyle(control).fontSize) < 16.99) fontFailures.push({ element: identify(control), font: parseFloat(getComputedStyle(control).fontSize), floor: 17 });
    }
    const buttonFailures = controls.filter((element) => element.matches("button, input, select, [role='button'], [role='switch'], a.primary, a.secondary-button") && !element.matches(".puzzle-cell")).flatMap((element) => {
      const rect = element.getBoundingClientRect();
      const iconOnly = !textNodes(element).length && !element.matches("input, select");
      const floor = iconOnly ? 44 : innerHeight <= 700 ? 44 : 48;
      return rect.height < floor - 0.01 || (iconOnly && rect.width < 43.99) ? [{ element: identify(element), width: rect.width, height: rect.height, floor, iconOnly }] : [];
    });
    const pictureFailures = Array.from(document.querySelectorAll(".lesson-photo-img, .activity-photo-img")).flatMap((element) => {
      const rect = element.getBoundingClientRect();
      return !visible(element) || Math.min(rect.width, rect.height) < 159.99 || !inside(rect, viewport) ? [{ element: identify(element), width: rect.width, height: rect.height, visible: visible(element) }] : [];
    });
    const mascotFailures = [];
    const mascots = Array.from(document.querySelectorAll(".mascot-button"));
    if (!mascots.some(visible)) mascotFailures.push({ reason: "Byte ausente ou oculto" });
    for (const element of mascots.filter(visible)) {
      const graphic = element.querySelector("svg, img") || element;
      const rect = graphic.getBoundingClientRect();
      if (!visible(graphic) || Math.min(rect.width, rect.height) < 71.99 || Math.abs(rect.width - rect.height) > 1 || !inside(rect, viewport)) mascotFailures.push({ element: identify(element), width: rect.width, height: rect.height, reason: "Byte deve caber, ser quadrado e medir pelo menos 72px" });
    }
    const bubbleFailures = Array.from(document.querySelectorAll(".mascot-bubble, .welcome-dialog-bubble, [class*='speech-bubble']")).filter(visible).flatMap((element) => {
      let parent = element.closest(".home-feature-companion, .welcome-hero-zone, [class*='mascot-zone'], .progress-hero") || element.parentElement;
      while (parent && getComputedStyle(parent).display === "contents") parent = parent.parentElement;
      const rect = element.getBoundingClientRect();
      return !parent || !inside(rect, viewport) || !inside(rect, parent.getBoundingClientRect()) ? [{ element: identify(element), parent: parent ? identify(parent) : null, reason: "Balão fora do contêiner" }] : [];
    });
    const contentOverlap = [];
    const contentTexts = Array.from(document.querySelectorAll(".lesson-main-text, .byte-tip-text, .question-prompt-text, .answer-text, .hint-spotlight-text, .feedback.gentle-error > span, .next-step-label")).filter(visible);
    const contentPictures = Array.from(document.querySelectorAll(".lesson-photo-img, .activity-photo-img")).filter(visible);
    const contentBubbles = Array.from(document.querySelectorAll(".mascot-bubble, [class*='speech-bubble']")).filter(visible);
    const overlaps = (first, second) => Math.min(first.right, second.right) - Math.max(first.left, second.left) > 1 && Math.min(first.bottom, second.bottom) - Math.max(first.top, second.top) > 1;
    for (const element of contentTexts) {
      const range = document.createRange();
      range.selectNodeContents(element);
      const rects = Array.from(range.getClientRects()).filter((rect) => rect.width > 0 && rect.height > 0);
      for (const other of [...contentPictures, ...contentBubbles]) {
        if (!other.contains(element) && rects.some((rect) => overlaps(rect, other.getBoundingClientRect()))) contentOverlap.push({ element: identify(element), overlappedBy: identify(other), reason: "Texto educativo coberto por foto ou balão" });
      }
    }
    for (const picture of contentPictures) for (const bubble of contentBubbles) {
      if (overlaps(picture.getBoundingClientRect(), bubble.getBoundingClientRect())) contentOverlap.push({ element: identify(picture), overlappedBy: identify(bubble), reason: "Foto educativa coberta pelo balão" });
    }
    const textClipping = [];
    const walker = document.createTreeWalker(document.querySelector(".shell"), NodeFilter.SHOW_TEXT);
    while (walker.nextNode()) {
      const node = walker.currentNode;
      const element = node.parentElement;
      if (!node.textContent.trim() || !element || !visible(element) || element.closest("svg, [aria-hidden='true'], .sr-only, .skip-link, .routine-badge, .question-panel-number, .stepper-circle, script, style")) continue;
      const range = document.createRange();
      range.selectNodeContents(node);
      const rects = Array.from(range.getClientRects()).filter((rect) => rect.width > 0 && rect.height > 0);
      const control = element.closest("button, a[href], input, select, [role='button'], [role='switch']");
      let reason = rects.some((rect) => !inside(rect, viewport)) ? "Texto fora do viewport" : "";
      if (!reason && control && !control.matches("a:not(.primary):not(.secondary-button), .puzzle-cell")) {
        const box = control.getBoundingClientRect();
        const style = getComputedStyle(control);
        const contentBox = {
          left: box.left + parseFloat(style.paddingLeft) + parseFloat(style.borderLeftWidth),
          top: box.top + parseFloat(style.paddingTop) + parseFloat(style.borderTopWidth),
          right: box.right - parseFloat(style.paddingRight) - parseFloat(style.borderRightWidth),
          bottom: box.bottom - parseFloat(style.paddingBottom) - parseFloat(style.borderBottomWidth)
        };
        if (rects.some((rect) => !inside(rect, contentBox))) reason = "Texto fora da área de conteúdo de " + identify(control);
      }
      for (let parent = element; !reason && parent && parent !== document.body; parent = parent.parentElement) {
        const style = getComputedStyle(parent);
        if (style.display !== "contents" && /hidden|clip|auto|scroll/.test(style.overflowX + " " + style.overflowY) && rects.some((rect) => !inside(rect, parent.getBoundingClientRect()))) reason = "Texto cortado por " + identify(parent);
      }
      if (reason) textClipping.push({ element: identify(element), text: node.textContent.trim().slice(0, 48), reason });
    }
    const focusFailures = [];
    const previouslyFocused = document.activeElement;
    for (const element of controls.filter((control) => !control.disabled && control.tabIndex >= 0)) {
      element.focus({ preventScroll: true });
      const style = getComputedStyle(element);
      const width = parseFloat(style.outlineWidth) || 0;
      const floor = 3;
      const margin = Math.max(0, width + (parseFloat(style.outlineOffset) || 0));
      const rect = element.getBoundingClientRect();
      let reason = document.activeElement !== element ? "Controle não recebe foco" : style.outlineStyle === "none" || width < floor - 0.01 ? "Foco abaixo de " + floor + "px" : !inside(rect, viewport, margin) ? "Foco fora do viewport" : "";
      for (let parent = element.parentElement; !reason && parent && parent !== document.body; parent = parent.parentElement) {
        const parentStyle = getComputedStyle(parent);
        if (parentStyle.display !== "contents" && /hidden|clip|auto|scroll/.test(parentStyle.overflowX + " " + parentStyle.overflowY) && !inside(rect, parent.getBoundingClientRect(), margin)) reason = "Foco cortado por " + identify(parent);
      }
      if (!reason && margin > 0) {
        const neighbor = controls.find((other) => {
          if (other === element || element.contains(other) || other.contains(element)) return false;
          const otherRect = other.getBoundingClientRect();
          return Math.min(rect.right + margin, otherRect.right) - Math.max(rect.left - margin, otherRect.left) > 1 && Math.min(rect.bottom + margin, otherRect.bottom) - Math.max(rect.top - margin, otherRect.top) > 1;
        });
        if (neighbor) reason = "Foco sobrepõe " + identify(neighbor);
      }
      if (reason) focusFailures.push({ element: identify(element), outlineWidth: width, reason });
    }
    if (previouslyFocused && previouslyFocused.isConnected) previouslyFocused.focus({ preventScroll: true });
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
      fontFailures,
      buttonFailures,
      pictureFailures,
      mascotFailures,
      bubbleFailures,
      contentOverlap,
      controlOverlap,
      textClipping,
      focusFailures,
      visibleControls: controls.length
    };
  }, { verifyImages: Boolean(checkImages) });
  currentCase = { ...page.viewportSize(), route: metrics.route, state: label };
  for (const [check, failed, details] of [
    ["page-scroll-x", metrics.documentOverflowX > 2 || Math.abs(metrics.scrollX) > 2, { overflow: metrics.documentOverflowX, scroll: metrics.scrollX }],
    ["page-scroll-y", metrics.documentOverflowY > 2 || Math.abs(metrics.scrollY) > 2, { overflow: metrics.documentOverflowY, scroll: metrics.scrollY }],
    ...["outside", "blocked", "innerScrollers", "brokenImages", "fontFailures", "buttonFailures", "pictureFailures", "mascotFailures", "bubbleFailures", "contentOverlap", "controlOverlap", "textClipping", "focusFailures"].map((check) => [check, metrics[check].length > 0, metrics[check]])
  ]) if (failed) recordFailure(check, details);
  return metrics;
}

async function fillGeometry(page, route, label) {
  const result = await page.evaluate((currentRoute) => {
    const rect = (selector) => {
      const element = document.querySelector(selector);
      if (!element) return null;
      let box = element.getBoundingClientRect();
      if (getComputedStyle(element).display === "contents") {
        const boxes = Array.from(element.querySelectorAll("*")).filter((child) => {
          const style = getComputedStyle(child);
          const rect = child.getBoundingClientRect();
          return style.display !== "none" && style.visibility !== "hidden" && Number(style.opacity) !== 0 && rect.width > 0 && rect.height > 0;
        }).map((child) => child.getBoundingClientRect());
        if (boxes.length) {
          box = { left: Math.min(...boxes.map((box) => box.left)), top: Math.min(...boxes.map((box) => box.top)), right: Math.max(...boxes.map((box) => box.right)), bottom: Math.max(...boxes.map((box) => box.bottom)) };
          box.width = box.right - box.left;
          box.height = box.bottom - box.top;
        }
      }
      return { left: box.left, top: box.top, right: box.right, bottom: box.bottom, width: box.width, height: box.height };
    };
    const compare = (childSelector, parentSelector, sides, tolerance, fill = true) => {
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
      const failures = sides.filter((side) => inset[side] < -2 || (fill && inset[side] > Math.max(tolerance, parseFloat(parentStyle.getPropertyValue("padding-" + side)) + 2)));
      return { childSelector, parentSelector, inset, failures, coverage: fill ? "fill" : "contained" };
    };

    const rootByRoute = {
      welcome: [".welcome-desktop-grid", ".welcome-card-modern", ["left", "top", "right", "bottom"], 26],
      home: [".home-dashboard", ".page-home", ["left", "right", "bottom"], 26],
      profile: [".profile-desktop-grid", ".profile-card", ["left", "top", "right", "bottom"], 26],
      tutorial: [".tutorial-desktop-grid", ".tutorial-card-modern", ["left", "top", "right", "bottom"], 26],
      modules: [".map-desktop-grid", ".module-picker", ["left", "right", "bottom"], 18],
      lesson: [".lesson-desktop-split", ".lesson-card", ["left", "right", "bottom"], 18],
      activity: [".activity-desktop-split", ".question-card", ["left", "right", "bottom"], 18],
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
      settings: [".settings-comfort-hero", ".settings-card-visual", "#settings-panel"]
    };
    const pair = pairedColumns[currentRoute];
    if (pair && pair.every((selector) => document.querySelector(selector))) {
      const flattened = pair.slice(0, 2).some((selector) => getComputedStyle(document.querySelector(selector)).display === "contents");
      const parent = flattened && currentRoute === "activity" ? ".question-card" : pair[2];
      const stacked = currentRoute === "settings";
      checks.push(compare(pair[0], parent, flattened || stacked ? ["left", "top", "right", "bottom"] : ["top", "bottom"], 2, !flattened && !stacked));
      checks.push(compare(pair[1], parent, flattened || stacked ? ["left", "top", "right", "bottom"] : ["top", "bottom"], 2, !flattened && !stacked));
    }
    if (currentRoute === "adult") {
      checks.push(compare(".progress-categories-col", ".progress-dashboard", ["left", "top", "right", "bottom"], 2, false));
      checks.push(compare(".progress-resume-col", ".progress-dashboard", ["left", "top", "right", "bottom"], 2, false));
    }
    return checks;
  }, route);
  const failures = result.filter((check) => check.missing || (check.failures && check.failures.length));
  if (failures.length) recordFailure("panel-fill", failures);
  return result;
}

async function matrix(page) {
  for (const viewport of viewports) {
    await page.setViewportSize(viewport);
    for (const name of selectedRoutes) {
      currentCase = { ...viewport, route: name };
      try {
        await openRoute(page, name);
        const metrics = await geometry(page, viewport.width + "x" + viewport.height + " / " + name, true);
        const fills = await fillGeometry(page, name, viewport.width + "x" + viewport.height + " / " + name);
        if (name !== "welcome") {
          softAssert.strictEqual(await page.locator(".app-navigation .nav-destination").count(), 4, "Quatro destinos no desktop");
          const currentDestinations = await page.locator(".app-navigation [aria-current=page]").count();
          if (["profile", "tutorial"].includes(name)) softAssert.strictEqual(currentDestinations, 0, "Tela auxiliar sem destino falso em " + name);
          else softAssert.strictEqual(currentDestinations, 1, "Um destino atual em " + name);
          softAssert.ok(await page.locator(".desktop-toolbar").isVisible(), "Barra de contexto visível em " + name);
        }
        report.viewports.push({ ...viewport, route: name, controls: metrics.visibleControls });
        report.fillChecks.push({ ...viewport, route: name, checks: fills.length });
      } catch (error) {
        recordFailure("route-error", String(error.message || error));
        report.viewports.push({ ...viewport, route: name, error: String(error.message || error) });
      }
    }
  }
}

async function onboardingStates(page) {
  const onboarding = ["welcome", "home", "profile", "tutorial"].filter((name) => selectedRoutes.includes(name));
  if (!onboarding.length) return;
  const baseline = await page.evaluate(() => ({
    state: JSON.parse(JSON.stringify(state)),
    voice: voicePreferences.get(),
    progress: JSON.parse(JSON.stringify(moduleProgress)),
    progressKey: progressModuleKey,
    storage: Object.fromEntries(Object.keys(localStorage).map((key) => [key, localStorage.getItem(key)])),
    messages: Object.fromEntries(Object.entries(mascotScreenMessages).map(([name, messages]) => [name, messages.slice()])),
    indices: { ...mascotScreenIndices },
    longestSession: categories.flatMap((category) => category.modules.map((module, index) => ({ categoryKey: category.key, index, title: module.title }))).sort((a, b) => b.title.length - a.title.length)[0]
  }));
  const restore = async () => page.evaluate((saved) => {
    tutorialCancelDrag();
    cancelSpeech("layout-fixture");
    Object.assign(state, saved.state);
    Object.keys(moduleProgress).forEach((key) => delete moduleProgress[key]);
    Object.assign(moduleProgress, saved.progress);
    progressModuleKey = saved.progressKey;
    localStorage.clear();
    Object.entries(saved.storage).forEach(([key, value]) => localStorage.setItem(key, value));
    Object.entries(saved.messages).forEach(([name, messages]) => mascotScreenMessages[name].splice(0, Infinity, ...messages));
    Object.keys(mascotScreenIndices).forEach((key) => delete mascotScreenIndices[key]);
    Object.assign(mascotScreenIndices, saved.indices);
    voiceController.configure(saved.voice);
    window.__layoutHoldSpeech = false;
  }, baseline);
  const visit = async (name, label, values, action, freshProgress = false) => {
    await restore();
    currentCase = { ...page.viewportSize(), route: name, state: label };
    try {
      await page.evaluate(({ destination, values, freshProgress }) => {
        Object.assign(state, values);
        if (freshProgress) {
          Object.keys(moduleProgress).forEach((key) => delete moduleProgress[key]);
          progressModuleKey = null;
          state.lessonsCompleted = [];
          state.questionsCompleted = [];
          state.foundWords = [];
        }
        voiceController.configure({ mode: values.voiceMode || "off" });
        state.narration = state.voiceMode !== "off";
        go(destination, { skipNarration: true });
      }, { destination: name, values, freshProgress });
      await settle(page);
      if (action) await action();
      await geometry(page, label, true);
      await fillGeometry(page, name, label);
      report.stateChecks.push({ ...page.viewportSize(), route: name, state: label });
    } catch (error) { recordFailure("onboarding-state-error", String(error.message || error)); }
  };
  for (const viewport of viewports) {
    await page.setViewportSize(viewport);
    await page.keyboard.press("Tab");
    await page.locator(".skip-link").focus();
    const skipLink = await page.locator(".skip-link").boundingBox();
    currentCase = { ...viewport, route: await page.evaluate(() => state.page), state: "Atalho de teclado para o conteúdo" };
    softAssert.ok(skipLink && skipLink.x >= 0 && skipLink.y >= 0 && skipLink.x + skipLink.width <= viewport.width && skipLink.y + skipLink.height <= viewport.height, "Atalho de teclado fica visível ao receber foco");
    await page.keyboard.press("Enter");
    softAssert.strictEqual(await page.evaluate(() => document.activeElement.id), "main-content", "Enter no atalho move o foco para o conteúdo");
    if (onboarding.includes("welcome")) {
      for (const mode of ["off", "manual", "automatic"]) for (const music of [false, true]) {
        await visit("welcome", "welcome / voz " + mode + " / música " + music, { voiceMode: mode, music }, async () => {
          softAssert.strictEqual(await page.locator(".welcome-music-row [role=switch]").getAttribute("aria-checked"), String(music), "Escolha de música preservada");
        });
      }
    }
    if (onboarding.includes("home")) {
      for (const scenario of [
        { label: "conhecer Byte", values: { tutorialDone: false, activeModule: null, activeModulePage: null }, cta: "Conhecer o Byte" },
        { label: "escolher perfil", values: { tutorialDone: true, level: 0, activeModule: null, activeModulePage: null }, cta: "Escolher meu ritmo" },
        { label: "começar", values: { tutorialDone: true, level: 1, activeModule: null, activeModulePage: null, completed: {} }, cta: "Começar a aprender", fresh: true },
        { label: "sessão anterior concluída / " + baseline.longestSession.title, values: { tutorialDone: true, level: 1, activeCategory: baseline.longestSession.categoryKey, moduleIndex: baseline.longestSession.index, completed: { "computer-0": true, [baseline.longestSession.categoryKey + "-" + baseline.longestSession.index]: true }, activeModule: { categoryKey: baseline.longestSession.categoryKey, index: baseline.longestSession.index }, activeModulePage: "crossword" }, cta: "Continuar de onde parei", session: true }
      ]) {
        await visit("home", "home / " + scenario.label, scenario.values, async () => {
          softAssert.ok((await page.locator(".mission-play-btn").innerText()).includes(scenario.cta), "CTA Home: " + scenario.cta);
          if (scenario.session) {
            softAssert.strictEqual(await page.locator(".session-return").count(), 1, "Sessão longa tem botão real de retomada");
            softAssert.strictEqual(await page.locator(".session-return b").innerText(), baseline.longestSession.title, "Retomada mostra o maior título real do catálogo");
          }
        }, scenario.fresh);
      }
    }
    if (onboarding.includes("profile")) for (const level of [1, 2, 3]) {
      await visit("profile", "profile / apoio " + level, { level }, async () => {
        softAssert.strictEqual(await page.locator(".level-choice.chosen").count(), 1, "Um perfil escolhido");
        softAssert.ok(await page.locator(".level-choice").nth(level - 1).evaluate((element) => element.classList.contains("chosen")), "Perfil " + level + " permanece escolhido");
      });
    }
    if (onboarding.includes("tutorial")) {
      for (const step of [0, 1, 2]) for (const done of [false, true]) {
        await visit("tutorial", "tutorial / passo " + step + " / concluído " + done, { tutorialStep: step, tutorialStepDone: done, tutorialDragging: false, tutorialDragOver: false }, async () => {
          softAssert.strictEqual(await page.locator(".tutorial-next-btn").count(), done ? 1 : 0, "Avanço só após praticar o passo " + step);
        });
      }
      await visit("tutorial", "tutorial / estrela sobre o encaixe", { tutorialStep: 1, tutorialStepDone: false }, async () => {
        await page.evaluate(() => {
          const star = document.querySelector(".drag-star");
          const start = star.getBoundingClientRect();
          const target = document.querySelector(".drag-target").getBoundingClientRect();
          tutorialStartDrag({ preventDefault() {}, currentTarget: star, clientX: start.left + start.width / 2, clientY: start.top + start.height / 2 });
          tutorialMoveDrag({ preventDefault() {}, clientX: target.left + target.width / 2, clientY: target.top + target.height / 2 });
        });
        softAssert.ok(await page.locator(".drag-target.target-hover").count(), "Encaixe reconhece estrela durante o arraste");
      });
    }
    for (const name of onboarding) for (const step of name === "tutorial" ? [0, 1, 2] : [null]) for (const mode of ["off", "manual"]) {
      await visit(name, name + (step === null ? "" : " / passo " + step + " concluído") + " / Byte mensagem longa / voz " + mode + " / Super Tranquilo", { voiceMode: mode, reduceMotion: true, visualDensity: "low", ...(step === null ? {} : { tutorialStep: step, tutorialStepDone: true }) }, async () => {
        await page.evaluate((name) => {
          const messages = mascotScreenMessages[name];
          messages.push("Aqui você pode aprender no seu ritmo. Você pode pedir uma dica sempre que precisar.");
          mascotScreenIndices[name] = messages.length - 2;
          window.__layoutHoldSpeech = true;
        }, name);
        await page.locator(".mascot-button").first().click({ timeout: 1000 });
        await settle(page);
        softAssert.ok((await page.locator("#mascotBubble").innerText()).includes("Você pode pedir uma dica"), "Clique do Byte mostra a mensagem longa");
        softAssert.strictEqual(await page.locator("body").getAttribute("data-calm"), "1", "Super Tranquilo mantém a tela calma");
      });
    }
  }
  await restore();
  report.dynamicChecks.push("Estados de onboarding em " + viewports.length + " viewports: " + onboarding.join(", "));
}

async function learningStates(page) {
  const learning = ["modules", "lesson", "activity"].filter((name) => selectedRoutes.includes(name));
  if (!learning.length) return;
  const baseline = await page.evaluate(() => ({
    state: JSON.parse(JSON.stringify(state)), voice: voicePreferences.get(),
    progress: JSON.parse(JSON.stringify(moduleProgress)), progressKey: progressModuleKey,
    storage: Object.fromEntries(Object.keys(localStorage).map((key) => [key, localStorage.getItem(key)])),
    messages: Object.fromEntries(Object.entries(mascotScreenMessages).map(([name, messages]) => [name, messages.slice()])),
    indices: { ...mascotScreenIndices }
  }));
  const catalogue = await page.evaluate(() => {
    const lessons = categories.flatMap((category) => category.modules.flatMap((module, moduleIndex) => module.lessons.map((lesson, lessonIndex) => ({
      categoryKey: category.key, moduleIndex, lessonIndex, title: module.title, text: lesson.text,
      support: lessonSupportCopy(module.topic, lessonIndex), principalLength: lesson.text.length,
      supportLength: lessonSupportCopy(module.topic, lessonIndex).length
    }))));
    const questions = categories.flatMap((category) => category.modules.flatMap((module, moduleIndex) => module.questions.map((question, questionIndex) => ({
      categoryKey: category.key, moduleIndex, questionIndex, title: module.title, ...question,
      promptLength: question.text.length, alternativesLength: question.options.reduce((sum, option) => sum + option.length, 0),
      optionLength: Math.max(...question.options.map((option) => option.length)), hintLength: question.hint.length
    }))));
    const maximum = (entries, metric) => entries.reduce((best, entry) => !best || entry[metric] > best[metric] ? entry : best, null);
    return {
      categories: categories.map((category) => ({ key: category.key, modules: category.modules.map((module) => module.title) })),
      longestSession: maximum(categories.flatMap((category) => category.modules.map((module, moduleIndex) => ({ categoryKey: category.key, moduleIndex, title: module.title, titleLength: module.title.length }))), "titleLength"),
      lessonExtremes: [0, 1, 2].flatMap((step) => {
        const entries = lessons.filter((lesson) => lesson.lessonIndex === step);
        return ["principalLength", "supportLength"].map((metric) => ({ metric, ...maximum(entries, metric) }));
      }),
      principalLesson: maximum(lessons, "principalLength"),
      questionExtremes: ["promptLength", "alternativesLength", "optionLength", "hintLength"].map((metric) => ({ metric, ...maximum(questions, metric) })),
      lessonCount: lessons.length, questionCount: questions.length
    };
  });
  report.catalogueExtremes = {
    lessonCount: catalogue.lessonCount, questionCount: catalogue.questionCount,
    session: catalogue.longestSession,
    lessons: catalogue.lessonExtremes.map(({ categoryKey, moduleIndex, lessonIndex, metric, principalLength, supportLength }) => ({ categoryKey, moduleIndex, lessonIndex, metric, principalLength, supportLength })),
    questions: catalogue.questionExtremes.map(({ categoryKey, moduleIndex, questionIndex, metric, promptLength, alternativesLength, optionLength, hintLength }) => ({ categoryKey, moduleIndex, questionIndex, metric, promptLength, alternativesLength, optionLength, hintLength }))
  };
  const restore = async () => page.evaluate((saved) => {
    cancelSpeech("layout-fixture");
    Object.assign(state, saved.state);
    Object.keys(moduleProgress).forEach((key) => delete moduleProgress[key]);
    Object.assign(moduleProgress, saved.progress);
    progressModuleKey = saved.progressKey;
    localStorage.clear();
    Object.entries(saved.storage).forEach(([key, value]) => localStorage.setItem(key, value));
    Object.entries(saved.messages).forEach(([name, messages]) => mascotScreenMessages[name].splice(0, Infinity, ...messages));
    Object.keys(mascotScreenIndices).forEach((key) => delete mascotScreenIndices[key]);
    Object.assign(mascotScreenIndices, saved.indices);
    voiceController.configure(saved.voice);
    window.__layoutHoldSpeech = false;
  }, baseline);
  const visibleContent = async (selector, count, label) => {
    const elements = await page.locator(selector).evaluateAll((elements) => elements.map((element) => {
      const style = getComputedStyle(element);
      const rect = element.getBoundingClientRect();
      let rendered = style.display !== "none" && style.visibility !== "hidden" && rect.width > 0 && rect.height > 0;
      for (let parent = element; rendered && parent; parent = parent.parentElement) if (Number(getComputedStyle(parent).opacity) === 0) rendered = false;
      return { rendered, contained: rect.left >= -1 && rect.top >= -1 && rect.right <= innerWidth + 1 && rect.bottom <= innerHeight + 1 };
    }));
    softAssert.strictEqual(elements.length, count, label + ": quantidade de elementos preservada");
    softAssert.ok(elements.every((element) => element.rendered && element.contained), label + ": todos os elementos efetivamente visíveis no viewport");
  };
  const content = async (name, entry) => {
    if (name === "lesson") {
      await visibleContent(".lesson-main-text", 1, "Texto real da lição");
      await visibleContent(".byte-tip-text", 1, "Dica real da lição");
      softAssert.strictEqual(await page.locator(".lesson-main-text").textContent(), entry.text, "Lição mantém o maior texto real completo");
      softAssert.strictEqual(await page.locator(".byte-tip-text").textContent(), entry.support, "Lição mantém a dica real completa");
      softAssert.strictEqual(await page.locator(".lesson-step-tab[aria-selected=true]").count(), 1, "Uma etapa da lição selecionada");
      softAssert.strictEqual(await page.locator(".lesson-photo-img:visible").count(), 1, "Foto da lição permanece visível");
    }
    if (name === "activity") {
      await visibleContent(".question-prompt-text", 1, "Enunciado real");
      await visibleContent(".answer-text", 4, "Quatro textos reais das alternativas");
      softAssert.strictEqual(await page.locator(".question-prompt-text").textContent(), entry.text, "Pergunta mantém o maior enunciado real completo");
      softAssert.deepStrictEqual(await page.locator(".answer-text").allTextContents(), entry.options, "As quatro alternativas completas permanecem na tela");
      softAssert.strictEqual(await page.locator(".answer-option:visible").count(), 4, "Quatro alternativas visíveis antes e depois de dica e feedback");
      softAssert.strictEqual(await page.locator(".activity-photo-img:visible").count(), 1, "Foto da atividade permanece visível após dica e feedback");
    }
  };
  const check = async (name, label, entry) => {
    currentCase = { ...page.viewportSize(), route: name, state: label };
    if (name === "modules") {
      const cards = await page.locator(".trail-node").count();
      await visibleContent(".module-card-copy > b", cards, "Títulos dos módulos");
      await visibleContent(".trail-icon", cards, "Capas dos módulos");
      await visibleContent(".session-return b", 1, "Retomada com o maior título real");
      softAssert.strictEqual(await page.locator(".session-return b").textContent(), catalogue.longestSession.title, "Retomada usa explicitamente o maior título global");
    }
    if (entry) await content(name, entry);
    await geometry(page, label, true);
    await fillGeometry(page, name, label);
    report.stateChecks.push({ ...page.viewportSize(), route: name, state: label });
  };
  const visit = async (name, label, entry, mode = "off", values = {}, action) => {
    await restore();
    currentCase = { ...page.viewportSize(), route: name, state: label };
    try {
      await page.evaluate(({ destination, entry, mode, values, longestSession }) => {
        voiceController.configure({ mode });
        Object.assign(state, { voiceMode: mode, narration: mode !== "off", tutorialDone: true, reduceMotion: true, visualDensity: "low", completed: { "computer-0": true }, ...(destination === "modules" ? { activeModule: { categoryKey: longestSession.categoryKey, index: longestSession.moduleIndex }, activeModulePage: "lesson" } : {}) }, values);
        if (entry) {
          openModule(entry.categoryKey, entry.moduleIndex);
          state.lessonIndex = entry.lessonIndex || 0;
          state.questionIndex = entry.questionIndex || 0;
          state.questionsCompleted = destination === "activity" ? currentModule().questions.map((_, index) => index).slice(0, state.questionIndex) : [];
          state.lessonsCompleted = destination === "lesson" ? [] : currentModule().lessons.map((_, index) => index);
        }
        go(prepareModuleStage(destination), { skipNarration: true });
      }, { destination: name, entry, mode, values, longestSession: catalogue.longestSession });
      await settle(page);
      const actionEntry = action ? await action() : undefined;
      const actualRoute = await page.evaluate(() => state.page);
      softAssert.strictEqual(actualRoute, name, "Estado de aprendizagem abre a rota esperada");
      await check(actualRoute, label, actionEntry === undefined ? entry : actionEntry);
    } catch (error) { recordFailure("learning-state-error", String(error.message || error)); }
  };
  const byteMessage = "Aqui você pode aprender no seu ritmo. Você pode pedir uma dica sempre que precisar";
  assert.strictEqual(byteMessage.length, 82, "Mensagem extrema do Byte tem 82 caracteres");
  const byte = async (name) => {
    await page.evaluate(({ name, message }) => {
      const messages = mascotScreenMessages[name];
      messages.push(message);
      mascotScreenIndices[name] = messages.length - 2;
      window.__layoutHoldSpeech = true;
    }, { name, message: byteMessage });
    await page.locator(".mascot-button").first().click({ timeout: 1000 });
    await settle(page);
    softAssert.strictEqual(await page.locator("#mascotBubble .bubble-text, #mascotBubble > b").textContent(), byteMessage, "Byte mostra a mensagem inteira de 82 caracteres");
  };
  const questionExtremes = catalogue.questionExtremes.filter((entry, index, entries) => entries.findIndex((other) => other.categoryKey === entry.categoryKey && other.moduleIndex === entry.moduleIndex && other.questionIndex === entry.questionIndex) === index);
  const answerQuestion = async (correct) => {
    await page.evaluate((correct) => {
      const item = currentModule().questions[state.questionIndex];
      const index = item.options.findIndex((option) => (option === item.answer) === correct);
      answer(encodeURIComponent(item.options[index]), document.querySelectorAll(".answer-option")[index]);
    }, correct);
    await settle(page);
  };
  for (const viewport of viewports) {
    await page.setViewportSize(viewport);
    if (learning.includes("modules")) {
      for (const category of catalogue.categories) for (const pageIndex of [...new Set([0, Math.ceil(category.modules.length / 6) - 1])]) {
        await visit("modules", "modules / " + category.key + " / página " + (pageIndex + 1), null, "off", { catalogCategory: category.key === "computer" ? "windows" : "computer", activeCategory: "computer", moduleIndex: 0, moduleQuery: "", moduleFilter: "all", modulePage: 0 }, async () => {
          await page.locator(".category-card").nth(catalogue.categories.indexOf(category)).click();
          softAssert.strictEqual(await page.evaluate(() => state.catalogCategory), category.key, "Clique abre a área escolhida");
          for (let index = 0; index < pageIndex; index += 1) await page.locator(".module-pager button").last().click();
          const expected = category.modules.slice(pageIndex * 6, pageIndex * 6 + 6).map((title, index) => String(pageIndex * 6 + index + 1).padStart(2, "0") + ". " + title);
          softAssert.deepStrictEqual(await page.locator(".module-card-copy > b").allTextContents(), expected, "Primeira e última página mantêm todos os títulos reais");
          softAssert.strictEqual(await page.locator(".category-card[aria-selected=true]").count(), 1, "Uma área selecionada");
          softAssert.strictEqual(await page.locator(".module-pager button").first().isDisabled(), pageIndex === 0, "Anterior só habilita fora da primeira página");
          softAssert.strictEqual(await page.locator(".module-pager button").last().isDisabled(), pageIndex === Math.ceil(category.modules.length / 6) - 1, "Próxima bloqueia na última página");
        });
      }
      const category = catalogue.categories.find((entry) => entry.key === catalogue.longestSession.categoryKey);
      await visit("modules", "modules / busca pelo maior título real", null, "manual", { catalogCategory: category.key, modulePage: 0, moduleQuery: "", moduleFilter: "all" }, async () => {
        const title = catalogue.longestSession.title;
        await page.locator("#module-search").fill(title);
        await page.locator(".catalog-tools button[type=submit]").click();
        softAssert.deepStrictEqual(await page.locator(".module-card-copy > b").allTextContents(), category.modules.map((value, index) => ({ value, index })).filter((entry) => entry.value === title).map((entry) => String(entry.index + 1).padStart(2, "0") + ". " + entry.value), "Busca mantém o título completo do resultado real");
      });
      await visit("modules", "modules / busca sem resultado / consulta de 80 caracteres", null, "manual", { catalogCategory: category.key, modulePage: 0, moduleQuery: "", moduleFilter: "all" }, async () => {
        await page.locator("#module-search").fill("z".repeat(80));
        await page.locator(".catalog-tools button[type=submit]").click();
        softAssert.strictEqual(await page.locator(".catalog-empty:visible").count(), 1, "Busca vazia oferece limpeza dos filtros");
        softAssert.strictEqual(await page.locator(".trail-node").count(), 0, "Busca não inventa resultados");
      });
      await visit("modules", "modules / limpar busca e avançar/voltar página", null, "manual", { catalogCategory: category.key, modulePage: 0, moduleQuery: "z".repeat(80), moduleFilter: "all" }, async () => {
        await page.locator(".catalog-empty button").click();
        await page.locator(".module-pager button").last().click();
        softAssert.strictEqual(await page.evaluate(() => state.modulePage), 1, "Próxima abre a segunda página");
        await check("modules", "modules / paginação real / segunda página");
        await page.locator(".module-pager button").first().click();
        softAssert.strictEqual(await page.evaluate(() => state.modulePage), 0, "Anterior retorna à primeira página");
        softAssert.strictEqual(await page.locator("#module-search").inputValue(), "", "Limpar filtros apaga a consulta");
      });
      for (const filter of ["available", "started", "done"]) {
        await visit("modules", "modules / filtro " + filter, null, "off", { catalogCategory: "computer", activeCategory: "computer", moduleIndex: 0, moduleQuery: "", moduleFilter: "all", modulePage: 0 }, async () => {
          await page.evaluate(() => { moduleProgress["computer-1"] = { lessons: [0], questions: [], page: "lesson" }; });
          await page.locator("#module-status").selectOption(filter);
          const statuses = await page.locator(".module-card-status").allTextContents();
          softAssert.ok(statuses.length > 0 && statuses.every((status) => status.includes({ available: "Disponível", started: "Em andamento", done: "Concluído" }[filter])), "Filtro mostra somente a situação escolhida");
        });
      }
      await visit("lesson", "modules / catálogo bloqueado antes da primeira missão", null, "off", { completed: {}, activeCategory: "computer", moduleIndex: 0, lessonIndex: 0 }, async () => {
        await page.evaluate(() => {
          state.completed = {};
          state.lessonsCompleted = []; state.questionsCompleted = []; state.foundWords = [];
          delete moduleProgress["computer-0"]; progressModuleKey = null;
          go("modules", { skipNarration: true });
        });
        softAssert.deepStrictEqual(await page.evaluate(() => [state.page, state.activeCategory, state.moduleIndex]), ["lesson", "computer", 0], "Catálogo exige a primeira missão");
        softAssert.deepStrictEqual(await page.locator(".macro-step-pill").evaluateAll((buttons) => buttons.map((button) => !button.disabled)), [true, false, false], "Primeira missão mantém Pratique e Palavras bloqueados");
      });
      for (const mode of ["off", "manual"]) await visit("modules", "modules / Byte 82 caracteres / voz " + mode, null, mode, { catalogCategory: category.key, moduleQuery: "", moduleFilter: "all", modulePage: 0 }, () => byte("modules"));
    }
    if (learning.includes("lesson")) {
      for (const entry of catalogue.lessonExtremes) for (const mode of ["off", "manual"]) {
        await visit("lesson", "lesson / etapa " + (entry.lessonIndex + 1) + " / máximo " + entry.metric + " / " + entry.categoryKey + "-" + entry.moduleIndex + " / voz " + mode, entry, mode);
      }
      for (const mode of ["off", "manual"]) await visit("lesson", "lesson / maior texto principal / Byte 82 caracteres / voz " + mode, catalogue.principalLesson, mode, {}, () => byte("lesson"));
      await visit("lesson", "lesson / maior texto principal / narração em andamento", catalogue.principalLesson, "manual", {}, async () => {
        await page.evaluate(() => { window.__layoutHoldSpeech = true; });
        await page.locator(".lesson-audio-actions .listen-button").click();
        await settle(page);
        softAssert.strictEqual(await page.evaluate(() => state.speaking), true, "Lição permanece completa durante a narração");
      });
      await visit("lesson", "lesson / navegação real pelas três etapas", catalogue.lessonExtremes[0], "off", {}, async () => {
        const expected = await page.evaluate(() => currentModule().lessons.map((lesson, lessonIndex) => ({ text: lesson.text, support: lessonSupportCopy(currentModule().topic, lessonIndex) })));
        for (const step of [0, 1, 2]) {
          await page.locator(".lesson-step-tab").nth(step).click();
          softAssert.strictEqual(await page.evaluate(() => state.lessonIndex), step, "Aba abre a etapa " + (step + 1));
          await check("lesson", "lesson / aba real " + (step + 1), expected[step]);
        }
        await page.locator(".previous-lesson-btn").click();
        softAssert.strictEqual(await page.evaluate(() => state.lessonIndex), 1, "Etapa anterior retorna à segunda etapa");
        return expected[1];
      });
    }
    if (learning.includes("activity")) {
      for (const entry of questionExtremes) for (const mode of ["off", "manual"]) {
        const prefix = "activity / máximo " + entry.metric + " / " + entry.categoryKey + "-" + entry.moduleIndex + " pergunta " + entry.questionIndex + " / voz " + mode;
        for (const result of ["sem dica", "dica", "erro", "erro após dica", "acerto", "acerto após dica"]) {
          await visit("activity", prefix + " / " + result, entry, mode, {}, async () => {
            if (result === "dica" || result.endsWith("após dica")) {
              await page.locator("#helpButton").click();
              await visibleContent(".hint-spotlight-text", 1, "Maior dica real");
              softAssert.strictEqual(await page.locator(".hint-spotlight-text").textContent(), entry.hint, "Dica mantém seu maior texto real inteiro");
              softAssert.ok(await page.locator("#helpButton").isHidden(), "Dica não mantém o botão redundante");
              await content("activity", entry);
            }
            if (result.startsWith("erro")) {
              await answerQuestion(false);
              await visibleContent(".feedback.gentle-error > span", 1, "Erro mantém retorno para tentar novamente");
              softAssert.strictEqual(await page.locator(".answer-option:disabled").count(), 0, "Erro mantém as quatro opções habilitadas");
            }
            if (result.startsWith("acerto")) {
              await answerQuestion(false);
              await content("activity", entry);
              await answerQuestion(true);
              softAssert.strictEqual(await page.locator(".answer-option:disabled").count(), 4, "Acerto preserva as quatro opções completas");
              softAssert.strictEqual(await page.locator(".next-step-actions .next-button:visible").count(), 1, "Acerto oferece a próxima etapa");
            }
          });
        }
      }
      for (const entry of questionExtremes) for (const mode of ["off", "manual"]) await visit("activity", "activity / máximo " + entry.metric + " / Byte 82 caracteres e dica / voz " + mode, entry, mode, {}, async () => {
        await byte("activity");
        await page.locator("#helpButton").click();
        await visibleContent(".hint-spotlight-text", 1, "Dica real com o Byte");
        softAssert.strictEqual(await page.locator(".hint-spotlight-text").textContent(), entry.hint, "Maior dica real permanece inteira com o balão do Byte");
      });
      const optionsEntry = catalogue.questionExtremes.find((entry) => entry.metric === "alternativesLength");
      await visit("activity", "activity / maior conjunto de alternativas / narração em andamento", optionsEntry, "manual", {}, async () => {
        await page.evaluate(() => { window.__layoutHoldSpeech = true; });
        await page.locator(".alternatives-listen-button").click();
        await settle(page);
        softAssert.strictEqual(await page.evaluate(() => state.speaking), true, "Todas as alternativas permanecem completas durante a voz");
      });
      await visit("activity", "activity / acerto e próxima pergunta reais", optionsEntry, "off", {}, async () => {
        await answerQuestion(true);
        await check("activity", "activity / acerto antes de avançar", optionsEntry);
        await page.locator(".next-step-actions .next-button").click();
        softAssert.strictEqual(await page.evaluate(() => state.questionIndex), optionsEntry.questionIndex + 1, "Próxima pergunta avança uma etapa");
        const expected = await page.evaluate(() => ({ ...currentModule().questions[state.questionIndex] }));
        await content("activity", expected);
        return expected;
      });
    }
  }
  await restore();
  report.dynamicChecks.push("Estados de aprendizagem em " + viewports.length + " viewports: " + learning.join(", ") + "; máximos extraídos de " + catalogue.lessonCount + " lições e " + catalogue.questionCount + " perguntas reais");
}

async function finalStageStates(page) {
  if (!selectedRoutes.some((route) => ["crossword", "complete"].includes(route))) return;
  const baseline = await page.evaluate(() => ({ state: JSON.parse(JSON.stringify(state)), voice: voicePreferences.get(), progress: JSON.parse(JSON.stringify(moduleProgress)), progressKey: progressModuleKey, storage: Object.fromEntries(Object.keys(localStorage).map((key) => [key, localStorage.getItem(key)])) }));
  const entries = await page.evaluate(() => {
    const modules = categories.flatMap((category) => category.modules.map((module, moduleIndex) => ({ categoryKey: category.key, moduleIndex, title: module.title, words: module.words.slice(), sum: module.words.join("").length, longest: Math.max(...module.words.map((word) => word.length)) })));
    const max = (metric) => modules.reduce((best, entry) => entry[metric] > best[metric] ? entry : best);
    return { bank: max("sum"), word: max("longest"), title: modules.reduce((best, entry) => entry.title.length > best.title.length ? entry : best), first: modules[0] };
  });
  const restore = () => page.evaluate((saved) => {
    cancelSpeech("layout-final-stage-fixture"); Object.assign(state, JSON.parse(JSON.stringify(saved.state)));
    Object.keys(moduleProgress).forEach((key) => delete moduleProgress[key]); Object.assign(moduleProgress, JSON.parse(JSON.stringify(saved.progress))); progressModuleKey = saved.progressKey;
    localStorage.clear(); Object.entries(saved.storage).forEach(([key, value]) => localStorage.setItem(key, value)); voiceController.configure(saved.voice);
  }, baseline);
  const open = async (route, entry, mode = "off", completedAll = false) => {
    await restore();
    await page.evaluate(({ route, entry, mode, completedAll }) => {
      Object.assign(state, { completed: { "computer-0": true }, reduceMotion: true, visualDensity: "low", voiceMode: mode, narration: mode !== "off", tutorialDone: true });
      if (completedAll) categories.forEach((category) => category.modules.forEach((_, index) => { state.completed[category.key + "-" + index] = true; }));
      voiceController.configure({ mode }); openModule(entry.categoryKey, entry.moduleIndex); state.foundWords = []; state.foundPaths = {}; state.puzzle = null;
      state.finalTime = "59:59"; go(prepareModuleStage(route), { skipNarration: true });
    }, { route, entry, mode, completedAll });
    await settle(page);
  };
  const check = async (label) => {
    const route = await page.evaluate(() => state.page);
    currentCase = { ...page.viewportSize(), route, state: label };
    await geometry(page, label, true); await fillGeometry(page, route, label);
    if (route === "crossword") {
      const puzzle = await page.evaluate(() => {
        const grid = document.querySelector(".word-grid").getBoundingClientRect();
        const cells = [...document.querySelectorAll(".puzzle-cell")].map((element) => { const r=element.getBoundingClientRect(); return { inside:r.left>=grid.left-1&&r.top>=grid.top-1&&r.right<=grid.right+1&&r.bottom<=grid.bottom+1, font:parseFloat(getComputedStyle(element).fontSize), letter:element.textContent.trim() }; });
        const words = [...document.querySelectorAll(".word-chip")].map((element) => { const r=element.getBoundingClientRect(); return { text:element.querySelector("span").textContent, visible:r.width>0&&r.height>0&&getComputedStyle(element).visibility!=="hidden" }; });
        const intersects = (a,b) => Math.min(a.right,b.right)-Math.max(a.left,b.left)>1&&Math.min(a.bottom,b.bottom)-Math.max(a.top,b.top)>1;
        return { square:Math.abs(grid.width-grid.height)<=1, rows:document.querySelectorAll(".puzzle-row").length, cells, words, expected:currentModule().words, covered:[...document.querySelectorAll(".crossword-actions button,.word-chip,.mascot-floating-bubble")].filter((e)=>{const r=e.getBoundingClientRect();return r.width>0&&r.height>0&&intersects(r,grid);}).map((e)=>e.className) };
      });
      softAssert.ok(puzzle.square, "Grade permanece quadrada"); softAssert.strictEqual(puzzle.rows, 10, "Dez linhas preservadas"); softAssert.strictEqual(puzzle.cells.length, 100, "Cem células preservadas");
      softAssert.ok(puzzle.cells.every((cell)=>cell.inside&&cell.font>=13.99&&cell.letter.length===1), "Letras legíveis e contidas na grade");
      softAssert.deepStrictEqual(puzzle.words.map((word)=>word.text), puzzle.expected, "Cinco palavras reais completas"); softAssert.ok(puzzle.words.every((word)=>word.visible), "Palavras visíveis"); softAssert.deepStrictEqual(puzzle.covered, [], "Controles e balão fora da grade");
    } else {
      softAssert.strictEqual(await page.locator(".complete-right-col h1:visible").count(), 1, "Conclusão visível");
      softAssert.strictEqual(await page.locator(".complete-right-col .primary:visible").count(), 1, "Uma ação principal na conclusão");
    }
    report.stateChecks.push({ ...page.viewportSize(), route, state: label });
  };
  const byte = async () => page.evaluate(() => {
    const message = "Aqui você pode aprender no seu ritmo. Você pode pedir uma dica sempre que precisar";
    if (state.page === "crossword") { mascotInteract(); document.querySelector(".bubble-text").textContent = message; }
    else document.querySelector(".completion-speech-bubble > b").textContent = message;
  });
  for (const viewport of viewports) {
    await page.setViewportSize(viewport);
    if (selectedRoutes.includes("crossword")) {
      for (const mode of ["off", "manual"]) {
        await open("crossword", entries.bank, mode); await check("crossword / maior banco / voz " + mode);
        await page.locator(".word-chip").first().click(); await check("crossword / dica real / voz " + mode);
        await byte(); await check("crossword / dica e Byte 82 / voz " + mode);
        await page.evaluate(() => { state.foundWords=currentModule().words.slice(); go("crossword", { skipNarration:true }); });
        await check("crossword / cinco palavras / voz " + mode);
        await page.locator(".crossword-actions .next-button").click();
        softAssert.strictEqual(await page.evaluate(()=>state.page), "complete", "Cinco palavras liberam conclusão real"); await check("complete / transição real / voz " + mode);
      }
      await open("crossword", entries.word);
      await page.locator(".puzzle-cell[tabindex='0']").press("Space"); await page.locator(".puzzle-cell[tabindex='0']").press("ArrowRight");
      await check("crossword / maior palavra / seleção pelo teclado");
      await page.locator(".puzzle-cell[tabindex='0']").press("Escape");
      softAssert.strictEqual(await page.evaluate(()=>state.keyboardSelecting), false, "Escape cancela a seleção"); await check("crossword / seleção cancelada");
      const round = await page.evaluate(()=>state.round);
      await page.locator('.crossword-actions [onclick*="newRound"]').click();
      softAssert.strictEqual(await page.evaluate(()=>state.round), round+1, "Nova rodada funcional"); await check("crossword / nova rodada");
    }
    if (selectedRoutes.includes("complete")) {
      for (const entry of [entries.first, entries.title]) for (const mode of ["off", "manual"]) {
        await open("complete", entry, mode); await byte();
        softAssert.strictEqual(await page.locator(".complete-right-col > p > b").textContent(), entry.title, "Maior título de conclusão completo");
        await check("complete / " + entry.categoryKey + "-" + entry.moduleIndex + " / Byte 82 / voz " + mode);
      }
      for (const mode of ["off", "manual"]) {
        await open("complete", entries.title, mode, true); await byte();
        await check("complete / todos os módulos concluídos / voz " + mode);
      }
    }
  }
  await restore();
  report.dynamicChecks.push("Caça-palavras e conclusão: maiores palavras/títulos, dica, Byte, teclado, nova rodada e conclusão real em " + viewports.length + " viewports");
}

async function settingsAdultStates(page) {
  if (!selectedRoutes.some((route) => ["settings", "adult"].includes(route))) return;
  const baseline = await page.evaluate(() => ({ state: JSON.parse(JSON.stringify(state)), voice: voicePreferences.get(), progress: JSON.parse(JSON.stringify(moduleProgress)), progressKey: progressModuleKey, storage: Object.fromEntries(Object.keys(localStorage).map((key) => [key, localStorage.getItem(key)])) }));
  const categoryKeys = await page.evaluate(() => categories.map((category) => category.key));
  const longestSession = await page.evaluate(() => categories.flatMap((category) => category.modules.map((module, index) => ({ key: category.key, index, title: module.title }))).sort((a, b) => b.title.length - a.title.length)[0]);
  const restore = () => page.evaluate((saved) => {
    cancelSpeech("layout-settings-fixture"); Object.assign(state, JSON.parse(JSON.stringify(saved.state)));
    Object.keys(moduleProgress).forEach((key) => delete moduleProgress[key]); Object.assign(moduleProgress, JSON.parse(JSON.stringify(saved.progress))); progressModuleKey = saved.progressKey;
    localStorage.clear(); Object.entries(saved.storage).forEach(([key, value]) => localStorage.setItem(key, value)); voiceController.configure(saved.voice);
  }, baseline);
  const open = async (route, mode, values, completedAll = false) => {
    await restore();
    await page.evaluate(({ route, mode, values, completedAll, longestSession }) => {
      openModule(longestSession.key, longestSession.index);
      Object.assign(state, { completed: { "computer-0": true }, reduceMotion: true, visualDensity: "low", voiceMode: mode, narration: mode !== "off", tutorialDone: true }, values);
      if (completedAll) categories.forEach((category) => category.modules.forEach((_, index) => { state.completed[category.key + "-" + index] = true; }));
      voiceController.configure({ mode }); go(route, { skipNarration: true });
    }, { route, mode, values, completedAll, longestSession });
    await settle(page);
  };
  const check = async (route, label) => {
    currentCase = { ...page.viewportSize(), route, state: label };
    await geometry(page, label, true); await fillGeometry(page, route, label);
    report.stateChecks.push({ ...page.viewportSize(), route, state: label });
  };
  for (const viewport of viewports) {
    await page.setViewportSize(viewport);
    if (selectedRoutes.includes("settings")) {
      for (const mode of ["off", "manual", "automatic"]) {
        for (const panel of ["visual", "sound", "voice"]) {
          const variants = panel === "visual" ? [{ label: "tranquilo ativo", values: {} }, { label: "movimento normal", values: { reduceMotion: false, visualDensity: "normal", responseTime: "short", lessonSwipe: true } }]
            : panel === "sound" ? [{ label: "sons desligados", values: {} }, { label: "sons e tátil ligados", values: { sound: true, music: false, haptics: true } }] : [{ label: "padrão", values: {} }, { label: "ritmo rápido", values: { voiceRate: 1.3 } }];
          for (const variant of variants) {
            await open("settings", mode, { settingsPanel: panel, ...variant.values });
            softAssert.strictEqual(await page.locator(".settings-tab[aria-selected=true]").count(), 1, "Uma aba ativa");
            softAssert.strictEqual(await page.locator("#settings-panel").getAttribute("aria-labelledby"), "settings-tab-" + panel, "Painel ligado à aba");
            await check("settings", panel + " / " + variant.label + " / voz " + mode);
          }
        }
      }
      await open("settings", "manual", { settingsPanel: "voice" });
      for (const key of ["ArrowRight", "Home", "End"]) {
        await page.locator(".settings-tab[aria-selected=true]").press(key);
        await settle(page);
        softAssert.strictEqual(await page.locator(".settings-tab[aria-selected=true]").count(), 1, "Abas respondem a " + key);
      }
    }
    if (selectedRoutes.includes("adult")) {
      for (const mode of ["off", "manual"]) {
        for (const key of categoryKeys) {
          const pages = await page.evaluate((value) => Math.ceil(categories.find((category) => category.key === value).modules.length / 6), key);
          for (const index of Array.from({ length: pages }, (_, index) => index)) {
            await open("adult", mode, { progressCategory: key, progressPage: index });
            softAssert.ok(await page.locator(".progress-page-card").count() <= 6, "No máximo seis fases por página");
            await check("adult", key + " / página " + (index + 1) + " / voz " + mode);
          }
        }
        await open("adult", mode, { progressCategory: categoryKeys[0], progressPage: 0 }, true);
        await check("adult", "todos os módulos concluídos / voz " + mode);
      }
    }
  }
  await restore();
  report.dynamicChecks.push("Ajustes e progresso: abas, variantes de som/voz/conforto, páginas por área e conclusão total em " + viewports.length + " viewports");
}

async function comfortAndVoiceStates(page) {
  const baseline = await page.evaluate(() => ({ state: JSON.parse(JSON.stringify(state)), voice: voicePreferences.get(), progress: JSON.parse(JSON.stringify(moduleProgress)), progressKey: progressModuleKey, storage: Object.fromEntries(Object.keys(localStorage).map((key) => [key, localStorage.getItem(key)])) }));
  const restore = () => page.evaluate((saved) => {
    cancelSpeech("layout-final-fixture"); window.__layoutHoldSpeech = false;
    Object.assign(state, JSON.parse(JSON.stringify(saved.state)));
    Object.keys(moduleProgress).forEach((key) => delete moduleProgress[key]); Object.assign(moduleProgress, JSON.parse(JSON.stringify(saved.progress))); progressModuleKey = saved.progressKey;
    localStorage.clear(); Object.entries(saved.storage).forEach(([key, value]) => localStorage.setItem(key, value)); voiceController.configure(saved.voice);
  }, baseline);
  const profiles = [
    { name: "normal", media: "no-preference", calm: false },
    { name: "redução pelo sistema", media: "reduce", calm: false },
    { name: "Super Tranquilo", media: "no-preference", calm: true }
  ];
  for (const viewport of viewports) {
    await page.setViewportSize(viewport);
    for (const profile of profiles) {
      await page.emulateMedia({ reducedMotion: profile.media });
      for (const mode of ["off", "manual", "automatic"]) {
        for (const route of selectedRoutes) {
          await restore();
          await page.evaluate(({ route, mode, calm }) => {
            Object.assign(state, { completed: { "computer-0": true }, reduceMotion: false, visualDensity: "normal", comfortBefore: null, sound: false, music: false, tutorialDone: true });
            if (calm) applySuperCalmMode();
            cancelSpeech("layout-final-start"); voiceController.configure({ mode }); state.voiceMode = mode; state.narration = mode !== "off";
            if (["lesson", "activity", "crossword", "complete"].includes(route)) openModule("computer", 0);
            go(prepareModuleStage(route), { skipNarration: true });
          }, { route, mode, calm: profile.calm });
          await page.evaluate(() => Promise.all(document.getAnimations().filter((animation) => {
            const timing = animation.effect.getComputedTiming(); return Number.isFinite(timing.endTime) && timing.endTime < 2000;
          }).map((animation) => animation.finished.catch(() => {}))));
          const label = "fechamento / " + profile.name + " / voz " + mode;
          await geometry(page, label, true); await fillGeometry(page, route, label);
          softAssert.strictEqual(await page.evaluate(() => voicePreferences.get().mode), mode, "Modo de voz preservado");
          softAssert.strictEqual(await page.evaluate(() => motionIsReduced()), profile.calm || profile.media === "reduce", "Preferência de movimento preservada");
          if (mode !== "off") {
            const stable = await page.evaluate(async () => {
              const controls = [...document.querySelectorAll("main button, main input, main select")].filter((element) => element.getClientRects().length && getComputedStyle(element).visibility !== "hidden" && !element.matches(".mascot-button"));
              const before = controls.map((element) => { const r = element.getBoundingClientRect(); return [r.x, r.y, r.width, r.height]; });
              window.__layoutHoldSpeech = true; readCurrentVoice("manual", { force: true });
              await new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)));
              const shifted = controls.filter((element, index) => {
                const r = element.getBoundingClientRect(); return [r.x, r.y, r.width, r.height].some((value, key) => Math.abs(value - before[index][key]) > 1);
              }).map((element) => element.id || element.className);
              cancelSpeech("layout-final-stop"); window.__layoutHoldSpeech = false; return shifted;
            });
            softAssert.deepStrictEqual(stable, [], "Narração não desloca os controles");
          }
          if (mode === "off" && profile.name === "Super Tranquilo") {
            const count = await page.evaluate(() => {
              window.__layoutTabOrder = [...document.querySelectorAll("main button, main a[href], main input, main select, main [tabindex]")].filter((element) => element.tabIndex >= 0 && !element.disabled && element.getClientRects().length && getComputedStyle(element).visibility !== "hidden");
              document.querySelector("main").focus({ preventScroll: true });
              return window.__layoutTabOrder.length;
            });
            for (let index = 0; index < count; index++) {
              await page.keyboard.press("Tab");
              softAssert.ok(await page.evaluate((index) => document.activeElement === window.__layoutTabOrder[index], index), "Ordem de teclado preservada: " + route + " / " + index);
            }
          }
          report.stateChecks.push({ ...viewport, route, state: label });
        }
      }
    }
  }
  await restore(); await page.emulateMedia({ reducedMotion: "reduce" });
  report.dynamicChecks.push("Todas as telas: movimento normal, preferência do sistema, Super Tranquilo, voz desligada/manual/automática, estabilidade durante a fala e ordem real de Tab");
}

async function dynamicStates(page) {
  await page.setViewportSize({ width: 1200, height: 768 });

  await openRoute(page, "home");
  const homeMascotGeometry = await page.evaluate(() => {
    const zone = document.querySelector(".home-feature-companion").getBoundingClientRect();
    const mascot = document.querySelector(".home-mascot").getBoundingClientRect();
    return {
      mascotWidth: mascot.width,
      contained: mascot.left >= zone.left && mascot.right <= zone.right && mascot.top >= zone.top && mascot.bottom <= zone.bottom,
      primary: document.querySelectorAll(".home-dashboard .primary").length
    };
  });
  softAssert.ok(homeMascotGeometry.mascotWidth >= 72, "Mascote inicial respeita o piso de 72px");
  softAssert.ok(homeMascotGeometry.contained, "Mascote deve estar contido na região de orientação da tela inicial");
  softAssert.strictEqual(homeMascotGeometry.primary, 1, "Início deve ter uma ação primária");
  report.dynamicChecks.push("mascote raster e continuidade clara na tela inicial");

  await openRoute(page, "settings");
  for (const panel of ["visual", "sound", "voice"]) {
    await page.evaluate((value) => setSettingsPanel(value), panel);
    await geometry(page, "ajustes / " + panel, true);
    softAssert.strictEqual(await page.locator(".settings-tab[aria-selected=true]").count(), 1);
    softAssert.strictEqual(await page.locator("#settings-panel").getAttribute("aria-labelledby"), "settings-tab-" + panel);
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
      softAssert.ok(cards >= 1 && cards <= 6, "Cada página do mapa deve mostrar até seis fases");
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
      softAssert.ok(await page.locator(".progress-page-card").count() <= 6, "Cada página de progresso deve mostrar até seis fases");
      progressPages += 1;
    }
  }
  report.dynamicChecks.push(progressPages + " páginas de progresso em 5 áreas");

  await page.evaluate(() => { openModule("computer", 0); state.questionsCompleted = []; state.questionIndex = 0; go(prepareModuleStage("activity"), { skipNarration: true }); });
  softAssert.strictEqual(await page.locator(".question-dots-track").isVisible(), false, "Trilha de 16 pontos deve ser removida do desktop");
  softAssert.strictEqual(await page.locator(".activity-options-actions").count(), 0, "Área de áudio vazia não deve ocupar espaço");
  await page.evaluate(() => { state.voiceMode = "manual"; go(prepareModuleStage("activity"), { skipNarration: true }); });
  softAssert.ok((await page.locator(".activity-mascot").boundingBox()).width >= 72, "Mascote do questionário respeita o piso de 72px");
  softAssert.strictEqual(await page.locator(".answer-speaker-btn").count(), 4, "Áudios individuais continuam disponíveis no mobile");
  softAssert.strictEqual(await page.locator(".answer-speaker-btn:visible").count(), 0, "Áudios individuais redundantes ficam ocultos no desktop");
  softAssert.ok(await page.locator(".alternatives-listen-button").isVisible(), "Áudio consolidado das alternativas deve ficar visível");
  await page.locator("#helpButton").click();
  softAssert.ok(await page.locator("#helpButton").isHidden(), "A ação de dica deve desaparecer após abrir a dica");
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
    await page.evaluate(() => go(prepareModuleStage("crossword"), { skipNarration: true }));
    const remainingTag = page.locator(".words-remaining-tag");
    if (await remainingTag.count()) softAssert.strictEqual(await remainingTag.isVisible(), false, "Contador redundante não deve competir com o progresso principal");
    softAssert.strictEqual(await page.locator(".word-chip").count(), 5, "Banco deve preservar as cinco palavras");
    const crosswordFlow = await page.evaluate(() => {
      const instruction = document.querySelector(".crossword-instruction").getBoundingClientRect();
      const layout = document.querySelector(".crossword-desktop-layout").getBoundingClientRect();
      return { instructionBottom: instruction.bottom, layoutTop: layout.top };
    });
    softAssert.ok(!crosswordFlow.overlap, "Instrução não deve sobrepor a grade");
    await geometry(page, "caça-palavras / " + key, false);
  }
  report.dynamicChecks.push("lição e caça-palavras nas 5 áreas");

  softAssert.strictEqual(await page.locator('button[role="listitem"]').count(), 0, "Botões devem preservar a semântica nativa");
}

async function screenshots(page) {
  await page.setViewportSize({ width: 1920, height: 960 });
  await openRoute(page, "activity");
  await page.evaluate(() => window.scrollTo(0, 0));
  await page.screenshot({ path: path.join(validationDirectory, "desktop-question-redesign.png"), fullPage: false });

  await openRoute(page, "crossword");
  await page.screenshot({ path: path.join(validationDirectory, "desktop-crossword.png"), fullPage: false });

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
      let activeUtterance = null;
      let speechTimer = null;
      Object.defineProperty(window, "SpeechSynthesisUtterance", { configurable: true, value: function (text) { this.text = text; } });
      Object.defineProperty(window, "speechSynthesis", { configurable: true, value: {
        getVoices: () => [{ name: "Português de teste", voiceURI: "layout-pt", lang: "pt-BR", localService: true, default: true }],
        speak(utterance) {
          activeUtterance = utterance;
          queueMicrotask(() => {
            if (activeUtterance !== utterance) return;
            if (utterance.onstart) utterance.onstart({});
            if (!window.__layoutHoldSpeech) speechTimer = setTimeout(() => { if (activeUtterance === utterance && utterance.onend) utterance.onend({}); }, 20);
          });
        },
        cancel() { clearTimeout(speechTimer); activeUtterance = null; },
        pause() {}, resume() {}, addEventListener() {}, removeEventListener() {}
      } });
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
    await onboardingStates(page);
    await learningStates(page);
    await finalStageStates(page);
    await settingsAdultStates(page);
    await comfortAndVoiceStates(page);
    if (process.env.BYTE_LAYOUT_ROUTES) report.dynamicChecks.push("Estados antigos fora do escopo omitidos: ajustes, progresso e caça-palavras; estados de aprendizagem executados conforme BYTE_LAYOUT_ROUTES");
    else {
      try { await dynamicStates(page); }
      catch (error) { recordFailure("dynamic-error", String(error.message || error)); }
    }
    if (process.env.BYTE_SCREENSHOTS === "1") await screenshots(page);
    for (const check of ["pageErrors", "consoleErrors", "resourceFailures"]) if (report[check].length) recordFailure(check, report[check]);
    report.routeSummaries = Object.fromEntries(routes.map((route) => [route, {
      layouts: report.viewports.filter((entry) => entry.route === route).length,
      states: report.stateChecks.filter((entry) => entry.route === route).length,
      failureGroups: report.backlog.filter((entry) => entry.route === route).length
    }]));
    report.status = report.backlog.length ? "failed" : "passed";
    if (report.backlog.length) {
      for (const failure of report.backlog.slice(0, 40)) {
        const details = Array.isArray(failure.details) && failure.details.length > 2 ? [...failure.details.slice(0, 2), "+" + (failure.details.length - 2) + " itens no relatório"] : failure.details;
        console.error("FAIL " + failure.width + "x" + failure.height + " / " + failure.route + " / " + failure.check + ": " + JSON.stringify(details));
      }
      if (report.backlog.length > 40) console.error("FAIL " + (report.backlog.length - 40) + " grupos adicionais registrados em validation/desktop-report.json");
      process.exitCode = 1;
    } else console.log("OK (" + report.viewports.length + " layouts; " + report.stateChecks.length + " estados; escopo " + report.scope + ")");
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
