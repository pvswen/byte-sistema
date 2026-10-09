"use strict";

/* Carrega os módulos puros do app no Node (eles se registram em globalThis.Byte). */
const path = require("path");
const root = path.resolve(__dirname, "..", "..");

function load() {
  const files = [
    "src/core/byte.js", "src/content/photos.js", "src/content/catalog.js", "src/games/wordsearch.js",
    "src/voice/preferences.js", "src/voice/segment.js", "src/voice/engine.js", "src/voice/controller.js",
    "src/state/storage.js", "src/state/migrate.js", "src/state/store.js", "src/state/progress.js"
  ];
  files.forEach((file) => require(path.join(root, file)));
  return globalThis.Byte;
}

function content() {
  return { topics: require(path.join(root, "content/topics.json")), templates: require(path.join(root, "content/templates.json")) };
}

/* Mini executor: cada teste é uma função; falhas são listadas e o processo termina com código 1. */
async function run(name, tests) {
  let failed = 0;
  for (const [title, fn] of Object.entries(tests)) {
    try {
      await fn();
      console.log("  ok  " + title);
    } catch (error) {
      failed += 1;
      console.log("  FALHA " + title + "\n        " + String(error && error.stack || error).split("\n").slice(0, 4).join("\n        "));
    }
  }
  console.log(name + ": " + (failed ? failed + " falha(s)" : "ok"));
  if (failed) process.exitCode = 1;
}

module.exports = { root, load, content, run };
