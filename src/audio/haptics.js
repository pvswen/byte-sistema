/* Resposta tátil (navigator.vibrate). Só vibra se a opção estiver ligada e sem movimento reduzido. */
(function (root) {
  "use strict";

  var Byte = root.Byte = root.Byte || {};
  var audio = Byte.audio = Byte.audio || {};
  var patterns = { tap: 20, success: [25, 35, 45], error: 35 };

  function vibrate(kind) {
    var nav = root.navigator;
    if (!nav || typeof nav.vibrate !== "function") return false;
    try { return nav.vibrate(patterns[kind] || patterns.tap); } catch (error) { return false; }
  }

  audio.haptics = { vibrate: vibrate, patterns: patterns };
})(typeof window !== "undefined" ? window : globalThis);
