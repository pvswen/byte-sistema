/*
 * Música generativa calma (opcional, desligada por padrão).
 * 76 BPM, pentatônica de dó, 4 seções que alternam a cada 16 compassos.
 * Pad, baixo, marimba, kick suave, shaker, wood tap e brilhos ocasionais.
 * Cadeia master: passa-baixa em 4600 Hz e ganho máximo de volume × 0,11. Agendador com lookahead de 120 ms.
 */
(function (root) {
  "use strict";

  var Byte = root.Byte = root.Byte || {};
  var audio = Byte.audio = Byte.audio || {};

  var BPM = 76;
  var BEAT = 60 / BPM;
  var LOOKAHEAD = 0.12;
  var INTERVAL = 50;
  var SCALE = [261.63, 293.66, 329.63, 392.0, 440.0, 523.25, 587.33, 659.25, 783.99, 880.0, 1046.5];
  var SECTIONS = [
    { name: "Brisa Serena",
      chords: [[130.81, 196.0, 246.94, 293.66], [110.0, 164.81, 220.0, 293.66], [174.61, 220.0, 261.63, 329.63], [196.0, 246.94, 293.66, 329.63]],
      bass: [65.41, 55.0, 87.31, 98.0],
      kick: [1,0,0,0, 0,0,0,0, 1,0,0,0, 0,0,0,0], shaker: [0,0,1,0, 0,0,1,0, 0,0,1,0, 0,0,1,0], tap: [0,0,0,0, 1,0,0,0, 0,0,0,0, 1,0,0,0],
      melody: [[0,-1,2,-1,4,-1,2,-1,5,-1,4,-1,2,-1,0,-1], [-1,2,-1,4,-1,7,-1,5,-1,4,-1,2,0,-1,-1,-1]] },
    { name: "Exploração Curiosa",
      chords: [[174.61, 220.0, 261.63, 329.63], [196.0, 261.63, 293.66, 392.0], [164.81, 196.0, 246.94, 293.66], [110.0, 174.61, 220.0, 261.63]],
      bass: [87.31, 98.0, 82.41, 55.0],
      kick: [1,0,0,0, 0,0,1,0, 0,0,0,0, 1,0,0,0], shaker: [1,0,1,0, 1,0,1,0, 1,0,1,0, 1,0,1,0], tap: [0,0,0,0, 1,0,0,0, 0,0,1,0, 0,0,1,0],
      melody: [[2,-1,3,-1,5,-1,4,2,-1,3,-1,5,7,-1,5,-1], [-1,4,-1,2,0,-1,2,-1,4,-1,7,-1,5,-1,4,-1]] },
    { name: "Céu Aberto",
      chords: [[146.83, 174.61, 220.0, 261.63], [164.81, 196.0, 246.94, 329.63], [174.61, 220.0, 261.63, 329.63], [196.0, 246.94, 293.66, 392.0]],
      bass: [73.42, 82.41, 87.31, 98.0],
      kick: [1,0,0,0, 0,0,0,0, 0,0,1,0, 0,0,0,0], shaker: [0,0,1,0, 0,0,0,0, 0,0,1,0, 0,0,1,0], tap: [0,0,0,0, 1,0,0,0, 0,0,0,0, 0,0,1,0],
      melody: [[4,-1,5,-1,7,-1,8,-1,7,-1,5,-1,4,-1,2,-1], [2,-1,4,-1,5,-1,7,-1,5,-1,4,-1,2,0,2,-1]] },
    { name: "Chuva de Estrelas",
      chords: [[130.81, 196.0, 246.94, 329.63], [123.47, 196.0, 246.94, 293.66], [110.0, 164.81, 220.0, 261.63], [174.61, 220.0, 261.63, 329.63]],
      bass: [65.41, 61.74, 55.0, 87.31],
      kick: [1,0,0,0, 0,0,0,0, 1,0,0,0, 0,0,0,0], shaker: [0,0,1,0, 0,0,1,0, 0,0,1,0, 0,0,1,0], tap: [0,0,0,0, 1,0,0,0, 0,0,0,0, 1,0,0,0],
      melody: [[7,-1,8,-1,10,-1,8,-1,7,-1,5,-1,4,-1,5,-1], [-1,5,-1,7,-1,8,-1,10,-1,8,-1,7,5,-1,4,-1]] }
  ];

  function createMusic() {
    var ctx = null, master = null, filter = null, timer = null;
    var running = false, step = 0, nextTime = 0, phrase = 0, section = 0;
    var volume = 0.25, ducked = false;

    function level() { return ducked ? 0 : Math.max(0, Math.min(1, volume)) * 0.11; }

    function ensure() {
      var Ctx = root.AudioContext || root.webkitAudioContext;
      if (!Ctx) return false;
      if (!ctx) {
        try { ctx = new Ctx(); } catch (error) { return false; }
        filter = ctx.createBiquadFilter();
        filter.type = "lowpass";
        filter.frequency.value = 4600;
        filter.Q.value = 0.7;
        master = ctx.createGain();
        master.gain.value = 0;
        master.connect(filter);
        filter.connect(ctx.destination);
      }
      return true;
    }

    function updateGain() {
      if (!ctx || !master) return;
      master.gain.setTargetAtTime(running ? level() : 0, ctx.currentTime, 0.35);
    }

    function tone(type, freq, t, peak, attack, duration, ramp) {
      var osc = ctx.createOscillator();
      var env = ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, t);
      if (ramp) osc.frequency.exponentialRampToValueAtTime(ramp, t + duration * 0.55);
      env.gain.setValueAtTime(0.0001, t);
      env.gain.exponentialRampToValueAtTime(peak, t + attack);
      env.gain.exponentialRampToValueAtTime(0.0001, t + duration);
      osc.connect(env);
      env.connect(master);
      osc.start(t);
      osc.stop(t + duration + 0.02);
    }

    function kick(t) { tone("sine", 88, t, 0.45, 0.004, 0.22, 42); }
    function woodTap(t) { tone("triangle", 950, t, 0.16, 0.002, 0.045, 480); }
    function bass(t, freq) { tone("sine", freq, t, 0.24, 0.04, BEAT * 1.8); }
    function sparkle(t, index) { tone("sine", SCALE[index % SCALE.length] * 2, t, 0.08, 0.015, BEAT * 0.5); }

    function shaker(t) {
      var length = Math.floor(ctx.sampleRate * 0.035);
      var buffer = ctx.createBuffer(1, length, ctx.sampleRate);
      var data = buffer.getChannelData(0);
      for (var i = 0; i < length; i += 1) data[i] = (Math.random() * 2 - 1) * 0.18;
      var source = ctx.createBufferSource();
      var band = ctx.createBiquadFilter();
      var env = ctx.createGain();
      band.type = "bandpass";
      band.frequency.value = 4500;
      band.Q.value = 2;
      source.buffer = buffer;
      env.gain.setValueAtTime(0.18, t);
      env.gain.exponentialRampToValueAtTime(0.0001, t + 0.035);
      source.connect(band);
      band.connect(env);
      env.connect(master);
      source.start(t);
    }

    function pad(t, duration, chord) {
      chord.forEach(function (freq, index) {
        var a = ctx.createOscillator();
        var b = ctx.createOscillator();
        var env = ctx.createGain();
        var peak = 0.09 - index * 0.015;
        a.type = "sine";
        b.type = "triangle";
        a.frequency.value = freq;
        b.frequency.value = freq * 1.002;
        env.gain.setValueAtTime(0.0001, t);
        env.gain.linearRampToValueAtTime(peak, t + 0.8);
        env.gain.setValueAtTime(peak, t + duration - 0.7);
        env.gain.linearRampToValueAtTime(0.0001, t + duration);
        a.connect(env);
        b.connect(env);
        env.connect(master);
        a.start(t); b.start(t);
        a.stop(t + duration + 0.05); b.stop(t + duration + 0.05);
      });
    }

    function marimba(t, index, accent) {
      var freq = SCALE[index % SCALE.length];
      var duration = BEAT * (accent ? 0.45 : 0.28);
      var peak = accent ? 0.24 : 0.18;
      tone("sine", freq, t, peak, 0.012, duration);
      tone("sine", freq * 3.98, t, peak * 0.35, 0.008, duration * 0.4);
    }

    function tick() {
      if (!ctx || !running) return;
      while (nextTime < ctx.currentTime + LOOKAHEAD) {
        var s16 = step % 16;
        var t = nextTime;
        var current = SECTIONS[section % SECTIONS.length];
        var chordIndex = Math.floor(phrase / 4) % current.chords.length;
        if (s16 === 0) {
          pad(t, BEAT * 16 * 0.96, current.chords[chordIndex]);
          bass(t, current.bass[chordIndex]);
          phrase += 1;
          if (phrase % 16 === 0) section = (section + 1) % SECTIONS.length;
        }
        if (current.kick[s16]) kick(t);
        if (current.shaker[s16]) shaker(t);
        if (current.tap[s16]) woodTap(t);
        var pattern = current.melody[Math.floor(phrase / 2) % current.melody.length];
        if (pattern[s16] >= 0) marimba(t, pattern[s16], s16 === 0 || s16 === 8);
        if ((s16 === 7 || s16 === 15) && Math.random() > 0.6) sparkle(t, 6 + Math.floor(Math.random() * 4));
        step += 1;
        nextTime += BEAT * 0.25;
      }
      timer = root.setTimeout(tick, INTERVAL);
    }

    function start() {
      if (running || !ensure()) return;
      running = true;
      var resume = ctx.state === "suspended" ? ctx.resume() : Promise.resolve();
      Promise.resolve(resume).then(function () {
        if (!running) return;
        nextTime = ctx.currentTime + 0.05;
        updateGain();
        tick();
      }).catch(function () { running = false; });
    }

    function stop() {
      running = false;
      if (timer) { root.clearTimeout(timer); timer = null; }
      updateGain();
    }

    return {
      start: start,
      stop: stop,
      isRunning: function () { return running; },
      setVolume: function (value) { volume = Number(value) || 0; updateGain(); },
      /* Abaixa a música enquanto o Byte fala. */
      setDucked: function (value) { ducked = Boolean(value); updateGain(); }
    };
  }

  audio.music = { createMusic: createMusic, sections: SECTIONS.map(function (item) { return item.name; }) };
})(typeof window !== "undefined" ? window : globalThis);
