import { createWindowsPhases } from './windows-data.js';

export const contentVersion = 'windows-1';

export function createWindowsGame(module, { palette = {} } = {}) {
  const phases = createWindowsPhases(module);
  const colors = { ink: '#25334b', primary: '#28665f', surface: '#fdfcf8', success: '#dfebe2', ...palette };
  let collected = new Set();
  let selected = 0;
  let questionReady = false;
  let destroyed = false;
  const images = new Map();
  const pending = new Set();
  const ready = Promise.all([...new Set(phases.flatMap(phase => phase.collectibles.map(item => item.spritePath)).filter(Boolean))].map(path => new Promise(resolve => {
    const image = new Image();
    const finish = () => { pending.delete(finish); resolve(); };
    pending.add(finish);
    image.onload = finish;
    image.onerror = finish;
    image.src = path;
    images.set(path, image);
  })));

  function question(api) {
    const { prompt, options } = api.phase.question;
    return { kind: 'question', prompt, options: options.slice(), selected };
  }

  function closeQuestion(api) {
    questionReady = false;
    api.setInteraction(null);
  }

  const extension = {
    reset(api, saved) {
      const valid = api.phase.collectibles.map(item => item.id);
      collected = new Set(Array.isArray(saved?.collected) ? saved.collected.filter(id => valid.includes(id)) : []);
      selected = Number.isInteger(saved?.selected) ? Math.max(0, Math.min(3, saved.selected)) : 0;
      questionReady = Boolean(saved?.questionReady) && collected.size === valid.length;
      api.setInteraction(questionReady ? question(api) : null);
    },
    update(api) {
      if (destroyed || questionReady) return;
      for (const item of api.phase.collectibles) {
        if (collected.has(item.id) || !api.intersects(api.player, item)) continue;
        collected.add(item.id);
        const remaining = api.phase.collectibles.length - collected.size;
        api.announce('Muito bem! Você encontrou ' + item.label + '. ' + (remaining ? 'Faltam ' + remaining + ' itens.' : 'Vá ao checkpoint e confirme.'));
      }
      const checkpoint = api.phase.checkpoint;
      if (collected.size === api.phase.collectibles.length && api.player.x >= checkpoint.x && api.getState().checkpoint.x !== checkpoint.x) {
        api.setCheckpoint(checkpoint);
        api.announce('Checkpoint salvo. Confirme no portal para responder.');
      }
    },
    action(input, api) {
      if (questionReady) {
        if (['left', 'up', 'right', 'down'].includes(input)) {
          selected = (selected + (input === 'left' || input === 'up' ? 3 : 1)) % 4;
          api.setInteraction(question(api));
          return true;
        }
        if (input === 'action') return true;
        const answer = typeof input === 'string' && /^answer:[0-3]$/.test(input) ? Number(input.slice(-1)) : input === 'confirm' ? selected : -1;
        if (answer < 0) return true;
        selected = answer;
        if (answer === api.phase.question.answer) {
          questionReady = false;
          api.completePhase();
        } else {
          closeQuestion(api);
          api.fail('Tudo bem, tente de novo. ' + api.phase.question.explanation);
        }
        return true;
      }
      if (input !== 'confirm') return input.startsWith('answer:');
      if (!api.intersects(api.player, api.phase.goal)) {
        api.fail('Tudo bem, tente de novo. Leve Byte ao checkpoint antes de confirmar.');
      } else if (collected.size !== api.phase.collectibles.length) {
        api.fail('Tudo bem, tente de novo. Procure os itens que ainda faltam antes do checkpoint.');
      } else {
        api.setCheckpoint(api.phase.checkpoint);
        questionReady = true;
        selected = 0;
        api.setInteraction(question(api));
        api.announce(api.phase.question.prompt);
      }
      return true;
    },
    render(ctx, api) {
      const phase = api.phase;
      ctx.save();
      ctx.fillStyle = colors.primary;
      ctx.globalAlpha = 0.12;
      ctx.fillRect(0, phase.height - 20, phase.width, 20);
      ctx.globalAlpha = 1;
      ctx.fillStyle = colors.ink;
      ctx.font = '16px system-ui, sans-serif';
      ctx.textAlign = 'center';
      for (const item of phase.collectibles) {
        if (collected.has(item.id)) continue;
        const image = images.get(item.spritePath);
        ctx.fillStyle = colors.surface;
        ctx.fillRect(item.x - 4, item.y - 4, item.w + 8, item.h + 8);
        if (image?.complete && image.naturalWidth) ctx.drawImage(image, item.x, item.y, item.w, item.h);
        else { ctx.fillStyle = colors.primary; ctx.fillRect(item.x + 4, item.y + 4, item.w - 8, item.h - 8); }
        ctx.fillStyle = colors.ink;
        ctx.fillText(item.label, item.x + item.w / 2, item.y - 10, 170);
      }
      ctx.restore();
    },
    snapshot() { return { collected: [...collected], questionReady, selected }; },
    destroy() {
      destroyed = true;
      for (const image of images.values()) { image.onload = null; image.onerror = null; image.src = ''; }
      for (const finish of pending) finish();
      images.clear();
      pending.clear();
      collected.clear();
    }
  };

  return { phases, extension, ready, spriteUrl: 'assets/images/characters/byte-mascot.webp' };
}
