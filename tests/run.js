"use strict";

/* npm test: unitários (Node) e de navegador (Playwright). --unit ou --browser executam só uma parte. */
const { spawnSync } = require("child_process");
const path = require("path");
const { resolveDev } = require("../tools/lib/dev-deps");

const root = path.resolve(__dirname, "..");
const unit = ["tests/unit/content.test.js", "tests/unit/wordsearch.test.js", "tests/unit/voice.test.js", "tests/unit/state.test.js", "tests/unit/budget.test.js", "tests/unit/contrast.test.js"];
const browser = ["tests/browser/journey.test.js", "tests/browser/features.test.js"];
const only = process.argv[2];
const suites = only === "--unit" ? unit : only === "--browser" ? browser : unit.concat(browser);

const failed = [];
const started = Date.now();
for (const suite of suites) {
  if (browser.includes(suite) && !resolveDev(process.env.BYTE_PLAYWRIGHT || "playwright")) {
    console.log("\n" + suite + ": Playwright indisponível (npm install ou BYTE_NODE_MODULES).");
    failed.push(suite);
    continue;
  }
  console.log("\n▶ " + suite);
  const result = spawnSync(process.execPath, [path.join(root, suite)], { stdio: "inherit", cwd: root });
  if (result.status !== 0) failed.push(suite);
}
const seconds = Math.round((Date.now() - started) / 1000);
console.log("\n" + (failed.length ? "FALHOU: " + failed.join(", ") : "Todos os testes passaram") + " (" + suites.length + " suítes, " + seconds + " s)");
process.exitCode = failed.length ? 1 : 0;
