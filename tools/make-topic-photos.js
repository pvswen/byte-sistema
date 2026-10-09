"use strict";

/*
 * Gera os recortes por tema (assets/images/photos/topics) a partir das fotografias reais já licenciadas.
 * Nenhuma imagem nova é baixada: cada recorte registra a foto de origem, o retângulo e a licença herdada.
 * Uso: node tools/make-topic-photos.js [--preview <pasta>]
 */
const fs = require("fs");
const path = require("path");
const crypto = require("crypto");
const { requireDev } = require("./lib/dev-deps");

const sharp = requireDev("sharp");
const root = path.resolve(__dirname, "..");
const photos = require(path.join(root, "src/content/photos.js")).photos;
const outDir = path.join(root, "assets/images/photos/topics");
const previewIndex = process.argv.indexOf("--preview");
const previewDir = previewIndex > 0 ? path.resolve(process.argv[previewIndex + 1]) : "";

function sourceRecord(from) {
  const [group, file] = from.split("/");
  const catalog = JSON.parse(fs.readFileSync(path.join(root, "assets/images/photos", group, "sources.json"), "utf8"));
  const base = file.replace(/\.(jpg|png)$/, "");
  const asset = catalog.assets.find((item) => (item.name || item.id) === base);
  if (!asset) throw new Error("Fonte sem registro de licença: " + from);
  const page = asset.sourcePage || asset.sourceUrl || "";
  const bank = asset.bank || (/unsplash/.test(page) ? "Unsplash" : /pexels/.test(page) ? "Pexels" : /wikimedia|wikipedia/.test(page) ? "Wikimedia Commons" : "");
  return { bank, author: asset.author, license: asset.license, licenseUrl: asset.licenseUrl, sourcePage: page };
}

const sha256 = (buffer) => crypto.createHash("sha256").update(buffer).digest("hex");

async function main() {
  fs.mkdirSync(outDir, { recursive: true });
  if (previewDir) fs.mkdirSync(previewDir, { recursive: true });
  const done = new Map();
  const records = [];
  for (const [id, photo] of Object.entries(photos)) {
    if (!photo.crop) continue;
    const name = path.basename(photo.src, ".webp");
    const { from, left, top, width, height, brightness } = photo.crop;
    const key = [name, from, left, top, width, height, brightness || 1].join("|");
    if (done.has(name)) {
      if (done.get(name) !== key) throw new Error("Dois recortes diferentes com o mesmo arquivo: " + name);
      continue;
    }
    done.set(name, key);
    const input = path.join(root, "assets/images/photos", from);
    let base = sharp(input).extract({ left, top, width, height });
    if (brightness) base = base.modulate({ brightness });
    base = base.resize({ width: 960, height: 720, fit: "inside", withoutEnlargement: true });
    const webp = await base.clone().webp({ quality: 84 }).toBuffer();
    const jpg = await base.clone().jpeg({ quality: 86, mozjpeg: true }).toBuffer();
    const meta = await sharp(webp).metadata();
    const target = previewDir || outDir;
    fs.writeFileSync(path.join(target, name + ".webp"), webp);
    fs.writeFileSync(path.join(target, name + ".jpg"), jpg);
    const source = sourceRecord(from);
    records.push({
      name, id, alt: photo.alt, kind: "crop",
      derivedFrom: "assets/images/photos/" + from,
      crop: { left, top, width, height },
      bank: source.bank, author: source.author, license: source.license, licenseUrl: source.licenseUrl,
      sourcePage: source.sourcePage,
      changes: "Recorte de " + width + "×" + height + " px da imagem local (" + from + "), sem ampliação" + (brightness ? "; brilho multiplicado por " + brightness : "") + "; codificado em WebP e JPEG.",
      outputs: [
        { file: "assets/images/photos/topics/" + name + ".webp", width: meta.width, height: meta.height, bytes: webp.length, sha256: sha256(webp) },
        { file: "assets/images/photos/topics/" + name + ".jpg", width: meta.width, height: meta.height, bytes: jpg.length, sha256: sha256(jpg) }
      ]
    });
    console.log(name.padEnd(16), width + "x" + height, "→", meta.width + "x" + meta.height);
  }
  if (!previewDir) {
    fs.writeFileSync(path.join(outDir, "sources.json"), JSON.stringify({
      version: 1,
      policy: "Recortes de fotografias reais já licenciadas no projeto, um por tema. Nenhuma imagem gerada por IA.",
      assets: records
    }, null, 2) + "\n");
  }
}

main().catch((error) => { console.error(error); process.exitCode = 1; });
