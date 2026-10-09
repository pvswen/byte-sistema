"use strict";

/*
 * Capturas das 11 telas para revisão visual.
 * Uso: node tools/capture-screens.js <pasta> [larguraxaltura ...] [--routes=home,lesson]
 */
const fs = require("fs");
const path = require("path");
const { launch, openApp, goTo, seededState } = require("../tests/helpers/browser");

const ROUTES = ["welcome", "home", "tutorial", "profile", "modules", "lesson", "activity", "crossword", "complete", "settings", "adult"];

async function main() {
  const args = process.argv.slice(2);
  const out = path.resolve(args.find((arg) => !/^\d+x\d+$/.test(arg) && !arg.startsWith("--")) || "validation/screens");
  const sizes = args.filter((arg) => /^\d+x\d+$/.test(arg)).map((arg) => arg.split("x").map(Number));
  const routesArg = args.find((arg) => arg.startsWith("--routes="));
  const routes = routesArg ? routesArg.slice(9).split(",") : ROUTES;
  fs.mkdirSync(out, { recursive: true });
  const browser = await launch();
  try {
    for (const [width, height] of sizes.length ? sizes : [[1366, 768]]) {
      const { page, errors, context } = await openApp(browser, { viewport: { width, height }, state: seededState({ level: 1 }) });
      for (const route of routes) {
        if (route === "welcome") await page.evaluate(() => { window.Byte.app.state.introDone = false; });
        await goTo(page, route, { module: route === "lesson" ? "windows-9" : route === "activity" ? "word-4" : "computer-0" });
        if (route === "welcome") await page.evaluate(() => { window.Byte.app.state.introDone = true; });
        await page.evaluate(() => Promise.all(Array.from(document.images).map((image) => image.decode().catch(() => {}))));
        const file = path.join(out, width + "x" + height + "-" + route + ".png");
        await page.screenshot({ path: file, fullPage: true });
      }
      if (errors.length) console.log(width + "x" + height, errors);
      await context.close();
    }
  } finally {
    await browser.close();
  }
  console.log("Capturas em " + out);
}

main().catch((error) => { console.error(error); process.exitCode = 1; });
