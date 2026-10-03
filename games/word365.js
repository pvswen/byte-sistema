import { createWordPhases } from './word-data.js';

export const contentVersion = 'word-1';
const labels = {
  open: ['Fechado', 'Aberto'], focused: ['Página sem foco', 'Página com foco'], cursor: ['Sem cursor', 'Cursor na página'],
  selected: ['Texto sem seleção', 'Texto selecionado'], bold: ['Sem negrito', 'Em negrito'],
  saved: ['Não salvo', 'Salvo'], checked: ['Sem conferir', 'Conferido']
};
function describe(document, fields) {
  return fields.map(field => {
    if (field === 'cursor') return Number.isInteger(document.cursor) && document.cursor >= 0 ? 'Cursor ' + document.cursor : 'Sem cursor';
    if (labels[field]) return labels[field][Number(Boolean(document[field]))];
    if (field === 'fontSize') return 'Fonte ' + document[field];
    if (field === 'color') return 'Cor ' + ({ '#075985': 'azul', '#166534': 'verde', '#6b21a8': 'roxa', '#334155': 'escura' }[document[field]] || document[field]);
    return String(document[field] || (field === 'text' ? 'Página vazia' : 'Sem nome'));
  }).join(' · ');
}

export function createWordGame(module, { palette = {} } = {}) {
  const phases = createWordPhases(module);
  const colors = { ink: '#25334b', primary: '#28665f', surface: '#fdfcf8', border: '#c5cfdd', ...palette };
  let collected = new Set();
  let document = {};
  let phase = phases[0];
  let destroyed = false;
  const images = new Map();
  const pending = new Set();
  const ready = Promise.all([...new Set(phases.flatMap(item => item.collectibles.map(tool => tool.spritePath)).filter(Boolean))].map(path => new Promise(resolve => {
    const image = new Image();
    const finish = () => { pending.delete(finish); resolve(); };
    pending.add(finish);
    image.onload = finish;
    image.onerror = finish;
    image.src = path;
    images.set(path, image);
  })));
  const matches = expected => Object.entries(expected).every(([key, value]) => document[key] === value);

  function drawDocument(ctx, x, title, value) {
    ctx.fillStyle = colors.surface;
    ctx.strokeStyle = colors.border;
    ctx.fillRect(x, 32, 270, 176);
    ctx.strokeRect(x, 32, 270, 176);
    ctx.fillStyle = colors.ink;
    ctx.font = 'bold 18px system-ui, sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText(title, x + 12, 57);
    ctx.font = '14px system-ui, sans-serif';
    if (value.open === false) ctx.fillText('Documento fechado', x + 12, 93);
    else {
      const size = Math.max(16, Math.min(30, Number(value.fontSize) || 22));
      ctx.font = (value.bold ? 'bold ' : '') + size + 'px system-ui, sans-serif';
      ctx.fillStyle = value.color || colors.ink;
      ctx.fillText(value.text || 'Página vazia', x + 12, 98, 240);
      ctx.fillStyle = colors.ink;
      if (Number.isInteger(value.cursor) && value.cursor >= 0 && phase.previewFields.includes('cursor')) ctx.fillRect(x + 12 + Math.min(238, ctx.measureText(String(value.text || '').slice(0, value.cursor)).width), 77, 2, 26);
      if (value.selected) { ctx.strokeStyle = colors.primary; ctx.strokeRect(x + 8, 70, 250, 35); }
    }
    ctx.fillStyle = colors.ink;
    ctx.font = '14px system-ui, sans-serif';
    phase.previewFields.forEach((field, index) => ctx.fillText(describe(value, [field]), x + 12, 146 + index * 20, 245));
  }

  const extension = {
    reset(api, saved) {
      phase = api.phase;
      const correct = phase.collectibles.filter(item => item.correct);
      const requested = new Set(Array.isArray(saved?.collected) ? saved.collected : []);
      collected = new Set();
      document = { ...phase.documentInitial };
      for (const item of correct) if (requested.has(item.id) && matches(item.requires || {})) { collected.add(item.id); Object.assign(document, item.effect); }
      api.setInteraction(null);
    },
    action(input, api) {
      if (input === 'confirm') {
        if (!api.intersects(api.player, phase.goal)) {
          api.announce('Vá até Conferir para comparar o documento com o alvo.');
        } else if (phase.collectibles.filter(item => item.correct).every(item => collected.has(item.id)) && matches(phase.documentTarget)) {
          api.completePhase();
        } else api.fail('Tudo bem, tente de novo. Recolha as ferramentas do tema para completar o documento.');
        return true;
      }
      if (input !== 'action') return false;
      const item = phase.collectibles.find(tool => !collected.has(tool.id) && api.intersects(api.player, tool));
      if (!item) { api.announce('Use Coletar ou Espaço junto de uma ferramenta.'); return true; }
      if (!item.correct || !matches(item.requires || {})) {
        const next = phase.collectibles.find(tool => tool.correct && !collected.has(tool.id) && matches(tool.requires || {}));
        api.fail('Tudo bem, tente de novo. ' + (next ? 'Primeiro, use ' + next.label + '.' : 'Confira as ferramentas do documento-alvo.'));
        return true;
      }
      collected.add(item.id);
      Object.assign(document, item.effect);
      api.setCheckpoint({ x: api.player.x, y: 288 });
      api.announce('Muito bem! ' + item.label + '. O documento foi atualizado.');
      return true;
    },
    render(ctx, api) {
      if (destroyed) return;
      ctx.save();
      const camera = api.getState().camera;
      drawDocument(ctx, camera.x + 24, 'Documento-alvo', phase.documentTarget);
      drawDocument(ctx, camera.x + 314, 'Seu documento', document);
      ctx.textAlign = 'center';
      ctx.font = '16px system-ui, sans-serif';
      for (const item of phase.collectibles) {
        if (collected.has(item.id)) continue;
        ctx.fillStyle = colors.surface;
        ctx.strokeStyle = colors.border;
        ctx.fillRect(item.x - 4, item.y - 4, item.w + 8, item.h + 8);
        ctx.strokeRect(item.x - 4, item.y - 4, item.w + 8, item.h + 8);
        const image = images.get(item.spritePath);
        if (image?.complete && image.naturalWidth) ctx.drawImage(image, item.x + 4, item.y + 4, item.w - 8, item.h - 8);
        else { ctx.fillStyle = colors.primary; ctx.fillRect(item.x + 8, item.y + 8, 24, 24); }
        ctx.fillStyle = colors.ink;
        ctx.fillText(item.label, item.x + item.w / 2, item.y - 14, 150);
      }
      ctx.restore();
    },
    snapshot() {
      return { collected: [...collected], document: { ...document }, supportCue: phase.supportCue, documentSummary: describe(document, phase.previewFields), targetSummary: describe(phase.documentTarget, phase.previewFields) };
    },
    destroy() {
      destroyed = true;
      for (const image of images.values()) { image.onload = null; image.onerror = null; image.src = ''; }
      for (const finish of pending) finish();
      images.clear();
      pending.clear();
      collected.clear();
      document = {};
    }
  };
  return { phases, extension, ready, spriteUrl: 'assets/images/characters/byte-mascot.webp' };
}
