"use strict";

/*
 * Gera content/content.js a partir de content/topics.json e content/templates.json.
 * O navegador não lê JSON por file://; o espelho em JS permite abrir o index.html com duplo clique.
 * Uso: node tools/build-content.js        (regenera)
 *      node tools/build-content.js --check (falha se o espelho estiver desatualizado)
 */
const fs = require("fs");
const path = require("path");

const root = path.resolve(__dirname, "..");
const target = path.join(root, "content", "content.js");

function readJson(name) {
  const file = path.join(root, "content", name);
  try {
    return JSON.parse(fs.readFileSync(file, "utf8"));
  } catch (error) {
    throw new Error("JSON inválido em content/" + name + ": " + error.message);
  }
}

function render() {
  const data = { topics: readJson("topics.json"), templates: readJson("templates.json") };
  return "/* Arquivo gerado por tools/build-content.js. Edite content/topics.json e content/templates.json e rode npm run content. */\n" +
    "window.BYTE_CONTENT = " + JSON.stringify(data, null, 1) + ";\n";
}

const expected = render();
if (process.argv.includes("--check")) {
  const current = fs.existsSync(target) ? fs.readFileSync(target, "utf8") : "";
  if (current !== expected) {
    console.error("content/content.js está desatualizado. Rode: npm run content");
    process.exitCode = 1;
  } else {
    console.log("content/content.js em dia com os JSON.");
  }
} else {
  fs.writeFileSync(target, expected);
  console.log("content/content.js gerado.");
}
