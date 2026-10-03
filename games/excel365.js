import { createExcelPhases, cellName } from './excel-data.js';

export const contentVersion = 'excel-1';
const origin = { x: 48, y: 84, w: 86, h: 50 };
const same = (a, b) => a[0] === b[0] && a[1] === b[1];
const clone = value => ({
  cursor: [...value.cursor], crates: value.crates.map(item => ({ ...item })), marks: [...value.marks],
  opened: Boolean(value.opened), observed: Boolean(value.observed)
});
const steps = { left: [-1, 0], right: [1, 0], up: [0, -1], down: [0, 1] };

export function createExcelGame(module, { palette = {} } = {}) {
  const phases = createExcelPhases(module);
  const colors = { ink: '#25334b', primary: '#28665f', surface: '#fdfcf8', border: '#c5cfdd', ...palette };
  let phase = phases[0];
  let board;
  let history = [];
  let destroyed = false;
  let logo = new Image();
  let settle;
  const ready = new Promise(resolve => {
    settle = resolve;
    logo.onload = logo.onerror = () => { settle?.(); settle = null; };
    logo.src = 'assets/images/logos/excel-365.webp';
  });

  function free(point) {
    return Array.isArray(point) && point.length === 2 && point.every(Number.isInteger) && point[0] >= 0 && point[0] < phase.grid.cols && point[1] >= 0 && point[1] < phase.grid.rows && !phase.grid.walls.some(wall => same(wall, point));
  }
  function validate(value) {
    if (!value || !free(value.cursor) || !Array.isArray(value.crates) || value.crates.length !== phase.grid.crates.length || !Array.isArray(value.marks)) return false;
    const occupied = new Set();
    const ids = new Set();
    for (const item of value.crates) {
      const source = phase.grid.crates.find(crate => crate.id === item?.id);
      const position = [item?.x, item?.y];
      if (!source || ids.has(item.id) || item.value !== source.value || !free(position) || same(position, value.cursor) || occupied.has(cellName(position))) return false;
      ids.add(item.id); occupied.add(cellName(position));
    }
    return value.marks.every(mark => phase.objective.targets.some(target => cellName(target) === mark));
  }
  function sync(api) {
    api.player.x = origin.x + board.cursor[0] * origin.w + 4;
    api.player.y = origin.y + board.cursor[1] * origin.h + 6;
    api.setCheckpoint(api.player);
    api.setInteraction({ kind: 'grid', cursor: cellName(board.cursor), canUndo: history.length > 0 });
  }
  function fail(api, message) {
    api.setCheckpoint(api.player);
    api.fail(message + ' Tudo bem, tente de novo; a planilha foi preservada.');
    sync(api);
  }
  function saveStep() { history.push(clone(board)); }
  function complete() {
    const objective = phase.objective;
    if (objective.placements) {
      if (objective.kind === 'sum' && objective.placements[0].value !== objective.operands.reduce((total, value) => total + value, 0)) return false;
      return objective.placements.every(target => board.crates.some(item => item.id === target.id && item.x === target.x && item.y === target.y && item.value === target.value));
    }
    if (objective.kind === 'open' && !board.opened || objective.kind === 'observe' && !board.observed) return false;
    return objective.targets.every(target => board.marks.includes(cellName(target)));
  }
  function summary() {
    const values = board.crates.map(item => String(item.value) + ':' + cellName([item.x, item.y]));
    const marked = board.marks.length ? ' · Marcadas ' + board.marks.join(',') : '';
    const cell = phase.grid.cells.find(item => item.x === board.cursor[0] && item.y === board.cursor[1]);
    return 'Byte ' + cellName(board.cursor) + (cell ? ' (' + cell.value + ')' : '') + (values.length ? ' · Valores ' + values.join(',') : '') + marked + (board.opened ? ' · Excel aberto' : '') + (board.observed ? ' · Grade observada' : '');
  }

  const extension = {
    reset(api, saved) {
      phase = api.phase;
      board = { cursor: [...phase.grid.cursor], crates: phase.grid.crates.map(item => ({ ...item })), marks: [], opened: false, observed: false };
      history = [];
      if (validate(saved)) {
        board = clone(saved);
        if (Array.isArray(saved.history)) history = saved.history.filter(validate).map(clone);
      }
      sync(api);
    },
    action(input, api) {
      if (input === 'undo') {
        if (history.length) { board = history.pop(); sync(api); api.announce('Ação desfeita. ' + summary()); }
        else api.announce('Você está no início desta fase.');
        return true;
      }
      if (steps[input]) {
        const [dx, dy] = steps[input];
        const next = [board.cursor[0] + dx, board.cursor[1] + dy];
        if (!free(next)) { api.announce('Limite da grade. Escolha outra célula.'); return true; }
        const crate = board.crates.find(item => item.x === next[0] && item.y === next[1]);
        if (crate) {
          const beyond = [next[0] + dx, next[1] + dy];
          if (!free(beyond) || board.crates.some(item => item.x === beyond[0] && item.y === beyond[1])) { api.announce('O valor está bloqueado. Desfaça ou tente outra direção.'); return true; }
          saveStep();
          crate.x = beyond[0]; crate.y = beyond[1];
        } else saveStep();
        board.cursor = next;
        sync(api);
        api.announce(summary());
        return true;
      }
      if (input === 'confirm') {
        if (complete()) api.completePhase();
        else fail(api, 'Confira o objetivo: ' + phase.objective.label + '.');
        return true;
      }
      if (input !== 'action') return false;
      if (phase.objective.placements) { api.announce('Empurre o valor até a célula indicada e confirme. Z desfaz.'); return true; }
      const cell = cellName(board.cursor);
      if (!phase.objective.targets.some(target => same(target, board.cursor))) { fail(api, 'A célula ' + cell + ' não é a indicada.'); return true; }
      if (board.marks.includes(cell)) { api.announce('A célula ' + cell + ' já foi conferida.'); return true; }
      saveStep();
      board.marks.push(cell);
      if (phase.objective.kind === 'open') board.opened = true;
      if (phase.objective.kind === 'observe') board.observed = true;
      sync(api);
      api.announce('Muito bem! ' + summary());
      return true;
    },
    render(ctx) {
      if (destroyed || !board) return;
      ctx.fillStyle = colors.surface;
      ctx.fillRect(0, 0, 640, 320);
      if (logo?.complete && logo.naturalWidth) ctx.drawImage(logo, 16, 12, 30, 30);
      ctx.fillStyle = colors.ink;
      ctx.font = 'bold 16px system-ui, sans-serif';
      ctx.textAlign = 'left';
      ctx.fillText(phase.objective.label, 54, 33, 566);
      ctx.font = '14px system-ui, sans-serif';
      ctx.fillText('Células · setas movem · Aplicar/Enter · Z desfaz', 48, 55, 564);
      ctx.textAlign = 'center';
      for (let column = 0; column < phase.grid.cols; column++) ctx.fillText(String.fromCharCode(65 + column), origin.x + column * origin.w + origin.w / 2, 77);
      for (let row = 0; row < phase.grid.rows; row++) {
        ctx.fillText(String(row + 1), 30, origin.y + row * origin.h + 30);
        for (let column = 0; column < phase.grid.cols; column++) {
          const cell = [column, row];
          const x = origin.x + column * origin.w, y = origin.y + row * origin.h;
          const wall = phase.grid.walls.some(item => same(item, cell));
          const target = phase.objective.targets.some(item => same(item, cell));
          const marked = board.marks.includes(cellName(cell));
          ctx.fillStyle = wall ? colors.border : colors.surface;
          ctx.fillRect(x, y, origin.w, origin.h);
          ctx.strokeStyle = target || marked ? colors.primary : colors.border;
          ctx.lineWidth = target || marked ? 3 : 1;
          ctx.strokeRect(x + 1, y + 1, origin.w - 2, origin.h - 2);
          ctx.fillStyle = colors.ink;
          if (wall) ctx.fillText('×', x + origin.w / 2, y + 31);
          else {
            const fixed = phase.grid.cells.find(item => item.x === column && item.y === row);
            const crate = board.crates.find(item => item.x === column && item.y === row);
            if (crate) {
              ctx.strokeStyle = colors.primary; ctx.lineWidth = 2;
              ctx.strokeRect(x + 13, y + 8, origin.w - 26, origin.h - 16);
              ctx.font = 'bold 17px system-ui, sans-serif';
              ctx.fillText(String(crate.value), x + origin.w / 2, y + 31, origin.w - 28);
              ctx.font = '14px system-ui, sans-serif';
            } else if (fixed) ctx.fillText(String(fixed.value), x + 55, y + 30, 56);
            if (marked) ctx.fillText('✓', x + 74, y + 18);
          }
          if (same(board.cursor, cell)) { ctx.strokeStyle = colors.ink; ctx.lineWidth = 2; ctx.strokeRect(x + 5, y + 5, origin.w - 10, origin.h - 10); }
        }
      }
      ctx.textAlign = 'left'; ctx.fillStyle = colors.ink;
      ctx.font = '14px system-ui, sans-serif';
      ctx.fillText(complete() ? 'Objetivo pronto. Confirme com Enter.' : 'Objetivo: contorno duplo. Valores: caixas. Sem limite para desfazer.', 48, 307, 574);
    },
    snapshot() {
      if (!board) return null;
      return { ...clone(board), history: history.map(clone), canUndo: history.length > 0, supportCue: phase.supportCue, gridSummary: summary(), targetSummary: phase.objective.label };
    },
    destroy() {
      destroyed = true;
      if (logo) { logo.onload = logo.onerror = null; logo.src = ''; }
      settle?.(); settle = logo = board = null;
      history = [];
    }
  };
  return { phases, extension, ready, spriteUrl: 'assets/images/characters/byte-mascot.webp' };
}
