const STEP = 1 / 60;
const SIZE = 32;
const clamp = (value, min, max) => Math.max(min, Math.min(max, value));
const finite = (value, fallback) => Number.isFinite(value) ? value : fallback;
const intersects = (a, b) => a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
const arrows = ['left', 'right', 'up', 'down'];
const keyInputs = {
  ArrowLeft: 'left', KeyA: 'left', ArrowRight: 'right', KeyD: 'right',
  ArrowUp: 'up', KeyW: 'up', ArrowDown: 'down', KeyS: 'down', Space: 'action', Enter: 'confirm'
};

export function createEngine(options) {
  let hooks = { ...options };
  let canvas = hooks.canvas;
  let controls = hooks.controls;
  let ctx = canvas?.getContext('2d');
  if (!ctx) throw new TypeError('É preciso um Canvas 2D.');
  let plugin = hooks.extension;
  const calm = Boolean(hooks.calm);
  const colors = { bg: '#f7f9fc', surface: '#fff', ink: '#25334b', primary: '#365cad', success: '#3d7f5c', border: '#c5cfdd', ...hooks.palette };
  let phases = (hooks.phases || []).map((data, index) => {
    const width = clamp(finite(data.width, 640), 64, 20000);
    const height = clamp(finite(data.height, 320), 64, 20000);
    const box = (item, fallback = {}) => ({
      x: clamp(finite(item?.x, fallback.x || 0), 0, width - 1),
      y: clamp(finite(item?.y, fallback.y || 0), 0, height - 1),
      w: clamp(finite(item?.w, fallback.w || SIZE), 1, width),
      h: clamp(finite(item?.h, fallback.h || SIZE), 1, height)
    });
    return {
      data, id: String(data.id || `phase-${index}`), title: String(data.title || 'Preparação'),
      instruction: String(data.instruction || 'Mova Byte até o alvo. Confirme.'), width, height,
      start: { x: clamp(finite(data.start?.x, 40), 0, width - SIZE), y: clamp(finite(data.start?.y, 140), 0, height - SIZE) },
      goal: box(data.goal, { x: width - 90, y: height / 2 - 40, w: 64, h: 80 }),
      obstacles: (data.obstacles || []).map(item => box(item)),
      mode: data.mode === 'platform' ? 'platform' : 'free', speed: clamp(finite(data.speed, 180), 40, 400)
    };
  });
  if (!phases.length) throw new TypeError('É preciso uma fase.');
  let index = clamp(Math.floor(finite(hooks.saved?.phaseIndex, 0)), 0, phases.length - 1);
  let attempts = clamp(Math.floor(finite(hooks.saved?.attempts, 0)), 0, 10000);
  let phase = phases[index];
  const point = (value, fallback) => ({
    x: clamp(finite(value?.x, fallback.x), 0, phase.width - SIZE),
    y: clamp(finite(value?.y, fallback.y), 0, phase.height - SIZE)
  });
  let anchor = point(hooks.saved?.checkpoint, phase.start);
  let player = { ...point(hooks.saved?.player, anchor), w: SIZE, h: SIZE };
  const collides = position => phase.obstacles.some(box => intersects({ ...position, w: SIZE, h: SIZE }, box));
  if (collides(anchor)) anchor = { ...phase.start };
  if (collides(player)) player = { ...anchor, w: SIZE, h: SIZE };
  let status = 'ready';
  let camera = { x: 0, y: 0 };
  let dialog = null;
  let vy = 0;
  let grounded = false;
  let raf = null;
  let last = null;
  let acc = 0;
  let view = { width: 640, height: 320, dpr: 1 };
  let observer, sprite, settle;
  let hasSprite = false;
  const off = [];
  const keyboard = new Set();
  const pointers = new Map();
  const moved = new Set();
  const pulses = new Map();
  const api = {
    get phase() { return phase?.data; }, get player() { return player; },
    getState: () => snapshot(false), intersects, announce, fail, completePhase: advance, setInteraction,
    setCheckpoint(value = player) { anchor = point(value, phase.start); progress(); }
  };

  function snapshot(extra = true) {
    return {
      status, phaseIndex: index, phaseCount: phases.length, phaseId: phase?.id, phaseTitle: phase?.title,
      instruction: phase?.instruction, attempts, canSkip: attempts >= 3, grounded, vy,
      player: { ...player }, camera: { ...camera }, checkpoint: { ...anchor },
      interaction: dialog, extra: extra ? plugin?.snapshot?.() || null : null,
      activeLoop: raf !== null, listenerCount: off.length
    };
  }
  function announce(message) { hooks?.onEvent?.(message); }
  function progress() { hooks?.onProgress?.(snapshot()); }
  function blocked() { return Boolean(hooks?.isInputBlocked?.()); }
  function clearInput() { keyboard.clear(); pointers.clear(); moved.clear(); pulses.clear(); }
  function listen(target, type, handler) {
    if (!target?.addEventListener) return;
    target.addEventListener(type, handler);
    off.push(() => target.removeEventListener(type, handler));
  }
  function stopLoop() {
    if (raf !== null) cancelAnimationFrame(raf);
    raf = null;
    last = null;
    acc = 0;
  }
  function queueFrame() {
    if (status === 'running' && !dialog && raf === null) raf = requestAnimationFrame(frame);
  }
  function setInteraction(value) {
    if (status === 'destroyed') return;
    dialog = value || null;
    clearInput();
    stopLoop();
    render();
    queueFrame();
    progress();
  }
  function setView() {
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    view.width = Math.max(1, rect.width || canvas.parentElement?.clientWidth || 640);
    view.height = Math.max(1, rect.height || canvas.parentElement?.clientHeight || 320);
    view.dpr = clamp(window.devicePixelRatio || 1, 1, 2);
    canvas.width = Math.round(view.width * view.dpr);
    canvas.height = Math.round(view.height * view.dpr);
    render();
  }
  function fill(box, color) {
    ctx.fillStyle = color;
    ctx.fillRect(box.x, box.y, box.w, box.h);
  }
  function render() {
    if (!ctx || !phase) return;
    const scale = Math.min(view.width / Math.min(phase.width, 640), view.height / Math.min(phase.height, 320));
    const width = Math.min(phase.width, view.width / scale);
    const height = Math.min(phase.height, view.height / scale);
    camera.x = clamp(player.x + SIZE / 2 - width / 2, 0, Math.max(0, phase.width - width));
    camera.y = clamp(player.y + SIZE / 2 - height / 2, 0, Math.max(0, phase.height - height));
    ctx.setTransform(view.dpr, 0, 0, view.dpr, 0, 0);
    fill({ x: 0, y: 0, w: view.width, h: view.height }, colors.bg);
    ctx.save();
    ctx.translate((view.width - width * scale) / 2, (view.height - height * scale) / 2);
    ctx.scale(scale, scale);
    ctx.translate(-camera.x, -camera.y);
    fill({ x: 0, y: 0, w: phase.width, h: phase.height }, colors.surface);
    ctx.lineWidth = 2;
    for (const box of phase.obstacles) fill(box, colors.border);
    ctx.globalAlpha = 0.15;
    fill(phase.goal, colors.success);
    ctx.globalAlpha = 1;
    ctx.strokeStyle = colors.success;
    ctx.strokeRect(phase.goal.x, phase.goal.y, phase.goal.w, phase.goal.h);
    ctx.fillStyle = colors.ink;
    ctx.font = 'bold 14px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(phase.data.goalLabel || 'ALVO', phase.goal.x + phase.goal.w / 2, Math.max(20, phase.goal.y - 10));
    ctx.save();
    plugin?.render?.(ctx, api);
    ctx.restore();
    if (hasSprite && sprite) ctx.drawImage(sprite, player.x, player.y, player.w, player.h);
    else fill(player, colors.primary);
    ctx.restore();
  }
  function move(dx, dy) {
    player.x = clamp(player.x + dx, 0, phase.width - SIZE);
    for (const box of phase.obstacles) {
      if (intersects(player, box)) player.x = dx > 0 ? box.x - SIZE : dx < 0 ? box.x + box.w : player.x;
    }
    player.y = clamp(player.y + dy, 0, phase.height - SIZE);
    grounded = player.y + SIZE >= phase.height;
    for (const box of phase.obstacles) {
      if (!intersects(player, box)) continue;
      if (dy > 0) { player.y = box.y - SIZE; grounded = true; }
      else if (dy < 0) player.y = box.y + box.h;
      vy = 0;
    }
    if (grounded) vy = 0;
    player.x = clamp(player.x, 0, phase.width - SIZE);
    player.y = clamp(player.y, 0, phase.height - SIZE);
  }
  function simulate() {
    if (blocked()) { clearInput(); return; }
    const held = input => keyboard.has(input) || [...pointers.values()].includes(input) || (pulses.get(input) || 0) > 0;
    for (const input of pointers.values()) moved.add(input);
    let dx = Number(held('right')) - Number(held('left'));
    let dy = Number(held('down')) - Number(held('up'));
    const speed = phase.speed * (calm ? 0.65 : 1);
    if (phase.mode === 'platform') {
      vy = Math.min(520, vy + 1000 * STEP);
      move(dx * speed * STEP, vy * STEP);
    } else {
      if (dx && dy) { dx /= Math.SQRT2; dy /= Math.SQRT2; }
      move(dx * speed * STEP, dy * speed * STEP);
    }
    for (const [input, remaining] of pulses) {
      if (remaining <= STEP) pulses.delete(input);
      else pulses.set(input, remaining - STEP);
    }
    plugin?.update?.(api);
  }
  function frame(time) {
    raf = null;
    if (status !== 'running' || dialog) return;
    if (last !== null) acc += Math.min((time - last) / 1000, 0.1);
    last = time;
    while (acc >= STEP && status === 'running' && !dialog) { acc -= STEP; simulate(); }
    render();
    progress();
    queueFrame();
  }
  function onGround() {
    return player.y + SIZE >= phase.height || phase.obstacles.some(box => intersects({ ...player, y: player.y + 0.1 }, box));
  }
  function resetPosition() {
    player = { ...anchor, w: SIZE, h: SIZE };
    vy = 0;
    grounded = onGround();
    clearInput();
  }
  function advance(skipped = false) {
    dialog = null;
    clearInput();
    if (index === phases.length - 1) {
      status = 'complete';
      stopLoop();
      render();
      announce(skipped ? 'Fase pulada. Você pode continuar.' : 'Muito bem! Objetivo alcançado. Você pode continuar.');
      progress();
      hooks?.onComplete?.(snapshot());
      return;
    }
    phase = phases[++index];
    attempts = 0;
    anchor = { ...phase.start };
    resetPosition();
    plugin?.reset?.(api);
    render();
    queueFrame();
    announce((skipped ? 'Fase pulada. ' : 'Muito bem! Fase concluída. ') + phase.instruction);
    progress();
  }
  function fail(message) {
    attempts++;
    dialog = null;
    resetPosition();
    render();
    queueFrame();
    announce(message || (attempts >= 3 ? 'Vamos com calma. Você pode pular esta fase.' : 'Vamos tentar a partir do checkpoint.'));
    progress();
  }
  function act(input) {
    if (status !== 'running' || blocked()) return;
    if (plugin?.action?.(input, api) === true || dialog || status !== 'running') return;
    if (input === 'action' && phase.mode === 'platform') {
      if (grounded) { vy = -360; grounded = false; }
      return;
    }
    if (!['action', 'confirm'].includes(input)) return;
    if (!plugin?.action && intersects(player, phase.goal)) advance();
    else fail();
  }
  function onKeyDown(event) {
    if (event.defaultPrevented || status === 'destroyed' || event.target?.closest?.('input, textarea, select, [contenteditable="true"]')) return;
    if (event.code === 'Escape' || event.code === 'KeyP') {
      if (event.repeat || blocked()) return;
      event.preventDefault();
      togglePause();
      return;
    }
    const input = keyInputs[event.code];
    if (!input || status !== 'running' || blocked()) return;
    if (!arrows.includes(input) && event.target?.closest?.('button, [data-game-answer]')) return;
    event.preventDefault();
    if (dialog || !arrows.includes(input)) { if (!event.repeat) act(input); }
    else keyboard.add(input);
  }
  function onKeyUp(event) {
    if (keyboard.delete(keyInputs[event.code])) progress();
  }
  function controlInput(event) { return event.target?.closest?.('[data-game-input]')?.dataset.gameInput; }
  function onPointerDown(event) {
    const input = controlInput(event);
    if (!arrows.includes(input) || status !== 'running' || blocked() || dialog) return;
    pointers.set(event.pointerId, input);
    moved.delete(input);
    try { event.target.setPointerCapture?.(event.pointerId); } catch {}
  }
  function onPointerUp(event) {
    if (pointers.delete(event.pointerId)) progress();
  }
  function onControlClick(event) {
    const input = controlInput(event);
    if (!input || status !== 'running' || blocked()) return;
    if (dialog || !arrows.includes(input)) act(input);
    else if (!event.detail || !moved.has(input)) pulses.set(input, 0.12);
  }
  function start() {
    if (status === 'paused') return resume();
    if (status !== 'ready') return;
    status = document.hidden ? 'paused' : 'running';
    queueFrame();
    announce(phase.instruction);
    progress();
  }
  function pause() {
    if (status !== 'running') return;
    status = 'paused';
    clearInput();
    stopLoop();
    render();
    announce('Jogo pausado. Retome quando quiser.');
    progress();
  }
  function resume() {
    if (status !== 'paused' || blocked() || document.hidden) return;
    status = 'running';
    clearInput();
    queueFrame();
    announce('Jogo retomado. ' + phase.instruction);
    progress();
  }
  function togglePause() { if (status === 'running') pause(); else if (status === 'paused') resume(); }
  function restart() {
    if (status === 'destroyed' || status === 'complete' || blocked()) return;
    dialog = null;
    attempts = 0;
    anchor = { ...phase.start };
    resetPosition();
    plugin?.reset?.(api);
    render();
    queueFrame();
    announce('Fase reiniciada. ' + phase.instruction);
    progress();
  }
  function skip() {
    if (['running', 'paused'].includes(status) && attempts >= 3 && !blocked()) advance(true);
  }
  function destroy() {
    if (status === 'destroyed') return;
    status = 'destroyed';
    stopLoop();
    clearInput();
    for (const remove of off.splice(0)) remove();
    observer?.disconnect();
    plugin?.destroy?.();
    if (sprite) { sprite.onload = sprite.onerror = null; sprite.src = ''; }
    settle?.();
    hooks = controls = canvas = ctx = phase = observer = sprite = settle = plugin = dialog = null;
    hasSprite = false;
    phases = [];
  }

  listen(window, 'keydown', onKeyDown);
  listen(window, 'keyup', onKeyUp);
  listen(window, 'pointerup', onPointerUp);
  listen(window, 'pointercancel', onPointerUp);
  listen(window, 'blur', () => { clearInput(); progress(); });
  listen(document, 'visibilitychange', () => { if (document.hidden) pause(); });
  listen(controls, 'pointerdown', onPointerDown);
  listen(controls, 'click', onControlClick);
  listen(window, 'resize', setView);
  if (typeof ResizeObserver !== 'undefined') { observer = new ResizeObserver(setView); observer.observe(canvas); }
  const ready = new Promise(resolve => {
    if (!hooks.spriteUrl) return resolve();
    settle = resolve;
    sprite = new Image();
    sprite.onload = () => {
      if (status === 'destroyed') return;
      hasSprite = true;
      render();
      settle?.();
      settle = null;
    };
    sprite.onerror = () => { settle?.(); settle = null; };
    sprite.src = hooks.spriteUrl;
  });
  grounded = onGround();
  plugin?.reset?.(api, hooks.saved?.extra);
  setView();
  return { ready, start, pause, resume, togglePause, restart, skip, destroy, interact: act, getSnapshot: snapshot };
}
