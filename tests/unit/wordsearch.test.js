"use strict";

const assert = require("assert");
const { load, content, run } = require("../helpers/load");

const Byte = load();
const ws = Byte.wordsearch;
const catalog = Byte.catalog.build(content());
const key = (cell) => cell.row + "-" + cell.col;

/* Referência: o algoritmo da versão anterior (app.js), para provar que as grades continuam iguais. */
function legacyPuzzle(words, round, moduleIndex, areaKey) {
  const D = [[-1, -1], [-1, 0], [-1, 1], [0, -1], [0, 1], [1, -1], [1, 0], [1, 1]];
  const random = ws.seeded(round + moduleIndex * 17 + areaKey.length);
  const grid = Array.from({ length: 10 }, () => Array(10).fill(""));
  const placements = {};
  const occupied = [];
  let safe = false;
  function canPlace(word, row, col, dr, dc, spacing) {
    const er = row + dr * (word.length - 1), ec = col + dc * (word.length - 1);
    if (er < 0 || er >= 10 || ec < 0 || ec >= 10) return null;
    const cells = [];
    for (let i = 0; i < word.length; i += 1) {
      const cell = { row: row + dr * i, col: col + dc * i };
      if (grid[cell.row][cell.col] && grid[cell.row][cell.col] !== word[i]) return null;
      cells.push(cell);
    }
    if (spacing) for (const cell of cells) for (const other of occupied) {
      const distance = Math.max(Math.abs(cell.row - other.row), Math.abs(cell.col - other.col));
      if (key(cell) !== key(other) && distance === 1 && !cells.some((c) => key(c) === key(other))) return null;
    }
    return cells;
  }
  words.forEach((word, wordIndex) => {
    let placed = null;
    const preferred = D[(round + wordIndex + moduleIndex) % 8];
    const order = [preferred].concat(D.filter((d) => d !== preferred));
    for (let a = 0; a < 7000 && !placed; a += 1) { const d = order[a % 8]; placed = canPlace(word, Math.floor(random() * 10), Math.floor(random() * 10), d[0], d[1], true); }
    for (let a = 0; a < 2000 && !placed; a += 1) { const d = D[a % 8]; placed = canPlace(word, Math.floor(random() * 10), Math.floor(random() * 10), d[0], d[1], false); }
    if (!placed) { safe = true; return; }
    placements[word] = placed;
    placed.forEach((cell, i) => { grid[cell.row][cell.col] = word[i]; occupied.push(cell); });
  });
  if (safe) {
    grid.forEach((row) => row.fill(""));
    words.forEach((word, index) => { placements[word] = Array.from(word, (letter, col) => { grid[index * 2][col] = letter; return { row: index * 2, col }; }); });
  }
  for (let r = 0; r < 10; r += 1) for (let c = 0; c < 10; c += 1) if (!grid[r][c]) grid[r][c] = "ABCDEFGHIJKLMNOPQRSTUVWXYZ"[Math.floor(random() * 26)];
  return { grid, placements };
}

function directionOf(cells) {
  return [Math.sign(cells[1].row - cells[0].row), Math.sign(cells[1].col - cells[0].col)];
}

run("caça-palavras", {
  "393 grades (131 módulos × 3 rodadas) × 3 perfis com todas as palavras em direções válidas": () => {
    let grids = 0;
    for (const [setName, allowed] of Object.entries(ws.DIRECTION_SETS)) {
      for (const module of catalog.modules) {
        for (let round = 0; round < 3; round += 1) {
          const puzzle = ws.buildPuzzle({ words: module.words, round, moduleIndex: module.index, areaKey: module.area, directions: setName });
          grids += 1;
          assert.strictEqual(puzzle.grid.length, 10);
          puzzle.grid.forEach((row) => { assert.strictEqual(row.length, 10); row.forEach((letter) => assert.match(letter, /^[A-Z]$/)); });
          for (const word of module.words) {
            const cells = puzzle.placements[word];
            assert.ok(cells && cells.length === word.length, module.id + " " + word);
            assert.ok(ws.pathMatches(puzzle.grid, cells, word), module.id + " " + word);
            const dir = directionOf(cells);
            assert.ok(allowed.some((d) => d[0] === dir[0] && d[1] === dir[1]), setName + " " + module.id + " " + word + " " + dir);
          }
        }
      }
    }
    assert.strictEqual(grids, 393 * 3);
  },
  "perfil autonomia gera exatamente as mesmas grades da versão anterior": () => {
    for (const module of catalog.modules) {
      for (let round = 0; round < 3; round += 1) {
        const current = ws.buildPuzzle({ words: module.words, round, moduleIndex: module.index, areaKey: module.area, directions: "all" });
        const legacy = legacyPuzzle(module.words, round, module.index, module.area);
        assert.deepStrictEqual(current.grid, legacy.grid, module.id + " rodada " + round);
        assert.deepStrictEqual(current.placements, legacy.placements);
      }
    }
  },
  "geração determinística": () => {
    const module = catalog.byId["excel-12"];
    const a = ws.buildPuzzle({ words: module.words, round: 2, moduleIndex: module.index, areaKey: module.area });
    const b = ws.buildPuzzle({ words: module.words, round: 2, moduleIndex: module.index, areaKey: module.area });
    assert.deepStrictEqual(a, b);
  },
  "lineCells: linhas, colunas e diagonais; fora de linha reta devolve vazio": () => {
    assert.deepStrictEqual(ws.lineCells({ row: 0, col: 0 }, { row: 0, col: 3 }).map(key), ["0-0", "0-1", "0-2", "0-3"]);
    assert.deepStrictEqual(ws.lineCells({ row: 3, col: 3 }, { row: 1, col: 1 }).map(key), ["3-3", "2-2", "1-1"]);
    assert.deepStrictEqual(ws.lineCells({ row: 0, col: 0 }, { row: 1, col: 2 }), []);
  },
  "pathMatches valida os dois sentidos e rejeita trajetos quebrados": () => {
    const puzzle = ws.buildPuzzle({ words: ["MOUSE", "TECLADO"], round: 0, moduleIndex: 1, areaKey: "computer" });
    const cells = puzzle.placements.MOUSE;
    assert.ok(ws.pathMatches(puzzle.grid, cells, "MOUSE"));
    assert.ok(ws.pathMatches(puzzle.grid, cells.slice().reverse(), "MOUSE"));
    assert.ok(!ws.pathMatches(puzzle.grid, cells.slice(0, 4), "MOUSE"));
    assert.ok(!ws.pathMatches(puzzle.grid, [cells[0], cells[2], cells[1], cells[3], cells[4]], "MOUSE"));
    assert.ok(!ws.pathMatches(puzzle.grid, [{ row: -1, col: 0 }], "MOUSE"));
    assert.strictEqual(ws.findWord(puzzle.grid, cells, ["TECLADO", "MOUSE"]), "MOUSE");
  },
  "trajetos salvos são revalidados contra a grade regenerada": () => {
    const module = catalog.byId["computer-0"];
    const puzzle = ws.buildPuzzle({ words: module.words, round: 0, moduleIndex: 0, areaKey: "computer" });
    const word = module.words[0];
    const reversed = puzzle.placements[word].slice().reverse();
    const restored = ws.restorePaths(puzzle, [word, module.words[1]], { [word]: reversed, [module.words[1]]: [{ row: 0, col: 0 }, { row: 9, col: 9 }] });
    assert.deepStrictEqual(restored[word], reversed, "trajeto válido é mantido");
    assert.deepStrictEqual(restored[module.words[1]], puzzle.placements[module.words[1]], "trajeto inválido volta para a posição da palavra");
  }
});
