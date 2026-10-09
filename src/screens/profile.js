/* Perfil de apoio: três níveis que mudam de fato a experiência (ver Byte.progress.LEVELS). */
(function (root) {
  "use strict";

  var Byte = root.Byte;
  var html = Byte.util.html;
  var ui = Byte.ui;

  var CHOICES = [
    { level: 1, icon: "cruelty_free", title: "Mais autonomia", text: "Desafios um pouco maiores e menos repetição.", detail: "4 alternativas · dica quando pedir · palavras em todas as direções" },
    { level: 2, icon: "volunteer_activism", title: "Mais apoio", text: "Instruções divididas, repetição e pistas visuais.", detail: "3 alternativas · dica depois de um erro · palavras no sentido da leitura" },
    { level: 3, icon: "hourglass_bottom", title: "Uma ação por vez", text: "Máxima simplicidade e tempo sem limite.", detail: "2 alternativas · dica sempre visível · palavras só em linhas e colunas · movimento reduzido" }
  ];

  function render(app) {
    var current = app.state.level;
    return html`<div class="profile stack">
      <section class="profile-intro" aria-labelledby="profile-title">
        <div class="stack">
          <h1 id="profile-title">Escolha o ritmo que combina com você</h1>
          <p class="profile-note">Isso não é uma avaliação. O perfil muda a quantidade de apoio em cada etapa, e você pode trocar quando quiser.</p>
        </div>
        ${ui.companion(app, "profile")}
      </section>
      <ul class="grid" style="--min:260px" aria-label="Ritmos de apoio">${CHOICES.map(function (choice) {
        var on = current === choice.level;
        return html`<li>${ui.button({
          variant: "choice", cls: "level-card", action: "profile.choose", data: { level: choice.level }, pressed: on, icon: choice.icon, key: "level:" + choice.level,
          label: html`<strong>${choice.title}</strong><span>${choice.text}</span><small>${choice.detail}</small>`, iconAfter: on ? "check_circle" : "arrow_forward"
        })}</li>`;
      })}</ul>
    </div>`;
  }

  Byte.actions["profile.choose"] = function (app, element) {
    var level = Number(element.dataset.level);
    var state = app.state;
    state.level = level;
    if (Byte.progress.levelConfig(level).reduceMotion) state.settings.reduceMotion = true;
    app.ui.crossword = null;
    app.ui.activity = null;
    app.commit();
    var pending = app.ui.pendingModule;
    app.ui.pendingModule = null;
    if (pending) return app.openModule(pending.area, pending.index, true);
    if (!Byte.progress.isUnlocked(state)) return app.openModule("computer", 0, true);
    app.go("modules");
  };

  Byte.screens.profile = {
    render: render,
    voice: function () {
      return { id: "profile", text: "Perfil de apoio. Escolha o ritmo que combina com você: mais autonomia, mais apoio ou uma ação por vez. Isso não é uma avaliação, e você pode trocar quando quiser." };
    }
  };
})(typeof window !== "undefined" ? window : globalThis);
