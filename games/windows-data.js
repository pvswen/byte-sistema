// Curriculum stays within each Windows module: recognition, action, then care.
// Entries contain three useful clues and one short question; there are no decoys to collect.
const curriculum = {
  DESKTOP: [
    [['Tela principal', 'Ícones', 'Atalhos'], 'O que é a Área de trabalho?', ['Tela inicial do Windows', 'Um botão de ligar', 'Uma tecla', 'Somente uma música']],
    [['Observar', 'Ler nomes', 'Escolher ícone'], 'Como começar na Área de trabalho?', ['Observar os ícones', 'Abrir tudo de uma vez', 'Clicar sem olhar', 'Ignorar os nomes']],
    [['Nome do ícone', 'Leitura calma', 'Programa certo'], 'O que conferir antes de abrir um programa?', ['O nome do ícone', 'Somente a cor do fundo', 'A tomada', 'Nenhuma informação']]
  ],
  ICONE: [
    [['Desenho', 'Nome', 'Representação'], 'Como reconhecer um ícone?', ['Pequeno desenho com nome', 'Uma tecla do teclado', 'Um cabo', 'Um som']],
    [['Olhar desenho', 'Ler nome', 'Reconhecer'], 'O que observar em um ícone?', ['O desenho e o nome', 'Só o tamanho da tela', 'Somente o fundo', 'Nada antes de clicar']],
    [['Conferir nome', 'Apontar', 'Clicar com calma'], 'Qual cuidado tomar antes de clicar no ícone?', ['Conferir seu nome', 'Clicar em todos', 'Ignorar o nome', 'Clicar sem observar']]
  ],
  FUNDO: [
    [['Imagem', 'Fundo da tela', 'Atrás dos ícones'], 'O que é o papel de parede?', ['Imagem no fundo da tela', 'Um programa aberto', 'Um comando de desligar', 'Uma tecla']],
    [['Observar fundo', 'Reconhecer imagem', 'Fundo não abre'], 'Qual ideia é correta sobre o papel de parede?', ['O fundo não é um programa', 'Ele abre ao ser observado', 'Ele é uma tecla', 'Ele executa uma tarefa']],
    [['Fundo', 'Sem confusão', 'Imagem de fundo'], 'Qual cuidado vale para o papel de parede?', ['Não confundir fundo com arquivo', 'Tratar o fundo como arquivo', 'Esperar que a imagem abra', 'Clicar repetidamente no fundo']]
  ],
  TAREFAS: [
    [['Faixa baixa', 'Iniciar', 'Programas abertos'], 'Onde fica normalmente a barra de tarefas?', ['Na parte de baixo da tela', 'Fora do monitor', 'Dentro do teclado', 'Na tomada']],
    [['Observar faixa', 'Encontrar Iniciar', 'Ver programas'], 'Para que usar a barra de tarefas?', ['Encontrar Iniciar e programas abertos', 'Retirar a tomada', 'Digitar uma senha nela', 'Apagar tudo que aparece']],
    [['Um botão', 'Um clique', 'Observar resultado'], 'Como clicar na barra de tarefas com calma?', ['Em um botão por vez', 'Em todos ao mesmo tempo', 'Sem olhar os botões', 'Repetidamente em qualquer lugar']]
  ],
  INICIAR: [
    [['Menu', 'Aplicativos', 'Opções do Windows'], 'O que o Menu Iniciar reúne?', ['Aplicativos e opções do Windows', 'Somente uma fotografia', 'Só letras digitadas', 'Apenas cabos']],
    [['Símbolo Windows', 'Abrir menu', 'Ver aplicativos'], 'Como abrir o Menu Iniciar?', ['Pelo símbolo do Windows', 'Retirando a tomada', 'Clicando em qualquer foto', 'Apagando o nome do aplicativo']],
    [['Nome do aplicativo', 'Ler primeiro', 'Escolher com calma'], 'O que fazer antes de abrir um aplicativo no menu?', ['Ler o nome do aplicativo', 'Escolher sem observar', 'Abrir todos de uma vez', 'Ignorar os nomes']]
  ],
  PROGRAMA: [
    [['Aplicativo', 'Tarefa', 'Uso do computador'], 'O que é um programa?', ['Aplicativo para realizar tarefas', 'Uma tomada', 'Um cabo de energia', 'Um desenho sem função']],
    [['Encontrar ícone', 'Conferir programa', 'Abrir'], 'Como abrir um programa?', ['Pelo seu ícone', 'Puxando o cabo', 'Apagando seu nome', 'Desligando a tela']],
    [['Fechar janela', 'Programa mantido', 'Encerrar janela'], 'Ao terminar, qual ação conserva o programa?', ['Fechar a janela sem apagar o programa', 'Apagar o programa para sair', 'Retirar a tomada', 'Remover todos os aplicativos']]
  ],
  JANELA: [
    [['Conteúdo', 'Espaço na tela', 'Botões no alto'], 'O que uma janela mostra?', ['O conteúdo de um programa', 'Apenas um cabo', 'Só uma tecla', 'A tomada do computador']],
    [['Minimizar', 'Maximizar', 'Fechar'], 'Quais botões devemos reconhecer na janela?', ['Minimizar, maximizar e fechar', 'Só letras do teclado', 'Somente números', 'Botões sem observar o nome']],
    [['Botão X', 'Fechar janela', 'Somente a janela'], 'O que o X faz nesta atividade?', ['Fecha somente a janela', 'Apaga o programa', 'Retira a energia', 'Apaga todos os arquivos']]
  ],
  PASTA: [
    [['Organização', 'Espaço para guardar', 'Conteúdo'], 'Para que servem as pastas?', ['Organizar arquivos', 'Ligar o monitor', 'Retirar energia', 'Produzir sons sem conteúdo']],
    [['Abrir pasta', 'Observar conteúdo', 'Reconhecer nome'], 'O que fazer ao abrir uma pasta?', ['Observar o que ela guarda', 'Apagar tudo imediatamente', 'Mover tudo sem olhar', 'Ignorar seu conteúdo']],
    [['Nome da pasta', 'Conferir destino', 'Mover com cuidado'], 'O que verificar antes de mover algo?', ['O nome da pasta', 'Somente a cor da tela', 'O volume do som', 'Nada antes de mover']]
  ],
  ARQUIVO: [
    [['Documento', 'Nome', 'Conteúdo guardado'], 'O que pode ser um arquivo?', ['Um documento guardado', 'Uma tomada', 'Uma tecla solta', 'Um cabo']],
    [['Ler nome', 'Reconhecer arquivo', 'Abrir com calma'], 'O que fazer antes de abrir um arquivo?', ['Ler seu nome', 'Ignorar seu nome', 'Abrir todos ao mesmo tempo', 'Apagar antes de observar']],
    [['Pasta', 'Lugar organizado', 'Arquivo guardado'], 'Onde guardar um arquivo de forma organizada?', ['Dentro de uma pasta', 'Sem conferir o lugar', 'Apagá-lo para guardar', 'Na tomada']]
  ],
  DESLIGAR: [
    [['Encerrar uso', 'Comando Windows', 'Desligar'], 'O que significa desligar nesta atividade?', ['Encerrar pelo comando do Windows', 'Retirar a tomada', 'Apenas esconder a tela', 'Somente fechar os olhos']],
    [['Abrir Iniciar', 'Opção Desligar', 'Encerrar'], 'Qual sequência usar para desligar?', ['Abrir Iniciar e escolher Desligar', 'Retirar a tomada primeiro', 'Puxar o cabo', 'Clicar sem ler as opções']],
    [['Comando próprio', 'Energia com cuidado', 'Tomada mantida'], 'Qual é o cuidado ao desligar o computador?', ['Usar o comando do Windows', 'Retirar a tomada', 'Puxar os cabos', 'Desligar sem observar o comando']]
  ]
};

const phaseNames = ['Reconhecer', 'Praticar', 'Cuidar'];
const fields = ['meaning', 'action', 'safe'];
const support = [
  'Mova, salte e confirme no portal.',
  'Pratique os saltos e confirme no portal.',
  'Revise e confirme no portal.'
];
const sprites = {
  DESKTOP: 'desktop_windows', ICONE: 'apps', FUNDO: 'desktop_windows',
  TAREFAS: 'desktop_windows', INICIAR: 'apps', PROGRAMA: 'apps',
  JANELA: 'window', PASTA: 'category', ARQUIVO: 'description',
  DESLIGAR: 'power_settings_new'
};

export function createWindowsPhases(module) {
  const topic = module?.topic;
  if (!/^windows-(?:[0-9]|[12][0-9])$/.test(module?.id || '') || !curriculum[topic?.term]) {
    throw new TypeError('Módulo Windows sem conteúdo de jogo correspondente.');
  }
  const stageIndex = Math.floor(Number(module.id.split('-')[1]) / 10);
  const points = [{ x: 250, y: 248 }, { x: 570, y: 240 }, { x: 900, y: 248 }];
  return curriculum[topic.term].map((entry, phaseIndex) => {
    const rotation = (stageIndex + phaseIndex) % 4;
    const options = entry[2].slice(rotation).concat(entry[2].slice(0, rotation));
    const detail = String(topic[fields[phaseIndex]] || '').replace(/[.]+$/, '');
    // Practicing recognition uses the existing module example; other phases keep their own action/care cue.
    const cue = stageIndex === 1 && phaseIndex === 0
      ? 'Exemplo: ' + String(topic.example || '').replace(/[.]+$/, '')
      : detail;
    return {
      id: `${module.id}-${fields[phaseIndex]}`,
      title: `${phaseIndex + 1}/3 · ${phaseNames[phaseIndex]}: ${topic.name}`,
      instruction: 'Recolha as três pistas de ' + topic.name + '. ' + support[stageIndex],
      supportCue: cue + '.',
      width: 1250, height: 320,
      start: { x: 40, y: 288 },
      goal: { x: 1150, y: 240, w: 80, h: 80 },
      goalLabel: 'Checkpoint',
      checkpoint: { x: 1100, y: 288 },
      obstacles: [
        { x: 200, y: 280, w: 144, h: 40 },
        { x: 520, y: 272, w: 144, h: 48 },
        { x: 850, y: 280, w: 144, h: 40 }
      ],
      mode: 'platform', speed: 150,
      collectibles: entry[0].map((label, index) => ({
        id: `${module.id}-${phaseIndex}-pista-${index}`,
        label, ...points[index], w: 32, h: 32,
        spritePath: `assets/images/icons/${sprites[topic.term]}.webp`
      })),
      question: {
        prompt: entry[1], options, answer: (4 - rotation) % 4,
        explanation: detail + '.'
      },
      context: {
        moduleId: module.id, topic: topic.name, topicTerm: topic.term, stageIndex, phaseIndex,
        source: `app.js · plans.windows.topics · ${topic.term} · ${fields[phaseIndex]}`
      }
    };
  });
}
