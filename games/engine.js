// Canvas engine; objectives are phase data.
const STEP = 1 / 60;
const SIZE = 32;
const clamp = (value, min, max) => Math.max(min, Math.min(max, value));
const finite = (value, fallback) => Number.isFinite(value) ? value : fallback;
const intersects = (a, b) => a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
const keyInputs = {
  ArrowLeft: 'left', KeyA: 'left', ArrowRight: 'right', KeyD: 'right',
  ArrowUp: 'up', KeyW: 'up', ArrowDown: 'down', KeyS: 'down',
  Space: 'action', Enter: 'confirm'
};

export function createEngine(options) {
  let canvas = options.canvas;
  let controls = options.controls;
  let ctx = canvas?.getContext('2d');
  if (!ctx) throw new TypeError('O jogo precisa de um Canvas 2D.');
  let callbacks = {
    onEvent: options.onEvent, onProgress: options.onProgress,
    onComplete: options.onComplete, isInputBlocked: options.isInputBlocked
  };
  const calm = Boolean(options.calm);
  const colors = { bg: '#f7f9fc', surface: '#ffffff', ink: '#25334b', primary: '#365cad', success: '#3d7f5c', border: '#c5cfdd', ...options.palette };
  let phases = (options.phases || []).map((phase, index) => {
    const width = clamp(finite(phase.width, 640), SIZE * 2, 20000);
    const height = clamp(finite(phase.height, 320), SIZE * 2, 20000);
    const box = (item, fallback = {}) => ({
      x: clamp(finite(item?.x, fallback.x || 0), 0, width - 1),
      y: clamp(finite(item?.y, fallback.y || 0), 0, height - 1),
      w: clamp(finite(item?.w, fallback.w || SIZE), 1, width),
      h: clamp(finite(item?.h, fallback.h || SIZE), 1, height)
    });
    return {
      id: String(phase.id || `phase-${index}`), title: String(phase.title || 'Preparação'),
      instruction: String(phase.instruction || 'Mova Byte até o alvo. Confirme.'), width, height,
      start: { x: clamp(finite(phase.start?.x, 40), 0, width - SIZE), y: clamp(finite(phase.start?.y, 140), 0, height - SIZE) },
      goal: box(phase.goal, { x: width - 90, y: height / 2 - 40, w: 64, h: 80 }),
      obstacles: (phase.obstacles || []).map(item => box(item)),
      mode: phase.mode === 'platform' ? 'platform' : 'free', speed: clamp(finite(phase.speed, 180), 40, 400)
    };
  });
  if (!phases.length) throw new TypeError('O jogo precisa de pelo menos uma fase.');
  let phaseIndex = clamp(Math.floor(finite(options.saved?.phaseIndex, 0)), 0, phases.length - 1);
  let attempts = clamp(Math.floor(finite(options.saved?.attempts, 0)), 0, 10000);
  let phase = phases[phaseIndex];
  const point = (value, fallback) => ({
    x: clamp(finite(value?.x, fallback.x), 0, phase.width - SIZE),
    y: clamp(finite(value?.y, fallback.y), 0, phase.height - SIZE)
  });
  let checkpoint = point(options.saved?.checkpoint, phase.start);
  let player = { ...point(options.saved?.player, checkpoint), w: SIZE, h: SIZE };
  if (phase.obstacles.some(box => intersects(player, box))) player = { ...phase.start, w: SIZE, h: SIZE };
  if (phase.obstacles.some(box => intersects({ ...checkpoint, w: SIZE, h: SIZE }, box))) checkpoint = { ...phase.start };
  let status = 'ready';
  let camera = { x: 0, y: 0 };
  let vy = 0;
  let grounded = false;
  let raf = null;
  let lastTime = null;
  let accumulator = 0;
  let viewport = { width: 640, height: 320, dpr: 1 };
  let observer = null;
  let sprite = null;
  let spriteReady = false;
  let finishSprite = null;
  const listeners = [];
  const keyboard = new Set();
  const pointer = new Set();
  let pointerMoved = false;
  const pulses = new Map();
  const spriteUrl = options.spriteUrl;
  options = null;

  function snapshot() {
    return {
      status, phaseIndex, phaseId: phase?.id, phaseTitle: phase?.title,
      instruction: phase?.instruction, attempts, canSkip: attempts >= 3,
      player: { ...player }, camera: { ...camera }, checkpoint: { ...checkpoint },
      activeLoop: raf !== null, listenerCount: listeners.length
    };
  }
  function announce(message) { callbacks?.onEvent?.(message); }
  function progress() { callbacks?.onProgress?.(snapshot()); }
  function blocked() { return Boolean(callbacks?.isInputBlocked?.()); }
  function clearInput() { keyboard.clear(); pointer.clear(); pulses.clear(); }
  function listen(target, type, handler, config) {
    if (!target?.addEventListener) return;
    target.addEventListener(type, handler, config);
    listeners.push(() => target.removeEventListener(type, handler, config));
  }
  function stopLoop() {
    if (raf !== null) cancelAnimationFrame(raf);
    raf = null;
    lastTime = null;
    accumulator = 0;
  }
  function queueFrame() {
    if (status === 'running' && raf === null) raf = requestAnimationFrame(frame);
  }
  function setView() {
    if (status === 'destroyed' || !canvas) return;
    const rect = canvas.getBoundingClientRect();
    viewport.width = Math.max(1, rect.width || canvas.parentElement?.clientWidth || 640);
    viewport.height = Math.max(1, rect.height || canvas.parentElement?.clientHeight || 320);
    viewport.dpr = clamp(window.devicePixelRatio || 1, 1, 2);
    const width = Math.round(viewport.width * viewport.dpr);
    const height = Math.round(viewport.height * viewport.dpr);
    if (canvas.width !== width) canvas.width = width;
    if (canvas.height !== height) canvas.height = height;
    render();
  }
  function render() {
    if (!ctx || !phase) return;
    const scale = Math.min(viewport.width / Math.min(phase.width, 640), viewport.height / Math.min(phase.height, 320));
    const visibleWidth = Math.min(phase.width, viewport.width / scale);
    const visibleHeight = Math.min(phase.height, viewport.height / scale);
    camera.x = clamp(player.x + SIZE / 2 - visibleWidth / 2, 0, Math.max(0, phase.width - visibleWidth));
    camera.y = clamp(player.y + SIZE / 2 - visibleHeight / 2, 0, Math.max(0, phase.height - visibleHeight));
    const offsetX = (viewport.width - visibleWidth * scale) / 2;
    const offsetY = (viewport.height - visibleHeight * scale) / 2;
    ctx.setTransform(viewport.dpr, 0, 0, viewport.dpr, 0, 0);
    ctx.fillStyle = colors.bg;
    ctx.fillRect(0, 0, viewport.width, viewport.height);
    ctx.save();
    ctx.translate(offsetX, offsetY);
    ctx.scale(scale, scale);
    ctx.translate(-camera.x, -camera.y);
    ctx.fillStyle = colors.surface;
    ctx.fillRect(0, 0, phase.width, phase.height);
    ctx.strokeStyle = colors.border;
    ctx.lineWidth = 2;
    ctx.strokeRect(1, 1, phase.width - 2, phase.height - 2);
    ctx.fillStyle = colors.border;
    for (const obstacle of phase.obstacles) ctx.fillRect(obstacle.x, obstacle.y, obstacle.w, obstacle.h);
    ctx.globalAlpha = 0.15;
    ctx.fillStyle = colors.success;
    ctx.fillRect(phase.goal.x, phase.goal.y, phase.goal.w, phase.goal.h);
    ctx.globalAlpha = 1;
    ctx.strokeStyle = colors.success;
    ctx.strokeRect(phase.goal.x, phase.goal.y, phase.goal.w, phase.goal.h);
    ctx.fillStyle = colors.ink;
    ctx.font = 'bold 14px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('ALVO', phase.goal.x + phase.goal.w / 2, Math.max(20, phase.goal.y - 10));
    if (spriteReady && sprite) ctx.drawImage(sprite, player.x, player.y, player.w, player.h);
    else {
      ctx.fillStyle = colors.primary;
      ctx.fillRect(player.x, player.y, player.w, player.h);
      ctx.fillStyle = colors.surface;
      ctx.fillRect(player.x + 7, player.y + 9, 5, 5);
      ctx.fillRect(player.x + 20, player.y + 9, 5, 5);
    }
    ctx.restore();
  }
  function move(dx, dy) {
    player.x = clamp(player.x + dx, 0, phase.width - player.w);
    for (const obstacle of phase.obstacles) {
      if (intersects(player, obstacle)) player.x = dx > 0 ? obstacle.x - player.w : dx < 0 ? obstacle.x + obstacle.w : player.x;
    }
    player.y = clamp(player.y + dy, 0, phase.height - player.h);
    grounded = player.y + player.h >= phase.height;
    for (const obstacle of phase.obstacles) {
      if (!intersects(player, obstacle)) continue;
      if (dy > 0) { player.y = obstacle.y - player.h; grounded = true; }
      else if (dy < 0) player.y = obstacle.y + obstacle.h;
      vy = 0;
    }
    player.x = clamp(player.x, 0, phase.width - player.w);
    player.y = clamp(player.y, 0, phase.height - player.h);
  }
  function simulate() {
    if (blocked()) { clearInput(); return; }
    if (pointer.size) pointerMoved = true;
    const held = input => keyboard.has(input) || pointer.has(input) || (pulses.get(input) || 0) > 0;
    let horizontal = Number(held('right')) - Number(held('left'));
    let vertical = Number(held('down')) - Number(held('up'));
    const speed = phase.speed * (calm ? 0.65 : 1);
    if (phase.mode === 'platform') {
      vy = Math.min(520, vy + 1000 * STEP);
      move(horizontal * speed * STEP, vy * STEP);
    } else {
      if (horizontal && vertical) { horizontal /= Math.SQRT2; vertical /= Math.SQRT2; }
      move(horizontal * speed * STEP, vertical * speed * STEP);
    }
    for (const [input, remaining] of pulses) {
      if (remaining <= STEP) pulses.delete(input);
      else pulses.set(input, remaining - STEP);
    }
  }
  function frame(time) {
    raf = null;
    if (status !== 'running') return;
    if (lastTime !== null) accumulator += Math.min((time - lastTime) / 1000, 0.1);
    lastTime = time;
    while (accumulator >= STEP && status === 'running') { simulate(); accumulator -= STEP; }
    render();
    queueFrame();
  }
  function resetPosition() {
    player = { ...checkpoint, w: SIZE, h: SIZE };
    vy = 0;
    clearInput();
  }
  function advance(skipped = false) {
    clearInput();
    if (phaseIndex === phases.length - 1) {
      status = 'complete';
      stopLoop();
      render();
      announce(skipped ? 'Fase pulada. Você pode continuar.' : 'Objetivo alcançado. Você pode continuar.');
      progress();
      callbacks?.onComplete?.(snapshot());
      return;
    }
    phase = phases[++phaseIndex];
    attempts = 0;
    checkpoint = { ...phase.start };
    resetPosition();
    render();
    announce(phase.instruction);
    progress();
  }
  function act(input) {
    if (status !== 'running' || blocked()) return;
    if (intersects(player, phase.goal)) { advance(); return; }
    if (input === 'action' && phase.mode === 'platform') {
      if (grounded) { vy = -360; grounded = false; }
      return;
    }
    attempts++;
    resetPosition();
    render();
    announce(attempts >= 3 ? 'Vamos tentar com calma. Você também pode pular esta fase.' : 'Ainda não chegamos ao alvo. Vamos tentar a partir do checkpoint.');
    progress();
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
    if ((input === 'action' || input === 'confirm') && event.target?.closest?.('button')) return;
    event.preventDefault();
    if (input === 'action' || input === 'confirm') {
      if (!event.repeat) act(input);
    } else keyboard.add(input);
  }
  function onKeyUp(event) {
    const input = keyInputs[event.code];
    if (input && keyboard.delete(input)) progress();
  }
  function controlInput(event) { return event.target?.closest?.('[data-game-input]')?.dataset.gameInput; }
  function onPointerDown(event) {
    const input = controlInput(event);
    if (!['left', 'right', 'up', 'down'].includes(input) || status !== 'running' || blocked()) return;
    if (!pointer.size) pointerMoved = false;
    pointer.add(input);
    try { event.target.setPointerCapture?.(event.pointerId); } catch {}
  }
  function onPointerUp() {
    if (!pointer.size) return;
    pointer.clear();
    progress();
  }
  function onControlClick(event) {
    const input = controlInput(event);
    if (!input || status !== 'running' || blocked()) return;
    if (input === 'confirm' || input === 'action') act(input);
    else if (['left', 'right', 'up', 'down'].includes(input) && (!event.detail || !pointerMoved)) pulses.set(input, 0.12);
  }
  function start() {
    if (status === 'paused') { resume(); return; }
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
    announce('Jogo pausado. Você pode retomar de onde parou.');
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
    attempts = 0;
    checkpoint = { ...phase.start };
    resetPosition();
    render();
    announce('Fase reiniciada. ' + phase.instruction);
    progress();
  }
  function skip() {
    if (!['running', 'paused'].includes(status) || attempts < 3 || blocked()) return;
    advance(true);
  }
  function destroy() {
    if (status === 'destroyed') return;
    status = 'destroyed';
    stopLoop();
    clearInput();
    for (const remove of listeners.splice(0)) remove();
    observer?.disconnect();
    observer = null;
    if (sprite) { sprite.onload = null; sprite.onerror = null; sprite.src = ''; }
    sprite = null;
    spriteReady = false;
    finishSprite?.();
    finishSprite = null;
    callbacks = null;
    controls = null;
    canvas = null;
    ctx = null;
    phases = [];
    phase = null;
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
  if (typeof ResizeObserver !== 'undefined') {
    observer = new ResizeObserver(setView);
    observer.observe(canvas);
  }
  const ready = new Promise(resolve => {
    if (!spriteUrl) { resolve(); return; }
    finishSprite = resolve;
    sprite = new Image();
    sprite.onload = () => {
      if (status === 'destroyed') return;
      spriteReady = true;
      render();
      finishSprite?.();
      finishSprite = null;
    };
    sprite.onerror = () => { finishSprite?.(); finishSprite = null; };
    sprite.src = spriteUrl;
  });
  setView();
  return { ready, start, pause, resume, togglePause, restart, skip, destroy, getSnapshot: snapshot };
}
