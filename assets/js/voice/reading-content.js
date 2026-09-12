(function (root) {
  "use strict";

  var namespace = root.ByteVoice = root.ByteVoice || {};
  var contentNamespace = namespace.content = namespace.content || {};

  function clean(value) {
    var text = String(value == null ? "" : value);
    text = text.replace(/<[^>]*>/g, " ");
    return text.replace(/[\u0000-\u001f\u007f]+/g, " ").replace(/\s+/g, " ").trim();
  }

  function normalize(input, options) {
    var config = options || {};
    var result = [];
    function add(value, index, parentId) {
      if (value == null) return;
      if (typeof value === "string" || typeof value === "number") {
        var plain = clean(value);
        if (plain) result.push({ id: parentId || (config.idPrefix || "block") + "-" + index, text: plain, target: "", blockId: parentId || "" });
        return;
      }
      if (Array.isArray(value)) {
        value.forEach(function (item, itemIndex) { add(item, itemIndex, parentId); });
        return;
      }
      var object = value;
      if (Array.isArray(object.blocks)) {
        object.blocks.forEach(function (item, itemIndex) { add(item, itemIndex, object.id || parentId); });
        return;
      }
      var text = clean(object.text != null ? object.text : object.content != null ? object.content : object.label);
      if (!text) return;
      var id = String(object.id || object.blockId || parentId || (config.idPrefix || "block") + "-" + index);
      result.push({ id: id, text: text, target: String(object.target || ""), blockId: String(object.blockId || id) });
    }
    add(input, 0, "");
    return result;
  }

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
      var boundary = character === "\n" || character === "?" || character === "!" || character === "…" || (character === "." && !/[0-9]/.test(next) && !/[0-9]/.test(value.charAt(index - 1)));
      if (boundary && (index === value.length - 1 || /\s/.test(next))) push(index + 1);
      if (index - start + 1 >= limit && /\s/.test(character)) push(index + 1);
    }
    if (start < value.length) push(value.length);
    return chunks;
  }

  function segment(input, options) {
    var blocks = normalize(input, options);
    var output = [];
    blocks.forEach(function (block, blockIndex) {
      splitSentences(block.text, options && options.maxLength).forEach(function (text, index) {
        output.push({
          id: block.id + "-" + index,
          text: text,
          target: block.target,
          blockId: block.blockId || block.id,
          blockIndex: blockIndex
        });
      });
    });
    return output;
  }

  contentNamespace.normalize = normalize;
  contentNamespace.segment = segment;
  contentNamespace.clean = clean;
})(typeof window === "object" ? window : globalThis);
