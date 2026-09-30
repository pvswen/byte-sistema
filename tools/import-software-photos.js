"use strict";

// Reproducible imports of real photographs. Only raster source files are accepted.
const fs = require("fs");
const path = require("path");
const crypto = require("crypto");
const root = path.resolve(__dirname, "..");
const runtime = process.env.BYTE_NODE_MODULES || "C:/Users/Pedro/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules";
const sharp = require(require.resolve("sharp", { paths: [runtime, root] }));
const directory = path.join(root, "assets/images/photos/software");
const unsplashLicense = "https://unsplash.com/license";
const pexelsLicense = "https://www.pexels.com/license/";
const images = [
  {
    id: "windows-desktop", sourceUrl: "https://unsplash.com/photos/hands-holding-a-modern-laptop-with-windows-11-MBm5AtVdiVY",
    imageUrl: "https://images.unsplash.com/photo-1760604359590-0f0dc7dbbf3c?fm=jpg&fit=max&w=1600&q=85",
    author: "Daniel Romero", license: "Unsplash License", licenseUrl: unsplashLicense,
    purpose: ["windows", "desktop", "taskbar", "computer-workspace"],
    alt: "Notebook real com a área de trabalho e barra de tarefas do Windows na tela",
    realEvidence: "Unsplash classifica como fotografia: Hands holding a modern laptop with windows 11; autor Daniel Romero; publicada em 16 de outubro de 2025. Inspeção visual confirma notebook físico, mãos, área de trabalho e barra de tarefas. A versão do Windows não é inferida somente pelo papel de parede."
  },
  {
    id: "windows-laptop", sourceUrl: "https://commons.wikimedia.org/wiki/File:HP_Compaq_TC4400.jpg",
    imageUrl: "https://upload.wikimedia.org/wikipedia/commons/5/5a/HP_Compaq_TC4400.jpg",
    author: "Ashley Pomeroy", license: "CC BY-SA 4.0", licenseUrl: "https://creativecommons.org/licenses/by-sa/4.0/",
    purpose: ["windows", "desktop", "windows-apps"],
    alt: "Notebook HP Compaq real executando Windows 10",
    realEvidence: "Commons identifica a foto como HP Compaq TC4400 running Windows 10; trabalho próprio; EXIF FUJIFILM FinePix S5Pro, 3 de janeiro de 2016, 0,7 s, f/8."
  },
  {
    id: "windows-windows", sourceUrl: "https://unsplash.com/photos/black-laptop-computer-turned-on-displaying-microsoft-word--R-mVjSc828",
    imageUrl: "https://images.unsplash.com/photo-1599338838409-c6ccdf0c5ef9?fm=jpg&fit=max&w=1600&q=85",
    author: "Will Ulmer", license: "Unsplash License", licenseUrl: unsplashLicense,
    purpose: ["windows", "windows-multitasking", "folders", "file-explorer"],
    alt: "Notebook real com janelas de editor, Explorador de Arquivos e navegador abertas",
    realEvidence: "Fotografia Apple iPhone 7 Plus, autor Will Ulmer, publicada em 5 de setembro de 2020. Inspeção visual confirma editor de código, Explorador de Arquivos e navegador reais; o título automático da fonte diz Word incorretamente. Não usar como Word."
  },
  {
    id: "word-document", sourceUrl: "https://commons.wikimedia.org/wiki/File:Editing_in_Microsoft_Word.png",
    imageUrl: "https://upload.wikimedia.org/wikipedia/commons/2/2e/Editing_in_Microsoft_Word.png",
    author: "ManuelJünior7000; texto: colaboradores da Simple English Wikipedia; foto no documento: Pelle Wessman", license: "CC BY-SA 4.0", licenseUrl: "https://creativecommons.org/licenses/by-sa/4.0/",
    componentCredits: [{ author: "Pelle Wessman", sourceUrl: "https://commons.wikimedia.org/wiki/File:Microsoft_Word_for_Macintosh_-86_(2954945081).jpg", license: "CC BY-SA 2.0", licenseUrl: "https://creativecommons.org/licenses/by-sa/2.0/" }, { author: "Colaboradores da Simple English Wikipedia", sourceUrl: "https://simple.wikipedia.org/wiki/Microsoft_Word", license: "CC BY-SA 4.0", licenseUrl: "https://creativecommons.org/licenses/by-sa/4.0/" }],
    purpose: ["word", "document", "text", "page", "image-in-document"],
    alt: "Captura real do Word com documento, texto e foto inserida na página",
    kind: "screenshot", extension: "png",
    realEvidence: "Commons declara captura real de edição em Microsoft Word, 29 de janeiro de 2026, sem elementos protegíveis da interface; composição licenciada CC BY-SA 4.0. Contém texto livre da Simple English Wikipedia e fotografia livre de Pelle Wessman."
  },
  {
    id: "word-formatting", sourceUrl: "https://commons.wikimedia.org/wiki/File:Examples_of_formatting.png",
    imageUrl: "https://upload.wikimedia.org/wikipedia/commons/6/65/Examples_of_formatting.png",
    author: "Dibbydib", license: "CC BY-SA 4.0", licenseUrl: "https://creativecommons.org/licenses/by-sa/4.0/",
    purpose: ["word", "bold", "italic", "underline", "text-formatting", "font-colour"],
    alt: "Captura real de texto no Word com exemplos de negrito, itálico, sublinhado e cores",
    kind: "screenshot", extension: "png",
    realEvidence: "Commons descreve captura de exemplos de formatação criada em Microsoft Word por Dibbydib em 17 de outubro de 2019: Bold, Italic, Underline, Superscript, Subscript, Strikethrough, Font Colour, Highlighting; CC BY-SA 4.0."
  },
  {
    id: "word-typing", sourceUrl: "https://www.pexels.com/photo/hands-typing-on-a-laptop-6405641/",
    imageUrl: "https://images.pexels.com/photos/6405641/pexels-photo-6405641.jpeg?auto=compress&cs=tinysrgb&w=1600",
    author: "Pavel Danilyuk", license: "Pexels License", licenseUrl: pexelsLicense,
    purpose: ["word", "typing", "keyboard", "text-entry"],
    alt: "Mãos digitando no teclado de um notebook sobre uma mesa de madeira",
    realEvidence: "Pexels fornece EXIF Nikon D610, 35 mm, f/2.5, ISO 500, 1/160 s; captura em 24 de dezembro de 2020, publicada em 5 de janeiro de 2021."
  },
  {
    id: "powerpoint-slides", sourceUrl: "https://commons.wikimedia.org/wiki/File:Slideshow.jpg",
    imageUrl: "https://upload.wikimedia.org/wikipedia/commons/0/03/Slideshow.jpg",
    author: "Gareth Saunders", license: "CC BY-SA 2.0", licenseUrl: "https://creativecommons.org/licenses/by-sa/2.0/",
    purpose: ["powerpoint", "slides", "presentation", "slide-layout"],
    alt: "Foto de um slide de PowerPoint projetado em uma tela de apresentação",
    realEvidence: "Foto original Flickr Welcome to Powerpoint on PowerPoint, 15 de junho de 2007; licença revisada por FlickreviewR; EXIF Fujifilm FinePix S5600, 1/50 s, f/3.2, ISO 400."
  },
  {
    id: "presentation-laptop", sourceUrl: "https://www.pexels.com/photo/person-in-front-of-his-laptop-3184170/",
    imageUrl: "https://images.pexels.com/photos/3184170/pexels-photo-3184170.jpeg?auto=compress&cs=tinysrgb&w=1600",
    author: "fauxels", license: "Pexels License", licenseUrl: pexelsLicense,
    purpose: ["powerpoint", "presentation", "presenter", "slides"],
    alt: "Pessoa acompanhando uma apresentação real na tela de um notebook",
    realEvidence: "Fotografia do banco Pexels, autor fauxels; descrição publicada: A person viewing a business presentation on a laptop screen, ideal for online learning and work settings."
  },
  {
    id: "excel-spreadsheet", sourceUrl: "https://commons.wikimedia.org/wiki/File:Closeup_of_Excel_Spreadsheet_template_to_track_printouts_(29911005444).jpg",
    imageUrl: "https://thumb.wikimedia.org/wikipedia/commons/thumb/2/2f/Closeup_of_Excel_Spreadsheet_template_to_track_printouts_%2829911005444%29.jpg/1280px-Closeup_of_Excel_Spreadsheet_template_to_track_printouts_%2829911005444%29.jpg",
    author: "Texas State Library and Archives Commission", license: "CC BY 2.0", licenseUrl: "https://creativecommons.org/licenses/by/2.0/",
    purpose: ["excel", "spreadsheet", "table", "rows", "columns", "cells"],
    alt: "Foto aproximada de uma planilha do Excel com linhas, colunas e células preenchidas",
    realEvidence: "Foto institucional da Texas State Library publicada no Flickr em 18 de outubro de 2016, título Closeup of Excel Spreadsheet template to track printouts; licença confirmada no Commons por FlickreviewR."
  },
  {
    id: "excel-laptop", sourceUrl: "https://commons.wikimedia.org/wiki/File:Teleworking_-_P060782-39376.jpg",
    imageUrl: "https://upload.wikimedia.org/wikipedia/commons/d/d1/Teleworking_-_P060782-39376.jpg",
    author: "European Commission / Christophe Licoppe", license: "CC BY 4.0", licenseUrl: "https://creativecommons.org/licenses/by/4.0/",
    purpose: ["excel", "spreadsheet", "data-entry", "cells", "table"],
    alt: "Notebook Dell real mostrando uma planilha do Microsoft Excel",
    realEvidence: "Foto da Comissão Europeia, série P-060782; Commons categoriza Microsoft Excel e Dell laptops; EXIF Canon EOS R3, RF70-200mm F2.8, 77 mm, 1/100 s, f/4, ISO 200, 30 de março de 2023. Inspeção confirma planilha e gráfico no Excel. Política original CC BY 4.0 verificada em https://audiovisual.ec.europa.eu/en/conditions-of-use."
  },
  {
    id: "folders-documents", sourceUrl: "https://unsplash.com/photos/stacks-of-paper-documents-and-file-folders-snNHKZ-mGfE",
    imageUrl: "https://images.unsplash.com/photo-1583521214690-73421a1829a9?fm=jpg&fit=max&w=1600&q=85",
    author: "Wesley Tingey", license: "Unsplash License", licenseUrl: unsplashLicense,
    purpose: ["windows", "folders", "files", "documents", "organization"],
    alt: "Pastas físicas e documentos de papel empilhados para organização",
    realEvidence: "Página Unsplash identifica fotografia de pilhas de documentos e pastas; EXIF Fujifilm X-T2; publicada em 6 de março de 2020. Contexto físico de organização, não interface do Windows."
  }
];

async function download(url) {
  const response = await fetch(url, { headers: { "User-Agent": "Byte educational photo importer/1.0" }, signal: AbortSignal.timeout(45000) });
  if (!response.ok) throw new Error(`Download failed (${response.status}): ${url}`);
  const bytes = Buffer.from(await response.arrayBuffer());
  const meta = await sharp(bytes).metadata();
  if (!["jpeg", "png"].includes(meta.format)) throw new Error(`Expected a JPEG/PNG photograph: ${url}`);
  return { bytes, meta };
}

async function importPhotos() {
  fs.mkdirSync(directory, { recursive: true });
  const assets = [];
  // Keep download concurrency small for public image banks.
  for (const item of images) {
    const extension = item.extension || "jpg";
    const originalPath = path.join(directory, item.id + "." + extension);
    let bytes;
    let meta;
    if (fs.existsSync(originalPath)) {
      bytes = fs.readFileSync(originalPath);
      meta = await sharp(bytes).metadata();
    } else {
      ({ bytes, meta } = await download(item.imageUrl));
      fs.writeFileSync(originalPath, bytes);
    }
    const webp = await sharp(bytes).rotate().resize({ width: 960, height: 960, fit: "inside", withoutEnlargement: true }).webp({ quality: 82, effort: 6 }).toBuffer();
    const resultMeta = await sharp(webp).metadata();
    const webpPath = path.join(directory, item.id + ".webp");
    fs.writeFileSync(webpPath, webp);
    const jpegPath = path.join(directory, item.id + ".jpg");
    // Word screenshot originals stay in PNG; provide JPEG fallbacks for the app.
    const jpeg = extension === "png"
      ? await sharp(bytes).rotate().resize({ width: 960, height: 960, fit: "inside", withoutEnlargement: true }).jpeg({ quality: 92, mozjpeg: true }).toBuffer()
      : bytes;
    if (extension === "png") fs.writeFileSync(jpegPath, jpeg);
    const jpegMeta = await sharp(jpeg).metadata();
    const webpRelativePath = "assets/images/photos/software/" + item.id + ".webp";
    const jpegRelativePath = "assets/images/photos/software/" + item.id + ".jpg";
    assets.push({
      ...item,
      path: webpRelativePath,
      fallbackPath: jpegRelativePath,
      originalPath: "assets/images/photos/software/" + item.id + "." + extension,
      kind: item.kind || "photograph", generated: false, visuallyVerified: true, format: "webp",
      width: resultMeta.width, height: resultMeta.height, bytes: webp.length,
      originalWidth: meta.width, originalHeight: meta.height, originalBytes: bytes.length,
      outputs: [
        { path: webpRelativePath, format: "webp", width: resultMeta.width, height: resultMeta.height, bytes: webp.length },
        { path: jpegRelativePath, format: "jpeg", width: jpegMeta.width, height: jpegMeta.height, bytes: jpeg.length }
      ],
      sha256: crypto.createHash("sha256").update(webp).digest("hex"),
      originalSha256: crypto.createHash("sha256").update(bytes).digest("hex"),
      modifications: "WebP: auto-orientação, redimensionamento proporcional dentro de 960×960 e qualidade 82. Capturas PNG também recebem fallback JPEG proporcional de qualidade 92; originais preservados. Sem recorte, desenho ou geração."
    });
    console.log(`${item.id}: ${resultMeta.width}×${resultMeta.height}, ${webp.length} bytes`);
  }
  fs.writeFileSync(path.join(directory, "sources.json"), JSON.stringify({ version: 1, importedAt: new Date().toISOString(), assets }, null, 2) + "\n");
  return assets;
}

if (require.main === module) importPhotos().catch(error => { console.error(error); process.exitCode = 1; });
module.exports = { images, importPhotos };
