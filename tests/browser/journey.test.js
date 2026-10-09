"use strict";

/* Jornada completa do primeiro módulo, guardas de etapa, retomada após recarregar e desbloqueio do mapa. */
const assert = require("assert");
const { launch, openApp, seededState } = require("../helpers/browser");
const { run } = require("../helpers/load");

let browser;

async function click(page, selector) {
  await page.locator(selector).first().click();
}

run("jornada (navegador)", {
  "primeira visita até o mapa liberado, só com cliques e teclado": async () => {
    browser = await launch();
    const { page, errors, context } = await openApp(browser, { viewport: { width: 1366, height: 768 }, state: null });
    assert.strictEqual(await page.evaluate(() => window.Byte.app.ui.page), "welcome");
    assert.strictEqual(await page.locator(".mainnav").count(), 0, "boas-vindas sem navegação");
    await click(page, '[data-action="welcome.voice"][data-mode="silent"]');
    assert.strictEqual(await page.locator('[data-mode="silent"][aria-pressed="true"]').count(), 1);
    await click(page, '[data-action="welcome.start"]');
    assert.strictEqual(await page.evaluate(() => window.Byte.app.ui.page), "home");
    assert.match(await page.locator(".home-cta").innerText(), /Conhecer o Byte/);
    assert.strictEqual(await page.locator(".area-card.is-locked").count(), 4, "áreas bloqueadas antes do primeiro módulo");

    await click(page, ".home-cta");
    assert.strictEqual(await page.evaluate(() => window.Byte.app.ui.page), "tutorial");
    assert.strictEqual(await page.locator('[data-action="tutorial.next"]').count(), 0, "Próximo passo só aparece depois da ação");
    await click(page, '[data-action="tutorial.tap"]');
    await click(page, '[data-action="tutorial.next"]');
    await page.locator(".drag-star").focus();
    await page.keyboard.press("Enter");
    assert.strictEqual(await page.locator(".drop-target strong").innerText(), "Encaixado!");
    await click(page, '[data-action="tutorial.next"]');
    await click(page, '[data-action="tutorial.advance"]');
    assert.match(await page.locator('[data-action="tutorial.next"]').innerText(), /Concluir tutorial/);
    await click(page, '[data-action="tutorial.next"]');
    assert.strictEqual(await page.evaluate(() => window.Byte.app.ui.page), "profile");

    await click(page, '[data-action="profile.choose"][data-level="1"]');
    const after = await page.evaluate(() => ({ page: window.Byte.app.ui.page, module: window.Byte.app.currentModule().id }));
    assert.deepStrictEqual(after, { page: "lesson", module: "computer-0" }, "primeiro módulo obrigatório");

    /* Guardas: outros módulos, o mapa e etapas futuras levam de volta à etapa pendente do primeiro módulo. */
    const guarded = await page.evaluate(() => {
      const app = window.Byte.app;
      const out = [];
      app.go("modules"); out.push(app.ui.page + ":" + app.currentModule().id);
      app.openModule("excel", 3, true); out.push(app.ui.page + ":" + app.currentModule().id);
      app.go("crossword"); out.push(app.ui.page);
      app.go("activity"); out.push(app.ui.page);
      return out;
    });
    assert.deepStrictEqual(guarded, ["lesson:computer-0", "lesson:computer-0", "lesson", "lesson"]);

    for (let step = 0; step < 3; step += 1) await click(page, '[data-action="lesson.next"]');
    assert.strictEqual(await page.evaluate(() => window.Byte.app.ui.page), "activity");

    /* Erro gentil e nova tentativa, depois as 16 respostas certas. */
    const wrongIndex = await page.evaluate(() => {
      const app = window.Byte.app;
      const q = app.currentModule().questions[0];
      const visible = window.Byte.catalog.visibleOptions(q, app.level().options);
      return visible.findIndex((option) => option !== q.answer);
    });
    await click(page, `[data-action="activity.answer"][data-option="${wrongIndex}"]`);
    assert.match(await page.locator("#feedback").innerText(), /Tudo bem, tente de novo/);
    for (let index = 0; index < 16; index += 1) {
      const correct = await page.evaluate(() => {
        const app = window.Byte.app;
        const module = app.currentModule();
        const q = module.questions[app.entry(module).questionIndex];
        return window.Byte.catalog.visibleOptions(q, app.level().options).indexOf(q.answer);
      });
      await click(page, `[data-action="activity.answer"][data-option="${correct}"]`);
      assert.match(await page.locator("#feedback").innerText(), /Muito bem/);
      await page.locator(".next-button").waitFor();
      await click(page, ".next-button");
    }
    assert.strictEqual(await page.evaluate(() => window.Byte.app.ui.page), "crossword");

    /* Encontra as 5 palavras: duas por toque, duas por arraste e uma pelo teclado. */
    const placements = await page.evaluate(() => {
      const app = window.Byte.app;
      return app.currentModule().words.map((word) => app.ui.crossword.puzzle.placements[word]);
    });
    const cell = (c) => `.word-grid .cell[data-row="${c.row}"][data-col="${c.col}"]`;
    for (const cells of placements.slice(0, 2)) {
      await click(page, cell(cells[0]));
      assert.match(await page.locator("#selection-preview").innerText(), /Início/);
      await click(page, cell(cells[cells.length - 1]));
    }
    for (const cells of placements.slice(2, 4)) {
      const a = await page.locator(cell(cells[0])).boundingBox();
      const b = await page.locator(cell(cells[cells.length - 1])).boundingBox();
      await page.mouse.move(a.x + a.width / 2, a.y + a.height / 2);
      await page.mouse.down();
      await page.mouse.move((a.x + b.x) / 2 + a.width / 2, (a.y + b.y) / 2 + a.height / 2, { steps: 4 });
      await page.mouse.move(b.x + b.width / 2, b.y + b.height / 2, { steps: 4 });
      await page.mouse.up();
    }
    const last = placements[4];
    await page.locator(cell(last[0])).focus();
    await page.keyboard.press("Enter");
    const dr = Math.sign(last[1].row - last[0].row), dc = Math.sign(last[1].col - last[0].col);
    for (let i = 1; i < last.length; i += 1) {
      if (dr) await page.keyboard.press(dr > 0 ? "ArrowDown" : "ArrowUp");
      if (dc) await page.keyboard.press(dc > 0 ? "ArrowRight" : "ArrowLeft");
    }
    await page.keyboard.press("Enter");
    assert.match(await page.locator(".word-count").innerText(), /5 de 5/);
    await click(page, '[data-action="crossword.finish"]');
    assert.strictEqual(await page.evaluate(() => window.Byte.app.ui.page), "complete");
    assert.match(await page.locator(".unlock-card").innerText(), /MAPA DE AVENTURAS DESBLOQUEADO/);
    assert.strictEqual(await page.evaluate(() => window.Byte.app.state.activeModule), null, "concluir limpa a missão ativa");
    await click(page, '.complete-actions .btn-primary');
    assert.strictEqual(await page.evaluate(() => window.Byte.app.ui.page), "modules");
    assert.strictEqual(await page.locator('.area-tabs [role="tab"]').count(), 5);
    assert.deepStrictEqual(errors, []);
    await context.close();
  },

  "retomada: ao recarregar volta para a etapa salva; atalho Retomar missão fora do módulo": async () => {
    const state = seededState({ completed: { "computer-0": true } });
    const { page, errors, context } = await openApp(browser, { viewport: { width: 1366, height: 768 }, state });
    await page.evaluate(() => {
      const app = window.Byte.app;
      app.openModule("word", 4, true);
      const entry = app.entry();
      entry.lessons = [0, 1, 2];
      entry.questions = [0, 1, 2];
      entry.questionIndex = 3;
      app.go("activity");
    });
    await page.reload();
    await page.waitForFunction(() => window.Byte && window.Byte.app.ui.page);
    const resumed = await page.evaluate(() => ({ page: window.Byte.app.ui.page, module: window.Byte.app.currentModule().id, title: document.querySelector("h1").innerText }));
    assert.deepStrictEqual(resumed, { page: "activity", module: "word-4", title: "Pergunta 4 de 16" });
    await page.evaluate(() => window.Byte.app.go("modules"));
    assert.match(await page.locator(".resume-shortcut").innerText(), /Retomar missão: .*Conhecer: Digitar.*\(Pratique\)/s);
    await click(page, ".resume-shortcut");
    assert.strictEqual(await page.evaluate(() => window.Byte.app.ui.page), "activity");
    assert.match((await page.locator('.nav-item[data-key="nav:activities"]').innerText()).replace(/­/g, ""), /Atividade atual/);
    assert.deepStrictEqual(errors, []);
    await context.close();
  },

  "guardas de etapa em módulos liberados e revisão livre de módulos concluídos": async () => {
    const state = seededState({ completed: { "computer-0": true, "windows-2": true } });
    const { page, context } = await openApp(browser, { state });
    const result = await page.evaluate(() => {
      const app = window.Byte.app;
      const out = [];
      app.openModule("excel", 5, true); app.go("crossword"); out.push(app.ui.page);
      app.entry().lessons = [0, 1, 2]; app.go("crossword"); out.push(app.ui.page);
      app.go("complete"); out.push(app.ui.page);
      app.openModule("windows", 2, true); app.go("crossword"); out.push(app.ui.page);
      return out;
    });
    assert.deepStrictEqual(result, ["lesson", "activity", "activity", "crossword"]);
    await context.close();
    await browser.close();
  }
});
