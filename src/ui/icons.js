/* Ícones Material Icons Rounded locais (Apache 2.0), em WebP com fallback PNG. Sempre decorativos:
   o nome acessível fica no texto visível ou no aria-label do controle. */
(function (root) {
  "use strict";

  var Byte = root.Byte = root.Byte || {};
  var util = Byte.util;

  function icon(name, className) {
    var safe = String(name).replace(/[^a-z0-9_]/g, "");
    return util.raw('<img class="icon' + (className ? " " + util.esc(className) : "") + '" src="assets/images/icons/' + safe +
      '.webp" alt="" aria-hidden="true" width="24" height="24" decoding="async" draggable="false">');
  }

  Byte.ui = Byte.ui || {};
  Byte.ui.icon = icon;
})(typeof window !== "undefined" ? window : globalThis);
