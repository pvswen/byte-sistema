/* Seletores de progresso: acesso às etapas, resumo de cada módulo, recomendação e perfis de apoio. */
(function (root) {
  "use strict";

  var Byte = root.Byte = root.Byte || {};
  var STAGES = ["lesson", "activity", "crossword"];
  var FIRST_MODULE = "computer-0";

  /* O que cada perfil muda na experiência. Nenhum perfil tem limite de tempo. */
  var LEVELS = {
    1: { level: 1, name: "Mais autonomia", options: 4, hintFromStart: false, hintAfterError: false, splitLessons: false, directions: "all", directionsLabel: "linhas, colunas e diagonais, nos dois sentidos" },
    2: { level: 2, name: "Mais apoio", options: 3, hintFromStart: false, hintAfterError: true, splitLessons: true, directions: "forward", directionsLabel: "linhas, colunas e diagonais, no sentido da leitura" },
    3: { level: 3, name: "Uma ação por vez", options: 2, hintFromStart: true, hintAfterError: true, splitLessons: true, directions: "straight", directionsLabel: "linhas e colunas, no sentido da leitura", reduceMotion: true }
  };

  function levelConfig(level) { return LEVELS[level] || LEVELS[1]; }

  function moduleKey(areaKey, index) { return areaKey + "-" + index; }

  function emptyProgress() {
    return { lessons: [], questions: [], lessonIndex: 0, questionIndex: 0, foundWords: [], foundPaths: {}, round: 0, crosswordStartedAt: 0, page: "lesson" };
  }

  function inRange(list, count) {
    var seen = {};
    return (Array.isArray(list) ? list : []).filter(function (value) {
      if (!Number.isInteger(value) || value < 0 || value >= count || seen[value]) return false;
      seen[value] = true;
      return true;
    });
  }

  /* Visão saneada do progresso de um módulo (não altera o estado). */
  function readProgress(state, module) {
    var raw = state.progress[module.id] || emptyProgress();
    var done = Boolean(state.completed[module.id]);
    var lessons = inRange(raw.lessons, module.lessons.length);
    var lessonsDone = done || lessons.length === module.lessons.length;
    var questions = lessonsDone ? inRange(raw.questions, module.questions.length) : [];
    var questionsDone = lessonsDone && (done || questions.length === module.questions.length);
    var words = questionsDone ? (raw.foundWords || []).filter(function (word, index, list) { return module.words.indexOf(word) >= 0 && list.indexOf(word) === index; }) : [];
    return {
      started: Boolean(state.progress[module.id]),
      done: done,
      lessons: lessons,
      questions: questions,
      foundWords: words,
      lessonIndex: Math.min(module.lessons.length - 1, Math.max(0, raw.lessonIndex | 0)),
      questionIndex: lessonsDone ? Math.min(module.questions.length - 1, Math.max(0, raw.questionIndex | 0)) : 0,
      page: STAGES.indexOf(raw.page) >= 0 ? raw.page : "lesson",
      access: { lesson: true, activity: lessonsDone, crossword: questionsDone, complete: done }
    };
  }

  function firstPending(access) { return !access.activity ? "lesson" : !access.crossword ? "activity" : "crossword"; }

  /* Página permitida: a pedida, se liberada; senão a primeira etapa pendente. */
  function accessiblePage(page, access) {
    if (access[page]) return page;
    return firstPending(access);
  }

  function isUnlocked(state) { return Boolean(state.completed[FIRST_MODULE]); }

  function overview(state, module) {
    var progress = readProgress(state, module);
    var locked = !isUnlocked(state) && module.id !== FIRST_MODULE;
    var page = progress.access[progress.page] ? progress.page : firstPending(progress.access);
    var started = progress.started && !progress.done && !locked;
    var details = {
      lesson: "Veja · " + progress.lessons.length + "/" + module.lessons.length + " etapas",
      activity: "Pratique · " + progress.questions.length + "/" + module.questions.length + " respostas",
      crossword: "Palavras · " + progress.foundWords.length + "/" + module.words.length + " encontradas"
    };
    return {
      module: module,
      done: progress.done,
      locked: locked,
      started: started,
      page: page,
      progress: progress,
      status: locked ? "Bloqueado" : progress.done ? "Concluído" : started ? "Em andamento" : "Disponível",
      icon: locked ? "lock" : progress.done ? "check_circle" : started ? "play_circle" : "radio_button_unchecked",
      action: progress.done ? "Revisar" : started ? "Continuar" : "Começar",
      detail: locked ? "Conclua o primeiro módulo para liberar." : progress.done ? "Todas as etapas concluídas" : started ? details[page] : "Veja · 0/3 etapas"
    };
  }

  function areaDoneCount(state, area) {
    return area.modules.filter(function (module) { return state.completed[module.id]; }).length;
  }

  /* Missão ativa não concluída → primeiro módulo em andamento → primeiro módulo não concluído. */
  function recommended(catalog, state, areaKey) {
    var entries = [];
    catalog.areas.forEach(function (area) {
      if (areaKey && area.key !== areaKey) return;
      area.modules.forEach(function (module) {
        var item = overview(state, module);
        if (!item.locked) entries.push(item);
      });
    });
    var active = state.activeModule;
    return entries.find(function (item) { return !item.done && active && item.module.area === active.categoryKey && item.module.index === active.index; }) ||
      entries.find(function (item) { return item.started; }) ||
      entries.find(function (item) { return !item.done; }) ||
      entries[0];
  }

  function totals(catalog, state) {
    var done = 0, started = 0;
    catalog.modules.forEach(function (module) {
      var item = overview(state, module);
      if (item.done) done += 1; else if (item.started) started += 1;
    });
    return { done: done, started: started, total: catalog.modules.length };
  }

  /* Percentual da jornada: média das três etapas. */
  function journey(module, progress, foundCount) {
    var lessons = progress.access.activity ? 1 : progress.lessons.length / module.lessons.length;
    var questions = progress.access.crossword ? 1 : progress.questions.length / module.questions.length;
    var words = progress.done ? 1 : (foundCount == null ? progress.foundWords.length : foundCount) / module.words.length;
    return Math.round((lessons + questions + words) / 3 * 100);
  }

  Byte.progress = {
    STAGES: STAGES, FIRST_MODULE: FIRST_MODULE, LEVELS: LEVELS, levelConfig: levelConfig,
    moduleKey: moduleKey, emptyProgress: emptyProgress, readProgress: readProgress, firstPending: firstPending,
    accessiblePage: accessiblePage, isUnlocked: isUnlocked, overview: overview, areaDoneCount: areaDoneCount,
    recommended: recommended, totals: totals, journey: journey
  };
  if (typeof module === "object" && module.exports) module.exports = Byte.progress;
})(typeof window !== "undefined" ? window : globalThis);
