/* Acesso ao armazenamento local que nunca lança erro: modo privado ou bloqueio usam memória. */
(function (root) {
  "use strict";

  var Byte = root.Byte = root.Byte || {};

  function memoryBackend() {
    var values = {};
    return {
      getItem: function (key) { return Object.prototype.hasOwnProperty.call(values, key) ? values[key] : null; },
      setItem: function (key, value) { values[key] = String(value); },
      removeItem: function (key) { delete values[key]; },
      key: function (index) { return Object.keys(values)[index] || null; },
      get length() { return Object.keys(values).length; }
    };
  }

  function createStorage(backend) {
    var memory = memoryBackend();
    var store = null;
    try {
      if (backend && typeof backend.getItem === "function") {
        backend.getItem("byte-probe");
        store = backend;
      }
    } catch (error) { store = null; }
    var persistent = Boolean(store);

    function attempt(action, fallback) {
      if (store) {
        try { return action(store); } catch (error) { persistent = false; }
      }
      return fallback(memory);
    }

    return {
      get: function (key) {
        return attempt(function (s) { var value = s.getItem(key); return value == null ? memory.getItem(key) : value; }, function (m) { return m.getItem(key); });
      },
      set: function (key, value) {
        memory.setItem(key, value);
        return attempt(function (s) { s.setItem(key, value); return true; }, function () { return false; });
      },
      remove: function (key) {
        memory.removeItem(key);
        attempt(function (s) { s.removeItem(key); return true; }, function () { return false; });
      },
      readJSON: function (key) {
        var value = this.get(key);
        if (value == null) return null;
        try { return JSON.parse(value); } catch (error) { return null; }
      },
      writeJSON: function (key, value) { return this.set(key, JSON.stringify(value)); },
      isPersistent: function () { return persistent; }
    };
  }

  Byte.storage = { createStorage: createStorage, memoryBackend: memoryBackend };
  if (typeof module === "object" && module.exports) module.exports = Byte.storage;
})(typeof window !== "undefined" ? window : globalThis);
