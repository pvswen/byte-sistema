"use strict";

const assert = require("assert");
const fs = require("fs");
const path = require("path");

let chromium = null;
const playwrightCandidates = [
  process.env.BYTE_PLAYWRIGHT,
  "playwright",
  "C:/Users/Pedro/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright/index.js"
].filter(Boolean);
for (const candidate of playwrightCandidates) {
  try {
    chromium = require(candidate).chromium;
    if (chromium) break;
  } catch (error) {}
}

async function main() {
  if (!chromium) {
    console.log("voice browser test: skipped (Playwright indisponível)");
    return;
  }
  const browserCandidates = [
    process.env.BYTE_BROWSER,
    "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe",
    "C:/Program Files/Microsoft/Edge/Application/msedge.exe"
  ].filter(Boolean);
  const executablePath = browserCandidates.find((candidate) => fs.existsSync(candidate));
  const browser = await chromium.launch(Object.assign({ headless: true }, executablePath ? { executablePath } : {}));
  const page = await browser.newPage({ viewport: { width: 1280, height: 900 } });
  await page.addInitScript(require("../helpers/module-stage-fixture"));
  const errors = [];
  page.on("pageerror", (error) => errors.push(String(error && error.stack || error)));
  const file = path.resolve(__dirname, "..", "..", "index.html").replace(/\\/g, "/");
  await page.goto("file:///" + file, { waitUntil: "load" });
  assert.strictEqual(await page.title(), "Byte");
  assert.ok(await page.locator("h1").first().textContent());
  assert.strictEqual(await page.locator("[data-voice-panel]").count(), 0);

  await page.locator(".voice-option-card.voice-off").click();
  await page.waitForTimeout(50);
  assert.strictEqual(await page.locator("[data-voice-panel]").count(), 1);
  assert.ok(await page.locator("[data-voice-status]").textContent());

  await page.evaluate(() => {
    localStorage.setItem("byte-intro-done", "1");
    localStorage.setItem("byte-tutorial-done", "1");
    localStorage.setItem("byte-level", "1");
    localStorage.setItem("byte-voice-settings", JSON.stringify({ version: 1, mode: "manual", voiceURI: "", language: "pt-BR", rate: 1.08, volume: 0.75 }));
  });
  await page.reload({ waitUntil: "load" });
  await page.evaluate(() => openModule("computer", 0));
  await page.waitForTimeout(80);
  assert.ok(await page.locator(".lesson-card").count());
  await page.evaluate(() => {
    nextLesson();
    nextLesson();
    nextLesson();
  });
  await page.waitForTimeout(80);
  assert.ok(await page.locator(".question-card").count());
  assert.strictEqual(await page.locator(".alternatives-listen-button").count(), 1);
  await page.locator(".alternatives-listen-button").click();
  await page.waitForTimeout(50);
  await page.evaluate(() => go("settings", { skipNarration: true }));
  await page.waitForTimeout(50);
  await page.locator("#settings-tab-voice").click();
  assert.strictEqual(await page.locator("[data-voice-settings]").count(), 1);
  await page.locator("[data-voice-mode=automatic]").click();
  await page.locator("#voice-volume").fill("0.5");
  await page.waitForTimeout(20);
  assert.strictEqual(await page.locator("[data-voice-volume-value]").textContent(), "50%");
  for (const route of ["home", "profile", "lesson", "activity", "game", "crossword", "complete", "settings", "adult", "tutorial"]) {
    await page.evaluate((name) => go(prepareModuleStage(name), { skipNarration: true }), route);
    assert.ok(await page.locator(".page").count(), "rota " + route + " não renderizou");
  }
  assert.strictEqual(errors.length, 0, errors.join("\n"));
  await browser.close();
  console.log("voice browser test: ok");
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
