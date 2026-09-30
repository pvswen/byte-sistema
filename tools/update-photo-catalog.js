"use strict";

// Merge the individually verified free-bank sources without replacing other assets.
const fs = require("fs");
const path = require("path");
const crypto = require("crypto");
const root = path.resolve(__dirname, "..");
const runtime = process.env.BYTE_NODE_MODULES || "C:/Users/Pedro/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules";
const sharp = require(require.resolve("sharp", { paths: [runtime, root] }));
const read = file => JSON.parse(fs.readFileSync(path.join(root, file), "utf8"));
const escape = text => String(text).replace(/[&<>"']/g, char => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[char]));

async function main() {
  const hardware = read("assets/images/photos/hardware/sources.json").assets;
  const software = read("assets/images/photos/software/sources.json").assets;
  const sources = [
    ...hardware.map(item => ({ ...item, id: item.name, group: "hardware", sourcePage: item.sourcePage, modifications: item.changes, generated: false })),
    ...software.map(item => ({ ...item, group: "software", sourcePage: item.sourceUrl }))
  ];
  const assets = [];
  for (const item of sources) {
    if (item.generated !== false || !item.author || !item.license || !item.sourcePage) throw new Error("Unverified source: " + item.id);
    const outputs = [];
    for (const extension of ["webp", "jpg"]) {
      const file = "assets/images/photos/" + item.group + "/" + item.id + "." + extension;
      const buffer = fs.readFileSync(path.join(root, file));
      const meta = await sharp(buffer).metadata();
      if (meta.format !== (extension === "jpg" ? "jpeg" : "webp")) throw new Error("Expected raster: " + file);
      outputs.push({ file, width: meta.width, height: meta.height, bytes: buffer.length, sha256: crypto.createHash("sha256").update(buffer).digest("hex") });
    }
    assets.push({
      name: "photos/" + item.group + "/" + item.id,
      role: "educational-photo", kind: item.kind, generated: false, alt: item.alt,
      source: { type: "free-image-bank", url: item.sourcePage, imageUrl: item.imageUrl || item.downloadUrl, evidence: item.realEvidence || item.photoEvidence },
      license: { id: item.license, author: item.author, url: item.licenseUrl, componentCredits: item.componentCredits || [], modifications: item.modifications }, outputs
    });
  }
  const manifestPath = path.join(root, "assets/images/manifest.json");
  const manifest = read("assets/images/manifest.json");
  manifest.generatedOn = "2026-09-30";
  manifest.policy = "Local raster assets. Educational photographs and real captures come from individually credited free image banks. No SVG or AI-generated educational image.";
  manifest.assets = [...manifest.assets.filter(item => !item.name.startsWith("photos/")), ...assets];
  fs.writeFileSync(manifestPath, JSON.stringify(manifest, null, 2) + "\n");

  const cards = assets.map(item => {
    const imagePath = item.outputs[0].file.replace("assets/images/photos/", "");
    const components = item.license.componentCredits.map(credit => '<li>' + escape(credit.author) + ' — <a href="' + escape(credit.sourceUrl) + '">fonte</a> · <a href="' + escape(credit.licenseUrl) + '">' + escape(credit.license) + '</a></li>').join("");
    return '<article><img loading="lazy" src="' + imagePath + '" alt="' + escape(item.alt) + '"><h2>' + escape(item.alt) + '</h2><p>' + escape(item.license.author) + '</p><p><a href="' + escape(item.source.url) + '">Fonte original</a> · <a href="' + escape(item.license.url) + '">' + escape(item.license.id) + '</a></p><p class="note">' + escape(item.license.modifications) + '</p>' + (components ? '<ul>' + components + '</ul>' : '') + '</article>';
  }).join("\n");
  const html = '<!doctype html><html lang="pt-BR"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Créditos das imagens — Byte</title><style>body{font-family:system-ui,sans-serif;max-width:1100px;margin:auto;padding:24px;color:#183a35;background:#f5f9f7}a{color:#245c54}a:focus-visible{outline:3px solid #245c54;outline-offset:3px}.grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(260px,1fr));gap:20px}article{padding:16px;background:white;border-radius:12px}img{width:100%;height:180px;object-fit:contain}h2{font-size:17px}.note,li{font-size:13px;line-height:1.5}</style><body><a href="../../../index.html">Voltar ao Byte</a><h1>Créditos das imagens</h1><p>Fotografias e capturas reais, sem geração por IA. Cada imagem mantém a licença indicada; versões locais foram otimizadas para uso offline.</p><p>Ícones: Google Material Icons Rounded, <a href="../icons/LICENSE.txt">Apache 2.0</a>. <a href="https://github.com/google/material-design-icons">Fonte oficial</a>. Logomarcas: Microsoft, usadas para identificar os aplicativos ensinados.</p><div class="grid">' + cards + '</div></body></html>\n';
  fs.writeFileSync(path.join(root, "assets/images/photos/credits.html"), html);
  fs.writeFileSync(path.join(root, "assets/images/photos/README.md"), "# Fotografias e capturas reais\n\n21 imagens de Wikimedia Commons, Unsplash e Pexels. Não foram usados SVGs, desenhos gerados por IA nem recriações das telas. Hardware usa fotos; Word inclui duas capturas reais para mostrar documento e formatação.\n\nFontes, autores, licenças e alterações: [créditos](credits.html), [hardware](hardware/sources.json), [software](software/sources.json). Arquivos WebP com fallback JPEG local. As imagens mantêm suas licenças originais, inclusive CC BY-SA nas respectivas versões derivadas.\n\nReprodução: `node tools/import-hardware-photos.js`, `node tools/import-software-photos.js`, `node tools/update-photo-catalog.js`. Os importadores precisam de rede e Sharp; a aplicação funciona offline.\n");
  console.log("photo catalog: " + assets.length + " verified raster sources, " + assets.reduce((sum, item) => sum + item.outputs[0].bytes, 0) + " WebP bytes");
}
main().catch(error => { console.error(error); process.exitCode = 1; });
