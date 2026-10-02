"use strict";

const assert = require("assert");
const fs = require("fs");
let chromium;
for (const candidate of [process.env.BYTE_PLAYWRIGHT, "playwright", "C:/Users/Pedro/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright/index.js"].filter(Boolean)) {
  try { chromium = require(candidate).chromium; break; } catch (_) {}
}

const viewports = [
  { width: 320, height: 844, hasTouch: true },
  { width: 390, height: 844, hasTouch: true },
  { width: 768, height: 1024, hasTouch: true },
  { width: 1024, height: 768, hasTouch: true },
  { width: 1280, height: 720, hasTouch: false }
];

const cell = (page, position) => page.locator(`.puzzle-cell[data-row="${position.row}"][data-col="${position.col}"]`);
const settle = page => page.evaluate(() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve))));
const found = page => page.evaluate(() => state.foundWords.slice());
async function solution(page, index) {
  return page.evaluate(index => {
    const word = currentModule().words[index];
    return { word, cells: state.puzzle.placements[word] };
  }, index);
}

async function tapCell(page, position, hasTouch) {
  if (hasTouch) await cell(page, position).tap();
  else await cell(page, position).click();
}

async function tapWord(page, answer, hasTouch, reverse = false) {
  const cells = reverse ? answer.cells.slice().reverse() : answer.cells;
  await tapCell(page, cells[0], hasTouch);
  await tapCell(page, cells[cells.length - 1], hasTouch);
  await waitForWord(page, answer.word);
  await settle(page);
}

async function waitForWord(page, word) {
  await page.waitForFunction(word => state.foundWords.includes(word) && document.querySelector('.word-chip[data-word="' + word + '"]')?.disabled, word);
}

async function moveKeyboard(page, start, end) {
  const position = { ...start };
  while (position.row !== end.row || position.col !== end.col) {
    if (position.row !== end.row) {
      const delta = Math.sign(end.row - position.row);
      await page.keyboard.press(delta > 0 ? "ArrowDown" : "ArrowUp");
      position.row += delta;
    }
    if (position.col !== end.col) {
      const delta = Math.sign(end.col - position.col);
      await page.keyboard.press(delta > 0 ? "ArrowRight" : "ArrowLeft");
      position.col += delta;
    }
  }
  assert.deepStrictEqual(await page.evaluate(() => ({ row: Number(document.activeElement.dataset.row), col: Number(document.activeElement.dataset.col) })), end, "Setas mantêm o foco na letra de destino");
}

async function keyboardWord(page, answer, key) {
  const start = answer.cells[0];
  const end = answer.cells[answer.cells.length - 1];
  await cell(page, start).focus();
  await page.keyboard.press(key);
  await moveKeyboard(page, start, end);
  await page.keyboard.press("Enter");
  await waitForWord(page, answer.word);
  await settle(page);
}

async function checkPuzzleCatalog(page) {
  const result = await page.evaluate(() => {
    const original = { activeCategory: state.activeCategory, moduleIndex: state.moduleIndex };
    const failures = [];
    let puzzles = 0;
    let placements = 0;
    const fail = (id, message) => failures.push(id + ": " + message);
    try {
      for (const category of categories) {
        state.activeCategory = category.key;
        category.modules.forEach((module, index) => {
          state.moduleIndex = index;
          for (let round = 0; round < 3; round++) {
            const id = category.key + "-" + index + "/" + round;
            const puzzle = buildPuzzle(module.words, round);
            puzzles++;
            if (puzzle.grid.length !== 10 || puzzle.grid.some(row => row.length !== 10 || row.some(letter => typeof letter !== "string" || letter.length !== 1))) fail(id, "grade 10×10 incompleta");
            if (module.words.length !== 5 || new Set(module.words).size !== 5 || Object.keys(puzzle.placements).length !== 5) fail(id, "cinco palavras e trajetos únicos");
            const paths = new Set();
            for (const word of module.words) {
              const cells = puzzle.placements[word];
              placements++;
              if (!Array.isArray(cells) || cells.length !== word.length) { fail(id + "/" + word, "trajeto incompleto"); continue; }
              const keys = cells.map(cell => cell.row + ":" + cell.col);
              const signature = [keys.join("|"), keys.slice().reverse().join("|")].sort()[0];
              if (paths.has(signature) || new Set(keys).size !== cells.length) fail(id + "/" + word, "trajeto repetido");
              paths.add(signature);
              if (cells.some(cell => !Number.isInteger(cell.row) || !Number.isInteger(cell.col) || cell.row < 0 || cell.row >= 10 || cell.col < 0 || cell.col >= 10)) { fail(id + "/" + word, "célula fora da grade"); continue; }
              if (cells.map(cell => puzzle.grid[cell.row][cell.col]).join("") !== word) fail(id + "/" + word, "letras alteradas por outra palavra");
              const dr = cells[1].row - cells[0].row;
              const dc = cells[1].col - cells[0].col;
              if ((!dr && !dc) || Math.abs(dr) > 1 || Math.abs(dc) > 1 || cells.some((cell, position) => cell.row !== cells[0].row + position * dr || cell.col !== cells[0].col + position * dc)) fail(id + "/" + word, "trajeto não forma linha reta");
            }
          }
        });
      }
    } finally { Object.assign(state, original); }
    return { puzzles, placements, failures };
  });
  assert.deepStrictEqual(result.failures, [], "Todas as palavras permanecem completas, únicas e dentro da grade");
  assert.deepStrictEqual([result.puzzles, result.placements], [393, 1965], "131 módulos × 3 rodadas × 5 palavras");
}

async function checkViewport(browser, viewport) {
  const context = await browser.newContext({ viewport: { width: viewport.width, height: viewport.height }, hasTouch: viewport.hasTouch, reducedMotion: "reduce" });
  try {
    await context.addInitScript(() => {
      localStorage.setItem("byte-intro-done", "1");
      localStorage.setItem("byte-tutorial-done", "1");
      localStorage.setItem("byte-level", "1");
      localStorage.setItem("byte-completed", JSON.stringify({ "computer-0": true }));
      localStorage.setItem("byte-voice-settings", JSON.stringify({ version: 1, mode: "off", rate: 1.08, volume: .75 }));
    });
    await context.addInitScript(require("../helpers/module-stage-fixture"));
    const page = await context.newPage();
    page.setDefaultTimeout(8000);
    const errors = [];
    page.on("pageerror", error => errors.push(String(error)));
    await page.goto(process.env.BYTE_URL || "http://127.0.0.1:4173/");
    if (viewport.width === 320) await checkPuzzleCatalog(page);
    await page.evaluate(() => { openModule("windows", 0); go(prepareModuleStage("crossword"), { skipNarration: true }); });
    await settle(page);
    assert.strictEqual(await page.locator(".macro-step-pill").count(), 4, "Aplicativos incluem jogo após o caça-palavras");
    assert.strictEqual(await page.locator(".puzzle-cell").count(), 100);
    assert.strictEqual(await page.locator(".word-chip").count(), 5);
    assert.strictEqual(await page.locator('.word-grid[role="grid"]').count(), 1, "Grade com semântica acessível");
    assert.strictEqual(await page.locator('.puzzle-cell[tabindex="0"]').count(), 1, "Um ponto de entrada no teclado para a grade");
    const layout = await page.locator(".word-grid").evaluate(grid => {
      const box = grid.getBoundingClientRect();
      return { left: box.left, right: box.right, overflow: document.documentElement.scrollWidth - innerWidth,
        smallestCell: Math.min(...Array.from(grid.querySelectorAll(".puzzle-cell")).map(element => element.getBoundingClientRect().width)) };
    });
    assert.ok(layout.left >= 0 && layout.right <= viewport.width + 1 && layout.overflow <= 1, "Grade cabe sem rolagem horizontal em " + viewport.width + "px");
    assert.ok(layout.smallestCell >= 20, "Letras mantêm alvos legíveis na grade de 10 colunas");
    const individualHint = await solution(page, 4);
    await page.locator('.word-chip[data-word="' + individualHint.word + '"]').click();
    assert.strictEqual(await page.locator('.puzzle-cell.hint-cell[data-row="' + individualHint.cells[0].row + '"][data-col="' + individualHint.cells[0].col + '"]').count(), 1, "Dica individual aponta o começo da palavra escolhida");
    await page.locator('.crossword-actions [onclick*="crosswordHint"]').click();
    assert.strictEqual(await page.locator(".puzzle-cell.hint-cell").count(), 1, "Dica destaca somente o começo de uma palavra");
    assert.deepStrictEqual(await found(page), [], "Dica não concede uma palavra automaticamente");
    await tapCell(page, individualHint.cells[0], viewport.hasTouch);
    await page.locator('.word-chip[data-word="' + individualHint.word + '"]').click();
    const hintEnd = individualHint.cells[individualHint.cells.length - 1];
    await tapCell(page, hintEnd, viewport.hasTouch);
    assert.deepStrictEqual(await found(page), [], "Pedir dica cancela a seleção anterior");
    await tapCell(page, hintEnd, viewport.hasTouch);
    const previousRound = await page.evaluate(() => state.round);
    await page.locator('[onclick*="newRound"]').click();
    assert.deepStrictEqual(await page.evaluate(() => [state.round, state.foundWords.length, state.questionsCompleted.length]), [previousRound + 1, 0, 16], "Nova rodada limpa a busca e preserva as perguntas concluídas");
    assert.strictEqual(await page.locator(".puzzle-cell").count(), 100);

    const first = await solution(page, 0);
    await tapWord(page, first, viewport.hasTouch, true);
    assert.deepStrictEqual(await found(page), [first.word], "Dois toques encontram a palavra em " + viewport.width + "px");
    await page.waitForFunction(word => document.querySelector('.word-chip[data-word="' + word + '"]')?.disabled, first.word);
    assert.strictEqual(await page.locator('.word-chip[data-word="' + first.word + '"]').isDisabled(), true, "Palavra encontrada recebe estado concluído no banco");
    const savedPath = first.cells.slice().reverse();
    assert.deepStrictEqual(await page.evaluate(word => JSON.parse(localStorage.getItem("byte-module-progress"))["windows-0"].foundPaths[word], first.word), savedPath, "Salva o trajeto realmente selecionado, inclusive no sentido inverso");
    await page.reload();
    await page.evaluate(() => resumeSession());
    assert.deepStrictEqual(await page.evaluate(word => [state.page, state.foundWords, state.foundPaths[word]], first.word), ["crossword", [first.word], savedPath], "Recarregar preserva as palavras e seus trajetos");
    await page.evaluate(() => {
      const progress = JSON.parse(localStorage.getItem("byte-module-progress"));
      delete progress["windows-0"].foundPaths;
      localStorage.setItem("byte-module-progress", JSON.stringify(progress));
    });
    await page.reload();
    await page.evaluate(() => resumeSession());
    assert.deepStrictEqual(await page.evaluate(word => state.foundPaths[word], first.word), first.cells, "Progresso antigo sem trajetos recupera as marcações da rodada salva");
    for (const position of first.cells) assert.strictEqual(await cell(page, position).evaluate(element => element.classList.contains("found-cell")), true, "Marcação encontrada reaparece após migração");
    assert.strictEqual(await page.locator('.word-chip[data-word="' + first.word + '"]').isDisabled(), true);
    await tapWord(page, first, viewport.hasTouch, true);
    assert.deepStrictEqual(await found(page), [first.word], "Selecionar palavra já encontrada não duplica o progresso");
    await tapCell(page, { row: 0, col: 0 }, viewport.hasTouch);
    await tapCell(page, { row: 0, col: 1 }, viewport.hasTouch);
    assert.deepStrictEqual(await found(page), [first.word], "Seleção incorreta não altera palavras encontradas");

    const second = await solution(page, 1);
    await tapCell(page, second.cells[0], viewport.hasTouch);
    await tapCell(page, second.cells[0], viewport.hasTouch);
    assert.deepStrictEqual(await found(page), [first.word], "Repetir toque na primeira letra cancela");
    const end = second.cells[second.cells.length - 1];
    await tapCell(page, end, viewport.hasTouch);
    assert.deepStrictEqual(await found(page), [first.word], "Cancelamento não conserva um início anterior");
    await tapCell(page, end, viewport.hasTouch);

    await cell(page, second.cells[0]).focus();
    await page.keyboard.press("Enter");
    await page.keyboard.press("Escape");
    await moveKeyboard(page, second.cells[0], end);
    await page.keyboard.press("Enter");
    assert.deepStrictEqual(await found(page), [first.word], "Escape cancela a seleção pelo teclado");
    await page.keyboard.press("Escape");
    await keyboardWord(page, second, "Space");
    assert.deepStrictEqual(await found(page), [first.word, second.word], "Espaço inicia, setas selecionam e Enter confirma");

    const third = await solution(page, 2);
    await cell(page, third.cells[0]).focus();
    await page.keyboard.down("Enter");
    await page.keyboard.down("Enter");
    await page.keyboard.up("Enter");
    await moveKeyboard(page, third.cells[0], third.cells[third.cells.length - 1]);
    await page.keyboard.press("Enter");
    await waitForWord(page, third.word);
    await settle(page);
    assert.deepStrictEqual(await found(page), [first.word, second.word, third.word], "Enter inicia a seleção e sua repetição não a cancela");

    if (!viewport.hasTouch) {
      const fourth = await solution(page, 3);
      await cell(page, fourth.cells[0]).scrollIntoViewIfNeeded();
      const startBox = await cell(page, fourth.cells[0]).boundingBox();
      const endBox = await cell(page, fourth.cells[fourth.cells.length - 1]).boundingBox();
      await page.mouse.move(startBox.x + startBox.width / 2, startBox.y + startBox.height / 2);
      await page.mouse.down();
      await page.mouse.move(endBox.x + endBox.width / 2, endBox.y + endBox.height / 2, { steps: 12 });
      await page.mouse.up();
      await settle(page);
      assert.ok((await found(page)).includes(fourth.word), "Arraste contínuo encontra a palavra");
    }
    for (let index = 3; index < 5; index++) {
      const answer = await solution(page, index);
      if (!(await found(page)).includes(answer.word)) await tapWord(page, answer, viewport.hasTouch);
    }
    assert.strictEqual((await found(page)).length, 5);
    await page.locator('[onclick*="finishModule"]').click();
    assert.deepStrictEqual(await page.evaluate(() => [state.page, Boolean(state.completed["windows-0"])]), ["game", false], "Cinco palavras abrem o jogo; conclusão do aplicativo exige a nova etapa");
    await page.waitForFunction(() => window.byteGameDiagnostics().active && !window.byteGameDiagnostics().pending);
    assert.strictEqual(await page.evaluate(() => window.byteGameDiagnostics().snapshot.status), "ready", "Jogo aguarda a ação do participante");

    await page.evaluate(() => { openModule("computer", 1); go(prepareModuleStage("crossword"), { skipNarration: true }); });
    await settle(page);
    assert.strictEqual(await page.locator(".macro-step-pill").count(), 3, "Computador conserva o fluxo de três etapas");
    assert.strictEqual(await page.evaluate(() => window.byteGameDiagnostics().active), false, "Trocar de módulo descarta o jogo anterior");
    await page.evaluate(() => finishModule());
    assert.strictEqual(await page.evaluate(() => state.page), "crossword", "Computador também exige as cinco palavras para concluir");
    for (let index = 0; index < 5; index++) await tapWord(page, await solution(page, index), viewport.hasTouch);
    await page.locator('[onclick*="finishModule"]').click();
    assert.deepStrictEqual(await page.evaluate(() => [state.page, state.completed["computer-1"]]), ["complete", true], "Computador conclui diretamente após as cinco palavras");
    assert.deepStrictEqual(errors, [], "Caça-palavras sem erros de execução");
  } catch (error) {
    error.stack = viewport.width + "×" + viewport.height + " (" + (viewport.hasTouch ? "toque" : "mouse") + ")\n" + error.stack;
    throw error;
  } finally { await context.close(); }
}

async function main() {
  assert.ok(chromium, "Playwright obrigatório");
  const executablePath = [process.env.BYTE_BROWSER, "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe", "C:/Program Files/Microsoft/Edge/Application/msedge.exe"].filter(Boolean).find(file => fs.existsSync(file));
  const browser = await chromium.launch({ headless: true, ...(executablePath ? { executablePath } : {}) });
  try {
    for (const viewport of viewports) await checkViewport(browser, viewport);
    console.log("crossword browser test: ok (393 grades/1965 palavras; 5 formatos; toque, teclado, arraste, dicas e persistência/migração dos trajetos)");
  } finally { await browser.close(); }
}
main().catch(error => { console.error(error); process.exitCode = 1; });
