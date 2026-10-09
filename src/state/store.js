/* Store único: carrega byte-state-v2 (ou migra as chaves antigas), persiste a cada commit e avisa as telas. */
(function (root) {
  "use strict";

  var Byte = root.Byte = root.Byte || {};
  var schema = Byte.stateSchema || (typeof require === "function" ? require("./migrate.js") : null);

  function createStore(options) {
    var config = options || {};
    var storage = config.storage;
    var key = config.key || schema.STATE_KEY;
    var migrated = false;
    var state;

    var saved = storage.readJSON(key);
    if (saved && saved.version === 2) {
      state = schema.normalizeState(saved);
    } else if (schema.hasLegacy(function (name) { return storage.get(name); })) {
      state = schema.migrateLegacy(function (name) { return storage.get(name); });
      migrated = true;
    } else {
      state = schema.defaults();
    }

    var listeners = [];

    function save() { return storage.writeJSON(key, state); }

    function commit() {
      save();
      listeners.slice().forEach(function (listener) {
        try { listener(state); } catch (error) { /* uma tela não derruba as outras */ }
      });
    }

    if (migrated) save();

    return {
      get state() { return state; },
      commit: commit,
      save: save,
      reset: function () { state = schema.defaults(); commit(); },
      subscribe: function (listener) {
        listeners.push(listener);
        return function () { var index = listeners.indexOf(listener); if (index >= 0) listeners.splice(index, 1); };
      },
      migrated: migrated,
      key: key,
      storage: storage
    };
  }

  Byte.store = { createStore: createStore };
  if (typeof module === "object" && module.exports) module.exports = Byte.store;
})(typeof window !== "undefined" ? window : globalThis);
