"use strict";

/* WCAG 2.2 AA a partir dos tokens: texto ≥ 4,5:1; bordas de controle, foco e partes do Byte ≥ 3:1. Vale também no modo calmo. */
const assert = require("assert");
const fs = require("fs");
const path = require("path");
const { root, run } = require("../helpers/load");

const FILE = fs.existsSync(path.join(root, "styles/next/tokens.css")) ? "styles/next/tokens.css" : "styles/tokens.css";
const css = fs.readFileSync(path.join(root, FILE), "utf8");
const PAIRS = [["ink", "bg", 4.5], ["ink", "surface", 4.5], ["ink", "surface-2", 4.5], ["ink-2", "bg", 4.5], ["ink-2", "surface", 4.5], ["ink-2", "surface-2", 4.5],
  ["on-primary", "primary", 4.5], ["on-primary", "primary-hover", 4.5], ["primary", "surface", 4.5], ["primary", "primary-soft", 4.5], ["ok", "ok-soft", 4.5],
  ["on-primary", "ok", 4.5], ["hint", "hint-soft", 4.5], ["retry", "retry-soft", 4.5], ["on-primary", "retry", 4.5], ["error", "surface", 4.5],
  ["line-strong", "surface", 3], ["line-strong", "surface-2", 3], ["primary", "bg", 3], ["byte-screen", "byte-body", 3], ["byte-eye", "byte-screen", 3]];

function block(selector) {
  const start = css.indexOf(selector + " {");
  assert.ok(start >= 0, "bloco ausente: " + selector);
  const body = css.slice(start, css.indexOf("}", start));
  return Object.fromEntries([...body.matchAll(/--([\w-]+):\s*(#[0-9a-f]{6})/gi)].map((m) => [m[1], m[2]]));
}
function lum(hex) {
  return [1, 3, 5].map((i) => { const c = parseInt(hex.substr(i, 2), 16) / 255; return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4; })
    .reduce((sum, c, i) => sum + c * [0.2126, 0.7152, 0.0722][i], 0);
}
const ratio = (a, b) => { const [x, y] = [lum(a), lum(b)]; return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); };
function failures(tokens) {
  return PAIRS.filter(([a, b, min]) => ratio(tokens[a], tokens[b]) < min).map(([a, b, min]) => a + "/" + b + " " + ratio(tokens[a], tokens[b]).toFixed(2) + " < " + min);
}

const base = block(":root");
run("contraste (" + FILE + ")", {
  "todos os pares de texto e controle passam no AA": () => assert.deepStrictEqual(failures(base), []),
  "modo calmo continua passando": () => assert.deepStrictEqual(failures(Object.assign({}, base, block('body[data-calm="1"]'))), [])
});
