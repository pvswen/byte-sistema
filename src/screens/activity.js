/* Pratique: 16 perguntas. Painel 1 "Observe com calma" e painel 2 "Escolha uma resposta". */
(function (root) {
  "use strict";

  var Byte = root.Byte;
  var util = Byte.util;
  var html = util.html;
  var raw = util.raw;
  var ui = Byte.ui;
  var icon = ui.icon;
  var doc = root.document;
  var LETTERS = ["A", "B", "C", "D"];

  /* Estado da pergunta atual (não persistido): retorno, dica, próxima liberada. */
  function view(app) {
    var module = app.currentModule();
    var entry = app.entry(module);
    var index = Math.min(module.questions.length - 1, Math.max(0, entry.questionIndex | 0));
    var question = module.questions[index];
    var key = module.id + ":" + index + ":" + (app.state.level || 1);
    var level = app.level();
    var answered = entry.questions.indexOf(index) >= 0;
    if (!app.ui.activity || app.ui.activity.key !== key) {
      app.ui.activity = { key: key, feedback: answered ? "correct" : "", nextReady: answered, wrong: -1, hint: level.hintFromStart && !answered };
    }
    return { module: module, entry: entry, index: index, question: question, answered: answered, level: level, state: app.ui.activity,
      options: Byte.catalog.visibleOptions(question, level.options) };
  }

  function nextButton(v) {
    var last = v.index === v.module.questions.length - 1;
    return ui.button({ variant: "primary", cls: "next-button", action: last ? "activity.finish" : "activity.next", icon: last ? "manage_search" : "arrow_forward",
      label: last ? "Ir para o caça-palavras" : "Próxima pergunta", key: "next-question" });
  }

  function hintCard(app, v) {
    return html`<div class="hint-card" role="note" aria-labelledby="hint-title" tabindex="-1" data-key="hint-card">
      <p>${icon("auto_awesome", "btn-glyph")}<strong id="hint-title">${app.templates.feedback.hintTitle}:</strong> ${v.question.hint}</p>
    </div>`;
  }

  function feedbackZone(app, v) {
    var s = v.state;
    if (s.feedback === "correct") {
      return html`<div class="row"><p class="feedback is-ok fill">${icon("check_circle", "btn-glyph")}<span>${app.templates.feedback.correct}</span></p>${s.nextReady ? nextButton(v) : ""}</div>`;
    }
    if (s.feedback === "wrong") return html`<p class="feedback is-retry">${icon("replay", "btn-glyph")}<span>${app.templates.feedback.wrong}</span></p>`;
    return "";
  }

  function listen(voiceOn, cls, action, iconName, label) {
    return voiceOn ? ui.button({ variant: "ghost", cls: "push " + cls, action: action, icon: iconName, label: "Ouvir", ariaLabel: label, title: label, voiceControl: true }) : "";
  }

  function render(app) {
    var v = view(app);
    var total = v.module.questions.length;
    var answered = v.entry.questions.length;
    var voiceOn = app.voiceMode() !== "off";
    var correct = v.state.feedback === "correct";
    return html`<div class="duo activity">
      <section class="card stack" aria-labelledby="observe-title">
        <div class="row">
          <h1 class="eyebrow" id="observe-title">Pergunta ${v.index + 1} de ${total}</h1><span class="small muted">Observe com calma</span>
          ${listen(voiceOn, "listen-question", "activity.listenQuestion", "hearing", "Ouvir pergunta")}
        </div>
        <span class="meter" role="progressbar" aria-label="Perguntas respondidas" aria-valuemin="0" aria-valuemax="${total}" aria-valuenow="${answered}" aria-valuetext="${answered} de ${total} respondidas"><span style="width:${Math.round(answered / total * 100)}%"></span></span>
        <figure class="question-photo">${ui.photo(v.question.image, "photo")}</figure>
        ${v.state.hint && !correct ? hintCard(app, v) : ""}
        <div class="row">
          ${ui.companion(app, "activity", { size: "mid", cls: "fill" })}
          ${v.state.hint || correct ? "" : ui.button({ cls: "hint-button", action: "activity.hint", icon: "auto_awesome", label: "Ver dica mágica", voiceControl: true, key: "hint-button" })}
        </div>
      </section>
      <section class="card stack" aria-labelledby="choose-title">
        <div class="row">
          <h2 class="eyebrow" id="choose-title">Escolha uma resposta</h2>
          ${listen(voiceOn, "listen-options", "activity.listenOptions", "format_list_numbered", "Ouvir alternativas")}
        </div>
        <p class="question-text" id="question-text">${v.question.text}</p>
        <ul class="stack options" aria-describedby="question-text" style="--gap:10px">${v.options.map(function (option, index) {
          var marked = correct && option === v.question.answer;
          var cls = "option" + (marked ? " is-correct" : "") + (v.state.wrong === index ? " is-wrong" : "");
          return html`<li class="row option-row">
            <button type="button" class="${cls}" data-action="activity.answer" data-option="${index}" data-key="option:${index}" data-no-sound data-voice-control aria-label="Opção ${LETTERS[index]}: ${option}${marked ? " (resposta certa)" : ""}"${raw(correct ? " disabled" : "")}>
              <span class="option-key" aria-hidden="true">${LETTERS[index]}</span><span class="fill">${option}</span>${marked ? icon("check_circle", "btn-glyph") : ""}
            </button>
            ${voiceOn ? ui.button({ square: true, cls: "option-listen", action: "activity.listenOption", data: { option: index }, icon: "volume_up", ariaLabel: "Ouvir opção " + LETTERS[index], voiceControl: true }) : ""}
          </li>`;
        })}</ul>
        <div id="feedback" aria-live="polite">${feedbackZone(app, v)}</div>
      </section>
    </div>`;
  }

  var actions = Byte.actions;

  actions["activity.answer"] = function (app, element) {
    if (app.ui.page !== "activity" || !app.currentProgress().access.activity) return;
    var v = view(app);
    if (v.state.feedback === "correct") return;
    if (app.speaking) app.stopSpeech("answer");
    var index = Number(element.dataset.option);
    var option = v.options[index];
    var moduleId = v.module.id;
    if (option === v.question.answer) {
      if (v.entry.questions.indexOf(v.index) < 0) v.entry.questions.push(v.index);
      v.state.feedback = "correct";
      v.state.wrong = -1;
      v.state.nextReady = false;
      app.commit();
      app.sound("reward", false);
      app.haptic("success");
      app.render();
      app.feedback(app.templates.feedback.correctSpoken, "correct-" + moduleId + "-" + v.index);
      var delay = app.motionReduced() ? 0 : app.state.settings.responseTime === "calm" ? 460 : 220;
      var key = v.state.key;
      root.setTimeout(function () {
        if (app.ui.page !== "activity" || !app.ui.activity || app.ui.activity.key !== key) return;
        app.ui.activity.nextReady = true;
        var zone = doc.getElementById("feedback");
        var hadFocus = doc.activeElement && doc.activeElement.closest && doc.activeElement.closest(".options, #feedback");
        if (zone) zone.innerHTML = String(feedbackZone(app, view(app)));
        if (hadFocus || doc.activeElement === doc.body) {
          var next = doc.querySelector('[data-key="next-question"]');
          if (next) next.focus({ preventScroll: true });
        }
      }, delay);
    } else {
      v.state.feedback = "wrong";
      v.state.wrong = index;
      if (v.level.hintAfterError) v.state.hint = true;
      app.sound("select", false);
      app.haptic("error");
      app.render();
      app.feedback(app.templates.feedback.wrongSpoken, "wrong-" + moduleId + "-" + v.index + "-" + Date.now());
      var wrongKey = v.state.key;
      root.setTimeout(function () {
        if (!app.ui.activity || app.ui.activity.key !== wrongKey || app.ui.activity.wrong !== index) return;
        app.ui.activity.wrong = -1;
        var button = doc.querySelector('[data-key="option:' + index + '"]');
        if (button) button.classList.remove("is-wrong");
      }, app.motionReduced() ? 0 : 500);
    }
  };

  actions["activity.hint"] = function (app) {
    var v = view(app);
    if (app.speaking) app.stopSpeech("hint");
    v.state.hint = true;
    app.ui.focusRequest = "hint-card";
    app.render();
    app.feedback("Dica mágica: " + v.question.hint, "hint-" + v.module.id + "-" + v.index);
  };
  actions["activity.listenQuestion"] = function (app) { app.say(view(app).question.text, { id: "question-listen" }); };
  actions["activity.listenOptions"] = function (app) {
    var v = view(app);
    app.say(v.options.map(function (option, index) { return "Alternativa " + LETTERS[index] + ": " + option; }).join(" "), { id: "options-" + v.module.id + "-" + v.index });
  };
  actions["activity.listenOption"] = function (app, element) {
    var v = view(app);
    var index = Number(element.dataset.option);
    if (app.speaking) app.stopSpeech("option");
    app.say("Opção " + LETTERS[index] + ". " + v.options[index], { id: "option-" + index + "-" + v.index });
  };
  actions["activity.next"] = function (app) {
    var v = view(app);
    if (v.entry.questions.indexOf(v.index) < 0 || v.index >= v.module.questions.length - 1) return;
    v.entry.questionIndex = v.index + 1;
    app.ui.activity = null;
    app.ui.focusRequest = "option:0";
    app.go("activity");
  };
  actions["activity.finish"] = function (app) {
    app.ui.crossword = null;
    app.go("crossword");
  };

  Byte.screens.activity = {
    render: render,
    voice: function (app) {
      var v = view(app);
      return { id: "question-" + v.module.id + "-" + v.index, blocks: [
        { id: "number", text: "Pergunta " + (v.index + 1) + " de " + v.module.questions.length + "." },
        { id: "text", text: v.question.text },
        { id: "help", text: "Observe a imagem antes de escolher. Você pode ouvir as alternativas ou pedir uma dica mágica." }
      ] };
    }
  };
})(typeof window !== "undefined" ? window : globalThis);
