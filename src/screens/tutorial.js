/* Tutorial de gestos: 1. Toque, 2. Encaixe (arrastar, tocar ou teclado), 3. Avanço. */
(function (root) {
  "use strict";

  var Byte = root.Byte;
  var html = Byte.util.html;
  var ui = Byte.ui;
  var icon = ui.icon;
  var doc = root.document;

  var STEPS = [
    { label: "Toque", icon: "touch_app", title: "Vamos praticar o toque", text: "Toque ou clique uma vez no botão colorido.",
      audio: "Passo 1 de 3: praticar o toque. Toque uma vez no botão colorido. Não é preciso tocar muitas vezes." },
    { label: "Encaixe", icon: "star", title: "Vamos praticar o encaixe", text: "Arraste a estrela até a Mesa de Encaixe. Se preferir, toque na estrela ou use Enter.",
      audio: "Passo 2 de 3: praticar o encaixe. Segure a estrela, leve até a mesa de encaixe e solte. Se preferir, toque na estrela ou pressione Enter." },
    { label: "Avanço", icon: "arrow_forward", title: "Vamos praticar o avanço", text: "Ao terminar uma etapa, use o botão de avançar para continuar.",
      audio: "Passo 3 de 3: praticar o avanço. Toque no botão para praticar como ir para a próxima tela." }
  ];

  function demo(app) {
    var t = app.ui.tutorial;
    if (t.step === 1) {
      return html`<div class="drag-zone${t.over ? " is-over" : ""}${t.done ? " is-done" : ""}">
        <div class="drop-target" id="drop-target">${icon(t.done ? "check_circle" : "star_border", "drop-icon")}
          <strong>${t.done ? "Encaixado!" : "Mesa de Encaixe"}</strong><span>${t.done ? "A estrela chegou ao lugar certo." : "Solte a estrela aqui"}</span></div>
        ${t.done ? "" : html`<button type="button" class="drag-star" data-action="tutorial.star" data-key="drag-star" aria-label="Estrela: arraste até a Mesa de Encaixe, ou toque nela para encaixar" aria-describedby="tutorial-feedback">${icon("star", "star-icon")}</button>`}
      </div>`;
    }
    var tap = t.step === 0;
    return html`<div class="practice-zone">${t.done
      ? html`<p class="practice-done">${icon("check_circle", "btn-glyph")}${tap ? "Muito bem! Você tocou!" : "Avanço praticado!"}</p>`
      : ui.button({ variant: "primary", size: "lg", action: tap ? "tutorial.tap" : "tutorial.advance", icon: tap ? "touch_app" : "arrow_forward", label: tap ? "Toque no botão do Byte!" : "Toque para praticar o avanço" })}</div>`;
  }

  function feedbackText(app) {
    var t = app.ui.tutorial;
    if (t.message) return t.message;
    if (t.step === 0) return t.done ? "Muito bem! Você aprendeu a tocar no botão." : "Toque uma vez no botão acima.";
    if (t.step === 1) return t.done ? "Muito bem! A estrela foi encaixada." : "Arraste a estrela até a mesa ou toque nela.";
    return t.done ? "Muito bem! Você praticou todos os gestos do Byte." : "Toque no botão para praticar como ir para a próxima tela.";
  }

  function render(app) {
    var t = app.ui.tutorial;
    var step = STEPS[t.step];
    var kind = t.done ? "is-ok" : t.messageKind || "";
    return html`<div class="tutorial stack">
      <ol class="stepper" aria-label="Passos do tutorial">${STEPS.map(function (item, index) {
        var done = index < t.step || (index === t.step && t.done);
        return html`<li class="step${done ? " is-done" : ""}"${Byte.util.raw(index === t.step ? ' aria-current="step"' : "")}>${icon(done ? "check_circle" : item.icon, "btn-glyph")}${index + 1}. ${item.label}${done ? html`<span class="sr-only"> (concluído)</span>` : ""}</li>`;
      })}</ol>
      <div class="tutorial-body">
        <section class="card stack" aria-labelledby="tutorial-title">
          ${ui.companion(app, "tutorial", { size: "mid" })}
          <h1 id="tutorial-title">${step.title}</h1>
          <p class="tutorial-text">${step.text}</p>
          ${app.voiceMode() !== "off" ? ui.button({ action: "tutorial.listen", icon: "hearing", label: "Ouvir instrução", voiceControl: true }) : ""}
        </section>
        <section class="card stack" aria-label="Área de prática">
          ${demo(app)}
          <p class="feedback ${kind}" id="tutorial-feedback" aria-live="polite">${icon(t.done ? "check_circle" : kind === "is-retry" ? "replay" : "lightbulb", "btn-glyph")}<span>${feedbackText(app)}</span></p>
          <div class="row">${t.done
            ? ui.button({ variant: "primary", size: "lg", cls: "push", action: "tutorial.next", label: t.step === 2 ? "Concluir tutorial" : "Próximo passo", iconAfter: "arrow_forward", key: "tutorial-next" })
            : html`<p class="status">${icon("info", "btn-glyph")}Faça a ação acima para liberar o próximo passo.</p>`}</div>
        </section>
      </div>
    </div>`;
  }

  function complete(app, message) {
    var t = app.ui.tutorial;
    t.done = true;
    t.over = false;
    t.message = "";
    t.messageKind = "";
    app.sound("reward");
    app.haptic("success");
    app.ui.focusRequest = "tutorial-next";
    app.render();
    app.feedback(message, "tutorial-done-" + t.step);
  }

  var actions = Byte.actions;
  actions["tutorial.tap"] = function (app) { complete(app, "Muito bem! Você concluiu este treino. Agora pode avançar."); };
  actions["tutorial.advance"] = function (app) { complete(app, "Muito bem! Você praticou o avanço. Agora pode concluir o tutorial."); };
  actions["tutorial.star"] = function (app) {
    var t = app.ui.tutorial;
    if (t.suppressClick) { t.suppressClick = false; return; }
    if (t.done) return;
    complete(app, "Perfeito! A estrela chegou à mesa. Agora você pode avançar.");
  };
  actions["tutorial.listen"] = function (app) { app.say(STEPS[app.ui.tutorial.step].audio, { id: "tutorial-step-" + app.ui.tutorial.step }); };
  actions["tutorial.next"] = function (app) {
    var t = app.ui.tutorial;
    if (!t.done) return;
    if (t.step < 2) {
      app.ui.tutorial = { step: t.step + 1, done: false };
      return app.go("tutorial");
    }
    var state = app.state;
    state.tutorialDone = true;
    app.commit();
    var pending = app.ui.pendingModule;
    app.ui.pendingModule = null;
    if (!state.level) { app.ui.pendingModule = pending; return app.go("profile"); }
    if (pending) return app.openModule(pending.area, pending.index, true);
    if (!Byte.progress.isUnlocked(state)) return app.openModule("computer", 0, true);
    app.go("home");
  };

  /* Arraste com Pointer Events e captura do ponteiro. */
  function overTarget(event) {
    var target = doc.getElementById("drop-target");
    if (!target) return false;
    var box = target.getBoundingClientRect();
    return event.clientX >= box.left && event.clientX <= box.right && event.clientY >= box.top && event.clientY <= box.bottom;
  }

  function setFeedback(app, text, kind) {
    var t = app.ui.tutorial;
    t.message = text;
    t.messageKind = kind;
    var node = doc.getElementById("tutorial-feedback");
    if (node) {
      node.className = "feedback " + kind;
      node.querySelector("span").textContent = text;
    }
  }

  function dragHandlers(app) {
    var drag = null;
    return {
      pointerdown: function (event) {
        var star = event.target.closest && event.target.closest(".drag-star");
        if (!star || app.ui.tutorial.done || (event.button != null && event.button !== 0)) return;
        drag = { id: event.pointerId, x: event.clientX, y: event.clientY, moved: false, star: star };
        try { star.setPointerCapture(event.pointerId); } catch (error) { /* sem captura */ }
        star.classList.add("is-dragging");
        doc.body.classList.add("is-dragging");
      },
      pointermove: function (event) {
        if (!drag || event.pointerId !== drag.id) return;
        var dx = event.clientX - drag.x;
        var dy = event.clientY - drag.y;
        if (Math.hypot(dx, dy) > 8) drag.moved = true;
        drag.star.style.setProperty("--drag-x", dx + "px");
        drag.star.style.setProperty("--drag-y", dy + "px");
        var over = overTarget(event);
        var t = app.ui.tutorial;
        if (over !== Boolean(t.over)) {
          t.over = over;
          var zone = doc.querySelector(".drag-zone");
          if (zone) zone.classList.toggle("is-over", over);
          setFeedback(app, over ? "Muito bem. Solte a estrela aqui!" : "Leve a estrela até a Mesa de Encaixe.", over ? "is-ok" : "");
        }
      },
      pointerup: function (event) {
        if (!drag || event.pointerId !== drag.id) return;
        var current = drag;
        drag = null;
        doc.body.classList.remove("is-dragging");
        if (!current.moved) { current.star.classList.remove("is-dragging"); return; }
        app.ui.tutorial.suppressClick = true;
        root.setTimeout(function () { app.ui.tutorial.suppressClick = false; }, 400);
        if (overTarget(event)) {
          complete(app, "Perfeito! A estrela chegou à mesa. Agora você pode avançar.");
        } else {
          current.star.classList.remove("is-dragging");
          current.star.style.removeProperty("--drag-x");
          current.star.style.removeProperty("--drag-y");
          app.ui.tutorial.over = false;
          var zone = doc.querySelector(".drag-zone");
          if (zone) zone.classList.remove("is-over");
          setFeedback(app, "Tudo bem tentar de novo! Arraste até a mesa ou apenas toque na estrela.", "is-retry");
        }
      },
      pointercancel: function () {
        if (!drag) return;
        drag.star.classList.remove("is-dragging");
        drag.star.style.removeProperty("--drag-x");
        drag.star.style.removeProperty("--drag-y");
        drag = null;
        doc.body.classList.remove("is-dragging");
      }
    };
  }

  Byte.screens.tutorial = {
    render: render,
    enter: function (app, previous) { if (previous !== "tutorial") app.ui.tutorial = { step: 0, done: false }; },
    after: function (app) { app.ui.pointer = app.ui.tutorial.step === 1 && !app.ui.tutorial.done ? dragHandlers(app) : null; },
    voice: function (app) { return { id: "tutorial-" + app.ui.tutorial.step, text: STEPS[app.ui.tutorial.step].audio }; }
  };
})(typeof window !== "undefined" ? window : globalThis);
