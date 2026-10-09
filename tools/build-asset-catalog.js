"use strict";

/*
 * Gera assets/manifest.json (dimensões, tamanho, fonte, licença e SHA-256 de cada asset)
 * e credits.html (créditos das imagens, acessível em Ajustes).
 * Uso: node tools/build-asset-catalog.js
 */
const fs = require("fs");
const path = require("path");
const crypto = require("crypto");
const { requireDev } = require("./lib/dev-deps");

const sharp = requireDev("sharp");
const root = path.resolve(__dirname, "..");
const iconSources = JSON.parse(fs.readFileSync(path.join(root, "assets/images/icons/sources.json"), "utf8"));
const rel = (file) => path.relative(root, file).split(path.sep).join("/");
const esc = (value) => String(value == null ? "" : value).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

function walk(dir) {
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const full = path.join(dir, entry.name);
    return entry.isDirectory() ? walk(full) : [full];
  });
}

/* Fotografias: une os três catálogos (hardware, software e recortes por tema) em um formato só. */
function photoRecords() {
  const records = [];
  for (const group of ["hardware", "software", "topics"]) {
    const file = path.join(root, "assets/images/photos", group, "sources.json");
    const data = JSON.parse(fs.readFileSync(file, "utf8"));
    for (const asset of data.assets) {
      const outputs = (asset.outputs || []).map((output) => output.file || output.path);
      records.push({
        group,
        name: asset.name || asset.id,
        alt: asset.alt,
        author: asset.author,
        license: asset.license,
        licenseUrl: asset.licenseUrl,
        source: asset.sourcePage || asset.sourceUrl,
        changes: asset.changes || asset.modifications || "",
        derivedFrom: asset.derivedFrom || "",
        outputs
      });
    }
  }
  return records;
}

function licenseFor(file, photos) {
  if (/.(md|txt|json)$/i.test(file)) return { kind: "document" };
  const photo = photos.find((record) => record.outputs.includes(file));
  if (photo) return { kind: "photograph", source: photo.source, author: photo.author, license: photo.license, licenseUrl: photo.licenseUrl, derivedFrom: photo.derivedFrom || undefined };
  if (file.startsWith("assets/images/icons/")) {
    const name = path.basename(file).replace(/.(png|webp)$/, "");
    const icon = iconSources.icons.find((item) => item.name === name) || {};
    return { kind: "icon", source: icon.sourceUrl || iconSources.repository, glyph: icon.glyph, aliasFor: icon.aliasFor, author: "Google", license: "Apache-2.0", licenseUrl: "https://www.apache.org/licenses/LICENSE-2.0" };
  }
  if (/logos\/(windows|word|powerpoint|excel)/.test(file)) return { kind: "trademark", source: "Wikimedia Commons (ver assets/images/logos/README.md)", author: "Microsoft", license: "Marca registrada; uso apenas para identificar os aplicativos ensinados, sem patrocínio" };
  if (file.startsWith("assets/images/logos/")) return { kind: "brand", source: "Projeto Byte", author: "Projeto Byte", license: "MIT" };
  if (file.startsWith("assets/fonts/") && file.endsWith(".woff2")) return { kind: "font", source: "https://github.com/googlefonts/atkinson-hyperlegible-next", author: "Braille Institute of America", license: "OFL-1.1", licenseUrl: "https://openfontlicense.org" };
  if (file.startsWith("assets/audio/") && file.endsWith(".mp3")) return { kind: "sound", source: "https://mixkit.co/free-sound-effects/", author: "Mixkit", license: "Mixkit License" };
  return { kind: "document" };
}

async function main() {
  const photos = photoRecords();
  const files = walk(path.join(root, "assets")).map(rel).filter((file) => file !== "assets/manifest.json").sort();
  const assets = [];
  for (const file of files) {
    const buffer = fs.readFileSync(path.join(root, file));
    const entry = { file, bytes: buffer.length, sha256: crypto.createHash("sha256").update(buffer).digest("hex") };
    if (/\.(png|jpe?g|webp)$/i.test(file)) {
      const meta = await sharp(buffer).metadata();
      entry.width = meta.width;
      entry.height = meta.height;
      entry.format = meta.format;
    }
    Object.assign(entry, licenseFor(file, photos));
    assets.push(entry);
  }
  fs.writeFileSync(path.join(root, "assets/manifest.json"), JSON.stringify({
    version: 2,
    note: "Gerado por tools/build-asset-catalog.js. Imagens locais em WebP com fallback JPEG (fotos) e PNG (ícones e logos). Nenhuma imagem gerada por IA.",
    count: assets.length,
    assets
  }, null, 1) + "\n");

  const card = (record) => {
    const webp = record.outputs.find((output) => output.endsWith(".webp")) || record.outputs[0];
    return `<article>
      <img loading="lazy" src="${esc(webp)}" alt="${esc(record.alt)}">
      <h3>${esc(record.alt)}</h3>
      <p>${esc(record.author)} · <a href="${esc(record.licenseUrl || record.source)}">${esc(record.license)}</a> · <a href="${esc(record.source)}">fonte original</a></p>
      ${record.changes ? `<p class="note">${esc(record.changes)}</p>` : ""}
    </article>`;
  };
  const section = (title, list) => `<section><h2>${esc(title)}</h2><div class="grid">${list.map(card).join("\n")}</div></section>`;
  const html = `<!doctype html>
<html lang="pt-BR">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Créditos das imagens — Byte</title>
<link rel="icon" href="assets/images/logos/favicon.png" type="image/png">
<style>
  :root { --bg: #f5f4ef; --surface: #fdfcf8; --ink: #253b38; --ink-2: #5b6d67; --line: #d6dfd7; --primary: #28665f; }
  * { box-sizing: border-box; }
  body { margin: 0; padding: 24px 16px 48px; background: var(--bg); color: var(--ink); font: 18px/1.45 "Segoe UI", system-ui, sans-serif; }
  main { max-width: 1100px; margin: 0 auto; }
  a { color: var(--primary); }
  a:focus-visible { outline: 3px solid var(--primary); outline-offset: 2px; }
  .back { display: inline-flex; align-items: center; min-height: 48px; padding: 8px 16px; border: 2px solid var(--line); border-radius: 14px; background: var(--surface); font-weight: 700; text-decoration: none; }
  h1 { font-size: 30px; margin: 16px 0 8px; } h2 { font-size: 22px; margin: 28px 0 12px; } h3 { font-size: 17px; margin: 8px 0 4px; }
  p { margin: 0 0 8px; } .lead { color: var(--ink-2); }
  .grid { display: grid; gap: 16px; grid-template-columns: repeat(auto-fill, minmax(min(100%, 250px), 1fr)); }
  article { padding: 12px; border: 1px solid var(--line); border-radius: 18px; background: var(--surface); }
  article img { width: 100%; height: 170px; object-fit: contain; background: #eeeee6; border-radius: 12px; }
  article p { font-size: 16px; } .note { color: var(--ink-2); }
  ul { padding-left: 20px; } li { margin-bottom: 6px; }
</style>
</head>
<body>
<main>
  <a class="back" href="index.html">← Voltar ao Byte</a>
  <h1>Créditos das imagens</h1>
  <p class="lead">Todas as imagens educativas são fotografias ou capturas reais, guardadas localmente para uso offline. Nenhuma foi gerada por inteligência artificial. Cada uma mantém a licença indicada; os recortes por tema herdam a licença da foto de origem.</p>
  ${section("Computador e periféricos", photos.filter((record) => record.group === "hardware"))}
  ${section("Windows, Word, PowerPoint e Excel", photos.filter((record) => record.group === "software"))}
  ${section("Recortes por tema (derivados das fotos acima)", photos.filter((record) => record.group === "topics"))}
  <section>
    <h2>Ícones, marcas e sons</h2>
    <ul>
      <li>Fonte: <a href="https://github.com/googlefonts/atkinson-hyperlegible-next">Atkinson Hyperlegible Next</a> (Braille Institute of America), licença <a href="assets/fonts/OFL.txt">SIL OFL 1.1</a>.</li>
      <li>Ícones: <a href="https://github.com/google/material-design-icons">Google Material Icons Rounded</a>, licença <a href="assets/images/icons/LICENSE.txt">Apache 2.0</a>. Detalhes em <a href="assets/images/icons/ATTRIBUTION.md">ATTRIBUTION.md</a>.</li>
      <li>Logomarcas do Windows 11, Word, PowerPoint e Excel: marcas da Microsoft, usadas só para identificar os aplicativos ensinados. Não há patrocínio nem vínculo. Fontes em <a href="assets/images/logos/README.md">logos/README.md</a>.</li>
      <li>Mascote e marca Byte: arte do projeto (licença MIT). O mascote é desenhado em SVG dentro da página.</li>
      <li>Sons de fallback: <a href="https://mixkit.co/free-sound-effects/">Mixkit</a> (Mixkit License). Os sons padrão são sintetizados no próprio navegador.</li>
    </ul>
  </section>
</main>
</body>
</html>
`;
  fs.writeFileSync(path.join(root, "credits.html"), html);
  console.log("assets/manifest.json: " + assets.length + " arquivos; credits.html: " + photos.length + " fotografias e recortes.");
}

main().catch((error) => { console.error(error); process.exitCode = 1; });
