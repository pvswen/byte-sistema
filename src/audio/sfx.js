/* Efeitos sonoros sintetizados (Web Audio), com MP3 local como fallback. Desligados por padrão. */
(function (root) {
  "use strict";

  var Byte = root.Byte = root.Byte || {};
  var audio = Byte.audio = Byte.audio || {};
  var context = null;
  var files = { select: "assets/audio/select-click.mp3", reward: "assets/audio/reward-chime.mp3" };

  function getContext() {
    var Ctx = root.AudioContext || root.webkitAudioContext;
    if (!Ctx) return null;
    if (!context || context.state === "closed") {
      try { context = new Ctx(); } catch (error) { return null; }
    }
    if (context.state === "suspended" && context.resume) context.resume().catch(function () {});
    return context;
  }

  /* "select": seno de 880 → 440 Hz em 60 ms. */
  function select(ctx, volume) {
    var now = ctx.currentTime;
    var osc = ctx.createOscillator();
    var env = ctx.createGain();
    osc.type = "sine";
    osc.frequency.setValueAtTime(880, now);
    osc.frequency.exponentialRampToValueAtTime(440, now + 0.06);
    env.gain.setValueAtTime(Math.max(0.0001, volume * 0.35), now);
    env.gain.exponentialRampToValueAtTime(0.0001, now + 0.08);
    osc.connect(env);
    env.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.1);
  }

  /* "reward": arpejo C5–E5–G5–A5–C6 em triângulo + seno oitavado, passos de 115 ms. */
  function reward(ctx, volume) {
    var notes = [523.25, 659.25, 783.99, 880.0, 1046.5];
    var step = 0.115;
    var now = ctx.currentTime;
    notes.forEach(function (freq, index) {
      var t = now + index * step;
      var osc = ctx.createOscillator();
      var octave = ctx.createOscillator();
      var env = ctx.createGain();
      osc.type = "triangle";
      octave.type = "sine";
      osc.frequency.value = freq;
      octave.frequency.value = freq * 2.01;
      env.gain.setValueAtTime(0.0001, t);
      env.gain.exponentialRampToValueAtTime(Math.max(0.0002, volume * 0.28), t + 0.025);
      env.gain.exponentialRampToValueAtTime(Math.max(0.0001, volume * 0.18), t + step * 0.6);
      env.gain.exponentialRampToValueAtTime(0.0001, t + step + 0.06);
      osc.connect(env);
      octave.connect(env);
      env.connect(ctx.destination);
      osc.start(t);
      octave.start(t);
      osc.stop(t + step + 0.08);
      octave.stop(t + step + 0.08);
    });
  }

  function playFile(kind, volume) {
    if (typeof root.Audio !== "function") return;
    try {
      var element = new root.Audio(files[kind] || files.select);
      element.volume = Math.max(0, Math.min(1, volume));
      var played = element.play();
      if (played && played.catch) played.catch(function () {});
    } catch (error) { /* sem áudio disponível */ }
  }

  /* Toca sempre que chamado; quem decide se o som está ligado é o app. */
  function play(kind, volume) {
    var level = Math.max(0, Math.min(1, Number(volume)));
    if (!level) return;
    var ctx = getContext();
    if (!ctx) { playFile(kind, level); return; }
    try { (kind === "reward" ? reward : select)(ctx, level); } catch (error) { playFile(kind, level); }
  }

  audio.sfx = { play: play };
})(typeof window !== "undefined" ? window : globalThis);
