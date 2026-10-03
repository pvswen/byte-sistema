const phaseNames = ['Conhecer a grade', 'Praticar na planilha', 'Conferir o resultado'];
const fields = ['meaning', 'action', 'safe'];
const names = ['Ana', 'Bia', 'Caio'];
export const cellName = ([x, y]) => String.fromCharCode(65 + x) + (y + 1);

function mission(term, stage, phaseIndex) {
  const variation = (stage + phaseIndex) % 3;
  const cell = [2 + variation, 1 + (phaseIndex % 2)];
  const single = (kind, label, value) => ({
    objective: { kind, targets: [cell], label: label + ' em ' + cellName(cell) },
    cells: [{ x: cell[0], y: cell[1], value }], crates: []
  });
  const place = (value, label, cells = []) => ({
    objective: { kind: 'place', targets: [[4, 2]], placements: [{ id: 'dado', x: 4, y: 2, value }], label: label + ' em E3' },
    cells, crates: [{ id: 'dado', x: 2, y: 2, value }]
  });
  switch (term) {
    case 'EXCEL': return single('open', 'Abra Excel', 'Excel');
    case 'PLANILHA': return single('observe', 'Observe a planilha', 'Grade');
    case 'CELULA': return single('select', 'Selecione a célula', 'Célula');
    case 'SELECIONAR': return single('select', 'Confira o contorno e selecione', 'Selecionar');
    case 'LINHAS': {
      const row = 1 + variation;
      const targets = [[1, row], [2, row], [3, row]];
      return {
        objective: { kind: 'row', targets, label: 'Marque B' + (row + 1) + ', C' + (row + 1) + ' e D' + (row + 1) + ' na linha horizontal' },
        cells: targets.map(([x, y], index) => ({ x, y, value: ['Nome', 'Idade', 'Cidade'][index] })), crates: []
      };
    }
    case 'COLUNAS': {
      const column = 1 + variation;
      const targets = [[column, 1], [column, 2], [column, 3]];
      const letter = String.fromCharCode(65 + column);
      return {
        objective: { kind: 'column', targets, label: 'Marque ' + letter + '2, ' + letter + '3 e ' + letter + '4 na coluna vertical' },
        cells: targets.map(([x, y], index) => ({ x, y, value: names[index] })), crates: []
      };
    }
    case 'DADOS': return place(names[variation], 'Preencha o nome ' + names[variation], [{ x: 4, y: 1, value: 'Nome' }]);
    case 'NUMERO': {
      const value = [2, 3, 10][variation];
      return place(value, 'Preencha o número ' + value, [{ x: 4, y: 1, value: 'Quantidade' }]);
    }
    case 'TABELA': {
      const value = ['Nome', names[stage], [2, 3, 10][stage]][phaseIndex];
      const label = ['Preencha o título Nome', 'Coloque o nome na coluna Nome', 'Coloque a quantidade na coluna Quantidade'][phaseIndex];
      const cells = phaseIndex === 0 ? [] : phaseIndex === 1 ? [{ x: 4, y: 1, value: 'Nome' }] : [{ x: 3, y: 1, value: 'Nome' }, { x: 3, y: 2, value: names[stage] }, { x: 4, y: 1, value: 'Quantidade' }];
      return place(value, label, cells);
    }
    case 'SOMA': {
      const [a, b] = [[2, 3], [4, 2], [3, 5]][variation];
      const total = a + b;
      const data = place(total, 'Junte ' + a + ' + ' + b + ': coloque o total', [{ x: 0, y: 0, value: a }, { x: 1, y: 0, value: b }]);
      data.objective.kind = 'sum';
      data.objective.operands = [a, b];
      data.crates.push({ id: 'outro-valor', x: 5, y: 3, value: total + 1 });
      return data;
    }
    default: throw new TypeError('Tema Excel sem tarefa de grade correspondente.');
  }
}

export function createExcelPhases(module) {
  if (!/^excel-(?:[0-9]|[12][0-9])$/.test(module?.id || '') || !module?.topic?.term) {
    throw new TypeError('Módulo Excel sem conteúdo de jogo correspondente.');
  }
  const topic = module.topic;
  const stageIndex = Math.floor(Number(module.id.split('-')[1]) / 10);
  return phaseNames.map((name, phaseIndex) => {
    const data = mission(topic.term, stageIndex, phaseIndex);
    const walls = stageIndex === 0 ? [] : stageIndex === 1 ? [[5, 0]] : [[5, 0], [5, 1]];
    const puzzle = ['place', 'sum'].includes(data.objective.kind);
    return {
      id: `${module.id}-${fields[phaseIndex]}`, title: `${phaseIndex + 1}/3 · ${name}: ${topic.name}`,
      instruction: data.objective.label + '. ' + (puzzle ? 'Empurre com as setas; ' : 'Use setas e Aplicar; ') + 'Enter confere e Z desfaz.',
      supportCue: String(topic[fields[phaseIndex]] || '') + (stageIndex === 1 ? ' Exemplo: ' + topic.example + '.' : ''),
      width: 640, height: 320, start: { x: 52, y: 240 },
      goal: { x: 0, y: 0, w: 1, h: 1 }, goalLabel: '', obstacles: [], mode: 'free', speed: 180,
      grid: { cols: 6, rows: 4, walls, cells: data.cells, crates: data.crates, cursor: [0, 3] },
      objective: data.objective,
      context: { moduleId: module.id, topic: topic.name, topicTerm: topic.term, stageIndex, phaseIndex, source: `app.js · plans.excel.topics · ${topic.term} · ${fields[phaseIndex]}` }
    };
  });
}
