/* Geradores de conteúdo: transformam content/topics.json + content/templates.json em 131 módulos.
   Puro e determinístico; também roda no Node para os testes. */
(function (root) {
  "use strict";

  var Byte = root.Byte = root.Byte || {};
  var util = Byte.util || (typeof require === "function" ? require("../core/byte.js") : null);
  var GRID_SIZE = 10;
  var QUESTIONS_PER_MODULE = 16;
  var WORDS_PER_MODULE = 5;

  /* Campos de um tópico prontos para os modelos (sem pontuação final). */
  function topicFields(topic, casing) {
    var lower = casing.legacy
      ? function (text) { return util.sentence(text).toLowerCase(); }
      : function (text) { return util.lowerFirst(util.sentence(text), casing.keep); };
    return {
      name: topic.name,
      nameLower: lower(topic.name),
      meaning: util.sentence(topic.meaning),
      meaningLower: lower(topic.meaning),
      action: util.sentence(topic.action),
      actionLower: lower(topic.action),
      example: util.sentence(topic.example),
      exampleLower: lower(topic.example),
      safe: util.sentence(topic.safe),
      safeLower: lower(topic.safe)
    };
  }

  function photoFor(photos, id) {
    var photo = photos && photos[id];
    return photo ? { src: photo.src, alt: photo.alt } : { src: "", alt: "" };
  }

  /* Palavras do caça-palavras: termos da área a partir do índice, circular, sem repetição. */
  function makeWords(topics, index) {
    var terms = topics.map(function (topic) { return topic.term; });
    var words = [];
    for (var offset = 0; offset < terms.length && words.length < WORDS_PER_MODULE; offset += 1) {
      var value = util.normalizeWord(terms[(index + offset) % terms.length]);
      if (value.length >= 3 && value.length <= GRID_SIZE && words.indexOf(value) < 0) words.push(value);
    }
    return words;
  }

  /* Banco de perguntas da área: 5 por tópico, na ordem dos tipos. */
  function makeBank(area, templates, casing, photos) {
    var types = templates.questionTypes;
    var fields = area.topics.map(function (topic) { return topicFields(topic, casing); });
    var answersByType = {};
    types.forEach(function (type) {
      answersByType[type] = fields.map(function (field) { return util.fill(templates.questions[type].answer, field); });
    });
    var bank = [];
    area.topics.forEach(function (topic, topicIndex) {
      types.forEach(function (type, typeIndex) {
        var model = templates.questions[type];
        var answer = answersByType[type][topicIndex];
        bank.push({
          id: area.key + "-q" + topicIndex + "-" + type,
          topicIndex: topicIndex,
          type: type,
          typeIndex: typeIndex,
          topicName: topic.name,
          text: util.fill(model.prompt, fields[topicIndex]),
          answer: answer,
          hint: util.fill(model.hint, fields[topicIndex]),
          image: photoFor(photos, topic.photo),
          distractors: casing.legacy
            ? legacyDistractors(answer, answersByType[type])
            : similarDistractors(answer, topicIndex, answersByType[type])
        });
      });
    });
    return bank;
  }

  /* Versão anterior: as três primeiras outras respostas, na ordem dos tópicos. */
  function legacyDistractors(answer, pool) {
    return pool.filter(function (value) { return value !== answer; }).slice(0, 3);
  }

  /* Distratores do mesmo tipo com tamanho parecido; empate pelo tópico mais próximo. Ordem = prioridade. */
  function similarDistractors(answer, topicIndex, pool) {
    var size = pool.length;
    return pool.map(function (value, index) {
      var distance = Math.min(Math.abs(index - topicIndex), size - Math.abs(index - topicIndex));
      return { value: value, score: Math.abs(value.length - answer.length), distance: distance, index: index };
    }).filter(function (item) { return item.value !== answer; })
      .sort(function (a, b) { return a.score - b.score || a.distance - b.distance || a.index - b.index; })
      .slice(0, 3)
      .map(function (item) { return item.value; });
  }

  function rotate(list, shift) {
    var n = list.length;
    var s = ((shift % n) + n) % n;
    return list.slice(s).concat(list.slice(0, s));
  }

  /* Sequência de perguntas (índices do banco) de um módulo. */
  function questionPlan(area, index, stageIndex, legacy) {
    var count = area.topics.length;
    var total = count * 5;
    var plan = [];
    var q;
    if (legacy || area.stages === 1 || stageIndex === 0) {
      for (q = 0; q < QUESTIONS_PER_MODULE; q += 1) plan.push((index * 5 + q) % total);
      return plan;
    }
    var t = index % count;
    var at = function (offset, type) { return (((t - offset) % count + count) % count) * 5 + type; };
    var MEANING = 0, ACTION = 1, EXAMPLE = 2, NAME = 3, SAFE = 4;
    if (stageIndex === 1) {
      /* Praticar: sequência de ações primeiro, depois os três temas anteriores (já vistos em Conhecer). */
      [ACTION, SAFE, EXAMPLE, MEANING, NAME].forEach(function (type) { plan.push(at(0, type)); });
      [1, 2].forEach(function (offset) { [ACTION, SAFE, EXAMPLE, MEANING, NAME].forEach(function (type) { plan.push(at(offset, type)); }); });
      plan.push(at(3, ACTION));
      return plan;
    }
    /* Revisar: o tema atual misturado com seis temas anteriores, duas perguntas de cada. */
    [MEANING, NAME, ACTION, SAFE].forEach(function (type) { plan.push(at(0, type)); });
    var pairs = [[NAME, MEANING], [ACTION, SAFE], [EXAMPLE, NAME], [MEANING, ACTION], [SAFE, EXAMPLE], [NAME, SAFE]];
    pairs.forEach(function (pair, k) { pair.forEach(function (type) { plan.push(at(k + 1, type)); }); });
    return plan;
  }

  /* Alternativas de uma pergunta dentro de um módulo. */
  function arrangeOptions(item, slot, moduleIndex, legacy) {
    if (legacy) {
      var seed = item.topicIndex + item.typeIndex;
      return { options: rotate([item.answer].concat(item.distractors), seed), rank: null };
    }
    /* A resposta ocupa cada posição (A–D) quatro vezes em cada módulo. */
    var position = (slot + moduleIndex) % 4;
    var options = item.distractors.slice();
    options.splice(position, 0, item.answer);
    var rank = options.map(function (value) { return value === item.answer ? 0 : item.distractors.indexOf(value) + 1; });
    return { options: options, rank: rank };
  }

  function makeLessons(area, index, stage, templates, casing, photo) {
    var count = area.topics.length;
    var t = index % count;
    var fields = topicFields(area.topics[t], casing);
    fields.prev = topicFields(area.topics[(t - 1 + count) % count], casing);
    var models = templates.lessons[casing.legacy ? "conhecer" : stage.key] || templates.lessons.conhecer;
    return templates.lessonSteps.map(function (step, stepIndex) {
      return {
        step: stepIndex,
        title: step.title,
        description: step.description,
        tipTitle: step.tipTitle,
        text: util.fill(models[stepIndex].text, fields),
        tip: util.fill(models[stepIndex].tip, fields),
        image: photo
      };
    });
  }

  function build(content, options) {
    var config = options || {};
    var legacy = Boolean(config.legacy);
    var templates = content.templates;
    var photos = config.photos || (Byte.photos && Byte.photos.photos) || {};
    var logos = config.logos || (Byte.photos && Byte.photos.logos) || {};
    var casing = { legacy: legacy, keep: (templates.casing && templates.casing.keepCapitalized) || [] };
    var modules = [];
    var areas = content.topics.areas.map(function (source) {
      var stagesCount = source.stages || 1;
      var count = source.topics.length;
      var bank = makeBank(source, templates, casing, photos);
      var area = {
        key: source.key, label: source.label, title: source.title, description: source.description,
        intro: source.intro, resource: source.resource, logo: logos[source.logo] || photoFor(photos, source.logo),
        topics: source.topics, stages: stagesCount, modules: []
      };
      for (var index = 0; index < count * stagesCount; index += 1) {
        var stageIndex = Math.floor(index / count);
        var stage = templates.stages[stageIndex] || templates.stages[0];
        var topic = source.topics[index % count];
        var photo = photoFor(photos, topic.photo);
        var module = {
          id: source.key + "-" + index,
          area: source.key,
          index: index,
          number: index + 1,
          stage: { key: stage.key, name: stage.name, index: stageIndex, focus: stage.focus },
          title: stage.name + ": " + topic.name,
          topic: topic,
          topicIndex: index % count,
          photo: photo,
          lessons: makeLessons(source, index, stage, templates, casing, photo),
          questions: questionPlan(source, index, stageIndex, legacy).map(function (bankIndex, slot) {
            var item = bank[bankIndex];
            var arranged = arrangeOptions(item, slot, index, legacy);
            return {
              id: item.id, slot: slot, type: item.type, topicIndex: item.topicIndex, topicName: item.topicName,
              text: item.text, options: arranged.options, rank: arranged.rank, answer: item.answer,
              hint: item.hint, image: item.image
            };
          }),
          words: makeWords(source.topics, index)
        };
        area.modules.push(module);
        modules.push(module);
      }
      return area;
    });
    var byId = {};
    modules.forEach(function (module) { byId[module.id] = module; });
    var labels = {};
    areas.forEach(function (area) {
      area.topics.forEach(function (topic) { labels[util.normalizeWord(topic.term)] = topic.termLabel || topic.term.toLowerCase(); });
    });
    return { areas: areas, modules: modules, byId: byId, termLabels: labels, templates: templates, total: modules.length };
  }

  /* Alternativas visíveis conforme o perfil: mantém a resposta e os distratores mais parecidos. */
  function visibleOptions(question, count) {
    var limit = Math.max(2, Math.min(question.options.length, count || 4));
    if (!question.rank || limit >= question.options.length) return question.options.slice(0, limit);
    return question.options.filter(function (_, index) { return question.rank[index] < limit; });
  }

  Byte.catalog = { build: build, visibleOptions: visibleOptions, makeWords: makeWords, GRID_SIZE: GRID_SIZE };
  if (typeof module === "object" && module.exports) module.exports = Byte.catalog;
})(typeof window !== "undefined" ? window : globalThis);
