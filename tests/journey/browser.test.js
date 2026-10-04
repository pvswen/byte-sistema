"use strict";

const assert = require("assert");
const fs = require("fs");
const path = require("path");
const { pathToFileURL } = require("url");
let chromium;
for (const candidate of [process.env.BYTE_PLAYWRIGHT, "playwright", "C:/Users/Pedro/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright/index.js"].filter(Boolean)) {
  try { chromium = require(candidate).chromium; break; } catch (_) {}
}

async function main() {
  assert.ok(chromium, "Playwright obrigatório");
  const executablePath = [process.env.BYTE_BROWSER, "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe", "C:/Program Files/Microsoft/Edge/Application/msedge.exe"].filter(Boolean).find(file => fs.existsSync(file));
  const browser = await chromium.launch({ headless: true, ...(executablePath ? { executablePath } : {}) });
  try {
    const context = await browser.newContext({ viewport: { width: 1280, height: 720 }, reducedMotion: "reduce" });
    await context.addInitScript(() => {
      localStorage.setItem("byte-intro-done", "1");
      localStorage.setItem("byte-tutorial-done", "1");
      localStorage.setItem("byte-level", "1");
      localStorage.setItem("byte-voice-settings", JSON.stringify({ version: 1, mode: "off", voiceURI: "", language: "pt-BR", rate: 1.08, volume: 0.75 }));
    });
    const page = await context.newPage();
    const errors = [];
    page.on("pageerror", error => errors.push(String(error)));
    page.on("console", message => { if (message.type() === "error") errors.push(message.text()); });
    await page.goto(pathToFileURL(path.resolve(__dirname, "../../index.html")).href);
    await page.evaluate(() => openModule("computer", 0));
    const unlocked = () => page.locator(".macro-step-pill").evaluateAll(buttons => buttons.map(button => !button.disabled));
    assert.deepStrictEqual(await unlocked(), [true, false, false]);
    assert.strictEqual(await page.locator(".macro-step-pill[disabled][title]").count(), 2);
    for (const destination of ["activity", "crossword", "complete"]) {
      assert.strictEqual(await page.evaluate(destination => { go(destination); return state.page; }, destination), "lesson", "rota bloqueada: " + destination);
    }
    assert.strictEqual(await page.evaluate(() => { finishModule(); return Boolean(state.completed["computer-0"]); }), false);
    assert.deepStrictEqual(await page.evaluate(() => Object.keys(state).filter(key => /^game/i.test(key))), [], "Sem estado de jogos");
    assert.strictEqual(await page.evaluate(() => typeof gameAction), "undefined", "Ações de jogos removidas");
    assert.deepStrictEqual(await page.evaluate(() => [typeof window.byteGameDiagnostics, document.querySelectorAll('#byte-game-canvas, [data-game-input]').length]), ["undefined", 0], "Motor e controles dos jogos removidos");
    await page.evaluate(() => { setLessonStep(2); nextLesson(); });
    assert.strictEqual(await page.evaluate(() => state.page), "lesson", "última aba não libera as anteriores");
    await page.evaluate(() => { nextLesson(); nextLesson(); nextLesson(); });
    assert.strictEqual(await page.evaluate(() => state.page), "activity");
    assert.deepStrictEqual(await unlocked(), [true, true, false]);
    await page.evaluate(() => answer(encodeURIComponent("resposta incorreta"), document.querySelector(".answer-option")));
    assert.strictEqual(await page.evaluate(() => state.questionsCompleted.length), 0);
    // Use the answer handler with the actual answer and a real answer control.
    async function correctAnswer() {
      await page.evaluate(() => {
        const item = currentModule().questions[state.questionIndex];
        const buttons = Array.from(document.querySelectorAll(".answer-option"));
        const button = buttons.find(element => (element.getAttribute("onclick") || "").includes(encodeURIComponent(item.answer))) || buttons.find(element => !element.disabled);
        answer(encodeURIComponent(item.answer), button);
      });
    }
    for (let i = 0; i < 4; i++) { await correctAnswer(); await page.evaluate(() => nextQuestion()); }
    await page.reload();
    await page.evaluate(() => resumeSession());
    assert.deepStrictEqual(await page.evaluate(() => [state.page, state.questionIndex, state.questionsCompleted.length]), ["activity", 4, 4], "retoma perguntas após recarregar");
    const count = await page.evaluate(() => currentModule().questions.length);
    for (let i = 4; i < count; i++) {
      await correctAnswer();
      if (i < count - 1) {
        assert.strictEqual(await page.locator(".macro-step-pill").nth(2).isDisabled(), true);
        await page.evaluate(() => nextQuestion());
      }
    }
    assert.deepStrictEqual(await unlocked(), [true, true, true]);
    await page.locator(".macro-step-pill").nth(2).click();
    assert.strictEqual(await page.evaluate(() => state.page), "crossword", "Perguntas liberam diretamente o caça-palavras");
    assert.strictEqual(await page.evaluate(() => { finishModule(); return Boolean(state.completed["computer-0"]); }), false);
    await page.evaluate(() => evaluateCrosswordSelection(state.puzzle.placements[currentModule().words[0]]));
    await page.reload();
    await page.evaluate(() => resumeSession());
    assert.deepStrictEqual(await page.evaluate(() => [state.page, state.foundWords.length]), ["crossword", 1]);
    await page.evaluate(() => {
      currentModule().words.filter(word => !state.foundWords.includes(word)).forEach(word => evaluateCrosswordSelection(state.puzzle.placements[word]));
      finishModule();
    });
    assert.deepStrictEqual(await page.evaluate(() => [state.page, state.completed["computer-0"]]), ["complete", true]);
    await page.evaluate(() => openModule("computer", 1));
    assert.deepStrictEqual(await unlocked(), [true, false, false], "progresso separado por módulo");
    await page.evaluate(() => openModule("computer", 0));
    for (let i = 0; i < 3; i++) {
      await page.locator(".macro-step-pill").nth(i).click();
      assert.strictEqual(await page.evaluate(() => state.page), ["lesson", "activity", "crossword"][i]);
    }
    // Old game progress becomes crossword progress whether or not the old game was solved.
    for (const solved of [false, true]) {
      await page.evaluate(gameSolved => {
        const module = categories[0].modules[1];
        localStorage.setItem("byte-module-progress", JSON.stringify({ "computer-1": {
          lessons: [0, 1, 2], questions: module.questions.map((_, index) => index),
          lessonIndex: 2, questionIndex: 15, gameSolved, gameStep: 2,
          page: "game", foundWords: [module.words[0]], round: 2
        } }));
        localStorage.setItem("byte-active-module", JSON.stringify({ categoryKey: "computer", index: 1, page: "game" }));
      }, solved);
      await page.reload();
      await page.evaluate(() => resumeSession());
      assert.deepStrictEqual(await page.evaluate(() => [state.page, state.lessonsCompleted.length, state.questionsCompleted.length, state.foundWords.length, state.round]), ["crossword", 3, 16, 1, 2], "Sessão antiga migra e preserva progresso; gameSolved=" + solved);
      assert.deepStrictEqual(await unlocked(), [true, true, true]);
      assert.strictEqual(await page.evaluate(() => {
        const word = currentModule().words[0];
        return JSON.stringify(state.foundPaths[word]) === JSON.stringify(state.puzzle.placements[word]) && state.foundPaths[word].every(cell => document.querySelector('.puzzle-cell[data-row="' + cell.row + '"][data-col="' + cell.col + '"]').classList.contains("found-cell"));
      }), true, "Sessão antiga na rota de jogo recupera o trajeto e as marcações da palavra encontrada");
      const persisted = await page.evaluate(() => JSON.parse(localStorage.getItem("byte-module-progress"))["computer-1"]);
      assert.strictEqual(persisted.page, "crossword", "Rota migrada gravada no armazenamento");
      assert.ok(!Object.keys(persisted).some(key => /^game/i.test(key)), "Campos antigos de jogos eliminados ao salvar");
    }
    // Canvas and Python saves are discarded while each learning stage is retained.
    for (const wordCount of [2, 5]) {
      const retained = await page.evaluate(count => {
        const module = categories.find(category => category.key === "windows").modules[0];
        const progress = JSON.parse(localStorage.getItem("byte-module-progress"));
        progress["windows-0"] = {
          lessons: [0, 1, 2], questions: module.questions.map((_, index) => index),
          lessonIndex: 2, questionIndex: 15, page: "game", canvasStageVersion: 1,
          finalTime: "02:41", foundWords: module.words.slice(0, count), round: 1
        };
        localStorage.setItem("byte-module-progress", JSON.stringify(progress));
        localStorage.setItem("byte-active-module", JSON.stringify({ categoryKey: "windows", index: 0, page: "game" }));
        for (const key of ["byte-canvas-games-v1", "byte-game-progress", "byte-python-progress", "byte-pyodide-cache"]) {
          localStorage.setItem(key, JSON.stringify({ "windows-0": { version: 1, content: "windows-1", done: false, snapshot: { phaseIndex: 1 } } }));
        }
        localStorage.setItem("byte-settings", JSON.stringify({ sound: true, music: false, volume: .43, reduceMotion: true, visualDensity: "normal" }));
        return { completed: localStorage.getItem("byte-completed"), computerProgress: progress["computer-1"] };
      }, wordCount);
      await page.reload();
      const sanitized = await page.evaluate(() => {
        const progress = JSON.parse(localStorage.getItem("byte-module-progress"));
        return {
          progress: progress["windows-0"], computerProgress: progress["computer-1"], active: JSON.parse(localStorage.getItem("byte-active-module")),
          removedKeys: ["byte-canvas-games-v1", "byte-game-progress", "byte-python-progress", "byte-pyodide-cache"].map(key => localStorage.getItem(key)),
          completed: localStorage.getItem("byte-completed"), intro: localStorage.getItem("byte-intro-done"), tutorial: localStorage.getItem("byte-tutorial-done"),
          preferences: [state.sound, state.music, state.volume, state.reduceMotion]
        };
      });
      assert.deepStrictEqual(sanitized.removedKeys, [null, null, null, null], "Armazenamentos Canvas e Python eliminados ao iniciar");
      assert.strictEqual(sanitized.progress.page, "crossword", "Rota Canvas convertida antes de retomar");
      assert.deepStrictEqual(sanitized.active, { categoryKey: "windows", index: 0 }, "Missão ativa elimina a rota antiga antes de retomar");
      assert.ok(!["gameStep", "gameSolved", "canvasStageVersion", "finalTime"].some(key => Object.prototype.hasOwnProperty.call(sanitized.progress, key)), "Campos da etapa removida não permanecem no progresso");
      assert.deepStrictEqual(sanitized.computerProgress, retained.computerProgress, "Progresso de outro módulo preservado");
      assert.strictEqual(sanitized.completed, retained.completed, "Conclusões anteriores preservadas");
      assert.deepStrictEqual([sanitized.intro, sanitized.tutorial, ...sanitized.preferences], ["1", "1", true, false, .43, true], "Tutorial e preferências preservados");
      await page.evaluate(() => resumeSession());
      assert.deepStrictEqual(await page.evaluate(() => [state.page, state.lessonsCompleted.length, state.questionsCompleted.length, state.foundWords.length, state.round]), ["crossword", 3, 16, wordCount, 1], "Retoma o aprendizado anterior ao Canvas");
      assert.deepStrictEqual(await unlocked(), [true, true, true], "Aplicativo retoma com três etapas");
      await page.evaluate(() => finishModule());
      assert.deepStrictEqual(await page.evaluate(() => [state.page, Boolean(state.completed["windows-0"])]), wordCount === 5 ? ["complete", true] : ["crossword", false], "Conclui diretamente somente com cinco palavras");
    }
    // Invalid/duplicate persisted indices cannot satisfy the prerequisites.
    await page.evaluate(() => {
      localStorage.setItem("byte-module-progress", JSON.stringify({ "computer-1": { lessons: [0, 0, 99], questions: [0, 99], gameSolved: true, page: "crossword" } }));
      localStorage.setItem("byte-active-module", JSON.stringify({ categoryKey: "computer", index: 1 }));
    });
    await page.reload();
    await page.evaluate(() => resumeSession());
    assert.deepStrictEqual(await unlocked(), [true, false, false]);
    assert.strictEqual(await page.evaluate(() => state.page), "lesson");
    for (const width of [320, 390, 480, 700, 701, 991, 992, 1024, 1280]) {
      await page.setViewportSize({ width, height: width >= 992 ? 768 : 900 });
      const failures = await page.locator(".module-journey").evaluate(bar => {
        const bounds = bar.getBoundingClientRect();
        const failures = [];
        for (const button of bar.querySelectorAll(".macro-step-pill")) {
          button.focus({ preventScroll: true });
          const focusStyle = getComputedStyle(button);
          const outlineWidth = parseFloat(focusStyle.outlineWidth) || 0;
          const focusExtent = document.activeElement === button && focusStyle.outlineStyle !== "none" ? Math.max(0, outlineWidth + (parseFloat(focusStyle.outlineOffset) || 0)) : 0;
          const rect = button.getBoundingClientRect();
          if (rect.width < 48 || rect.height < 48) failures.push("alvo menor que 48px");
          if (rect.left < bounds.left + focusExtent || rect.right > bounds.right - focusExtent || rect.top < bounds.top + focusExtent || rect.bottom > bounds.bottom - focusExtent) failures.push({ reason: "alvo/foco fora da barra", label: button.textContent.trim(), focusExtent, button: rect.toJSON(), bar: bounds.toJSON() });
          const label = button.querySelector(".step-label");
          if (label && label.scrollWidth > label.clientWidth + 1) failures.push("rótulo cortado");
        }
        if (document.documentElement.scrollWidth > innerWidth + 1) failures.push("overflow horizontal");
        return failures;
      });
      assert.deepStrictEqual(failures, [], "barra em " + width + "px");
    }
    assert.deepStrictEqual(errors, [], "console sem erros");
    console.log("OK: três etapas, desbloqueio, guardas, persistência, migração de jogos, revisão e barra responsiva");
  } finally { await browser.close(); }
}
main().catch(error => { console.error("FAIL: " + error.stack); process.exitCode = 1; });
