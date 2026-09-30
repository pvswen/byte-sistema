"use strict";

// Import real, freely licensed photographs; never vectors or generated artwork.
const fs = require("fs");
const path = require("path");
const crypto = require("crypto");
const root = path.resolve(__dirname, "..");
const runtime = process.env.BYTE_NODE_MODULES || "C:/Users/Pedro/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules";
const sharp = require(require.resolve("sharp", { paths: [runtime, root] }));
const destination = "assets/images/photos/hardware";
const selections = [
  { name: "monitor", title: "File:Computer monitor.jpg", license: "Public domain", alt: "Monitor de computador LCD com suporte." },
  { name: "mouse", title: "File:ComputerMouseCloseup3.jpg", license: "CC0", alt: "Mouse óptico com dois botões e roda de rolagem." },
  { name: "keyboard", title: "File:Black Computer keyboard.jpg", license: "CC0", alt: "Teclado físico de computador com teclas e bloco numérico." },
  { name: "headphones", title: "File:Audio-Technica Headphones (Custom Earpads).jpg", license: "CC0", alt: "Fones de ouvido grandes com arco e duas conchas." },
  { name: "webcam", title: "File:Webcam 01.jpg", license: "CC0", alt: "Webcam Logitech C920 com lente e suporte." },
  { name: "microphone", title: "File:Microphone studio.jpg", license: "Public domain", alt: "Microfone em suporte com filtro de proteção." },
  { name: "printer", title: "File:HP Deskjet D1560 FL Open 2.jpg", license: "Public domain", alt: "Impressora de computador HP Deskjet com bandeja de papel aberta." },
  { name: "usb-drive", title: "File:USBFlashDrive.JPG", license: "Public domain", alt: "Pen drive com conector USB exposto." },
  { name: "desktop-computer", title: "File:Dell Desktop Computer in school classroom.jpg", license: "Public domain", alt: "Computador de mesa com monitor, teclado, gabinete e mouse." },
  { name: "hand-mouse", title: "File:Hand on the computer mouse - 50202556601.jpg", license: "CC BY 2.0", alt: "Mão apoiada em um mouse para usar seus botões." }
];
const clean = value => String(value || "").replace(/<[^>]*>/g, " ")
  .replace(/&amp;/g, "&").replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/\s+/g, " ").trim();
const withoutQuery = url => url.split("?")[0];

async function fetchChecked(url) {
  const response = await fetch(url, { headers: { "User-Agent": "ByteEducationalPhotos/1.0" }, signal: AbortSignal.timeout(45000) });
  if (!response.ok) throw new Error("HTTP " + response.status + ": " + url);
  return response;
}

async function main() {
  const params = new URLSearchParams({ action: "query", format: "json", prop: "imageinfo",
    iiprop: "url|extmetadata|mime|size|sha1|metadata", iiurlwidth: "960", titles: selections.map(photo => photo.title).join("|") });
  const metadata = await (await fetchChecked("https://commons.wikimedia.org/w/api.php?" + params)).json();
  const pages = Object.values(metadata.query.pages);
  const pending = [];
  for (const selection of selections) {
    const page = pages.find(candidate => candidate.title === selection.title);
    const info = page && page.imageinfo && page.imageinfo[0];
    if (!info || !["image/jpeg", "image/png"].includes(info.mime)) throw new Error("Not an original raster photo: " + selection.title);
    const ext = info.extmetadata;
    const actualLicense = clean(ext.LicenseShortName && ext.LicenseShortName.value);
    if (actualLicense !== selection.license) throw new Error("License changed: " + selection.title + " (" + actualLicense + ")");
    const author = clean(ext.Artist && ext.Artist.value);
    if (!author) throw new Error("Missing author: " + selection.title);
    const sourceUrl = withoutQuery(info.url);
    const downloadUrl = withoutQuery(info.thumburl || info.url);
    const response = await fetchChecked(downloadUrl);
    const mime = (response.headers.get("content-type") || "").split(";")[0];
    if (!["image/jpeg", "image/png"].includes(mime)) throw new Error("Not a raster response: " + downloadUrl);
    const input = Buffer.from(await response.arrayBuffer());
    const decoded = await sharp(input).metadata();
    if (!["jpeg", "png"].includes(decoded.format)) throw new Error("Invalid raster payload: " + downloadUrl);
    const pipeline = sharp(input).rotate().resize({ width: 960, height: 720, fit: "inside", withoutEnlargement: true }).flatten({ background: "#ffffff" });
    const webp = await pipeline.clone().webp({ quality: 80, effort: 6 }).toBuffer({ resolveWithObject: true });
    const jpeg = await pipeline.clone().jpeg({ quality: 78, mozjpeg: true }).toBuffer({ resolveWithObject: true });
    const licenseUrl = actualLicense === "Public domain" ? "https://commons.wikimedia.org/wiki/Template:PD-self" :
      actualLicense === "CC0" ? "https://creativecommons.org/publicdomain/zero/1.0/" : "https://creativecommons.org/licenses/by/2.0/";
    const cameraMetadata = (info.metadata || []).filter(item => /^(Make|Model|DateTimeOriginal|SceneType)$/.test(item.name));
    const outputs = [webp, jpeg].map(result => ({ file: destination + "/" + selection.name + (result.info.format === "webp" ? ".webp" : ".jpg"),
      width: result.info.width, height: result.info.height, bytes: result.info.size, buffer: result.data }));
    pending.push({ entry: {
      name: selection.name, kind: "photograph", bank: "Wikimedia Commons", alt: selection.alt,
      sourceUrl, downloadUrl, sourcePage: info.descriptionurl,
      author, license: actualLicense === "CC0" ? "CC0-1.0" : actualLicense === "Public domain" ? "LicenseRef-Public-Domain" : "CC-BY-2.0",
      licenseUrl, licenseEvidence: info.descriptionurl,
      sourceDescription: clean(ext.ImageDescription && ext.ImageDescription.value),
      originalDimensions: { width: info.width, height: info.height }, originalSha1: info.sha1,
      downloadedSha256: crypto.createHash("sha256").update(input).digest("hex"), contentType: mime,
      photoEvidence: { source: clean(ext.Credit && ext.Credit.value), date: clean(ext.DateTimeOriginal && ext.DateTimeOriginal.value), cameraMetadata },
      changes: "Resized to fit within 960×720 without cropping or enlargement; encoded as WebP and JPEG.",
      verifiedOn: "2026-09-30", outputs: outputs.map(({ buffer, ...output }) => output)
    }, outputs });
  }
  const folder = path.join(root, destination);
  fs.mkdirSync(folder, { recursive: true });
  for (const photo of pending) for (const output of photo.outputs) fs.writeFileSync(path.join(root, output.file), output.buffer);
  const assets = pending.map(photo => photo.entry);
  fs.writeFileSync(path.join(folder, "sources.json"), JSON.stringify({ version: 1, policy: "Real raster photographs from Wikimedia Commons, with individual authors and free licenses.", assets }, null, 2) + "\n");
  const credits = ["# Fotografias de equipamentos", "", "Fotografias reais do Wikimedia Commons. Redimensionadas e comprimidas em WebP/JPEG; nenhuma imagem foi gerada por IA ou criada a partir de SVG.", "", ...assets.map(photo =>
    "- **" + photo.name + "** — " + photo.author + ". [Fonte](" + photo.sourcePage + "). [" + photo.license + "](" + photo.licenseUrl + ")."),
    "", "As URLs originais, evidências fotográficas, autoria, licenças, hashes e dimensões estão em [sources.json](sources.json).", "", "Reprodução: `node tools/import-hardware-photos.js` (Node.js e Sharp; `BYTE_NODE_MODULES` permite ajustar o diretório de dependências).", ""];
  fs.writeFileSync(path.join(folder, "ATTRIBUTION.md"), credits.join("\n"));
  console.log(JSON.stringify({ photos: assets.length, files: assets.length * 2,
    totalBytes: assets.flatMap(photo => photo.outputs).reduce((sum, output) => sum + output.bytes, 0),
    maxFileBytes: Math.max(...assets.flatMap(photo => photo.outputs).map(output => output.bytes)) }));
}
if (require.main === module) main().catch(error => { console.error(error); process.exitCode = 1; });
module.exports = { selections };
