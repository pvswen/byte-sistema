/* Caça-palavras: lógica pura, determinística e testável sem DOM. */
(function (root) {
  "use strict";

  var Byte = root.Byte = root.Byte || {};
  var SIZE = 10;
  var LETTERS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
  /* Horizontal, vertical e diagonais, nos dois sentidos. */
  var DIRECTIONS = [
    [-1, -1], [-1, 0], [-1, 1],
    [0, -1], [0, 1],
    [1, -1], [1, 0], [1, 1]
  ];
  /* Conjuntos por perfil: todas (autonomia), só no sentido de leitura (apoio) e só linha/coluna (uma ação por vez). */
  var DIRECTION_SETS = {
    all: DIRECTIONS,
    forward: [[0, 1], [1, 0], [1, 1], [-1, 1]],
    straight: [[0, 1], [1, 0]]
  };

  /* Gerador congruencial linear simples, igual ao da versão anterior. */
  function seeded(seed) {
    var value = (seed + 1) * 9301 + 49297;
    return function () {
      value = (value * 233280 + 12345) % 1000003;
      return value / 1000003;
    };
  }

  function cellKey(cell) { return cell.row + "-" + cell.col; }

  function validCell(cell, size) {
    var n = size || SIZE;
    return Boolean(cell && Number.isInteger(cell.row) && Number.isInteger(cell.col) && cell.row >= 0 && cell.row < n && cell.col >= 0 && cell.col < n);
  }

  /* Células em linha reta entre início e fim (inclusive); vazio se não houver linha reta. */
  function lineCells(start, end) {
    var dr = end.row - start.row;
    var dc = end.col - start.col;
    if (!(dr === 0 || dc === 0 || Math.abs(dr) === Math.abs(dc))) return [];
    var stepRow = Math.sign(dr);
    var stepCol = Math.sign(dc);
    var length = Math.max(Math.abs(dr), Math.abs(dc));
    var cells = [];
    for (var index = 0; index <= length; index += 1) cells.push({ row: start.row + stepRow * index, col: start.col + stepCol * index });
    return cells;
  }

  function lettersOf(grid, cells) {
    return cells.map(function (cell) { return grid[cell.row][cell.col]; }).join("");
  }

  /* O trajeto é uma linha reta contínua e forma a palavra em qualquer um dos dois sentidos. */
  function pathMatches(grid, cells, word) {
    var size = grid.length;
    if (!Array.isArray(cells) || cells.length !== word.length || cells.length < 2) return false;
    if (!cells.every(function (cell) { return validCell(cell, size); })) return false;
    var line = lineCells(cells[0], cells[cells.length - 1]);
    if (line.length !== cells.length || line.some(function (cell, index) { return cellKey(cell) !== cellKey(cells[index]); })) return false;
    var letters = lettersOf(grid, cells);
    return letters === word || letters.split("").reverse().join("") === word;
  }

  function findWord(grid, cells, words) {
    for (var index = 0; index < words.length; index += 1) {
      if (pathMatches(grid, cells, words[index])) return words[index];
    }
    return "";
  }

  function canPlace(grid, word, row, col, dr, dc, occupied, enforceSpacing) {
    var size = grid.length;
    var endRow = row + dr * (word.length - 1);
    var endCol = col + dc * (word.length - 1);
    if (endRow < 0 || endRow >= size || endCol < 0 || endCol >= size) return null;
    var cells = [];
    for (var index = 0; index < word.length; index += 1) {
      var cell = { row: row + dr * index, col: col + dc * index };
      var current = grid[cell.row][cell.col];
      if (current && current !== word[index]) return null;
      cells.push(cell);
    }
    if (enforceSpacing) {
      var own = {};
      cells.forEach(function (cell) { own[cellKey(cell)] = true; });
      for (var a = 0; a < cells.length; a += 1) {
        for (var b = 0; b < occupied.length; b += 1) {
          var other = occupied[b];
          var distance = Math.max(Math.abs(cells[a].row - other.row), Math.abs(cells[a].col - other.col));
          if (distance === 1 && !own[cellKey(other)]) return null;
        }
      }
    }
    return cells;
  }

  /*
   * Gera a grade a partir de uma seed: rodada + índiceDoMódulo * 17 + tamanho(chaveDaÁrea).
   * 1) até 7000 tentativas sem encostar em outras palavras; 2) até 2000 permitindo cruzar letra igual;
   * 3) layout seguro: palavras horizontais nas linhas 0, 2, 4, 6 e 8.
   */
  function buildPuzzle(options) {
    var words = options.words;
    var round = options.round || 0;
    var moduleIndex = options.moduleIndex || 0;
    var size = options.size || SIZE;
    var directions = DIRECTION_SETS[options.directions] || options.directions || DIRECTIONS;
    var random = seeded(round + moduleIndex * 17 + String(options.areaKey || "").length);
    var grid = [];
    for (var r = 0; r < size; r += 1) { grid.push([]); for (var c = 0; c < size; c += 1) grid[r].push(""); }
    var placements = {};
    var occupied = [];
    var needsSafeLayout = false;

    words.forEach(function (word, wordIndex) {
      var placed = null;
      var preferred = directions[(round + wordIndex + moduleIndex) % directions.length];
      var order = [preferred].concat(directions.filter(function (direction) { return direction !== preferred; }));
      var attempt, direction;
      for (attempt = 0; attempt < 7000 && !placed; attempt += 1) {
        direction = order[attempt % order.length];
        placed = canPlace(grid, word, Math.floor(random() * size), Math.floor(random() * size), direction[0], direction[1], occupied, true);
      }
      for (attempt = 0; attempt < 2000 && !placed; attempt += 1) {
        direction = directions[attempt % directions.length];
        placed = canPlace(grid, word, Math.floor(random() * size), Math.floor(random() * size), direction[0], direction[1], occupied, false);
      }
      if (!placed) { needsSafeLayout = true; return; }
      placements[word] = placed;
      placed.forEach(function (cell, index) { grid[cell.row][cell.col] = word[index]; occupied.push(cell); });
    });

    if (needsSafeLayout) {
      grid.forEach(function (row) { for (var i = 0; i < row.length; i += 1) row[i] = ""; });
      placements = {};
      words.forEach(function (word, index) {
        placements[word] = word.split("").map(function (letter, col) {
          grid[index * 2][col] = letter;
          return { row: index * 2, col: col };
        });
      });
    }
    for (var row = 0; row < size; row += 1) {
      for (var col = 0; col < size; col += 1) {
        if (!grid[row][col]) grid[row][col] = LETTERS[Math.floor(random() * 26)];
      }
    }
    return { grid: grid, placements: placements, size: size, safeLayout: needsSafeLayout };
  }

  /* Revalida trajetos salvos contra a grade regenerada; se não baterem, usa a posição da palavra. */
  function restorePaths(puzzle, foundWords, savedPaths) {
    var paths = {};
    (foundWords || []).forEach(function (word) {
      var cells = savedPaths && savedPaths[word];
      paths[word] = pathMatches(puzzle.grid, cells, word)
        ? cells.map(function (cell) { return { row: cell.row, col: cell.col }; })
        : puzzle.placements[word];
    });
    return paths;
  }

  Byte.wordsearch = {
    SIZE: SIZE, DIRECTIONS: DIRECTIONS, DIRECTION_SETS: DIRECTION_SETS,
    seeded: seeded, cellKey: cellKey, validCell: validCell, lineCells: lineCells,
    pathMatches: pathMatches, findWord: findWord, buildPuzzle: buildPuzzle, restorePaths: restorePaths
  };
  if (typeof module === "object" && module.exports) module.exports = Byte.wordsearch;
})(typeof window !== "undefined" ? window : globalThis);
