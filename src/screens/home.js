/* Início: saudação, "Seu próximo passo", as 5 áreas, resumo do progresso e atalhos de apoio. */
(function (root) {
  "use strict";

  var Byte = root.Byte;
  var util = Byte.util;
  var html = util.html;
  var ui = Byte.ui;
  var P = Byte.progress;

  /* O título e a ação principal dependem do momento da pessoa. */
  function nextStep(app) {
    var state = app.state;
    if (!state.tutorialDone) return { eyebrow: "Vamos começar juntos", title: "Conhecer o Byte", text: "Pratique o toque, o encaixe e o avanço antes do primeiro módulo.", label: "Conhecer o Byte", action: "home.start" };
    if (!state.level) return { eyebrow: "Seu próximo passo", title: "Um jeito de aprender que é seu", text: "Escolha o apoio que deixa você confortável. Pode mudar depois.", label: "Escolher meu ritmo", action: "home.start" };
    if (app.hasActiveMission()) {
      var mission = app.activeMission();
      var stage = ui.STAGE_LABELS[mission.page];
      return { eyebrow: "Sua atividade está aqui", title: mission.module.title, text: stage ? "Você parou em: " + stage + "." : "", label: "Continuar de onde parei", action: "mission.resume", photo: mission.module.photo };
    }
    var next = P.recommended(app.catalog, state);
    if (next && next.done) return { eyebrow: "Tudo concluído", title: "Você terminou todos os módulos!", text: "Escolha um módulo para revisar no seu ritmo.", label: "Escolher um módulo", action: "nav", page: "modules" };
    return { eyebrow: "Seu próximo passo", title: next.module.title, text: next.detail, label: next.started ? "Continuar meu aprendizado" : "Começar a aprender", action: "home.start", photo: next.module.photo };
  }

  function areaCard(app, area) {
    var unlocked = P.isUnlocked(app.state);
    var locked = !unlocked && area.key !== "computer";
    var done = P.areaDoneCount(app.state, area);
    var status = locked ? "Conclua o primeiro módulo para liberar" : done + " de " + area.modules.length + " concluídos";
    return html`<li><button type="button" class="area-card${locked ? " is-locked" : ""}"${util.raw(locked ? " disabled" : ' data-action="' + (unlocked ? "home.area" : "home.start") + '"')} data-area="${area.key}" data-key="area:${area.key}" aria-label="${area.label}: ${area.description}. ${status}.">
      <img class="area-logo" src="${area.logo.src}" alt="${area.logo.alt}" width="44" height="44">
      <strong>${area.label}</strong><span class="area-description">${area.description}</span>
      <span class="area-status">${ui.icon(locked ? "lock" : done ? "check_circle" : "arrow_forward", "btn-glyph")}${locked ? "Bloqueado" : status}</span>
    </button></li>`;
  }

  function render(app) {
    var step = nextStep(app);
    var done = P.totals(app.catalog, app.state).done;
    return html`<div class="home stack">
      <section class="card home-feature" aria-labelledby="home-title">
        <div class="stack">
          <h1 id="home-title">Que bom ter você aqui.</h1>
          <div class="next-step">
            ${step.photo ? ui.photo(step.photo, "next-step-photo") : ""}
            <div><p class="eyebrow">${step.eyebrow}</p><h2>${step.title}</h2>${step.text ? html`<p class="muted">${step.text}</p>` : ""}</div>
          </div>
          <div class="row">
            ${ui.button({ variant: "primary", size: "lg", cls: "home-cta", action: step.action, data: step.page ? { page: step.page } : null, label: step.label, iconAfter: "arrow_forward", key: "home-cta" })}
            <span class="status">${ui.icon("check_circle", "btn-glyph")}Sem pressa. Tente quantas vezes quiser.</span>
          </div>
        </div>
        ${ui.companion(app, "home", { size: "hero", cls: "home-companion" })}
      </section>
      <section class="stack" aria-labelledby="areas-title" style="--gap:8px">
        <h2 id="areas-title">O que vamos descobrir?</h2>
        <ul class="grid area-grid">${app.catalog.areas.map(function (area) { return areaCard(app, area); })}</ul>
      </section>
      <div class="row">
        <span class="status">${ui.icon("check_circle", "btn-glyph")}${done} ${done === 1 ? "módulo concluído" : "módulos concluídos"}</span>
        ${ui.button({ variant: "ghost", action: "nav", data: { page: "adult" }, label: "Meu progresso", iconAfter: "arrow_forward", key: "home-progress" })}
        ${ui.button({ variant: "ghost", action: "nav", data: { page: "tutorial" }, icon: "touch_app", label: "Praticar movimentos", key: "home-tutorial" })}
        ${ui.button({ variant: "ghost", action: "nav", data: { page: "profile" }, icon: "volunteer_activism", label: "Meu ritmo", key: "home-profile" })}
      </div>
    </div>`;
  }

  /* Começar: tutorial → perfil → primeiro módulo → módulo recomendado (ou o mapa, se tudo estiver concluído). */
  Byte.actions["home.start"] = function (app) {
    var state = app.state;
    if (!state.tutorialDone) return app.go("tutorial");
    if (!state.level) return app.go("profile");
    if (!P.isUnlocked(state)) return app.openModule("computer", 0, true);
    var next = P.recommended(app.catalog, state);
    if (next && !next.done) return app.openModule(next.module.area, next.module.index, true);
    app.go("modules");
  };

  Byte.actions["home.area"] = function (app, element) {
    var browse = app.state.browse;
    browse.category = element.dataset.area;
    browse.page = 0;
    browse.query = "";
    browse.filter = "all";
    app.commit();
    app.go("modules");
  };

  Byte.screens.home = {
    render: render,
    voice: function (app) {
      var step = nextStep(app);
      return { id: "home", text: "Que bom ter você aqui. Seu próximo passo: " + step.title + ". Toque em " + step.label + " para seguir. Você também pode tocar no Byte para ouvir uma mensagem." };
    }
  };
})(typeof window !== "undefined" ? window : globalThis);
