/*
 * Mascote Byte v3: robô-monitor em traço plano, sem gradientes nem IDs.
 * As cores padrão ficam no próprio SVG (nunca sai preto, mesmo sem CSS); os tokens --byte-* sobrepõem no CSS.
 * Estados em data-state: idle, preparing, speaking, interacting. Proporção 1:1; tamanho por tela.
 */
(function (root) {
  "use strict";

  var Byte = root.Byte = root.Byte || {};
  var PAINT = {
    body: 'fill="#2fbf8f"', dark: 'fill="#1f8a68"', screen: 'fill="#173a3a"', eye: 'fill="#fff"', blush: 'fill="#7ee2bd"',
    stem: 'fill="none" stroke="#2fbf8f" stroke-width="4" stroke-linecap="round"',
    waves: 'fill="none" stroke="#2fbf8f" stroke-width="3" stroke-linecap="round" opacity="0"',
    smile: 'fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round"',
    open: 'fill="#173a3a" stroke="#fff" stroke-width="2.5" stroke-linejoin="round" opacity="0"'
  };
  function p(name) { return 'class="b-' + name + '" ' + PAINT[name]; }

  function eye(x) {
    return '<g class="byte-eye"><ellipse ' + p("eye") + ' cx="' + x + '" cy="61" rx="9" ry="10"/><ellipse ' + p("screen") + ' cx="' + x + '" cy="62" rx="6" ry="7"/>' +
      "<circle " + p("eye") + ' cx="' + (x - 2) + '" cy="59" r="2.4"/><circle ' + p("eye") + ' cx="' + (x + 2) + '" cy="65" r="1.2"/></g>';
  }

  var SVG = '<svg class="byte-svg" viewBox="0 0 120 120" aria-hidden="true" focusable="false"><g class="byte-char">' +
    "<path " + p("waves") + ' d="M46 12a20 20 0 0 1 28 0M51 17a12 12 0 0 1 18 0"/>' +
    "<path " + p("dark") + ' d="M52 100h16l3 9H49z"/><rect ' + p("dark") + ' x="38" y="108" width="44" height="7" rx="3.5"/>' +
    "<path " + p("stem") + ' d="M60 30v-8"/><circle ' + p("body") + ' cx="60" cy="19" r="6"/>' +
    "<rect " + p("body") + ' x="12" y="28" width="96" height="74" rx="24"/><rect ' + p("screen") + ' x="21" y="37" width="78" height="56" rx="16"/>' +
    eye(44) + eye(76) +
    "<ellipse " + p("blush") + ' cx="31" cy="77" rx="5" ry="3"/><ellipse ' + p("blush") + ' cx="89" cy="77" rx="5" ry="3"/>' +
    "<path " + p("smile") + ' d="M52 77q8 7 16 0"/><path ' + p("open") + ' d="M51 75q9 3 18 0q-2 11-9 11t-9-11z"/>' +
    "</g></svg>";

  /* size: "hero" (welcome, home, complete), "mid" (tutorial e telas de módulo), "small" (demais). */
  function mascot(options) {
    var size = (options && options.size) || "small";
    return Byte.util.raw('<button type="button" class="mascot mascot-' + size + '" data-action="mascot" data-no-sound data-voice-control data-state="idle" ' +
      'aria-label="Byte: tocar para ouvir uma mensagem" data-key="mascot">' + SVG + "</button>");
  }

  /* Boca proporcional à velocidade da voz: 720 ms × 1,08 / velocidade, entre 480 e 900 ms. */
  function talkDuration(rate) {
    return Math.round(Math.max(480, Math.min(900, 720 * 1.08 / (Number(rate) || 1.08))));
  }

  Byte.ui = Byte.ui || {};
  Byte.ui.mascot = mascot;
  Byte.ui.mascotTalkDuration = talkDuration;
})(typeof window !== "undefined" ? window : globalThis);
