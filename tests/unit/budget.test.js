"use strict";

const assert = require("assert");
const { run } = require("../helpers/load");
const { measure } = require("../../tools/size-report");

run("orçamento de tamanho", {
  "camadas de interface e arquivos dentro da meta": () => {
    const report = measure();
    if (!report.enforced) {
      if (report.problems.length) console.log("    aviso: " + report.problems.length + " item(ns) acima da meta (node tools/size-report.js)");
      return;
    }
    assert.deepStrictEqual(report.problems, []);
  }
});
