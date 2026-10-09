"use strict";

/* Dependências só de desenvolvimento (Playwright, Sharp). O app em si não usa nenhuma.
   Ordem de busca: node_modules do projeto, BYTE_NODE_MODULES e o runtime local conhecido. */
const path = require("path");

const root = path.resolve(__dirname, "..", "..");
const searchPaths = [
  root,
  process.env.BYTE_NODE_MODULES,
  "C:/Users/Pedro/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules"
].filter(Boolean);

function resolveDev(name) {
  for (const base of searchPaths) {
    try { return require.resolve(name, { paths: [base] }); } catch (_) { /* tenta o próximo */ }
  }
  return null;
}

function requireDev(name, optional) {
  const resolved = resolveDev(name);
  if (!resolved) {
    if (optional) return null;
    throw new Error("Dependência de desenvolvimento ausente: " + name + ". Rode npm install ou defina BYTE_NODE_MODULES.");
  }
  return require(resolved);
}

module.exports = { requireDev, resolveDev };
