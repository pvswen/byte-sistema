/* Boas-vindas: primeira visita, sem navegação. Pergunta como a pessoa prefere usar o Byte. */
(function (root) {
  "use strict";

  var Byte = root.Byte;
  var html = Byte.util.html;
  var ui = Byte.ui;

  var ROUTINE = [
    { icon: "visibility", title: "Veja com calma", text: "Fotos reais e botões bem visíveis para conhecer cada parte." },
    { icon: "touch_app", title: "Pratique sem pressa", text: "Não há relógio nem contagem regressiva. Tente quantas vezes quiser." },
    { icon: "stars", title: "Aprenda brincando", text: "Dicas carinhosas e um caça-palavras no fim de cada módulo." }
  ];

  function choice(mode, current, icon, title, text) {
    return ui.button({ variant: "choice", action: "welcome.voice", data: { mode: mode }, pressed: current === mode, icon: icon, voiceControl: true,
      label: html`<strong>${title}</strong><span>${text}</span>` });
  }

  function render(app) {
    var current = app.ui.welcomeVoice || (app.voiceMode() === "automatic" ? "voice" : app.ui.welcomeChosen ? "silent" : "");
    return html`<div class="welcome">
      <div class="stack">
        <section class="welcome-hero" aria-labelledby="welcome-title">
          ${ui.mascot({ size: "hero" })}
          <div class="bubble stack" id="byte-bubble" style="--gap:6px">
            <h1 id="welcome-title">Olá! Bem-vindo ao Byte!</h1>
            <p class="bubble-text">${app.mascotMessage("welcome")}</p>
            ${ui.button({ variant: "ghost", action: "welcome.listen", icon: "volume_up", label: "Ouvir o Byte falar", voiceControl: true })}
          </div>
        </section>
        <section class="card card-soft stack" aria-labelledby="routine-title">
          <h2 id="routine-title" class="eyebrow">O que vamos fazer juntos</h2>
          <ol class="stack routine">${ROUTINE.map(function (step) {
            return html`<li>${ui.icon(step.icon, "routine-icon")}<span><strong>${step.title}</strong><br><span class="muted">${step.text}</span></span></li>`;
          })}</ol>
        </section>
      </div>
      <section class="card stack" aria-labelledby="choice-title">
        <h2 id="choice-title">Como você prefere usar o Byte hoje?</h2>
        <p class="muted">Escolha seu conforto. Você pode mudar quando quiser em Ajustes.</p>
        <div class="stack" role="group" aria-labelledby="choice-title" style="--gap:10px">
          ${choice("voice", current, "volume_up", "Quero ouvir o Byte", "O Byte lê as orientações de cada tela em voz alta.")}
          ${choice("silent", current, "volume_off", "Prefiro em silêncio", "Você lê no seu tempo, sem leitura por voz.")}
        </div>
        ${ui.toggle({ id: "welcome-music", action: "welcome.music", label: "Música de fundo calma", description: "Melodia suave. Desligada por padrão.", on: app.state.settings.music, onLabel: "Ligada", offLabel: "Desligada" })}
        ${ui.button({ variant: "primary", size: "lg", cls: "welcome-start", action: "welcome.start", icon: "rocket_launch", label: "Começar Minha Aventura!", iconAfter: "arrow_forward" })}
      </section>
    </div>`;
  }

  var actions = Byte.actions;

  /* Antes da escolha a voz está desligada; o botão do balão permite uma prévia pedida pela pessoa. */
  actions["welcome.listen"] = function (app) {
    app.say("Olá! Bem-vindo ao Byte! " + app.mascotMessage("welcome"), { id: "welcome-greeting", preview: true });
  };

  actions["welcome.voice"] = function (app, element) {
    var voice = element.dataset.mode === "voice";
    app.ui.welcomeChosen = true;
    app.ui.welcomeVoice = voice ? "voice" : "silent";
    app.voice.controller.stop("choice");
    app.voice.controller.configure({ mode: voice ? "automatic" : "off" });
    app.commit();
    app.render();
    if (voice) app.say("Combinado! Eu vou ler as orientações de cada tela para você.", { id: "welcome-voice-on" });
  };

  actions["welcome.music"] = function (app) {
    app.state.settings.music = !app.state.settings.music;
    app.commit();
    app.syncMusic();
    app.render();
  };

  actions["welcome.start"] = function (app) {
    if (!app.ui.welcomeChosen) app.voice.controller.configure({ mode: app.voiceMode() === "automatic" ? "automatic" : "off" });
    app.state.introDone = true;
    app.commit();
    app.go("home");
  };

  Byte.screens.welcome = { render: render, mascot: "hero" };
})(typeof window !== "undefined" ? window : globalThis);
