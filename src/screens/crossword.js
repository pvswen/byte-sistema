/* Caça-palavras: grade 10×10, 5 palavras. Seleção por dois toques, arraste ou teclado (roving tabindex). */
(function (root) {
  "use strict";

  var Byte = root.Byte;
  var util = Byte.util;
  var html = util.html;
  var raw = util.raw;
  var ui = Byte.ui;
  var icon = ui.icon;
  var ws = Byte.wordsearch;
  var input = Byte.wordsearchInput;
  var doc = root.document;

  function messages(app) { return app.templates.wordsearch; }

  /* Monta (ou reaproveita) a grade da rodada atual e revalida os trajetos salvos. */
  function view(app) {
    var module = app.currentModule();
    var entry = app.entry(module);
    var level = app.level();
    var found = entry.foundWords.filter(function (word, index, list) { return module.words.indexOf(word) >= 0 && list.indexOf(word) === index; });
    var key = module.id + ":" + entry.round + ":" + level.directions;
    var cw = app.ui.crossword;
    if (!cw || cw.key !== key) {
      var puzzle = ws.buildPuzzle({ words: module.words, round: entry.round, moduleIndex: module.index, areaKey: module.area, directions: level.directions });
      cw = app.ui.crossword = { key: key, puzzle: puzzle, focus: { row: 0, col: 0 }, start: null, selection: null, message: "", kind: "", hintWord: "" };
      entry.foundWords = found;
      entry.foundPaths = ws.restorePaths(puzzle, found, entry.foundPaths);
    }
    return { module: module, entry: entry, level: level, cw: cw, puzzle: cw.puzzle, found: entry.foundWords };
  }

  function label(app, word) { return app.catalog.termLabels[word] || word.toLowerCase(); }

  function elapsed(entry) { return entry.crosswordStartedAt ? Math.floor((Date.now() - entry.crosswordStartedAt) / 1000) : 0; }

  function foundCells(v) {
    var set = {};
    v.found.forEach(function (word) { (v.entry.foundPaths[word] || []).forEach(function (cell) { set[ws.cellKey(cell)] = true; }); });
    return set;
  }

  function hintCell(v) {
    var word = v.cw.hintWord;
    if (!word || v.found.indexOf(word) >= 0) return "";
    var cells = v.puzzle.placements[word];
    return cells && cells.length ? ws.cellKey(cells[0]) : "";
  }

  function previewText(app, v) {
    var cw = v.cw;
    if (cw.selection && cw.selection.cells.length > 1) {
      return cw.selection.cells.map(function (cell) { return v.puzzle.grid[cell.row][cell.col]; }).join(" · ");
    }
    if (cw.start) return util.fill(messages(app).start, { letter: v.puzzle.grid[cw.start.row][cw.start.col] });
    return messages(app).instructions + " Procure nas " + v.level.directionsLabel + ".";
  }

  function render(app) {
    var v = view(app);
    var cw = v.cw;
    var total = v.module.words.length;
    var count = v.found.length;
    var finished = count === total;
    var kind = cw.kind || "";
    return html`<div class="duo crossword">
      <section class="card stack" aria-label="Grade de letras">
        <div class="grid-fit">${raw(input.grid(v.puzzle, { found: foundCells(v), hint: hintCell(v) }, cw.focus))}</div>
        <div class="row small muted">
          <p class="fill" id="keyboard-help">${messages(app).keyboard}</p>
          <p class="status" aria-label="Tempo tranquilo, sem limite">${icon("schedule", "btn-glyph")}Tempo tranquilo <strong id="timer" aria-hidden="true">${util.formatTime(elapsed(v.entry))}</strong></p>
        </div>
      </section>
      <section class="card stack" aria-labelledby="crossword-title">
        <div class="row">${ui.mascot({ size: "mid" })}<div><h1 id="crossword-title">Encontre as palavras</h1><p class="word-count"><strong>${count} de ${total} palavras encontradas</strong></p></div></div>
        <span class="meter" role="progressbar" aria-label="Palavras encontradas" aria-valuemin="0" aria-valuemax="${total}" aria-valuenow="${count}"><span style="width:${Math.round(count / total * 100)}%"></span></span>
        <p class="selection-preview${cw.start || cw.selection ? " is-active" : ""}" id="selection-preview" aria-live="polite">${previewText(app, v)}</p>
        <ul class="row word-bank" aria-label="Palavras para encontrar (toque em uma para ver a dica)" style="--gap:8px">${v.module.words.map(function (word) {
          var done = v.found.indexOf(word) >= 0;
          return html`<li>${ui.button({ cls: "word-chip" + (done ? " is-found" : ""), pressed: done ? null : cw.hintWord === word, action: done ? null : "crossword.hint", data: { word: word },
            disabled: done, icon: done ? "check_circle" : "search", label: word, ariaLabel: done ? word + ", encontrada" : "Dica para " + word, key: "word:" + word })}</li>`;
        })}</ul>
        <p class="feedback ${kind}" id="crossword-feedback" aria-live="polite">${icon(kind === "is-ok" ? "thumb_up" : kind === "is-retry" ? "replay" : "lightbulb", "btn-glyph")}<span>${cw.message || (finished ? messages(app).allFound : "Encontre as palavras com calma.")}</span></p>
        <div class="row actions">
          ${ui.button({ cls: "cancel-selection", action: "crossword.cancel", icon: "close", square: true, ariaLabel: "Cancelar seleção", title: "Cancelar seleção", disabled: !cw.start && !cw.selection, key: "cancel-selection" })}
          ${finished ? "" : ui.button({ action: "crossword.hint", icon: "lightbulb", label: "Dica mágica", key: "hint-any" })}
          ${ui.button({ action: "crossword.newRound", icon: "refresh", label: "Nova rodada", key: "new-round" })}
          ${finished ? ui.button({ variant: "primary", cls: "push", action: "crossword.finish", icon: "emoji_events", label: "Concluir módulo", key: "finish-module" }) : ""}
        </div>
      </section>
    </div>`;
  }

  /* Seleção pintada sem re-render, para não perder a captura do ponteiro. */
  function paintSelection(app) { var v = view(app); input.paint(v.cw, previewText(app, v)); }

  function say(app, text, kind, speakId) {
    var cw = app.ui.crossword;
    cw.message = text;
    cw.kind = kind;
    app.render();
    paintSelection(app);
    if (speakId) app.feedback(text, speakId);
  }

  function evaluate(app, cells) {
    var v = view(app);
    var cw = v.cw;
    var scope = v.module.id + "-" + v.entry.round;
    cw.selection = null;
    cw.start = null;
    if (!cells || cells.length < 2) return say(app, messages(app).incomplete, "is-retry", "cw-incomplete-" + scope + "-" + Date.now());
    var match = ws.findWord(v.puzzle.grid, cells, v.module.words);
    if (match && v.found.indexOf(match) < 0) {
      v.entry.foundWords.push(match);
      v.entry.foundPaths[match] = cells.map(function (cell) { return { row: cell.row, col: cell.col }; });
      cw.hintWord = "";
      app.commit();
      var all = v.entry.foundWords.length === v.module.words.length;
      var text = all ? messages(app).allFound : util.fill(messages(app).found, { label: label(app, match) });
      app.sound("reward");
      app.haptic("success");
      if (all) app.ui.focusRequest = "finish-module";
      return say(app, text, "is-ok", "cw-found-" + scope + "-" + match);
    }
    if (match) return say(app, util.fill(messages(app).repeated, { word: match }), "", null);
    app.sound("select");
    app.haptic("error");
    say(app, v.level.directions === "straight" ? messages(app).wrongStraight : messages(app).wrong, "is-retry", "cw-wrong-" + scope + "-" + Date.now());
  }

  /* Dois toques: o primeiro marca o início, o segundo fecha. Tocar de novo no início cancela. */
  function tap(app, row, col) {
    var v = view(app);
    var cw = v.cw;
    cw.selection = null;
    if (cw.start && cw.start.row === row && cw.start.col === col) return note(app, null, messages(app).cancelled);
    var cells = cw.start ? ws.lineCells(cw.start, { row: row, col: col }) : [];
    if (cells.length) return evaluate(app, cells);
    if (!cw.start) { app.haptic("tap"); app.sound("select"); }
    note(app, { row: row, col: col }, util.fill(messages(app)[cw.start ? "restart" : "marked"], { letter: v.puzzle.grid[row][col] }));
  }

  /* Recado neutro sem re-render. */
  function note(app, start, text) {
    var cw = app.ui.crossword;
    cw.start = start;
    cw.message = text;
    cw.kind = "";
    var node = doc.getElementById("crossword-feedback");
    if (node) { node.className = "feedback"; node.querySelector("span").textContent = text; }
    paintSelection(app);
  }

  var actions = Byte.actions;

  /* Clique sem ponteiro (tecnologia assistiva); toque e teclado têm tratamento próprio. */
  actions["crossword.cell"] = function (app, element, event) {
    if (event.detail !== 0) return;
    tap(app, Number(element.dataset.row), Number(element.dataset.col));
  };

  actions["crossword.key"] = function (app, element, event) { input.key(api(app), element, event); };

  actions["crossword.cancel"] = function (app) {
    if (!app.ui.crossword) return;
    app.ui.crossword.selection = null;
    note(app, null, messages(app).cancelled);
  };

  actions["crossword.hint"] = function (app, element) {
    var v = view(app);
    var cw = v.cw;
    cw.start = null;
    cw.selection = null;
    var wanted = element && element.dataset.word;
    var word = wanted && v.found.indexOf(wanted) < 0 ? wanted : v.module.words.find(function (item) { return v.found.indexOf(item) < 0; });
    if (!word) return say(app, messages(app).allFound, "is-ok", null);
    var first = v.puzzle.placements[word][0];
    cw.hintWord = word;
    say(app, util.fill(messages(app).hint, { label: label(app, word), row: first.row + 1, col: first.col + 1, length: word.length }), "is-hint",
      "cw-hint-" + v.module.id + "-" + v.entry.round + "-" + word);
  };

  actions["crossword.newRound"] = function (app) {
    var module = app.currentModule();
    var entry = app.entry(module);
    entry.round += 1;
    entry.foundWords = [];
    entry.foundPaths = {};
    entry.crosswordStartedAt = Date.now();
    app.ui.crossword = null;
    app.commit();
    view(app).cw.message = messages(app).newRound;
    app.ui.crossword.kind = "";
    app.render();
    app.feedback(messages(app).newRound, "cw-round-" + module.id + "-" + entry.round);
  };

  actions["crossword.finish"] = function (app) {
    var v = view(app);
    if (v.found.length !== v.module.words.length) return;
    var time = util.formatTime(elapsed(v.entry));
    app.state.completed[v.module.id] = true;
    app.state.finalTimes[v.module.id] = time;
    v.entry.page = "lesson";
    app.ui.finalTime = time;
    app.commit();
    app.go("complete");
  };

  /* Ponte para a entrada (arraste e teclado) em src/games/wordsearch-input.js. */
  function api(app) {
    return { cw: function () { return app.ui.crossword; }, size: view(app).puzzle.size, paint: function () { paintSelection(app); },
      tap: function (row, col) { tap(app, row, col); }, evaluate: function (cells) { evaluate(app, cells); }, cancel: function () { actions["crossword.cancel"](app); } };
  }

  var timer = null;
  Byte.screens.crossword = {
    render: render,
    enter: function (app) {
      var entry = app.entry();
      if (!entry.crosswordStartedAt) { entry.crosswordStartedAt = Date.now(); app.commit(); }
    },
    after: function (app) {
      app.ui.pointer = input.pointer(api(app));
      paintSelection(app);
      if (timer) root.clearInterval(timer);
      timer = root.setInterval(function () {
        var node = doc.getElementById("timer");
        if (!node || app.ui.page !== "crossword") return;
        node.textContent = util.formatTime(elapsed(app.entry()));
      }, 1000);
    },
    leave: function () { if (timer) { root.clearInterval(timer); timer = null; } },
    voice: function (app) {
      var v = view(app);
      var m = messages(app);
      return { id: "crossword-" + v.module.id + "-" + v.entry.round, text: util.fill(m.voice, { topic: v.module.topic.name, count: v.module.words.length, instructions: m.instructions, directions: v.level.directionsLabel }) };
    }
  };
})(typeof window !== "undefined" ? window : globalThis);
