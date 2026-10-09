/* Conclusão: Byte comemorando, troféu, foto do módulo e o próximo passo. */
(function (root) {
  "use strict";

  var Byte = root.Byte;
  var html = Byte.util.html;
  var ui = Byte.ui;
  var icon = ui.icon;
  var P = Byte.progress;

  function render(app) {
    var module = app.currentModule();
    var first = module.id === P.FIRST_MODULE;
    var time = app.ui.finalTime || app.state.finalTimes[module.id] || "00:00";
    var next = P.recommended(app.catalog, app.state);
    var actions;
    if (first) {
      actions = ui.button({ variant: "primary", action: "nav", data: { page: "modules" }, icon: "explore", label: "Explorar Mapa de Aventuras", iconAfter: "arrow_forward", key: "complete-main" });
    } else if (next && !next.done) {
      actions = [
        ui.button({ variant: "primary", action: "module.open", data: { area: next.module.area, index: next.module.index }, label: "Próximo módulo: " + next.module.topic.name, iconAfter: "arrow_forward", key: "complete-main" }),
        ui.button({ action: "nav", data: { page: "modules" }, icon: "apps", label: "Escolher outro módulo", key: "complete-other" })
      ];
    } else {
      actions = ui.button({ variant: "primary", action: "nav", data: { page: "modules" }, icon: "apps", label: "Escolher outro módulo", key: "complete-main" });
    }
    return html`<div class="duo complete">
      <section class="card center complete-celebration" aria-label="Comemoração">
        ${ui.companion(app, "complete", { size: "hero" })}
        <div class="row">${icon("emoji_events", "trophy")}${ui.photo(module.photo, "complete-photo")}</div>
      </section>
      <section class="card stack" aria-labelledby="complete-title">
        <h1 id="complete-title" class="display">Parabéns!</h1>
        <p class="complete-text">Você completou <strong>${module.title}</strong>.</p>
        <p class="status">${icon("schedule", "btn-glyph")}Tempo tranquilo do caça-palavras: <strong>${time}</strong></p>
        ${first ? html`<div class="card card-soft stack unlock-card">
          <p class="eyebrow">${icon("explore", "btn-glyph")} MAPA DE AVENTURAS DESBLOQUEADO</p>
          <h2>Você liberou todas as aventuras!</h2>
          <p>Agora as cinco áreas estão disponíveis para você explorar no seu ritmo.</p>
        </div>` : ""}
        <div class="row actions complete-actions">${actions}</div>
      </section>
    </div>`;
  }

  Byte.screens.complete = {
    render: render,
    enter: function (app) { app.sound("reward"); app.haptic("success"); },
    /* O Byte comemora com um pulo curto (só fora do modo calmo e sem movimento reduzido). */
    after: function (app) {
      var mascot = root.document.querySelector(".mascot");
      if (!mascot || app.motionReduced() || app.ui.celebratedVisit === app.ui.visit) return;
      app.ui.celebratedVisit = app.ui.visit;
      mascot.dataset.state = "interacting";
      root.setTimeout(function () { if (mascot.dataset.state === "interacting") mascot.dataset.state = "idle"; }, 220);
    },
    voice: function (app) {
      var module = app.currentModule();
      if (module.id === P.FIRST_MODULE) return { id: "complete-first", text: "Parabéns! Você concluiu sua primeira missão e desbloqueou o Mapa de Aventuras. Agora você pode explorar todas as áreas no seu ritmo." };
      return { id: "complete-" + module.id, text: "Parabéns! Você completou " + module.title + ". O tempo tranquilo do caça-palavras foi " + (app.ui.finalTime || app.state.finalTimes[module.id] || "zero") + "." };
    }
  };
})(typeof window !== "undefined" ? window : globalThis);
