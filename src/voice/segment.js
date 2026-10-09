/* Conteúdo para leitura: limpa HTML e caracteres de controle e quebra em frases de até 240 caracteres. */
(function (root) {
  "use strict";

  var Byte = root.Byte = root.Byte || {};
  var voice = Byte.voice = Byte.voice || {};

  function clean(value) {
    return String(value == null ? "" : value)
      .replace(/<[^>]*>/g, " ")
      .replace(/[\u0000-\u001f\u007f]+/g, " ")
      .replace(/\s+/g, " ")
      .trim();
  }

  /* Aceita texto, lista ou { id, text } / { id, blocks: [...] } e devolve blocos planos. */
  function normalize(input) {
    var result = [];
    function add(value, index, parentId) {
      if (value == null) return;
      if (typeof value === "string" || typeof value === "number") {
        var plain = clean(value);
        if (plain) result.push({ id: parentId || "block-" + index, text: plain });
        return;
      }
      if (Array.isArray(value)) { value.forEach(function (item, i) { add(item, i, parentId); }); return; }
      if (Array.isArray(value.blocks)) { value.blocks.forEach(function (item, i) { add(item, i, value.id || parentId); }); return; }
      var text = clean(value.text);
      if (text) result.push({ id: String(value.id || parentId || "block-" + index), text: text });
    }
    add(input, 0, "");
    return result;
  }

  /* Divide em frases sem cortar números decimais (2.5 ou 2,5) e respeitando o limite de tamanho. */
  function splitSentences(text, maxLength) {
    var value = clean(text);
    if (!value) return [];
    var limit = Number.isFinite(Number(maxLength)) ? Math.max(80, Number(maxLength)) : 240;
    var chunks = [];
    var start = 0;
    function push(end) {
      var part = value.slice(start, end).trim();
      if (part) chunks.push(part);
      start = end;
      while (/\s/.test(value.charAt(start))) start += 1;
    }
    for (var index = 0; index < value.length; index += 1) {
      var character = value.charAt(index);
      var next = value.charAt(index + 1);
      var decimal = /[0-9]/.test(next) && /[0-9]/.test(value.charAt(index - 1));
      var boundary = character === "?" || character === "!" || character === "…" || (character === "." && !decimal);
      if (boundary && (index === value.length - 1 || /\s/.test(next))) push(index + 1);
      else if (index - start + 1 >= limit) {
        var cut = value.lastIndexOf(" ", index);
        push(cut > start ? cut : index + 1);
      }
    }
    if (start < value.length) push(value.length);
    return chunks;
  }

  function segment(input, options) {
    var max = options && options.maxLength;
    var output = [];
    normalize(input).forEach(function (block) {
      splitSentences(block.text, max).forEach(function (text, index) {
        output.push({ id: block.id + "-" + index, text: text, blockId: block.id });
      });
    });
    return output;
  }

  voice.content = { clean: clean, normalize: normalize, splitSentences: splitSentences, segment: segment };
  if (typeof module === "object" && module.exports) module.exports = voice.content;
})(typeof window !== "undefined" ? window : globalThis);
