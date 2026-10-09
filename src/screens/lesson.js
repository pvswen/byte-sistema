/* Veja: 3 lições por módulo (Veja a Imagem, Entenda a Ideia, Como Usar), com foto real e Dica Amiga do Byte. */
(function (root) {
  "use strict";

  var Byte = root.Byte;
  var util = Byte.util;
  var html = util.html;
  var ui = Byte.ui;
  var P = Byte.progress;
  var doc = root.document;

  /* Perfis 2 e 3 dividem o texto em frases curtas. */
  function parts(text) {
    return String(text).split(/(?<=[.!?])\s+(?=[A-ZÀ-Ý0-9])/).filter(Boolean);
  }

  function lessonState(app) {
    var module = app.currentModule();
    var entry = app.entry(module);
    var index = Math.min(module.lessons.length - 1, Math.max(0, entry.lessonIndex | 0));
    var lesson = module.lessons[index];
    var level = app.level();
    var list = level.splitLessons ? parts(lesson.text) : [lesson.text];
    var stepByStep = app.state.level === 3;
    var lessonUi = app.ui.lesson || (app.ui.lesson = { key: "", part: 0 });
    var key = module.id + ":" + index;
    if (lessonUi.key !== key) { lessonUi.key = key; lessonUi.part = 0; }
    var part = stepByStep ? Math.min(lessonUi.part, list.length - 1) : list.length - 1;
    return { module: module, entry: entry, index: index, lesson: lesson, parts: list, part: part, stepByStep: stepByStep };
  }

  function lessonText(view) {
    if (view.parts.length === 1) return html`<p class="lesson-text" id="lesson-text">${view.lesson.text}</p>`;
    if (view.stepByStep) {
      return html`<div class="lesson-text lesson-part" id="lesson-text">
        <p class="part-count">Parte ${view.part + 1} de ${view.parts.length}</p>
        <p class="part-text" aria-live="polite">${view.parts[view.part]}</p>
      </div>`;
    }
    return html`<ol class="lesson-text lesson-list" id="lesson-text">${view.parts.map(function (sentence) { return html`<li>${sentence}</li>`; })}</ol>`;
  }

  function render(app) {
    var view = lessonState(app);
    var module = view.module;
    var isLast = view.index === module.lessons.length - 1;
    var moreParts = view.stepByStep && view.part < view.parts.length - 1;
    var nextLabel = moreParts ? "Continuar lendo" : isLast ? "Pronto! Ir para o Pratique" : "Próxima Etapa: " + module.lessons[view.index + 1].title;
    var tabs = ui.tabs({
      label: "Etapas da lição", action: "lesson.step", cls: "lesson-tabs", controls: "lesson-panel",
      items: module.lessons.map(function (lesson, index) {
        var done = view.entry.lessons.indexOf(index) >= 0;
        return { id: "lesson-tab-" + index, label: (index + 1) + ". " + lesson.title, detail: done ? "Vista" : lesson.description, icon: done ? "check_circle" : null, selected: index === view.index, data: { step: index } };
      })
    });
    return html`<div class="duo lesson" data-swipe="${app.state.settings.lessonSwipe ? "on" : "off"}">
      <section class="card stack" aria-label="Imagem da lição">
        <figure class="lesson-photo">${ui.photo(view.lesson.image, "photo")}</figure>
        ${ui.companion(app, "lesson", { size: "mid" })}
      </section>
      <section class="card stack" id="lesson-panel" role="tabpanel" aria-labelledby="lesson-tab-${view.index}">
        ${tabs}
        <div><p class="eyebrow">Etapa ${view.index + 1} de ${module.lessons.length}</p><h1>${view.lesson.title}: ${module.topic.name}</h1></div>
        ${lessonText(view)}
        <aside class="tip-card" aria-labelledby="tip-title">
          <h2 id="tip-title" class="small">${ui.icon("lightbulb", "btn-glyph")}${app.templates.feedback.lessonTipTitle} (${view.lesson.tipTitle})</h2>
          <p>${view.lesson.tip}</p>
        </aside>
        <div class="row actions">
          ${app.voiceMode() !== "off" ? ui.button({ action: "lesson.listen", icon: "hearing", square: true, ariaLabel: "Ouvir o Byte", title: "Ouvir o Byte", voiceControl: true, cls: "listen-button" }) : ""}
          ${view.index > 0 || (view.stepByStep && view.part > 0) ? ui.button({ cls: "push", action: "lesson.prev", icon: "arrow_back", square: true, ariaLabel: view.stepByStep && view.part > 0 ? "Parte anterior" : "Etapa anterior", title: view.stepByStep && view.part > 0 ? "Parte anterior" : "Etapa anterior", key: "lesson-prev" }) : ""}
          ${ui.button({ variant: "primary", cls: view.index > 0 || view.part > 0 ? "" : "push", action: "lesson.next", icon: moreParts || !isLast ? "arrow_forward" : "touch_app", label: nextLabel, key: "lesson-next" })}
        </div>
      </section>
    </div>`;
  }

  function goStep(app, index) {
    var module = app.currentModule();
    app.entry(module).lessonIndex = Math.max(0, Math.min(module.lessons.length - 1, index));
    app.ui.lesson = null;
    app.go("lesson");
  }

  var actions = Byte.actions;
  actions["lesson.step"] = function (app, element) { goStep(app, Number(element.dataset.step)); };

  actions["lesson.next"] = function (app) {
    var view = lessonState(app);
    if (view.stepByStep && view.part < view.parts.length - 1) {
      app.ui.lesson.part += 1;
      app.render();
      app.readPage("automatic");
      return;
    }
    var module = view.module;
    var entry = view.entry;
    if (entry.lessons.indexOf(view.index) < 0) entry.lessons.push(view.index);
    if (view.index < module.lessons.length - 1) return goStep(app, view.index + 1);
    var pending = module.lessons.findIndex(function (_, index) { return entry.lessons.indexOf(index) < 0; });
    if (pending >= 0) return goStep(app, pending);
    app.ui.activity = null;
    app.go("activity");
  };

  actions["lesson.prev"] = function (app) {
    var view = lessonState(app);
    if (view.stepByStep && view.part > 0) {
      app.ui.lesson.part -= 1;
      app.render();
      return;
    }
    if (view.index > 0) goStep(app, view.index - 1);
  };

  actions["lesson.listen"] = function (app) {
    var view = lessonState(app);
    app.say(view.parts.slice(0, view.part + 1).join(" ") + " " + app.templates.feedback.lessonTipTitle + ": " + view.lesson.tip, { id: "lesson-listen-" + view.index });
  };

  /* Deslizar para trocar de etapa: só toque e só com a opção ligada em Ajustes. */
  function swipeHandlers(app) {
    var start = null;
    return {
      pointerdown: function (event) {
        if (!app.state.settings.lessonSwipe || event.pointerType === "mouse" || event.isPrimary === false) return;
        if (!event.target.closest || !event.target.closest(".lesson") || event.target.closest("button, a, input, select")) return;
        start = { x: event.clientX, y: event.clientY, time: Date.now() };
      },
      pointerup: function (event) {
        if (!start) return;
        var dx = event.clientX - start.x;
        var dy = Math.abs(event.clientY - start.y);
        var quick = Date.now() - start.time < 800;
        start = null;
        if (Math.abs(dx) < 45 || dy > 65 || !quick) return;
        app.haptic("tap");
        if (dx < 0) actions["lesson.next"](app);
        else actions["lesson.prev"](app);
      },
      pointercancel: function () { start = null; }
    };
  }

  Byte.screens.lesson = {
    render: render,
    after: function (app) {
      app.ui.pointer = swipeHandlers(app);
      var body = doc.querySelector(".lesson");
      if (body) body.style.touchAction = app.state.settings.lessonSwipe ? "pan-y" : "";
    },
    voice: function (app) {
      var view = lessonState(app);
      var text = view.parts.slice(view.stepByStep ? view.part : 0, view.part + 1).join(" ");
      var blocks = [{ id: "title", text: "Etapa " + (view.index + 1) + ". " + view.lesson.title + ". Tema: " + view.module.topic.name + "." }, { id: "text", text: text }];
      if (!view.stepByStep || view.part === view.parts.length - 1) blocks.push({ id: "tip", text: app.templates.feedback.lessonTipTitle + ": " + view.lesson.tip });
      return { id: "lesson-" + view.module.id + "-" + view.index + "-" + view.part, blocks: blocks };
    }
  };
})(typeof window !== "undefined" ? window : globalThis);
