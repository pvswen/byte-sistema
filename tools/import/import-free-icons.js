"use strict";

// Import Google's published PNG icons directly; no fonts or vector sources.
const fs = require("fs");
const path = require("path");
const crypto = require("crypto");
const root = path.resolve(__dirname, "..", "..");
const sharp = require("../lib/dev-deps").requireDev("sharp");
const revision = "bd8cb85bd4bad964fe6918f79665bb40c3a8efef";
const repository = "https://github.com/google/material-design-icons";
const api = "https://api.github.com/repos/google/material-design-icons/contents/";
const base = "https://raw.githubusercontent.com/google/material-design-icons/" + revision;
const licenseUrl = base + "/LICENSE";
const names = ("add_box apps arrow_back arrow_forward arrow_right auto_awesome backspace calculate category celebration check_circle check checklist chevron_left chevron_right circle close cloud co_present content_cut crop_free crop_square cruelty_free description desktop_windows done edit_note edit emoji_events explore extension favorite flag format_list_numbered format_size glasses graphic_eq hearing help home hourglass_bottom info ink_eraser insights key keyboard label lightbulb local_cafe lock logout manage_search menu_book mic mouse music_note note_add nutrition palette pause photo_camera play_arrow play_circle power_settings_new print public radio_button_unchecked radio record_voice_over refresh replay rocket_launch save schedule school search settings spa star_border star stars stop_circle stop table_chart thumb_up touch_app verified visibility volume_off volume_up volunteer_activism window").split(" ").sort();
const aliases = { glasses: "visibility", ink_eraser: "backspace", nutrition: "restaurant",
  co_present: "present_to_all", key: "vpn_key", edit_note: "edit", insights: "trending_up",
  circle: "lens", window: "web_asset" };

async function response(url) {
  const result = await fetch(url, { headers: { "User-Agent": "ByteFreeIcons/1.0" }, signal: AbortSignal.timeout(30000) });
  if (!result.ok) throw new Error("HTTP " + result.status + ": " + url);
  return result;
}
async function directories(folder) {
  const entries = await (await response(api + folder + "?ref=" + revision)).json();
  return entries.filter(entry => entry.type === "dir");
}
async function concurrent(values, limit, worker) {
  let next = 0;
  const results = new Array(values.length);
  await Promise.all(Array.from({ length: Math.min(limit, values.length) }, async () => {
    while (next < values.length) {
      const index = next++;
      results[index] = await worker(values[index]);
    }
  }));
  return results;
}

async function importIcons({ updateManifest = true } = {}) {
  const iconDir = path.join(root, "assets/images/icons");
  const categories = await directories("png");
  const catalog = new Map();
  const folders = await concurrent(categories, 4, async category => {
    return { category: category.name, icons: await directories(category.path) };
  });
  for (const folder of folders) for (const icon of folder.icons) catalog.set(icon.name, folder.category);
  const selection = names.map(name => {
    const glyph = catalog.has(name) ? name : aliases[name];
    if (!glyph || !catalog.has(glyph)) throw new Error("No official PNG icon equivalent: " + name);
    return { name, glyph, category: catalog.get(glyph) };
  });
  const unique = [...new Set(selection.map(icon => icon.glyph))];
  const downloads = await concurrent(unique, 6, async glyph => {
    const category = catalog.get(glyph);
    const sourceUrl = base + "/png/" + category + "/" + glyph + "/materialiconsround/48dp/2x/round_" + glyph + "_black_48dp.png";
    const result = await response(sourceUrl);
    if (!(result.headers.get("content-type") || "").includes("image/png")) throw new Error("Not a published PNG: " + sourceUrl);
    const png = Buffer.from(await result.arrayBuffer());
    const meta = await sharp(png).metadata();
    if (meta.format !== "png" || meta.width !== 96 || meta.height !== 96) throw new Error("Unexpected PNG dimensions: " + sourceUrl);
    const webp = await sharp(png).webp({ lossless: true, effort: 6 }).toBuffer();
    return [glyph, { sourceUrl, png, webp, sha256: crypto.createHash("sha256").update(png).digest("hex") }];
  });
  const licenseBuffer = Buffer.from(await (await response(licenseUrl)).arrayBuffer());
  if (!licenseBuffer.toString("utf8").includes("Apache License") || !licenseBuffer.toString("utf8").includes("Version 2.0")) throw new Error("Unexpected Apache license text");
  // Downloads and decoding all succeed before replacing any local icon.
  fs.mkdirSync(iconDir, { recursive: true });
  const artwork = new Map(downloads);
  const entries = selection.map(icon => {
    const source = artwork.get(icon.glyph);
    const outputs = ["webp", "png"].map(format => {
      const file = "assets/images/icons/" + icon.name + "." + format;
      fs.writeFileSync(path.join(root, file), source[format]);
      return { file, width: 96, height: 96, bytes: source[format].length };
    });
    return { name: "icons/" + icon.name, role: "interface-icon",
      source: { type: "free-icon-bank", bank: "Google Material Icons", style: "Rounded", repository,
        revision, sourceUrl: source.sourceUrl, glyph: icon.glyph, category: icon.category,
        sha256: source.sha256, ...(icon.glyph !== icon.name ? { aliasFor: icon.name } : {}) },
      license: { id: "Apache-2.0", author: "Google", evidence: licenseUrl,
        url: "https://www.apache.org/licenses/LICENSE-2.0", localLicense: "assets/images/icons/LICENSE.txt",
        attribution: "assets/images/icons/ATTRIBUTION.md",
        changes: "Original 96px PNG icon retained; lossless WebP encoding added. Names preserved for the Byte interface." }, outputs };
  });
  fs.writeFileSync(path.join(iconDir, "LICENSE.txt"), licenseBuffer);
  fs.writeFileSync(path.join(iconDir, "ATTRIBUTION.md"), [
    "# Ícones de interface — Google Material Icons", "",
    "Ícones oficiais gratuitos de [Google Material Icons](" + repository + "), estilo Rounded, sob [Apache License 2.0](https://www.apache.org/licenses/LICENSE-2.0). Autor: Google.", "",
    "Os PNGs oficiais de 48dp/2x (96×96) foram baixados diretamente do repositório Google no commit `" + revision + "`. Os arquivos foram renomeados para os nomes usados no Byte e receberam cópias WebP com compressão sem perda.", "",
    "Cada URL de origem, nome do símbolo, hash SHA-256 e tamanho está em [../../manifest.json](../../manifest.json), nas entradas `assets/images/icons/`. Nomes sem equivalente idêntico usam um ícone relacionado e registram `aliasFor`.", "",
    "A licença integral está em [LICENSE.txt](LICENSE.txt). Reprodução: `node tools/import/import-free-icons.js` (Node.js e Sharp; `BYTE_NODE_MODULES` configura o diretório de dependências).", ""
  ].join("\n"));
  if (updateManifest) {
    // Fonte de cada ícone; tools/build-asset-catalog.js leva estes dados para assets/manifest.json.
    const icons = entries.map(entry => ({ name: entry.name.replace("icons/", ""), glyph: entry.source.glyph, category: entry.source.category,
      aliasFor: entry.source.aliasFor, sourceUrl: entry.source.sourceUrl, revision, originalSha256: entry.source.sha256 }));
    fs.writeFileSync(path.join(iconDir, "sources.json"), JSON.stringify({ version: 1, bank: "Google Material Icons (Rounded)", repository, license: "Apache-2.0", icons }, null, 1) + "\n");
  }
  return entries;
}
if (require.main === module) {
  importIcons().then(entries => console.log(JSON.stringify({ icons: entries.length, bank: "Google Material Icons Rounded",
    license: "Apache-2.0", uniqueDownloads: new Set(entries.map(entry => entry.source.glyph)).size,
    outputBytes: entries.flatMap(entry => entry.outputs).reduce((sum, output) => sum + output.bytes, 0) })))
    .catch(error => { console.error(error); process.exitCode = 1; });
}
module.exports = { importIcons };
