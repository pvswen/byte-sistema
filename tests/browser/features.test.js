"use strict";

/* Voz (desligada, manual, automática), bloqueio durante a fala, modo calmo, abas pelo teclado, perfis,
   caça-palavras (dica, nova rodada), migração no navegador, fonte a 200% e servidor local. */
const assert = require("assert");
const { launch, openApp, seededState, goTo } = require("../helpers/browser");
const fakeSpeech = require("../helpers/fake-speech");
const { run } = require("../helpers/load");

let browser;
const voice = (mode) => ({ version: 1, mode, voiceURI: "", language: "pt-BR", rate: 1.08, volume: 0.75 });
const page$ = (page) => page.evaluate(() => window.Byte.app.ui.page);

run("recursos (navegador)", {
  "voz desligada: nenhum controle de áudio é renderizado": async () => {
    browser = await launch();
    const { page, context, errors } = await openApp(browser, { state: seededState({ voice: voice("off") }), speech: fakeSpeech });
    for (const route of ["home", "lesson", "activity", "crossword", "settings"]) {
      await goTo(page, route, { module: "computer-1" });
      const audio = await page.evaluate(() => document.querySelectorAll("[data-voice-panel], .listen-button, .listen-question, .listen-options, .option-listen, [data-action='lesson.listen'], [data-action='tutorial.listen'], [data-action='settings.testVoice'], .bubble-hint").length);
      assert.strictEqual(audio, 0, route);
      assert.strictEqual(await page.locator(".voice-switch").getAttribute("aria-checked"), "false");
    }
    assert.deepStrictEqual(await page.evaluate(() => window.__speech.spoken), []);
    assert.deepStrictEqual(errors, []);
    await context.close();
  },

  "voz manual: nada é lido sozinho; Ouvir, Repetir, Parar e Esc funcionam": async () => {
    const { page, context } = await openApp(browser, { state: seededState({ voice: voice("manual") }), speech: fakeSpeech });
    await goTo(page, "lesson", { module: "computer-1" });
    await page.evaluate(() => window.Byte.app.go("lesson"));
    await page.waitForTimeout(50);
    assert.deepStrictEqual(await page.evaluate(() => window.__speech.spoken), [], "manual não lê ao entrar");
    await page.locator('[data-action="voice.read"]').click();
    await page.waitForTimeout(40);
    assert.deepStrictEqual(await page.evaluate(() => window.__speech.spoken.slice()), ["Etapa 1."], "lê em frases curtas");
    await page.evaluate(() => window.__speech.finish());
    await page.waitForTimeout(20);
    assert.strictEqual(await page.evaluate(() => window.__speech.spoken[1]), "Veja a Imagem.");
    assert.strictEqual(await page.locator(".mascot").getAttribute("data-state"), "speaking", "boca do Byte anima durante a fala");
    await page.keyboard.press("Escape");
    assert.strictEqual(await page.evaluate(() => window.Byte.app.speaking), false, "Esc cancela");
    assert.strictEqual(await page.locator(".mascot").getAttribute("data-state"), "idle");
    await page.locator('[data-action="voice.repeat"]').click();
    await page.waitForTimeout(30);
    assert.ok(await page.evaluate(() => window.Byte.app.speaking), "Repetir");
    await page.locator('[data-action="voice.stop"]').click();
    assert.strictEqual(await page.evaluate(() => window.Byte.app.speaking), false, "Parar");
    await context.close();
  },

  "voz automática: lê a orientação uma vez por visita e os retornos": async () => {
    const { page, context } = await openApp(browser, { state: seededState({ voice: voice("automatic") }), speech: fakeSpeech });
    await page.evaluate(() => { window.__speech.finishAll(); window.Byte.app.openModule("computer", 1, true); });
    await page.waitForTimeout(40);
    await page.evaluate(() => window.__speech.finishAll());
    const count = await page.evaluate(() => window.__speech.spoken.filter((text) => text === "Tema: Mouse.").length);
    assert.strictEqual(count, 1);
    await page.evaluate(() => window.Byte.app.render());
    await page.waitForTimeout(30);
    assert.strictEqual(await page.evaluate(() => window.__speech.spoken.filter((text) => text === "Tema: Mouse.").length), 1, "re-renderizar não repete");
    await goTo(page, "activity", { module: "computer-1" });
    const wrong = await page.evaluate(() => { const app = window.Byte.app; const q = app.currentModule().questions[0]; return window.Byte.catalog.visibleOptions(q, 4).findIndex((o) => o !== q.answer); });
    await page.locator(`.option[data-option="${wrong}"]`).click();
    await page.waitForTimeout(40);
    assert.ok(await page.evaluate(() => window.__speech.spoken.some((text) => /Tudo bem tentar de novo/.test(text))), "retorno de erro falado");
    await context.close();
  },

  "enquanto o Byte fala, só voz, alternativas e dicas respondem (opção desligável)": async () => {
    const { page, context } = await openApp(browser, { state: seededState({ voice: voice("manual") }), speech: fakeSpeech });
    await goTo(page, "activity", { module: "computer-1" });
    await page.locator('[data-action="voice.read"]').click();
    await page.waitForTimeout(30);
    await page.locator('.nav-item[data-page="settings"]').click();
    assert.strictEqual(await page$(page), "activity", "navegação bloqueada durante a fala");
    assert.match(await page.locator("[data-voice-panel]").getAttribute("class"), /is-waiting/, "pulso visual no painel de voz");
    const correct = await page.evaluate(() => { const q = window.Byte.app.currentModule().questions[0]; return window.Byte.catalog.visibleOptions(q, 4).indexOf(q.answer); });
    await page.locator(`.option[data-option="${correct}"]`).click();
    assert.strictEqual(await page.evaluate(() => window.Byte.app.speaking), false, "clicar em uma alternativa cancela a fala");
    assert.match(await page.locator("#feedback").innerText(), /Muito bem/);
    await page.evaluate(() => { window.Byte.app.state.settings.speechLock = false; window.Byte.app.commit(); });
    await page.locator('[data-action="voice.read"]').click();
    await page.waitForTimeout(30);
    await page.locator('.nav-item[data-page="settings"]').click();
    assert.strictEqual(await page$(page), "settings", "com a opção desligada, a navegação funciona");
    await context.close();
  },

  "Menos estímulos: aplica e desfaz o modo calmo": async () => {
    const state = seededState({ voice: voice("automatic"), settings: { sound: true, music: false, volume: 0.6, reduceMotion: false, visualDensity: "normal", responseTime: "short", haptics: true, lessonSwipe: false, speechLock: true } });
    const { page, context } = await openApp(browser, { state, speech: fakeSpeech, reducedMotion: "no-preference" });
    await goTo(page, "home");
    const before = await page.evaluate(() => getComputedStyle(document.querySelector(".mascot .byte-eye")).animationName);
    assert.notStrictEqual(before, "none", "piscar sutil fora do modo calmo");
    await page.locator(".comfort-toggle").click();
    const calm = await page.evaluate(() => ({
      calm: document.body.dataset.calm, pressed: document.querySelector(".comfort-toggle").getAttribute("aria-pressed"),
      s: window.Byte.app.state.settings, mode: window.Byte.app.voiceMode(),
      animation: getComputedStyle(document.querySelector(".mascot .byte-eye")).animationName,
      saved: JSON.parse(localStorage.getItem("byte-state-v2")).comfortBefore
    }));
    assert.deepStrictEqual([calm.calm, calm.pressed, calm.s.sound, calm.s.music, calm.s.haptics, calm.s.reduceMotion, calm.s.visualDensity, calm.mode], ["1", "true", false, false, false, true, "low", "manual"]);
    assert.strictEqual(calm.animation, "none", "animações param no modo calmo");
    assert.ok(calm.saved && calm.saved.sound === true, "preferências anteriores guardadas");
    await page.locator(".comfort-toggle").click();
    const restored = await page.evaluate(() => ({ s: window.Byte.app.state.settings, mode: window.Byte.app.voiceMode(), calm: document.body.dataset.calm }));
    assert.deepStrictEqual([restored.calm, restored.s.sound, restored.s.haptics, restored.s.reduceMotion, restored.s.visualDensity, restored.mode], ["0", true, true, false, "normal", "automatic"]);
    await goTo(page, "settings", { panel: "visual" });
    await page.locator('[data-action="settings.superCalm"]').click();
    const superCalm = await page.evaluate(() => ({ prefs: window.Byte.app.voice.prefs.get(), response: window.Byte.app.state.settings.responseTime }));
    assert.deepStrictEqual([superCalm.prefs.rate, superCalm.prefs.volume, superCalm.prefs.mode, superCalm.response], [0.85, 0.75, "manual", "calm"]);
    await page.locator('[data-action="settings.superCalm"]').click();
    const back = await page.evaluate(() => ({ prefs: window.Byte.app.voice.prefs.get(), response: window.Byte.app.state.settings.responseTime }));
    assert.deepStrictEqual([back.prefs.rate, back.prefs.mode, back.response], [1.08, "automatic", "short"]);
    await context.close();
  },

  "abas navegáveis com setas, Home e End": async () => {
    const { page, context } = await openApp(browser, { state: seededState() });
    await goTo(page, "modules");
    await page.locator("#area-tab-computer").focus();
    await page.keyboard.press("ArrowRight");
    assert.deepStrictEqual(await page.evaluate(() => [document.activeElement.id, document.activeElement.getAttribute("aria-selected"), window.Byte.app.state.browse.category]), ["area-tab-windows", "true", "windows"]);
    await page.keyboard.press("End");
    assert.strictEqual(await page.evaluate(() => document.activeElement.id), "area-tab-excel");
    await page.keyboard.press("Home");
    assert.strictEqual(await page.evaluate(() => document.activeElement.id), "area-tab-computer");
    await page.keyboard.press("ArrowLeft");
    assert.strictEqual(await page.evaluate(() => document.activeElement.id), "area-tab-excel");
    await goTo(page, "settings", { panel: "visual" });
    await page.locator("#settings-tab-visual").focus();
    await page.keyboard.press("ArrowRight");
    assert.strictEqual(await page.evaluate(() => [document.activeElement.id, document.getElementById("settings-panel").getAttribute("aria-labelledby")].join()), "settings-tab-sound,settings-tab-sound");
    await context.close();
  },

  "busca sem acentos, filtro, paginação e estado salvo do mapa": async () => {
    const { page, context } = await openApp(browser, { state: seededState() });
    await goTo(page, "modules");
    await page.locator("#area-tab-windows").click();
    await page.locator("#module-search").fill("area de TRABALHO");
    await page.locator(".search-button").click();
    assert.match(await page.locator(".results-count").innerText(), /^3 módulos encontrados/);
    await page.locator("#module-search").fill("zzz");
    await page.locator(".search-button").click();
    assert.match(await page.locator(".empty-state").innerText(), /Nenhum módulo encontrado/);
    await page.locator('[data-action="modules.clear"]').click();
    assert.match(await page.locator(".pager-status").innerText(), /Página 1 de 5/);
    await page.locator('[data-action="modules.page"][data-key="modules.page:next"]').click();
    assert.match(await page.locator(".pager-status").innerText(), /Página 2 de 5/);
    await page.reload();
    await page.waitForFunction(() => window.Byte && window.Byte.app.ui.page);
    await goTo(page, "modules");
    assert.match(await page.locator(".pager-status").innerText(), /Página 2 de 5/, "área e página ficam salvas");
    await context.close();
  },

  "perfis mudam a experiência: alternativas, dica, lição dividida e direções": async () => {
    const { page, context } = await openApp(browser, { state: seededState({ level: 3 }) });
    await goTo(page, "activity", { module: "computer-2" });
    assert.strictEqual(await page.locator(".option").count(), 2);
    assert.strictEqual(await page.locator(".hint-card").count(), 1, "dica visível desde o início");
    await goTo(page, "lesson", { module: "computer-2" });
    assert.match(await page.locator(".part-count").innerText(), /Parte 1 de \d/);
    await page.locator('[data-action="lesson.next"]').click();
    assert.match(await page.locator(".part-count").innerText(), /Parte 2 de/);
    await page.evaluate(() => { window.Byte.app.state.level = 2; window.Byte.app.ui.activity = null; });
    await goTo(page, "activity", { module: "computer-2" });
    assert.strictEqual(await page.locator(".option").count(), 3);
    assert.strictEqual(await page.locator(".hint-card").count(), 0);
    const wrong = await page.evaluate(() => { const q = window.Byte.app.currentModule().questions[0]; return window.Byte.catalog.visibleOptions(q, 3).findIndex((o) => o !== q.answer); });
    await page.locator(`.option[data-option="${wrong}"]`).click();
    assert.strictEqual(await page.locator(".hint-card").count(), 1, "perfil apoio: dica depois do erro");
    await goTo(page, "lesson", { module: "computer-2" });
    assert.ok(await page.locator(".lesson-list li").count() >= 2, "instruções divididas");
    await goTo(page, "crossword", { module: "computer-2" });
    assert.match(await page.locator("#selection-preview").innerText(), /sentido da leitura/);
    await context.close();
  },

  "caça-palavras: dica destaca só a primeira letra; seleção errada; nova rodada zera": async () => {
    const { page, context } = await openApp(browser, { state: seededState() });
    await goTo(page, "crossword", { module: "word-0" });
    await page.locator(".word-chip").nth(1).click();
    const hint = await page.evaluate(() => ({ cells: document.querySelectorAll(".cell.is-hint").length, text: document.getElementById("crossword-feedback").innerText }));
    assert.strictEqual(hint.cells, 1);
    assert.match(hint.text, /^Dica: procure “.+”\. Começa na linha \d+, coluna \d+ e tem \d+ letras\.$/);
    await page.locator('.cell[data-row="0"][data-col="0"]').click();
    await page.locator('.cell[data-row="0"][data-col="0"]').click();
    assert.match(await page.locator("#crossword-feedback").innerText(), /Seleção cancelada/);
    await page.locator('.cell[data-row="0"][data-col="0"]').click();
    await page.locator('.cell[data-row="1"][data-col="3"]').click();
    assert.match(await page.locator("#selection-preview").innerText(), /Início/, "fora de linha reta vira novo início");
    await page.keyboard.press("Escape");
    const round = await page.evaluate(() => window.Byte.app.entry().round);
    await page.locator('[data-action="crossword.newRound"]').click();
    const after = await page.evaluate(() => ({ round: window.Byte.app.entry().round, found: window.Byte.app.entry().foundWords.length, text: document.getElementById("crossword-feedback").innerText }));
    assert.deepStrictEqual([after.round, after.found], [round + 1, 0]);
    assert.match(after.text, /Nova rodada/);
    assert.match(await page.locator("#timer").innerText(), /^00:0\d$/);
    await context.close();
  },

  "mascote: clique troca a mensagem do balão e fala; balão repete pelo teclado": async () => {
    const { page, context } = await openApp(browser, { state: seededState({ voice: voice("manual") }), speech: fakeSpeech });
    await goTo(page, "home");
    const first = await page.locator("#byte-bubble .bubble-text").innerText();
    await page.locator(".mascot").click();
    const second = await page.locator("#byte-bubble .bubble-text").innerText();
    assert.notStrictEqual(second, first);
    assert.strictEqual(second, "Vamos continuar de onde você parou?");
    await page.waitForTimeout(30);
    assert.ok(await page.evaluate(() => window.__speech.spoken.includes("Vamos continuar de onde você parou?")));
    await page.keyboard.press("Escape");
    await page.locator("#byte-bubble").focus();
    await page.keyboard.press("Enter");
    await page.waitForTimeout(30);
    assert.strictEqual(await page.evaluate(() => window.__speech.spoken.filter((text) => text === "Vamos continuar de onde você parou?").length), 2);
    const sizes = await page.evaluate(() => Array.from(document.querySelectorAll(".mascot")).map((m) => { const b = m.getBoundingClientRect(); return [Math.round(b.width), Math.round(b.height)]; }));
    sizes.forEach(([w, h]) => { assert.strictEqual(w, h); assert.ok(w >= 72); });
    await context.close();
  },

  "toque no celular: dois toques encontram uma palavra no caça-palavras": async () => {
    const { page, context, errors } = await openApp(browser, { viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true, state: seededState() });
    await goTo(page, "crossword", { module: "excel-0" });
    const cells = await page.evaluate(() => { const app = window.Byte.app; return app.ui.crossword.puzzle.placements[app.currentModule().words[0]]; });
    const cell = (c) => `.word-grid .cell[data-row="${c.row}"][data-col="${c.col}"]`;
    await page.locator(cell(cells[0])).tap();
    await page.locator(cell(cells[cells.length - 1])).tap();
    assert.match(await page.locator(".word-count").innerText(), /1 de 5/);
    assert.strictEqual(await page.locator(".cell.is-found").count(), cells.length);
    assert.ok(await page.locator(".option-listen").count() === 0, "sem botões de áudio com a voz desligada");
    assert.deepStrictEqual(errors, []);
    await context.close();
  },

  "imagem WebP indisponível usa o fallback JPEG/PNG": async () => {
    const { page, context } = await openApp(browser, { state: seededState() });
    await goTo(page, "lesson", { module: "computer-0" });
    const src = await page.evaluate(() => new Promise((resolve) => {
      const image = document.querySelector(".lesson-photo .photo");
      image.addEventListener("load", () => resolve(image.getAttribute("src")), { once: true });
      image.src = "assets/images/photos/hardware/monitor-inexistente.webp";
      setTimeout(() => resolve(image.getAttribute("src")), 1500);
    }));
    assert.strictEqual(src, "assets/images/photos/hardware/monitor-inexistente.jpg");
    await context.close();
  },

  "migração no navegador: progresso antigo continua visível": async () => {
    const legacy = {
      "byte-intro-done": "1", "byte-tutorial-done": "1", "byte-level": "1",
      "byte-completed": JSON.stringify({ "computer-0": true, "computer-1": true }),
      "byte-module-progress": JSON.stringify({ "windows-0": { lessons: [0, 1, 2], questions: [0, 1], questionIndex: 2, page: "activity" } }),
      "byte-active-module": JSON.stringify({ categoryKey: "windows", index: 0 })
    };
    const { page, context, errors } = await openApp(browser, { legacy });
    const result = await page.evaluate(() => ({ page: window.Byte.app.ui.page, module: window.Byte.app.currentModule().id, done: Object.keys(window.Byte.app.state.completed), v2: Boolean(localStorage.getItem("byte-state-v2")) }));
    assert.deepStrictEqual(result, { page: "activity", module: "windows-0", done: ["computer-0", "computer-1"], v2: true });
    assert.deepStrictEqual(errors, []);
    await context.close();
  },

  "fonte a 200% (zoom do navegador): sem rolagem horizontal e com ações alcançáveis": async () => {
    for (const viewport of [{ width: 683, height: 384 }, { width: 640, height: 360 }]) {
      const { page, context } = await openApp(browser, { viewport, state: seededState({ voice: voice("manual") }), deviceScaleFactor: 2 });
      for (const route of ["home", "modules", "lesson", "activity", "crossword", "settings", "adult", "tutorial", "profile", "complete"]) {
        await goTo(page, route, { module: "computer-0" });
        const metrics = await page.evaluate(() => {
          const wide = document.documentElement.scrollWidth > innerWidth + 1;
          const primary = document.querySelector("main .btn-primary");
          if (primary) primary.scrollIntoView({ block: "center" });
          const box = primary && primary.getBoundingClientRect();
          const hit = box && document.elementFromPoint(box.left + box.width / 2, box.top + box.height / 2);
          return { wide, reachable: !primary || Boolean(hit && primary.contains(hit)) };
        });
        assert.deepStrictEqual(metrics, { wide: false, reachable: true }, route + " " + viewport.width);
      }
      await context.close();
    }
  },

  "abre pelo servidor local e por file:// sem erros nem assets ausentes": async () => {
    const { server } = require("../../tools/preview-server");
    await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
    const url = "http://127.0.0.1:" + server.address().port + "/";
    try {
      for (const target of [url, undefined]) {
        const { page, context, errors } = await openApp(browser, { url: target, state: seededState({ voice: voice("manual") }) });
        for (const route of ["welcome", "home", "tutorial", "profile", "modules", "lesson", "activity", "crossword", "complete", "settings", "adult"]) {
          if (route === "welcome") await page.evaluate(() => { window.Byte.app.state.introDone = false; });
          await goTo(page, route, { module: "excel-3" });
          await page.evaluate(() => { window.Byte.app.state.introDone = true; });
          const broken = await page.evaluate(() => Promise.all(Array.from(document.images).map((image) => image.decode().then(() => null, () => image.getAttribute("src")))));
          assert.deepStrictEqual(broken.filter(Boolean), [], route);
        }
        assert.deepStrictEqual(errors, [], target || "file://");
        await context.close();
      }
    } finally {
      server.close();
      await browser.close();
    }
  }
});
