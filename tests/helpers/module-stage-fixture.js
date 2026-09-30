"use strict";

// Layout and voice scenarios start with the prerequisites of the screen under test.
module.exports = function installModuleStageFixture() {
  window.prepareModuleStage = function (destination) {
    const module = currentModule();
    if (["activity", "crossword", "complete"].includes(destination)) {
      state.lessonsCompleted = module.lessons.map(function (_, index) { return index; });
    }
    if (["crossword", "complete"].includes(destination)) {
      state.questionsCompleted = module.questions.map(function (_, index) { return index; });
    }
    if (destination === "complete") {
      state.foundWords = module.words.slice();
      state.completed[state.activeCategory + "-" + state.moduleIndex] = true;
    }
    return destination;
  };
};
