// Each mission uses only the current Word topic. Tool effects are plain assignments;
// prerequisites preserve the taught order while document state can be rebuilt from collected IDs.
const phaseNames = ['Reconhecer', 'Usar', 'Cuidar'];
const fields = ['meaning', 'action', 'safe'];
const support = [
  'Prepare o documento e confirme no portal.',
  'Pratique e confirme no portal.',
  'Revise e confirme no portal.'
];
const examples = [
  ['Olá', 'Minha lista', 'Bom dia'],
  ['Ana', 'Meus amigos', 'Recado'],
  ['Nome', 'Olá, Byte', 'Meu texto']
];
const names = [
  ['Recado', 'Lista', 'Mensagem'],
  ['Amigos', 'Palavras', 'Atividade'],
  ['Texto', 'Nomes', 'Saudação']
];
const colors = [
  { label: 'Azul legível', value: '#075985' },
  { label: 'Verde legível', value: '#166534' },
  { label: 'Roxo legível', value: '#6b21a8' }
];
function tool(label, icon, effect, requires) {
  return { label, icon, effect, ...(requires ? { requires } : {}) };
}
function mission(term, text, variant, fileName) {
  const initial = {
    text, bold: false, color: '#334155', fontSize: 18,
    open: true, focused: true, cursor: 0, saved: false,
    name: '', selected: false, checked: false
  };
  let tools, decoys, previewFields;
  switch (term) {
    case 'WORD':
      Object.assign(initial, { open: false, text: '' });
      tools = [
        tool('Ícone Word', 'word', { open: true }),
        tool('Texto ou lista', 'description', { text }, { open: true }),
        tool('Conferir documento', 'check', { checked: true }, { open: true, text })
      ];
      decoys = [['Aplicativo errado', 'apps'], ['Sem documento', 'close']];
      previewFields = ['open', 'text', 'checked'];
      break;
    case 'ABRIR':
      Object.assign(initial, { open: false, focused: false });
      tools = [
        tool('Conferir Word', 'word', { checked: true }),
        tool('Abrir Word', 'word', { open: true }, { checked: true }),
        tool('Aplicativo na tela', 'description', { focused: true }, { open: true })
      ];
      decoys = [['Nome diferente', 'close'], ['Retirar tomada', 'power_settings_new']];
      previewFields = ['checked', 'open', 'focused'];
      break;
    case 'PAGINA':
      Object.assign(initial, { focused: false, text: '' });
      tools = [
        tool('Clicar na página', 'touch_app', { focused: true }),
        tool('Escrever dentro', 'keyboard', { text }, { focused: true }),
        tool('Conferir página', 'check', { checked: true }, { focused: true, text })
      ];
      decoys = [['Fora da página', 'crop_free'], ['Sem clicar', 'close']];
      previewFields = ['focused', 'text', 'checked'];
      break;
    case 'CURSOR':
      Object.assign(initial, { focused: false, cursor: -1 });
      tools = [
        tool('Linha na página', 'touch_app', { focused: true }),
        tool('Posição do cursor', 'edit_note', { cursor: text.length }, { focused: true }),
        tool('Conferir cursor', 'check', { checked: true }, { focused: true, cursor: text.length })
      ];
      decoys = [['Digitar sem cursor', 'keyboard'], ['Olhar fora', 'close']];
      previewFields = ['focused', 'cursor', 'checked'];
      break;
    case 'DIGITAR':
      Object.assign(initial, { text: '' });
      tools = [
        tool('Digitar palavra', 'keyboard', { text }),
        tool('Cursor após texto', 'edit_note', { cursor: text.length }, { text }),
        tool('Conferir palavra', 'check', { checked: true }, { text })
      ];
      decoys = [['Teclas ao acaso', 'keyboard'], ['Ignorar palavra', 'close']];
      previewFields = ['text', 'cursor', 'checked'];
      break;
    case 'APAGAR':
      Object.assign(initial, { text: text + 'X', focused: false });
      tools = [
        tool('Texto a corrigir', 'touch_app', { focused: true }),
        tool('Backspace', 'backspace', { text }, { focused: true }),
        tool('Conferir palavra', 'check', { checked: true }, { text })
      ];
      decoys = [['Apagar tudo', 'backspace'], ['Apagar sem conferir', 'close']];
      previewFields = ['focused', 'text', 'checked'];
      break;
    case 'NEGRITO':
      tools = [
        tool('Selecionar texto', 'touch_app', { selected: true }),
        tool('Botão B', 'edit_note', { bold: true }, { selected: true }),
        tool('Conferir negrito', 'check', { checked: true }, { bold: true })
      ];
      decoys = [['Sem selecionar', 'close'], ['Texto sem negrito', 'description']];
      previewFields = ['selected', 'bold', 'checked'];
      break;
    case 'COR': {
      const color = colors[variant % colors.length];
      tools = [
        tool('Selecionar texto', 'touch_app', { selected: true }),
        tool(color.label, 'palette', { color: color.value }, { selected: true }),
        tool('Conferir leitura', 'check', { checked: true }, { color: color.value })
      ];
      decoys = [['Cor quase branca', 'palette'], ['Sem selecionar', 'close']];
      previewFields = ['selected', 'color', 'checked'];
      break;
    }
    case 'TAMANHO': {
      const fontSize = [22, 26, 30][variant % 3];
      tools = [
        tool('Selecionar texto', 'touch_app', { selected: true }),
        tool('Tamanho ' + fontSize, 'format_size', { fontSize }, { selected: true }),
        tool('Conferir tamanho', 'check', { checked: true }, { fontSize })
      ];
      decoys = [['Letra muito pequena', 'format_size'], ['Sem selecionar', 'close']];
      previewFields = ['selected', 'fontSize', 'checked'];
      break;
    }
    case 'SALVAR':
      tools = [
        tool('Nome: ' + fileName, 'description', { name: fileName }),
        tool('Salvar documento', 'save', { saved: true }, { name: fileName }),
        tool('Conferir arquivo', 'check', { checked: true }, { name: fileName, saved: true })
      ];
      decoys = [['Fechar sem salvar', 'close'], ['Sem nome', 'description']];
      previewFields = ['name', 'saved', 'checked'];
      break;
    default:
      throw new TypeError('Tema Word sem ferramentas correspondentes.');
  }
  const target = Object.assign({}, initial, ...tools.map(item => item.effect));
  return { initial, target, tools, decoys, previewFields };
}
function spritePath(icon) {
  return icon === 'word' ? 'assets/images/logos/word-365.webp' : `assets/images/icons/${icon}.webp`;
}

export function createWordPhases(module) {
  if (!/^word-(?:[0-9]|[12][0-9])$/.test(module?.id || '') || !module?.topic?.term) {
    throw new TypeError('Módulo Word sem conteúdo de jogo correspondente.');
  }
  const topic = module.topic;
  const stageIndex = Math.floor(Number(module.id.split('-')[1]) / 10);
  return phaseNames.map((phaseName, phaseIndex) => {
    const data = mission(topic.term, examples[stageIndex][phaseIndex], stageIndex + phaseIndex, names[stageIndex][phaseIndex]);
    const correct = data.tools.map((item, index) => ({
      id: `${module.id}-${phaseIndex}-ferramenta-${index}`,
      label: item.label, x: [180, 460, 740][index], y: 280, w: 40, h: 40,
      spritePath: spritePath(item.icon), correct: true, effect: item.effect,
      ...(item.requires ? { requires: item.requires } : {})
    }));
    const decoys = data.decoys.map(([label, icon], index) => ({
      id: `${module.id}-${phaseIndex}-distrator-${index}`,
      label, x: [320, 600][index], y: 280, w: 40, h: 40,
      spritePath: spritePath(icon), correct: false, effect: {}
    }));
    return {
      id: `${module.id}-${fields[phaseIndex]}`,
      title: `${phaseIndex + 1}/3 · ${phaseName}: ${topic.name}`,
      instruction: 'Use as três ferramentas de ' + topic.name + '. ' + support[stageIndex],
      supportCue: String(topic[fields[phaseIndex]] || '') + (stageIndex === 1 ? ' Exemplo: ' + topic.example + '.' : ''),
      width: 1000, height: 320,
      start: { x: 40, y: 288 },
      goal: { x: 900, y: 240, w: 80, h: 80 },
      goalLabel: 'Conferir',
      checkpoint: { x: 860, y: 288 },
      obstacles: [], mode: 'platform', speed: 150,
      collectibles: correct.concat(decoys).sort((a, b) => a.x - b.x),
      documentInitial: data.initial, documentTarget: data.target,
      previewTitle: 'Documento Word', previewFields: data.previewFields,
      context: {
        moduleId: module.id, topic: topic.name, topicTerm: topic.term, stageIndex, phaseIndex,
        source: `app.js · plans.word.topics · ${topic.term} · ${fields[phaseIndex]}`
      }
    };
  });
}
