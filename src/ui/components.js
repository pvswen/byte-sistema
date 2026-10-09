/* Componentes reutilizáveis. Todos devolvem HTML confiável (util.raw) e usam data-action para eventos. */
(function (root) {
  "use strict";

  var Byte = root.Byte = root.Byte || {};
  var util = Byte.util;
  var html = util.html;
  var raw = util.raw;
  var esc = util.esc;
  var icon = function (name, cls) { return Byte.ui.icon(name, cls || "btn-glyph"); };

  function dataAttrs(data) {
    if (!data) return "";
    return Object.keys(data).map(function (name) {
      var value = data[name];
      return value == null || value === false ? "" : " data-" + name + '="' + esc(value) + '"';
    }).join("");
  }

  /*
   * Botão: variant primary (um por estado), secondary (contorno) ou ghost (texto); size "lg"; square = só ícone (exige ariaLabel).
   * key identifica o controle entre renderizações para devolver o foco.
   */
  function button(o) {
    o = o || {};
    var cls = ["btn", "btn-" + (o.variant || "secondary"), o.size === "lg" ? "btn-lg" : "", o.square ? "btn-sq" : "", o.cls || ""].filter(Boolean).join(" ");
    var key = o.key || (o.action ? o.action + (o.data ? ":" + Object.keys(o.data).map(function (k) { return o.data[k]; }).join(":") : "") : "");
    var attributes = ' type="' + (o.type || "button") + '" class="' + esc(cls) + '"' +
      (o.action ? ' data-action="' + esc(o.action) + '"' : "") + dataAttrs(o.data) +
      (key ? ' data-key="' + esc(key) + '"' : "") +
      (o.disabled ? " disabled" : "") +
      (o.ariaLabel ? ' aria-label="' + esc(o.ariaLabel) + '"' : "") +
      (o.title ? ' title="' + esc(o.title) + '"' : "") +
      (o.pressed != null ? ' aria-pressed="' + Boolean(o.pressed) + '"' : "") +
      (o.current ? ' aria-current="' + esc(o.current) + '"' : "") +
      (o.noSound ? " data-no-sound" : "") +
      (o.voiceControl ? " data-voice-control" : "") +
      (o.id ? ' id="' + esc(o.id) + '"' : "") +
      (o.attrs || "");
    var label = o.label != null ? html`<span class="btn-label">${o.label}</span>` : "";
    return raw("<button" + attributes + ">" + (o.icon ? icon(o.icon) : "") + label + (o.iconAfter ? icon(o.iconAfter) : "") + "</button>");
  }

  /* Interruptor acessível (role=switch) com o estado escrito ao lado. */
  function toggle(o) {
    var on = Boolean(o.on);
    return html`<div class="setting-row">
      <div><span class="setting-title" id="${o.id}-label">${o.label}</span>${o.description ? html`<span class="setting-description">${o.description}</span>` : ""}</div>
      <button type="button" class="switch${on ? " is-on" : ""}" role="switch" aria-checked="${on}" aria-labelledby="${o.id}-label ${o.id}-state" data-action="${o.action}" data-key="${o.id}" id="${o.id}">
        <span class="switch-track" aria-hidden="true"><span class="switch-thumb"></span></span><span id="${o.id}-state">${on ? o.onLabel : o.offLabel}</span>
      </button>
    </div>`;
  }

  /* Abas navegáveis com setas, Home e End (o teclado é tratado em app.js). */
  function tabs(o) {
    return html`<div class="tabs ${o.cls || ""}" role="tablist" aria-label="${o.label}">${o.items.map(function (item) {
      return raw('<button type="button" role="tab" class="tab" id="' + esc(item.id) + '" aria-selected="' + Boolean(item.selected) + '"' +
        (o.controls ? ' aria-controls="' + esc(o.controls) + '"' : "") + ' tabindex="' + (item.selected ? 0 : -1) + '" data-action="' + esc(o.action) + '"' + dataAttrs(item.data) + ' data-key="' + esc(item.id) + '">' +
        (item.image ? '<img class="tab-logo" src="' + esc(item.image.src) + '" alt="' + esc(item.image.alt) + '" width="26" height="26">' : item.icon ? icon(item.icon) : "") +
        '<span class="tab-text"><span>' + esc(item.label) + "</span>" + (item.detail ? '<span class="tab-detail">' + esc(item.detail) + "</span>" : "") + "</span></button>");
    })}</div>`;
  }

  function pager(o) {
    if (o.count <= 1) return "";
    return html`<nav class="pager" aria-label="${o.label}">
      ${button({ action: o.action, data: { page: o.page - 1 }, square: true, ariaLabel: "Página anterior", icon: "arrow_back", disabled: o.page <= 0, key: o.action + ":prev" })}
      <span class="pager-status" aria-live="polite">Página ${o.page + 1} de ${o.count}</span>
      ${button({ action: o.action, data: { page: o.page + 1 }, square: true, ariaLabel: "Próxima página", icon: "arrow_forward", disabled: o.page >= o.count - 1, key: o.action + ":next" })}
    </nav>`;
  }

  function photo(image, cls, loading) {
    if (!image || !image.src) return "";
    return html`<img class="${cls || "photo"}" src="${image.src}" alt="${image.alt}" decoding="async"${raw(loading ? ' loading="' + loading + '"' : "")} draggable="false">`;
  }

  /* Cartão de módulo: foto, "NN. Título", detalhe da etapa e status. */
  function moduleCard(entry) {
    var module = entry.module;
    var state = entry.locked ? "is-locked" : entry.done ? "is-done" : entry.started ? "is-started" : "is-available";
    var label = (entry.locked ? "Bloqueado" : entry.action) + ": " + module.title + ". " + entry.status + ". " + entry.detail;
    return raw('<button type="button" class="module-card ' + state + '"' + (entry.locked ? " disabled" : ' data-action="module.open" data-area="' + esc(module.area) + '" data-index="' + module.index + '"') +
      ' data-key="module:' + esc(module.id) + '" aria-label="' + esc(label) + '">' + photo(module.photo, "module-card-photo", "lazy") +
      '<span class="module-card-body"><span class="module-card-title">' + esc(String(module.number).padStart(2, "0") + ". " + module.title) + "</span>" +
      '<span class="module-card-detail">' + esc(entry.detail) + '</span><span class="status module-card-status">' + icon(entry.icon) + esc(entry.status) + "</span></span></button>");
  }

  /* Etapas do módulo: Veja n/3 → Pratique n/16 → Palavras n/5, com o percentual total. */
  function journey(app, page) {
    var module = app.currentModule();
    var progress = app.currentProgress();
    var found = app.foundWords().length;
    var percent = Byte.progress.journey(module, progress, found);
    var steps = [
      { id: "lesson", label: "Veja", icon: "visibility", count: progress.lessons.length + "/" + module.lessons.length, done: progress.access.activity },
      { id: "activity", label: "Pratique", icon: "touch_app", count: progress.questions.length + "/" + module.questions.length, done: progress.access.crossword },
      { id: "crossword", label: "Palavras", icon: "manage_search", count: found + "/" + module.words.length, done: progress.done || found === module.words.length }
    ];
    var unlocked = Byte.progress.isUnlocked(app.state);
    return html`<div class="row journey">
      ${button({ variant: "ghost", cls: "back-button", action: "nav", data: { page: unlocked ? "modules" : "home" }, icon: "arrow_back", label: unlocked ? "Aventuras" : "Início", key: "back" })}
      <ol class="stepper" aria-label="Etapas do módulo ${module.title}">${steps.map(function (step, index) {
        var locked = !progress.access[step.id];
        var current = page === step.id;
        var reason = locked ? "Conclua " + steps[index - 1].label + " para liberar " + step.label + "." : "";
        var status = locked ? "bloqueada. " + reason : step.done ? "concluída" : current ? "etapa atual" : "a fazer";
        return raw('<li><button type="button" class="step' + (step.done ? " is-done" : "") + '"' + (locked ? " disabled" : ' data-action="module.stage" data-page="' + step.id + '"') +
          (current ? ' aria-current="step"' : "") + ' data-key="journey:' + step.id + '" aria-label="Etapa ' + esc(step.label) + ", " + esc(step.count) + ", " + esc(status) + '"' + (locked ? ' title="' + esc(reason) + '"' : "") + ">" +
          icon(locked ? "lock" : step.done && !current ? "check_circle" : step.icon) + esc(step.label) + ' <span class="step-count">' + esc(step.count) + "</span></button></li>");
      })}</ol>
      <div class="row journey-total push" role="progressbar" aria-label="Progresso total do módulo" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${percent}" aria-valuetext="${percent}%">
        <span class="small muted">${percent}%</span><span class="meter fill" aria-hidden="true"><span style="width:${percent}%"></span></span>
      </div>
    </div>`;
  }

  /* Balão do Byte: clicável e acessível por teclado para repetir a fala. */
  function bubble(app, text, o) {
    o = o || {};
    var voiceOn = app.voiceMode() !== "off";
    return html`<div class="bubble ${o.cls || ""}" id="byte-bubble" ${raw(voiceOn ? 'role="button" tabindex="0" data-action="mascot.repeat" data-voice-control data-key="bubble" aria-label="Ouvir de novo: ' + esc(text) + '"' : "")} aria-live="polite">
      ${o.title ? html`<strong class="bubble-title">${o.title}</strong>` : ""}<span class="bubble-text">${text}</span>
      ${voiceOn ? html`<span class="bubble-hint" aria-hidden="true">${icon("volume_up", "bubble-icon")}</span>` : ""}
    </div>`;
  }

  /* Byte + balão lado a lado; o balão nunca cobre controles. */
  function companion(app, screen, o) {
    o = o || {};
    return html`<div class="companion ${o.cls || ""}">${Byte.ui.mascot({ size: o.size || "small" })}${bubble(app, o.text || app.mascotMessage(screen), o)}</div>`;
  }

  Byte.ui = Byte.ui || {};
  Object.assign(Byte.ui, {
    button: button, toggle: toggle, tabs: tabs, pager: pager, photo: photo, moduleCard: moduleCard,
    journey: journey, bubble: bubble, companion: companion, dataAttrs: dataAttrs
  });
})(typeof window !== "undefined" ? window : globalThis);
