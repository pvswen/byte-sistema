"use strict";

/*
 * Orçamento de tamanho da camada de interface (docs/plano-reformulacao.md §1 e docs/decisoes.md).
 * Metas = tamanho alcançado na v2 + folga pequena: o teste falha se o código voltar a crescer.
 * Tokens ≈ bytes / 3,5. Uso: node tools/size-report.js
 */
const fs = require("fs");
const path = require("path");

const root = path.resolve(__dirname, "..");
const ENFORCED = true;
const MAX_FILE = 12 * 1024;
const LAYERS = [
  { name: "CSS", dir: "styles", ext: ".css", budget: 30 * 1024 },
  { name: "Telas", dir: "src/screens", ext: ".js", extra: ["src/games/wordsearch-input.js"], budget: 86 * 1024 },
  { name: "UI", dir: "src/ui", ext: ".js", budget: 19 * 1024 },
  { name: "Núcleo", files: ["src/app.js", "src/app-voice.js", "src/events.js", "src/router.js"], budget: 27 * 1024 }
];

function filesOf(layer) {
  if (layer.files) return layer.files.filter((file) => fs.existsSync(path.join(root, file)));
  return fs.readdirSync(path.join(root, layer.dir)).filter((file) => file.endsWith(layer.ext)).map((file) => layer.dir + "/" + file).concat(layer.extra || []);
}

function measure() {
  const layers = LAYERS.map((layer) => {
    const files = filesOf(layer).map((file) => ({ file, bytes: fs.statSync(path.join(root, file)).size }));
    return { name: layer.name, budget: layer.budget, bytes: files.reduce((sum, item) => sum + item.bytes, 0), files };
  });
  const files = layers.flatMap((layer) => layer.files);
  const total = layers.reduce((sum, layer) => sum + layer.bytes, 0);
  const problems = layers.filter((layer) => layer.bytes > layer.budget).map((layer) => layer.name + " " + kb(layer.bytes) + " > " + kb(layer.budget))
    .concat(files.filter((item) => item.bytes > MAX_FILE).map((item) => item.file + " " + kb(item.bytes) + " > " + kb(MAX_FILE)));
  return { layers, total, tokens: Math.round(total / 3.5), problems, enforced: ENFORCED };
}

function kb(bytes) { return (bytes / 1024).toFixed(1) + " KB"; }

if (require.main === module) {
  const report = measure();
  for (const layer of report.layers) console.log(layer.name.padEnd(8) + kb(layer.bytes).padStart(10) + "  / " + kb(layer.budget));
  console.log("Total".padEnd(8) + kb(report.total).padStart(10) + "  ≈ " + report.tokens + " tokens");
  if (report.problems.length) console.log("Acima do orçamento:\n - " + report.problems.join("\n - "));
}

module.exports = { measure, kb };
