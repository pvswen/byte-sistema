"use strict";

const assert = require("assert");
const fs = require("fs");
const path = require("path");
const crypto = require("crypto");
const { execFileSync } = require("child_process");
const { root, load, content, run } = require("../helpers/load");

const Byte = load();
const catalog = Byte.catalog.build(content());
const sha = (value) => crypto.createHash("sha256").update(JSON.stringify(value)).digest("hex");

/* Mesmo formato de hash da linha de base antiga (tests/helpers/legacy-catalog-baseline.json). */
function hashView(built) {
  return built.areas.map((area) => ({ key: area.key, modules: area.modules.map((module) => ({
    id: module.id, title: module.title,
    topic: (({ name, term, meaning, action, example, safe }) => ({ name, term, meaning, action, example, safe }))(module.topic),
    lessons: module.lessons.map(({ title, text }) => ({ title, text })),
    questions: module.questions.map(({ text, options, answer, hint, topicName }) => ({ text, options, answer, hint, topicName })),
    words: module.words
  })) }));
}

run("conteúdo", {
  "5 áreas e 131 módulos (11 + 4 × 30)": () => {
    assert.deepStrictEqual(catalog.areas.map((area) => [area.key, area.modules.length]),
      [["computer", 11], ["windows", 30], ["word", 30], ["powerpoint", 30], ["excel", 30]]);
    assert.strictEqual(catalog.total, 131);
  },
  "títulos, ids e estágios seguem o formato": () => {
    for (const area of catalog.areas) {
      area.modules.forEach((module, index) => {
        assert.strictEqual(module.id, area.key + "-" + index);
        const stage = area.stages === 1 ? "Conhecer" : ["Conhecer", "Praticar", "Revisar"][Math.floor(index / 10)];
        assert.strictEqual(module.title, stage + ": " + module.topic.name);
      });
    }
  },
  "393 lições e 2.096 perguntas com 4 alternativas únicas e a resposta presente": () => {
    const lessons = catalog.modules.reduce((sum, module) => sum + module.lessons.length, 0);
    const questions = catalog.modules.flatMap((module) => module.questions);
    assert.strictEqual(lessons, 393);
    assert.strictEqual(questions.length, 2096);
    for (const question of questions) {
      assert.strictEqual(question.options.length, 4);
      assert.strictEqual(new Set(question.options).size, 4, question.id);
      assert.ok(question.options.includes(question.answer), question.id);
    }
  },
  "5 palavras por módulo, A–Z, 3 a 10 letras, sem repetição": () => {
    for (const module of catalog.modules) {
      assert.strictEqual(module.words.length, 5, module.id);
      assert.strictEqual(new Set(module.words).size, 5);
      module.words.forEach((word) => assert.match(word, /^[A-Z]{3,10}$/));
    }
  },
  "nenhum campo de modelo ficou sem preencher": () => {
    for (const module of catalog.modules) {
      const texts = module.lessons.flatMap((lesson) => [lesson.text, lesson.tip]).concat(module.questions.flatMap((q) => [q.text, q.hint, ...q.options]));
      texts.forEach((text) => assert.ok(!/\{[a-zA-Z.]+\}/.test(text), module.id + ": " + text));
    }
  },
  "correção 4.7: alternativas não revelam o nome de outro tema": () => {
    for (const question of catalog.modules.flatMap((module) => module.questions)) {
      question.options.forEach((option) => assert.ok(!/ajuda a identificar/.test(option), option));
    }
  },
  "correção 4.7: Conhecer, Praticar e Revisar do mesmo tema têm lições e perguntas diferentes": () => {
    for (const key of ["windows", "word", "powerpoint", "excel"]) {
      const area = catalog.areas.find((item) => item.key === key);
      for (let topic = 0; topic < 10; topic += 1) {
        const [a, b, c] = [area.modules[topic], area.modules[topic + 10], area.modules[topic + 20]];
        assert.notDeepStrictEqual(a.lessons.map((l) => l.text), b.lessons.map((l) => l.text));
        assert.notDeepStrictEqual(b.lessons.map((l) => l.text), c.lessons.map((l) => l.text));
        assert.notDeepStrictEqual(a.questions.map((q) => q.id), b.questions.map((q) => q.id));
        assert.notDeepStrictEqual(b.questions.map((q) => q.id), c.questions.map((q) => q.id));
        /* As 5 primeiras perguntas de Praticar e as 4 primeiras de Revisar são do próprio tema. */
        assert.ok(b.questions.slice(0, 5).every((q) => q.topicIndex === topic));
        assert.ok(c.questions.slice(0, 4).every((q) => q.topicIndex === topic));
        /* Revisar mistura o tema com temas anteriores. */
        assert.ok(new Set(c.questions.map((q) => q.topicIndex)).size >= 6);
      }
    }
  },
  "a resposta certa ocupa cada posição A–D quatro vezes por módulo": () => {
    for (const module of catalog.modules) {
      const counts = [0, 0, 0, 0];
      module.questions.forEach((q) => { counts[q.options.indexOf(q.answer)] += 1; });
      assert.deepStrictEqual(counts, [4, 4, 4, 4], module.id);
    }
  },
  "perfis: 2, 3 ou 4 alternativas, sempre com a resposta": () => {
    for (const question of catalog.modules.flatMap((module) => module.questions)) {
      [2, 3, 4].forEach((count) => {
        const visible = Byte.catalog.visibleOptions(question, count);
        assert.strictEqual(visible.length, count);
        assert.ok(visible.includes(question.answer));
        const order = visible.map((option) => question.options.indexOf(option));
        assert.deepStrictEqual(order, order.slice().sort((a, b) => a - b));
      });
    }
  },
  "correção 4.7: toda imagem é real, existe em disco e tem descrição": () => {
    const images = catalog.modules.flatMap((module) => [module.photo, ...module.lessons.map((l) => l.image), ...module.questions.map((q) => q.image)]);
    assert.strictEqual(images.length, 131 + 393 + 2096);
    const unique = new Map(images.map((image) => [image.src, image]));
    for (const image of unique.values()) {
      assert.match(image.src, /^assets\/images\/photos\/.+\.webp$/);
      assert.ok(image.alt && image.alt.length > 10, image.src);
      assert.ok(fs.existsSync(path.join(root, image.src)), image.src);
      assert.ok(fs.existsSync(path.join(root, Byte.photos.fallbackFor(image.src))), "fallback " + image.src);
    }
    /* Nenhum tema usa a mesma foto que outro tema da mesma área sem relação direta: no máximo 2 temas por foto. */
    for (const area of catalog.areas) {
      const bySrc = {};
      area.topics.forEach((topic) => { const src = Byte.photos.photos[topic.photo].src; bySrc[src] = (bySrc[src] || 0) + 1; });
      Object.values(bySrc).forEach((count) => assert.ok(count <= 2, area.key));
    }
  },
  "materiais externos de cada área": () => {
    catalog.areas.forEach((area) => assert.match(area.resource.url, /^https:\/\/support\.microsoft\.com\//));
  },
  "linha de base: no modo da versão anterior o gerador reproduz exatamente os 131 módulos antigos": () => {
    const baseline = require("../helpers/legacy-catalog-baseline.json");
    const legacy = Byte.catalog.build({ topics: content().topics, templates: require("../helpers/legacy-templates.json") }, { legacy: true });
    const view = hashView(legacy);
    for (const area of view) for (const module of area.modules) {
      const expected = baseline.categories.find((item) => item.key === area.key).modules.find((item) => item.id === module.id);
      assert.strictEqual(sha(module), expected.hash, module.id);
    }
    assert.strictEqual(sha(view), baseline.hash);
  },
  "linha de base v2: o conteúdo atual não mudou sem querer": () => {
    const file = path.join(root, "tests/helpers/catalog-baseline-v2.json");
    const view = hashView(catalog);
    const current = { hash: sha(view), modules: Object.fromEntries(view.flatMap((area) => area.modules.map((module) => [module.id, sha(module)]))) };
    if (process.env.BYTE_UPDATE_BASELINE || !fs.existsSync(file)) {
      fs.writeFileSync(file, JSON.stringify(current, null, 1) + "\n");
      console.log("        (linha de base v2 gravada)");
    }
    const saved = JSON.parse(fs.readFileSync(file, "utf8"));
    const changed = Object.keys(current.modules).filter((id) => saved.modules[id] !== current.modules[id]);
    assert.deepStrictEqual(changed, [], "Módulos com conteúdo diferente da linha de base v2. Se foi intencional: BYTE_UPDATE_BASELINE=1 npm test");
  },
  "content/content.js está em dia com os JSON": () => {
    execFileSync(process.execPath, [path.join(root, "tools/build-content.js"), "--check"], { stdio: "pipe" });
  }
});
