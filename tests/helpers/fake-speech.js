"use strict";

/* Substitui speechSynthesis por uma versão controlável: registra as falas e permite terminá-las nos testes. */
module.exports = function installFakeSpeech() {
  const spoken = [];
  let current = null;
  const synth = {
    speaking: false,
    getVoices() { return [{ name: "Voz de teste", lang: "pt-BR", voiceURI: "teste-pt-br", localService: true, default: true }]; },
    speak(utterance) {
      spoken.push(utterance.text);
      current = utterance;
      synth.speaking = true;
      setTimeout(() => { if (current === utterance && utterance.onstart) utterance.onstart({}); }, 10);
    },
    cancel() {
      const utterance = current;
      current = null;
      synth.speaking = false;
      if (utterance && utterance.onerror) utterance.onerror({ error: "interrupted" });
    },
    addEventListener() {},
    removeEventListener() {}
  };
  window.__speech = {
    spoken,
    finish() {
      const utterance = current;
      current = null;
      synth.speaking = false;
      if (utterance && utterance.onend) utterance.onend({});
    },
    finishAll() { for (let i = 0; i < 50 && current; i += 1) window.__speech.finish(); },
    isSpeaking: () => Boolean(current)
  };
  function Utterance(text) { this.text = text; }
  Object.defineProperty(window, "speechSynthesis", { value: synth, configurable: true });
  Object.defineProperty(window, "SpeechSynthesisUtterance", { value: Utterance, configurable: true });
};
