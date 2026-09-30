"use strict";

// Rebuild raster artwork from the immutable pre-remodel checkpoint. No vector
// files are generated: original source is read from Git directly into memory.
const fs = require("fs");
const path = require("path");
const { execFileSync } = require("child_process");
const root = path.resolve(__dirname, "..");
const runtime = process.env.BYTE_NODE_MODULES || "C:/Users/Pedro/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules";
const sharp = require(require.resolve("sharp", { paths: [runtime, root] }));
const { importIcons } = require("./import-free-icons");
const checkpoint = "dba477aafa1ff54887c70218e0215e658acde657";
const gitFile = name => execFileSync("git", ["show", checkpoint + ":" + name], { cwd: root, maxBuffer: 16 * 1024 * 1024 });
const sourceFiles = execFileSync("git", ["ls-tree", "-r", "--name-only", checkpoint, "assets/images"], { cwd: root, encoding: "utf8" }).trim().split(/\r?\n/);
const originals = sourceFiles.filter(name => name.endsWith(".svg"));
const entries = [];
const branding = {
  "windows-11": "https://commons.wikimedia.org/wiki/File:Windows_11_logo.svg",
  "word-365": "https://commons.wikimedia.org/wiki/File:Microsoft_Office_Word_(2025%E2%80%93present).svg",
  "excel-365": "https://commons.wikimedia.org/wiki/File:Microsoft_Office_Excel_(2025%E2%80%93present).svg",
  "powerpoint-365": "https://commons.wikimedia.org/wiki/File:Microsoft_Office_PowerPoint_(2025%E2%80%93present).svg"
};
const palette = { primary: "#28665F", "primary-soft": "#E4EEEA", ink: "#253B38", surface: "#FBFAF7" };

async function savePair(buffer, destination, source, license, role, width) {
  const pipeline = sharp(buffer, { density: 216 }).resize({ width, withoutEnlargement: false });
  const outputs = [];
  fs.mkdirSync(path.dirname(path.join(root, destination)), { recursive: true });
  for (const format of ["webp", "png"]) {
    const file = destination + "." + format;
    const encoder = format === "webp" ? pipeline.clone().webp({ lossless: true, effort: 6 }) : pipeline.clone().png({ compressionLevel: 9, palette: true, quality: 100, effort: 10 });
    const info = await encoder.toFile(path.join(root, file));
    outputs.push({ file, width: info.width, height: info.height, bytes: info.size });
  }
  entries.push({ name: destination.replace("assets/images/", ""), role, source, license, outputs });
}

async function vectors() {
  for (const source of originals) {
    let output = source.replace(/\.svg$/, "");
    if (/context\/(mouse-optical|headphones-hd)$/.test(output)) output += "-illustration";
    let buffer = gitFile(source);
    let originalSource = { type: "repository", checkpoint, file: source };
    const basename = path.basename(output);
    const external = branding[basename];
    let license = external ? { id: "LicenseRef-PD-textlogo", author: "Microsoft", evidence: external, verifiedOn: "2026-09-29", trademark: "Microsoft trademarks remain the property of Microsoft; only educational product identification is intended." } : { id: "MIT", author: "Pedro Vinicius", evidence: "LICENSE", note: "Original artwork distributed in the Byte repository under its MIT license." };
    const role = source.includes("/ui/") ? "interface-icon" : source.includes("/logos/") ? "brand" : source.includes("/characters/") ? "mascot" : "educational-illustration";
    let width = role === "interface-icon" ? 96 : role === "mascot" ? 660 : role === "brand" ? (basename === "favicon" ? 128 : basename === "byte" || basename === "byte-cia" ? 640 : 360) : 480;
    if (role === "mascot") {
      let original = gitFile("index.html").toString("utf8").match(/<template id="byte-mascot-template">([\s\S]*?)<\/template>/)[1];
      original = original.replace(/var\(--([\w-]+)\)/g, (_, name) => palette[name] || palette.ink);
      original = original.replace(/<\/svg>$/, '<style>.byte-mouth-speaking{display:none}</style></svg>');
      buffer = Buffer.from(original);
      originalSource = { type: "repository-inline-template", checkpoint, file: "index.html", template: "byte-mascot-template", changes: "Static raster rendering with the remodeled palette." };
    }
    await savePair(buffer, output, originalSource, license, role, width);
    if (role === "mascot") {
      const speaking = Buffer.from(buffer.toString("utf8").replace(".byte-mouth-speaking{display:none}", ".byte-mouth-closed{display:none}.byte-mouth-speaking{display:block}"));
      await savePair(speaking, output + "-speaking", { ...originalSource, state: "speaking" }, license, role, width);
    }
  }
}

async function symbols() {
  entries.push(...await importIcons({ updateManifest: false }));
}

async function existingRaster() {
  // Retain the existing PNG fallback and encode its WebP partner, without
  // changing artwork or guessing a more specific source than repository data.
  for (const source of sourceFiles.filter(file => /\/context\/.*\.png$/.test(file))) {
    const buffer = gitFile(source);
    const meta = await sharp(buffer).metadata();
    const destination = source.replace(/\.png$/, "");
    const key = /windows-11-logo/.test(source) ? "windows-11" : /word-logo/.test(source) ? "word-365" : /excel-logo/.test(source) ? "excel-365" : /powerpoint-logo/.test(source) ? "powerpoint-365" : null;
    const license = key ? { id: "LicenseRef-PD-textlogo", author: "Microsoft", evidence: branding[key], verifiedOn: "2026-09-29", trademark: "Microsoft trademarks remain the property of Microsoft." } : { id: "MIT", author: "Pedro Vinicius", evidence: "LICENSE", note: "Existing local illustration; repository-wide license, no separate third-party notice." };
    await savePair(buffer, destination, { type: "repository-raster", checkpoint, file: source }, license, key ? "brand" : "educational-illustration", meta.width);
  }
}

async function main() {
  await vectors();
  await symbols();
  await existingRaster();
  const manifest = { version: 1, generatedOn: "2026-09-29", checkpoint, policy: "Local raster assets only. Source artwork remains recoverable in Git. No new vector file is written.", assets: entries };
  fs.writeFileSync(path.join(root, "assets/images/manifest.json"), JSON.stringify(manifest, null, 2) + "\n");
  if (process.argv.includes("--remove-originals")) {
    for (const source of originals) {
      const absolute = path.resolve(root, source);
      if (!absolute.startsWith(path.resolve(root, "assets/images") + path.sep) || path.extname(absolute) !== ".svg") throw new Error("Unsafe removal path: " + source);
      if (fs.existsSync(absolute)) fs.unlinkSync(absolute);
    }
  }
  const sizes = entries.flatMap(entry => entry.outputs).reduce((totals, file) => { const format = path.extname(file.file).slice(1); totals[format] = (totals[format] || 0) + file.bytes; return totals; }, {});
  console.log(JSON.stringify({ images: entries.length, convertedVectorFiles: originals.length, outputBytes: sizes, removedOriginals: process.argv.includes("--remove-originals") }, null, 2));
}
main().catch(error => { console.error(error); process.exitCode = 1; });
