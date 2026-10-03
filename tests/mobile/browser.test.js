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
const report = { status: "running", layouts: [], checks: [], pageErrors: [], consoleErrors: [], resourceFailures: [] };
const routes = ["welcome", "home", "profile", "modules", "lesson", "activity", "crossword", "complete", "settings", "adult", "tutorial"];

async function settle(page) {
  await page.evaluate(() => new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve))));
}

async function resetSession(page) {
  await page.evaluate(() => {
    Object.keys(moduleProgress).forEach(key => delete moduleProgress[key]);
    progressModuleKey = null;
    localStorage.removeItem("byte-module-progress");
    localStorage.removeItem("byte-active-module");
    state.activeModulePage = null;
    state.activeModule = null;
    state.activeCategory = "computer";
    state.moduleIndex = 0;
    state.lessonIndex = 0;
    state.questionIndex = 0;
    state.lessonsCompleted = [];
    state.questionsCompleted = [];
    state.foundWords = [];
    state.puzzle = null;
    state.selection = null;
    voiceController.configure({ mode: "off" });
    state.voiceMode = "off";
    state.narration = false;
    cancelSpeech("test-fixture");
  });
}

async function route(page, name) {
  await page.evaluate((destination) => go(prepareModuleStage(destination), { skipNarration: true }), name);
  await settle(page);
  assert.strictEqual(await page.evaluate(() => state.page), name, "A rota " + name + " deve permanecer acessível");
}

async function assertLayout(page, width, name, scale) {
  await route(page, name);
  const brokenImages = await page.evaluate(async () => {
    const images = Array.from(document.images);
    images.forEach((image) => { image.loading = "eager"; });
    await Promise.all(images.map((image) => image.decode().catch(() => {})));
    return images.filter((image) => image.getAttribute("src") && image.naturalWidth === 0).map((image) => image.src);
  });
  assert.deepStrictEqual(brokenImages, [], "Imagens quebradas em " + name);
  const metrics = await page.evaluate(() => {
    const navigation = document.querySelector(".app-navigation");
    const bounds = navigation && navigation.getBoundingClientRect();
    const root = document.documentElement;
    const overflow = Math.max(root.scrollWidth, document.body.scrollWidth) - root.clientWidth;
    const overflowingElements = Array.from(document.querySelectorAll("#app *")).filter((element) => {
      const rect = element.getBoundingClientRect();
      return rect.width > 0 && rect.right > root.clientWidth + 2 && getComputedStyle(element).position !== "absolute";
    }).slice(0, 6).map((element) => element.tagName.toLowerCase() + "." + element.className);
    return {
      overflow,
      overflowingElements,
      navigation: bounds && { height: bounds.height, bottom: bounds.bottom, position: getComputedStyle(navigation).position },
      reserve: parseFloat(getComputedStyle(root).getPropertyValue("--app-nav-height")) || 0,
      viewportHeight: window.innerHeight,
      desktop: matchMedia('(min-width: 1200px), (min-width: 992px) and (orientation: landscape) and (min-height: 500px), (min-width: 768px) and (max-width: 991px) and (orientation: landscape) and (min-height: 500px)').matches
    };
  });
  report.layouts.push({ width, route: name, fontScale: scale, ...metrics });
  assert.ok(metrics.overflow <= 2, name + " / " + width + "px / fonte " + scale + "%: overflow horizontal de " + metrics.overflow + "px; " + metrics.overflowingElements.join(", "));
  if (name !== "welcome") {
    assert.strictEqual(await page.locator(".app-navigation .nav-destination").count(), 4, "Quatro destinos persistentes em " + name);
    if (metrics.desktop) {
      assert.ok(await page.locator(".desktop-voice-toggle").isVisible(), "O botão de voz deve permanecer visível em " + name);
    } else {
      assert.ok(await page.locator(".voice-panel").isVisible(), "O painel de voz deve permanecer visível em " + name);
    }
    if (width <= 700) {
      assert.strictEqual(metrics.navigation.position, "fixed", "Navegação inferior fixa em " + name);
      assert.ok(Math.abs(metrics.navigation.bottom - metrics.viewportHeight) <= 2, "Navegação encostada na base em " + name);
      assert.ok(metrics.reserve >= metrics.navigation.height - 2, "Reserva dinâmica insuficiente para a barra em " + name);
    }
  }
}

async function checkNavigation(page, width) {
  await route(page, "home");
  for (const destination of ["settings", "adult", "home", "modules", "home"]) {
    const button = page.locator('.app-navigation [data-destination="' + destination + '"]');
    assert.ok((await button.innerText()).trim().length > 1, "Destino deve ter texto visível: " + destination);
    assert.ok(await button.locator("[aria-hidden=true]").count(), "Destino deve incluir ícone decorativo: " + destination);
    const bounds = await button.boundingBox();
    assert.ok(bounds.width >= 44 && bounds.height >= 44, "Alvo de toque mínimo de 44px: " + destination + " em " + width);
    await button.click();
    await settle(page);
    assert.strictEqual(await page.evaluate(() => state.page), destination, "Navegação por clique para " + destination);
    assert.strictEqual(await page.locator('.app-navigation [data-destination="' + destination + '"]').getAttribute("aria-current"), "page");
    assert.strictEqual(await page.locator(".app-navigation [aria-current=page]").count(), 1);
  }
  report.checks.push("Navegação real e alvos de toque em " + width + "px");
}

async function checkResume(page) {
  await resetSession(page);
  await page.evaluate(() => openModule("computer", 0));
  await page.locator(".next-lesson-btn").click();
  assert.strictEqual(await page.evaluate(() => state.lessonIndex), 1);
  assert.ok(await page.locator(".previous-lesson-btn").isVisible(), "Voltar etapa deve ser explícito");
  await page.locator(".previous-lesson-btn").click();
  assert.strictEqual(await page.evaluate(() => state.lessonIndex), 0);
  await page.locator(".next-lesson-btn").click();
  await page.locator('.nav-destination[data-destination="settings"]').click();
  await page.locator(".session-return").click();
  assert.deepStrictEqual(await page.evaluate(() => ({ page: state.page, lessonIndex: state.lessonIndex })), { page: "lesson", lessonIndex: 1 });
  await page.locator(".next-lesson-btn").click();
  await page.locator(".next-lesson-btn").click();
  assert.strictEqual(await page.evaluate(() => state.page), "activity");
  const answerIndex = await page.evaluate(() => currentModule().questions[state.questionIndex].options.indexOf(currentModule().questions[state.questionIndex].answer));
  await page.locator(".answer-option").nth(answerIndex).click();
  await page.locator(".next-button").waitFor({ state: "visible" });
  await page.locator(".next-button").click();
  const secondAnswerIndex = await page.evaluate(() => currentModule().questions[state.questionIndex].options.indexOf(currentModule().questions[state.questionIndex].answer));
  await page.locator(".answer-option").nth(secondAnswerIndex).click();
  const expected = await page.evaluate(() => ({ page: state.page, activeCategory: state.activeCategory, moduleIndex: state.moduleIndex, questionIndex: state.questionIndex, questionsCompleted: state.questionsCompleted.slice(), lessonsCompleted: state.lessonsCompleted.slice() }));
  await page.locator('.nav-destination[data-destination="modules"]').click();
  assert.deepStrictEqual(await page.evaluate(() => ({ page: state.page, activeCategory: state.activeCategory, moduleIndex: state.moduleIndex, questionIndex: state.questionIndex, questionsCompleted: state.questionsCompleted.slice(), lessonsCompleted: state.lessonsCompleted.slice() })), expected, "Clicar Atividades dentro da missão não deve reiniciar");
  for (const destination of ["settings", "adult", "home"]) {
    await page.locator('.nav-destination[data-destination="' + destination + '"]').click();
    await page.locator(".session-return").click();
    assert.deepStrictEqual(await page.evaluate(() => ({ page: state.page, activeCategory: state.activeCategory, moduleIndex: state.moduleIndex, questionIndex: state.questionIndex, questionsCompleted: state.questionsCompleted.slice(), lessonsCompleted: state.lessonsCompleted.slice() })), expected, "Retomar após " + destination + " deve preservar a atividade");
    assert.strictEqual(await page.locator(".answer-option.correct").count(), 1);
    assert.strictEqual(await page.locator(".answer-option:not(:disabled)").count(), 0);
  }
  await page.locator('.nav-destination[data-destination="settings"]').click();
  await page.locator('.nav-destination[data-destination="modules"]').click();
  assert.deepStrictEqual(await page.evaluate(() => ({ page: state.page, questionIndex: state.questionIndex, questionsCompleted: state.questionsCompleted.slice() })), { page: expected.page, questionIndex: expected.questionIndex, questionsCompleted: expected.questionsCompleted });
  await route(page, "modules");
  await page.locator('.category-card[onclick*="word"]').click();
  assert.strictEqual(await page.evaluate(() => state.activeCategory), "word");
  await page.locator(".session-return").click();
  assert.deepStrictEqual(await page.evaluate(() => ({ page: state.page, activeCategory: state.activeCategory, moduleIndex: state.moduleIndex, questionIndex: state.questionIndex, questionsCompleted: state.questionsCompleted.slice(), lessonsCompleted: state.lessonsCompleted.slice() })), expected, "Explorar outra categoria e retomar deve recuperar a missão original");
  await page.evaluate(() => openModule("computer", 1));
  assert.deepStrictEqual(await page.evaluate(() => ({ moduleIndex: state.moduleIndex, lessonIndex: state.lessonIndex, questionIndex: state.questionIndex, answers: state.questionsCompleted, activeModulePage: state.activeModulePage })), { moduleIndex: 1, lessonIndex: 0, questionIndex: 0, answers: [], activeModulePage: "lesson" });
  report.checks.push("Voltar etapa, retomar após Início/Progresso/Ajustes/Atividades/outra categoria, não reiniciar mesma missão, iniciar novo módulo");
}

async function toggleWithFocus(page, selector) {
  const button = page.locator(selector);
  await button.scrollIntoViewIfNeeded();
  await button.focus();
  const previousY = await page.evaluate(() => window.scrollY);
  await page.keyboard.press("Space");
  await settle(page);
  assert.ok(await page.locator(selector).evaluate((element) => document.activeElement === element), "Foco deve permanecer no controle " + selector);
  const nextY = await page.evaluate(() => window.scrollY);
  assert.ok(Math.abs(nextY - previousY) <= 3, "Ajuste não deve saltar a rolagem: " + selector + " (" + previousY + " → " + nextY + ")");
}

async function checkSettings(page) {
  await resetSession(page);
  await route(page, "settings");
  for (const item of [{ panel: "sound", selector: "#haptics-toggle" }, { panel: "visual", selector: "#lesson-swipe-toggle" }]) {
    await page.locator("#settings-tab-" + item.panel).click();
    const selector = item.selector;
    assert.strictEqual(await page.locator(selector).getAttribute("role"), "switch");
    assert.strictEqual(await page.locator(selector).getAttribute("aria-checked"), "false");
    const name = await page.locator(selector).evaluate((element) => element.getAttribute("aria-label") || (element.getAttribute("aria-labelledby") || "").split(/\s+/).map((id) => document.getElementById(id)?.textContent || "").join(" "));
    assert.ok(name.trim(), "Switch deve identificar sua função para leitor de tela: " + selector);
    await toggleWithFocus(page, selector);
    assert.strictEqual(await page.locator(selector).getAttribute("aria-checked"), "true");
  }
  await page.reload({ waitUntil: "load" });
  assert.deepStrictEqual(await page.evaluate(() => ({ haptics: state.haptics, lessonSwipe: state.lessonSwipe })), { haptics: true, lessonSwipe: true });
  await route(page, "settings");
  await page.locator("#settings-tab-sound").click();
  await toggleWithFocus(page, "#haptics-toggle");
  await page.locator("#settings-tab-visual").click();
  await toggleWithFocus(page, "#lesson-swipe-toggle");
  report.checks.push("Switches identificados, operáveis por teclado, foco/rolagem preservados e preferências persistentes");
}

async function checkComfort(page) {
  await resetSession(page);
  await page.evaluate(() => {
    state.reduceMotion = false;
    state.visualDensity = "normal";
    state.sound = true;
    state.music = true;
    state.haptics = true;
    state.comfortBefore = null;
    voiceController.configure({ mode: "automatic" });
    state.voiceMode = "automatic";
    state.narration = true;
    saveSettings();
    go("home", { skipNarration: true });
  });
  const snapshot = () => page.evaluate(() => ({ reduceMotion: state.reduceMotion, visualDensity: state.visualDensity, sound: state.sound, music: state.music, haptics: state.haptics, voiceMode: voicePreferences.get().mode }));
  const initial = await snapshot();
  await page.locator(".comfort-shortcut").click();
  const calm = { reduceMotion: true, visualDensity: "low", sound: false, music: false, haptics: false, voiceMode: "manual" };
  assert.deepStrictEqual(await snapshot(), calm);
  assert.strictEqual(await page.locator(".comfort-shortcut").getAttribute("aria-pressed"), "true");
  await page.reload({ waitUntil: "load" });
  assert.deepStrictEqual(await snapshot(), calm, "Menos estímulos deve persistir após recarga");
  await page.locator(".comfort-shortcut").click();
  assert.deepStrictEqual(await snapshot(), initial, "Desativar Menos estímulos deve restaurar preferências anteriores");
  assert.strictEqual(await page.locator(".comfort-shortcut").getAttribute("aria-pressed"), "false");
  await page.evaluate(() => {
    voiceController.configure({ mode: "off" });
    state.voiceMode = "off";
    state.narration = false;
    saveSettings();
  });
  await page.locator(".comfort-shortcut").click();
  assert.strictEqual(await page.evaluate(() => voicePreferences.get().mode), "off", "Menos estímulos preserva voz desligada");
  report.checks.push("Menos estímulos reduz som/música/vibração/movimento/densidade, voz automática vira manual, voz desligada permanece desligada, persiste e restaura escolhas");
}

async function checkHaptics(page) {
  await resetSession(page);
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.evaluate(() => {
    state.haptics = false;
    state.reduceMotion = false;
    state.sound = false;
    window.__hapticCalls.length = 0;
    go("home", { skipNarration: true });
  });
  await page.locator('.nav-destination[data-destination="settings"]').click();
  assert.strictEqual(await page.evaluate(() => window.__hapticCalls.length), 0, "Preferência desligada não chama vibrate");
  await page.locator("#settings-tab-sound").click();
  await page.locator("#haptics-toggle").click();
  await page.locator('.nav-destination[data-destination="home"]').click();
  assert.ok(await page.evaluate(() => window.__hapticCalls.length > 0), "Vibração habilitada acompanha o toque");
  await page.evaluate(() => { state.reduceMotion = true; window.__hapticCalls.length = 0; });
  await page.locator('.nav-destination[data-destination="settings"]').click();
  assert.strictEqual(await page.evaluate(() => window.__hapticCalls.length), 0, "Movimento reduzido também suprime vibração");
  await page.evaluate(() => { state.reduceMotion = false; });
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.locator('.nav-destination[data-destination="home"]').click();
  assert.strictEqual(await page.evaluate(() => window.__hapticCalls.length), 0, "Preferência do sistema por movimento reduzido também suprime vibração");
  await page.evaluate(() => { state.haptics = false; });
  report.checks.push("Spy navigator.vibrate: desligado por padrão, ativação opcional, bloqueio por movimento reduzido do app e sistema");
}

async function gesture(page, type, variant) {
  return page.evaluate(({ pointerType, variant }) => {
    const target = document.querySelector(".lesson-copy") || document.querySelector(".lesson-card");
    const send = (name, x, y, extra) => target.dispatchEvent(new PointerEvent(name, { bubbles: true, cancelable: true, pointerId: 41, pointerType, isPrimary: true, clientX: x, clientY: y, buttons: name === "pointerdown" ? 1 : 0, ...extra }));
    send("pointerdown", 270, 300);
    if (variant === "multitouch") send("pointerdown", 220, 310, { pointerId: 42, isPrimary: false });
    if (variant === "cancel") send("pointercancel", 190, 300);
    if (variant === "vertical") send("pointerup", 230, 500);
    else if (variant === "multitouch") {
      send("pointerup", 110, 310, { pointerId: 42, isPrimary: false });
      send("pointerup", 90, 300);
    } else send("pointerup", 90, 300);
    if (variant === "duplicate") {
      document.dispatchEvent(new PointerEvent("pointerup", { bubbles: true, pointerId: 41, pointerType, isPrimary: true, clientX: 90, clientY: 300 }));
    }
    return state.lessonIndex;
  }, { pointerType: type, variant });
}

async function checkGestures(page) {
  await resetSession(page);
  await page.evaluate(() => { state.lessonSwipe = false; openModule("computer", 0); });
  assert.strictEqual(await gesture(page, "touch", "horizontal"), 0, "Deslizar deve vir desativado");
  await page.evaluate(() => { state.lessonSwipe = true; });
  for (const [type, variant] of [["mouse", "horizontal"], ["touch", "vertical"], ["touch", "multitouch"], ["touch", "cancel"]]) {
    await page.evaluate(() => setLessonStep(0));
    assert.strictEqual(await gesture(page, type, variant), 0, "Gesto ignorado: " + type + "/" + variant);
  }
  await page.evaluate(() => setLessonStep(0));
  assert.strictEqual(await gesture(page, "touch", "duplicate"), 1, "Gesto touch deve avançar apenas uma etapa");
  await page.evaluate(() => setLessonStep(0));
  assert.strictEqual(await gesture(page, "pen", "horizontal"), 1, "Gesto de caneta habilitado deve avançar uma etapa");
  report.checks.push("Gestos opcionais: touch/caneta avançam uma vez; mouse, vertical, multitouch e cancelamento ignorados");
}

async function main() {
  assert.ok(chromium, "Playwright obrigatório. Instale playwright ou defina BYTE_PLAYWRIGHT com o caminho local; o teste não pode ser ignorado.");
  const executablePath = [process.env.BYTE_BROWSER, "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe", "C:/Program Files/Microsoft/Edge/Application/msedge.exe"].filter(Boolean).find((candidate) => fs.existsSync(candidate));
  const browser = await chromium.launch({ headless: true, ...(executablePath ? { executablePath } : {}) });
  try {
    const context = await browser.newContext({ viewport: { width: 390, height: 844 }, reducedMotion: "reduce", hasTouch: true });
    await context.addInitScript(() => {
      window.__hapticCalls = [];
      Object.defineProperty(navigator, "vibrate", { configurable: true, value: (pattern) => { window.__hapticCalls.push(pattern); return true; } });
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
    await page.evaluate(() => {
      localStorage.clear();
      localStorage.setItem("byte-intro-done", "1");
      localStorage.setItem("byte-tutorial-done", "1");
      localStorage.setItem("byte-level", "1");
      localStorage.setItem("byte-completed", JSON.stringify({ "computer-0": true }));
      localStorage.setItem("byte-voice-settings", JSON.stringify({ version: 1, mode: "off", voiceURI: "", language: "pt-BR", rate: 1.08, volume: 0.75 }));
    });
    await page.reload({ waitUntil: "load" });
    assert.deepStrictEqual(await page.evaluate(() => ({ haptics: state.haptics, lessonSwipe: state.lessonSwipe })), { haptics: false, lessonSwipe: false }, "Estímulos e gestos opcionais devem vir desligados");
    fs.mkdirSync(validationDirectory, { recursive: true });
    await route(page, "home");
    if (process.env.BYTE_SCREENSHOTS === "1") await page.screenshot({ path: path.join(validationDirectory, "mobile-home.png"), fullPage: true });
    await page.evaluate(() => openModule("computer", 0));
    await settle(page);
    if (process.env.BYTE_SCREENSHOTS === "1") await page.screenshot({ path: path.join(validationDirectory, "mobile-lesson.png"), fullPage: true });
    await resetSession(page);
    for (const viewport of [{ width: 320, height: 844 }, { width: 390, height: 844 }, { width: 768, height: 900 }, { width: 1024, height: 1366 }, { width: 1194, height: 834 }, { width: 1365, height: 900 }]) {
      const { width } = viewport;
      await page.setViewportSize(viewport);
      await resetSession(page);
      await checkNavigation(page, width);
      for (const name of routes) await assertLayout(page, width, name, 100);
    }
    await page.setViewportSize({ width: 390, height: 844 });
    await page.evaluate(() => { document.documentElement.style.fontSize = "200%"; });
    for (const name of routes) await assertLayout(page, 390, name, 200);
    await page.evaluate(() => { document.documentElement.style.removeProperty("font-size"); });
    await checkResume(page);
    await checkSettings(page);
    await checkComfort(page);
    await checkHaptics(page);
    await checkGestures(page);
    assert.deepStrictEqual(report.pageErrors, [], "Erros JavaScript encontrados");
    assert.deepStrictEqual(report.consoleErrors, [], "Erros de console encontrados");
    assert.deepStrictEqual(report.resourceFailures, [], "Falha de carregamento de recurso");
    report.status = "passed";
    console.log("mobile browser test: ok (" + report.layouts.length + " layouts, " + report.checks.length + " grupos funcionais)");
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
  fs.writeFileSync(path.join(validationDirectory, "mobile-report.json"), JSON.stringify(report, null, 2) + "\n");
});
