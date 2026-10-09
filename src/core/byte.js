/* Byte: namespace e utilidades puras. Funciona no navegador (window.Byte) e no Node (module.exports). */
(function (root) {
  "use strict";

  var Byte = root.Byte = root.Byte || {};

  function esc(value) {
    return String(value == null ? "" : value)
      .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;").replace(/'/g, "&#39;");
  }

  /* HTML confiável que não deve ser escapado de novo. */
  function Raw(value) { this.value = String(value); }
  Raw.prototype.toString = function () { return this.value; };
  function raw(value) { return value instanceof Raw ? value : new Raw(value == null ? "" : value); }

  /* null/undefined somem; booleanos viram "true"/"false" (úteis em aria-*). */
  function interpolate(value) {
    if (value == null) return "";
    if (value === true || value === false) return String(value);
    if (value instanceof Raw) return value.value;
    if (Array.isArray(value)) return value.map(interpolate).join("");
    return esc(value);
  }

  /* Template literal com escape centralizado: html`<b>${texto}</b>`. */
  function html(strings) {
    var out = strings[0];
    for (var index = 1; index < strings.length; index += 1) {
      out += interpolate(arguments[index]) + strings[index];
    }
    return new Raw(out);
  }

  function attrs(map) {
    return raw(Object.keys(map).map(function (name) {
      var value = map[name];
      if (value == null || value === false) return "";
      if (value === true) return " " + name;
      return " " + name + "=\"" + esc(value) + "\"";
    }).join(""));
  }

  function stripAccents(value) {
    return String(value == null ? "" : value).normalize("NFD").replace(/[̀-ͯ]/g, "");
  }

  function normalizeSearch(value) { return stripAccents(value).toLowerCase().replace(/\s+/g, " ").trim(); }

  function normalizeWord(value) { return stripAccents(value).toUpperCase().replace(/[^A-Z]/g, ""); }

  /* Texto sem a pontuação final, para ser encaixado em outra frase. */
  function sentence(value) { return String(value == null ? "" : value).trim().replace(/[.!?]+$/, ""); }

  /* Troca só a primeira letra para minúscula, preservando nomes próprios no início. */
  function lowerFirst(value, keep) {
    var text = String(value == null ? "" : value);
    var protectedStart = (keep || []).some(function (word) {
      if (text.indexOf(word) !== 0) return false;
      var next = text.charAt(word.length);
      return !next || !/[A-Za-zÀ-ÿ]/.test(next);
    });
    if (protectedStart || !text) return text;
    return text.charAt(0).toLocaleLowerCase("pt-BR") + text.slice(1);
  }

  function clamp(value, min, max, fallback) {
    var number = Number(value);
    if (!Number.isFinite(number)) return fallback === undefined ? min : fallback;
    return Math.max(min, Math.min(max, number));
  }

  function formatTime(totalSeconds) {
    var seconds = Math.max(0, Math.floor(Number(totalSeconds) || 0));
    return String(Math.floor(seconds / 60)).padStart(2, "0") + ":" + String(seconds % 60).padStart(2, "0");
  }

  /* Substitui {campo} e {grupo.campo} por valores de um objeto. */
  function fill(template, fields) {
    return String(template).replace(/\{([a-zA-Z]+(?:\.[a-zA-Z]+)?)\}/g, function (match, path) {
      var value = path.split(".").reduce(function (object, key) { return object == null ? undefined : object[key]; }, fields);
      return value == null ? match : String(value);
    });
  }

  function isPlainObject(value) { return Boolean(value) && typeof value === "object" && !Array.isArray(value); }

  Byte.util = {
    esc: esc, raw: raw, html: html, attrs: attrs, Raw: Raw,
    stripAccents: stripAccents, normalizeSearch: normalizeSearch, normalizeWord: normalizeWord,
    sentence: sentence, lowerFirst: lowerFirst, clamp: clamp, formatTime: formatTime,
    fill: fill, isPlainObject: isPlainObject
  };

  if (typeof module === "object" && module.exports) module.exports = Byte.util;
})(typeof window !== "undefined" ? window : globalThis);
