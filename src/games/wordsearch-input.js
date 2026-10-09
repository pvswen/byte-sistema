/*
 * Grade interativa do caça-palavras: markup acessível (role=grid), roving tabindex, pintura da seleção,
 * arraste com captura do ponteiro e teclado. As regras do jogo ficam na tela (tap, evaluate, cancel).
 */
(function (root) {
  "use strict";

  var Byte = root.Byte = root.Byte || {};
  var doc = root.document;
  var KEYS = ["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight", "Home", "End", "Enter", " ", "Escape"];

  /* marks: { found: { "r-c": true }, hint: "r-c" }. As letras vêm do gerador (A–Z), sem escape. */
  function grid(puzzle, marks, focus) {
    var size = puzzle.size;
    return '<div class="word-grid" role="grid" aria-rowcount="' + size + '" aria-colcount="' + size + '" aria-label="Caça-palavras ' + size + " por " + size +
      '" aria-describedby="selection-preview keyboard-help">' + puzzle.grid.map(function (row, r) {
        return '<div class="grid-row" role="row">' + row.map(function (letter, c) {
          var id = r + "-" + c, found = marks.found[id], hint = marks.hint === id;
          return '<button type="button" role="gridcell" class="cell' + (found ? " is-found" : "") + (hint ? " is-hint" : "") + '" data-row="' + r + '" data-col="' + c +
            '" data-key="cell:' + id + '" data-action="crossword.cell" data-keydown="crossword.key" data-no-sound tabindex="' + (focus.row === r && focus.col === c ? 0 : -1) +
            '" aria-label="Letra ' + letter + ", linha " + (r + 1) + ", coluna " + (c + 1) + (found ? ", palavra encontrada" : "") + (hint ? ", início da dica" : "") + '">' + letter + "</button>";
        }).join("") + "</div>";
      }).join("") + "</div>";
  }

  function cellOf(element) { return { row: Number(element.dataset.row), col: Number(element.dataset.col) }; }

  function focusCell(cw, row, col) {
    cw.focus = { row: row, col: col };
    doc.querySelectorAll(".word-grid .cell").forEach(function (cell) {
      cell.tabIndex = Number(cell.dataset.row) === row && Number(cell.dataset.col) === col ? 0 : -1;
    });
    var target = doc.querySelector('.word-grid .cell[data-row="' + row + '"][data-col="' + col + '"]');
    if (target) target.focus({ preventScroll: true });
  }

  /* Setas movem; Enter/Espaço marcam início e fim; Esc cancela. Com início marcado, a seleção segue o foco. */
  function key(api, element, event) {
    if (KEYS.indexOf(event.key) < 0) return;
    event.preventDefault();
    if (event.key === "Escape") return api.cancel();
    var cell = cellOf(element);
    if (event.key === "Enter" || event.key === " ") {
      if (!event.repeat) api.tap(cell.row, cell.col);
      return;
    }
    var max = api.size - 1;
    var row = cell.row, col = cell.col;
    if (event.key === "ArrowUp") row = Math.max(0, row - 1);
    if (event.key === "ArrowDown") row = Math.min(max, row + 1);
    if (event.key === "ArrowLeft") col = Math.max(0, col - 1);
    if (event.key === "ArrowRight") col = Math.min(max, col + 1);
    if (event.key === "Home") { col = 0; if (event.ctrlKey) row = 0; }
    if (event.key === "End") { col = max; if (event.ctrlKey) row = max; }
    var cw = api.cw();
    focusCell(cw, row, col);
    if (cw.start) {
      var cells = Byte.wordsearch.lineCells(cw.start, { row: row, col: col });
      cw.selection = { start: cw.start, cells: cells.length ? cells : [cw.start], keyboard: true };
      api.paint();
    }
  }

  /* Arraste: a seleção segue elementFromPoint e se projeta em linha reta; sem movimento vira toque. */
  function pointer(api) {
    var drag = null;
    function cellAt(event) {
      var element = doc.elementFromPoint(event.clientX, event.clientY);
      var cell = element && element.closest && element.closest(".word-grid .cell");
      return cell ? cellOf(cell) : null;
    }
    return {
      pointerdown: function (event) {
        var target = event.target.closest && event.target.closest(".word-grid .cell");
        if (!target || drag || event.isPrimary === false || (event.button != null && event.button !== 0)) return;
        event.preventDefault();
        drag = { id: event.pointerId, start: cellOf(target), moved: false, element: target };
        try { target.setPointerCapture(event.pointerId); } catch (error) { /* sem captura */ }
        focusCell(api.cw(), drag.start.row, drag.start.col);
      },
      pointermove: function (event) {
        if (!drag || event.pointerId !== drag.id) return;
        var cell = cellAt(event);
        if (!cell || (cell.row === drag.start.row && cell.col === drag.start.col && !drag.moved)) return;
        drag.moved = true;
        var cw = api.cw();
        var cells = Byte.wordsearch.lineCells(drag.start, cell);
        if (!cells.length) cells = cw.selection ? cw.selection.cells : [drag.start];
        cw.start = null;
        cw.selection = { start: drag.start, cells: cells };
        api.paint();
      },
      pointerup: function (event) {
        if (!drag || event.pointerId !== drag.id) return;
        var current = drag;
        drag = null;
        try { current.element.releasePointerCapture(event.pointerId); } catch (error) { /* já liberada */ }
        if (!current.moved) return api.tap(current.start.row, current.start.col);
        var cw = api.cw();
        api.evaluate(cw.selection ? cw.selection.cells : [current.start]);
      },
      pointercancel: function () {
        if (!drag) return;
        drag = null;
        api.cw().selection = null;
        api.paint();
      }
    };
  }

  /* Marca início, trecho selecionado e o texto de prévia; habilita "Cancelar". */
  function paint(cw, preview) {
    var selected = {};
    if (cw.selection) cw.selection.cells.forEach(function (cell) { selected[cell.row + "-" + cell.col] = true; });
    var startKey = cw.start ? cw.start.row + "-" + cw.start.col : "";
    doc.querySelectorAll(".word-grid .cell").forEach(function (cell) {
      var id = cell.dataset.row + "-" + cell.dataset.col;
      cell.classList.toggle("is-selected", Boolean(selected[id]));
      cell.classList.toggle("is-start", id === startKey);
      cell.setAttribute("aria-selected", String(Boolean(selected[id] || id === startKey)));
    });
    var node = doc.getElementById("selection-preview");
    if (node) { node.textContent = preview; node.classList.toggle("is-active", Boolean(cw.start || cw.selection)); }
    var cancel = doc.querySelector(".cancel-selection");
    if (cancel) cancel.disabled = !cw.start && !cw.selection;
  }

  Byte.wordsearchInput = { grid: grid, key: key, pointer: pointer, paint: paint };
})(typeof window !== "undefined" ? window : globalThis);
