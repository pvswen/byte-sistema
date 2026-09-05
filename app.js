"use strict";

/*
 * Byte
 * Aplicação estática, sem bibliotecas externas e sem chamadas de rede.
 * O conteúdo é organizado por categoria, tema, questões, etapas e jogos.
 */

const DIRECTIONS = [
  [-1, -1], [-1, 0], [-1, 1],
  [0, -1],            [0, 1],
  [1, -1],  [1, 0],   [1, 1]
];
const GRID_SIZE = 10;
const stageNames = ["Conhecer", "Praticar", "Revisar"];

const asset = {
  mascot: "assets/images/characters/byte-mascot.svg",
  logo: "assets/images/logos/byte.svg",
  computer: "assets/images/computer/computer-parts.svg",
  ui: {
    settings: "assets/images/ui/settings.svg",
    volumeOn: "assets/images/ui/volume-on.svg",
    volumeOff: "assets/images/ui/volume-off.svg",
    star: "assets/images/ui/star.svg",
    timer: "assets/images/ui/timer.svg",
    back: "assets/images/ui/arrow-left.svg",
    next: "assets/images/ui/arrow-right.svg",
    nextDark: "assets/images/ui/arrow-right-dark.svg",
    check: "assets/images/ui/check.svg",
    refresh: "assets/images/ui/refresh.svg"
  },
  logos: {
    windows: "assets/images/logos/windows-11.svg",
    word: "assets/images/logos/word-365.svg",
    powerpoint: "assets/images/logos/powerpoint-365.svg",
    excel: "assets/images/logos/excel-365.svg"
  },
  topics: {
    desktop: "assets/images/topics/desktop.svg",
    mouse: "assets/images/topics/mouse.svg",
    keyboard: "assets/images/topics/keyboard.svg",
    folder: "assets/images/topics/folder.svg",
    file: "assets/images/topics/file.svg",
    taskbar: "assets/images/topics/taskbar.svg",
    start: "assets/images/topics/start.svg",
    window: "assets/images/topics/window.svg",
    power: "assets/images/topics/power.svg",
    text: "assets/images/topics/text.svg",
    bold: "assets/images/topics/bold.svg",
    slide: "assets/images/topics/slide.svg",
    image: "assets/images/topics/image.svg",
    table: "assets/images/topics/table.svg",
    headphones: "assets/images/topics/headphones.svg",
    webcam: "assets/images/topics/webcam.svg",
    microphone: "assets/images/topics/microphone.svg",
    printer: "assets/images/topics/printer.svg",
    usb: "assets/images/topics/usb.svg"
  }
};

function question(text, options, answer, image, hint) {
  return { text, options, answer, image, hint };
}

function topic(name, term, icon, meaning, action, example, safe) {
  return { name, term, icon, meaning, action, example, safe };
}

const plans = {
  windows: {
    key: "windows",
    label: "Windows 11",
    title: "Conhecendo o Windows 11",
    color: "#3778c7",
    logo: asset.logos.windows,
    intro: "Aprenda a reconhecer a tela, os botões e os lugares onde guardamos arquivos.",
    sequence: ["Encontrar o ícone", "Apontar o mouse", "Clicar duas vezes", "O programa abre"],
    topics: [
      topic("Área de trabalho", "DESKTOP", asset.topics.desktop, "É a primeira tela que aparece depois que entramos no Windows.", "Observar os ícones antes de abrir algo.", "Ícones e atalhos", "Ler o nome do ícone antes de abrir um programa."),
      topic("Ícones", "ICONE", asset.topics.start, "São desenhos pequenos que representam programas, arquivos ou pastas.", "Olhar o desenho e o nome do ícone.", "Um desenho com nome embaixo", "Conferir o nome antes de clicar."),
      topic("Papel de parede", "FUNDO", asset.topics.desktop, "É a imagem que fica no fundo da Área de trabalho.", "Perceber que o fundo não é um programa.", "Uma imagem atrás dos ícones", "Não confundir o fundo com um arquivo."),
      topic("Barra de tarefas", "TAREFAS", asset.topics.taskbar, "É a faixa que normalmente fica na parte de baixo da tela.", "Usar a faixa para encontrar o Iniciar e programas abertos.", "Iniciar, aplicativos e relógio", "Clicar em um botão por vez."),
      topic("Menu Iniciar", "INICIAR", asset.topics.start, "É o menu que reúne aplicativos e opções do Windows.", "Abrir o menu pelo símbolo do Windows.", "Uma lista de aplicativos", "Ler o nome do aplicativo antes de abrir."),
      topic("Programas", "PROGRAMA", asset.topics.desktop, "São aplicativos que usamos para realizar tarefas no computador.", "Abrir um programa pelo seu ícone.", "Word, PowerPoint ou Excel", "Fechar uma janela sem apagar o programa."),
      topic("Janelas", "JANELA", asset.topics.window, "É o espaço na tela onde um programa mostra seu conteúdo.", "Reconhecer minimizar, maximizar e fechar.", "Uma caixa com botões no alto", "Usar o X para fechar somente a janela."),
      topic("Pastas", "PASTA", asset.topics.folder, "São espaços usados para organizar arquivos.", "Abrir uma pasta e observar o que ela guarda.", "Uma caixinha de organização", "Verificar o nome da pasta antes de mover algo."),
      topic("Arquivos", "ARQUIVO", asset.topics.file, "É algo guardado no computador, como um texto, desenho ou música.", "Ler o nome do arquivo antes de abrir.", "Um documento com nome", "Guardar o arquivo dentro de uma pasta."),
      topic("Desligar", "DESLIGAR", asset.topics.power, "É encerrar o uso do computador pelo comando próprio do Windows.", "Abrir o Iniciar e escolher a opção de desligar.", "A opção Desligar", "Usar o comando do Windows e não retirar a tomada.")
    ]
  },
  word: {
    key: "word",
    label: "Word 365",
    title: "Criando no Word 365",
    color: "#2f78bc",
    logo: asset.logos.word,
    intro: "Aprenda a escrever, mudar a aparência das palavras e guardar seus documentos.",
    sequence: ["Abrir o Word", "Clicar na página", "Digitar uma palavra", "Salvar o documento"],
    topics: [
      topic("Word", "WORD", asset.logos.word, "É o aplicativo usado para escrever e organizar documentos.", "Abrir o Word pelo ícone ou pelo Iniciar.", "Uma página para escrever", "Usar o Word para textos e listas."),
      topic("Abrir o Word", "ABRIR", asset.topics.text, "É iniciar o aplicativo para começar uma atividade de texto.", "Encontrar o ícone do Word e abrir.", "O aplicativo aparece na tela", "Conferir o nome Word antes de abrir."),
      topic("Página", "PAGINA", asset.topics.text, "É a área branca onde o texto do documento aparece.", "Clicar na página antes de digitar.", "Uma folha branca", "Escrever dentro da página."),
      topic("Cursor", "CURSOR", asset.topics.text, "É a linha que pisca e mostra onde a próxima letra vai aparecer.", "Observar o cursor antes de escrever.", "Uma linha fina piscando", "Digitar somente quando o cursor estiver na página."),
      topic("Digitar", "DIGITAR", asset.topics.keyboard, "É usar o teclado para colocar letras, números ou sinais no documento.", "Pressionar as teclas devagar.", "Uma palavra na página", "Conferir a palavra depois de digitar."),
      topic("Apagar", "APAGAR", asset.topics.keyboard, "É retirar uma letra ou parte do texto com a tecla Backspace.", "Usar Backspace para corrigir uma letra.", "A tecla Backspace", "Apagar só o que precisa ser corrigido."),
      topic("Negrito", "NEGRITO", asset.topics.bold, "É uma formatação que deixa as letras mais fortes e grossas.", "Selecionar o texto e tocar no botão B.", "O botão B", "Selecionar o texto antes de formatar."),
      topic("Cor", "COR", asset.topics.bold, "É uma escolha que muda a cor das letras.", "Selecionar o texto antes de escolher uma cor.", "Letras azuis ou amarelas", "Escolher uma cor que continue fácil de ler."),
      topic("Tamanho", "TAMANHO", asset.topics.text, "É o controle que deixa as letras maiores ou menores.", "Selecionar o texto e escolher um tamanho.", "Número do tamanho da fonte", "Conferir se o texto continua visível."),
      topic("Salvar", "SALVAR", asset.topics.file, "É guardar o documento para poder encontrá-lo depois.", "Escolher Salvar e dar um nome ao arquivo.", "Um documento guardado", "Salvar antes de fechar o Word.")
    ]
  },
  powerpoint: {
    key: "powerpoint",
    label: "PowerPoint 365",
    title: "Criando no PowerPoint 365",
    color: "#d96d43",
    logo: asset.logos.powerpoint,
    intro: "Aprenda a montar uma apresentação com páginas, textos e imagens.",
    sequence: ["Criar a apresentação", "Adicionar um slide", "Colocar texto e imagem", "Apresentar os slides"],
    topics: [
      topic("PowerPoint", "POWERPOINT", asset.logos.powerpoint, "É o aplicativo usado para criar apresentações com vários slides.", "Abrir o PowerPoint para montar uma apresentação.", "Uma sequência de slides", "Usar o aplicativo para mostrar ideias em telas."),
      topic("Apresentação", "SLIDES", asset.topics.slide, "É um conjunto organizado de slides que conta uma ideia ou história.", "Organizar os slides em uma ordem.", "Várias páginas juntas", "Conferir a ordem antes de apresentar."),
      topic("Slide", "SLIDE", asset.topics.slide, "É cada página ou tela de uma apresentação.", "Criar um slide para cada parte da história.", "Uma página da apresentação", "Colocar apenas uma ideia principal por slide."),
      topic("Texto", "TEXTO", asset.topics.text, "São as palavras que explicam uma ideia dentro do slide.", "Clicar na caixa de texto e escrever.", "Uma frase no slide", "Revisar as palavras antes de apresentar."),
      topic("Imagem", "IMAGEM", asset.topics.image, "É um desenho ou foto que pode ajudar a explicar o slide.", "Inserir uma imagem relacionada ao assunto.", "Um desenho dentro do slide", "Usar imagem que ajude a entender a ideia."),
      topic("Novo slide", "NOVO", asset.topics.slide, "É o comando que cria outra página na apresentação.", "Escolher Novo Slide quando precisar de mais uma página.", "Uma página vazia nova", "Escolher o layout adequado para o novo slide."),
      topic("Tema", "TEMA", asset.topics.slide, "É um conjunto de cores e estilos que dá uma aparência à apresentação.", "Escolher um tema antes de organizar tudo.", "Cores combinando", "Usar um tema legível e sem excesso."),
      topic("Layout", "LAYOUT", asset.topics.slide, "É a organização das caixas de texto e imagem no slide.", "Escolher onde o texto e a imagem ficarão.", "Título em cima e conteúdo abaixo", "Deixar espaço para cada elemento."),
      topic("Passar slides", "PASSAR", asset.topics.slide, "É ir de um slide para o próximo durante a apresentação.", "Usar a seta ou o clique para avançar.", "Setas de próximo e anterior", "Avançar quando terminar de explicar."),
      topic("Modo apresentação", "TELA", asset.topics.slide, "É a visualização que mostra os slides para quem está assistindo.", "Iniciar a apresentação e observar um slide por vez.", "A tela cheia com um slide", "Testar a ordem antes de mostrar para alguém.")
    ]
  },
  excel: {
    key: "excel",
    label: "Excel 365",
    title: "Descobrindo o Excel 365",
    color: "#3c9a6c",
    logo: asset.logos.excel,
    intro: "Aprenda a organizar informações em células, linhas, colunas e tabelas.",
    sequence: ["Abrir a planilha", "Clicar em uma célula", "Digitar um dado", "Somar os valores"],
    topics: [
      topic("Excel", "EXCEL", asset.logos.excel, "É o aplicativo usado para organizar dados em uma planilha.", "Abrir o Excel para trabalhar com quadradinhos.", "Uma grade de células", "Usar o Excel para listas e números."),
      topic("Planilha", "PLANILHA", asset.topics.table, "É a página formada por linhas, colunas e células.", "Observar a grade antes de preencher.", "Uma página quadriculada", "Organizar os dados em lugares claros."),
      topic("Célula", "CELULA", asset.topics.table, "É o quadradinho onde podemos escrever um dado.", "Clicar na célula antes de digitar.", "Um quadradinho selecionado", "Conferir a célula escolhida."),
      topic("Linhas", "LINHAS", asset.topics.table, "São fileiras que caminham na direção horizontal.", "Seguir uma fileira deitada.", "Uma fileira deitada", "Não confundir linha com coluna."),
      topic("Colunas", "COLUNAS", asset.topics.table, "São fileiras que caminham na direção vertical.", "Seguir uma fileira em pé.", "Uma fileira em pé", "Ler o título da coluna."),
      topic("Dados", "DADOS", asset.topics.table, "São as informações que colocamos nas células.", "Digitar um dado em uma célula.", "Nome, número ou palavra", "Conferir se o dado está no lugar certo."),
      topic("Números", "NUMERO", asset.topics.table, "São valores que podem ser organizados e contados na planilha.", "Digitar um número em uma célula.", "2, 3 ou 10", "Revisar o número depois de escrever."),
      topic("Tabela", "TABELA", asset.topics.table, "É uma organização de dados em linhas e colunas.", "Colocar cada informação em uma coluna.", "Linhas e colunas organizadas", "Manter títulos simples e claros."),
      topic("Selecionar célula", "SELECIONAR", asset.topics.table, "É clicar em uma célula para indicar onde a ação acontecerá.", "Clicar uma vez na célula desejada.", "Uma célula com contorno", "Olhar o contorno da célula antes de digitar."),
      topic("Soma", "SOMA", asset.topics.table, "É juntar valores para descobrir um total.", "Observar os valores e juntar as quantidades.", "2 mais 3 formando 5", "Conferir os valores antes de somar.")
    ]
  }
};

const introPlan = {
  key: "computer",
  label: "Começando",
  title: "Computador e seus periféricos",
  color: "#f08a63",
  logo: asset.computer,
  intro: "Conheça o computador, seus periféricos e os primeiros movimentos para usar cada recurso com calma.",
  sequence: ["Encontrar o mouse", "Apontar para o alvo", "Clicar uma vez", "Observar a mudança"],
  topics: [
    topic("Monitor", "MONITOR", asset.computer, "É a tela que mostra imagens, palavras e atividades.", "Olhar para a tela para acompanhar a instrução.", "Uma tela com imagens", "Manter os olhos na atividade atual."),
    topic("Mouse", "MOUSE", asset.topics.mouse, "É o objeto que ajuda a mover o ponteiro e clicar.", "Segurar o mouse e apontar para um lugar.", "Botão e rodinha", "Mover devagar e clicar uma vez."),
    topic("Teclado", "TECLADO", asset.topics.keyboard, "É o conjunto de teclas usado para digitar.", "Encontrar as letras no teclado.", "Muitas teclas juntas", "Pressionar uma tecla por vez."),
    topic("Clicar", "CLICAR", asset.topics.mouse, "É pressionar e soltar um botão uma vez.", "Apontar antes de clicar.", "Um clique em um botão", "Esperar a resposta visual."),
    topic("Arrastar", "ARRASTAR", asset.topics.mouse, "É segurar um objeto e levá-lo para outro lugar.", "Segurar, mover e soltar.", "Um objeto mudando de lugar", "Soltar somente sobre o alvo."),
    topic("Ligar", "LIGAR", asset.topics.desktop, "É iniciar o computador pelo botão de energia.", "Pressionar o botão de ligar uma vez.", "O botão de energia", "Esperar a tela aparecer."),
    topic("Fones de ouvido", "FONES", asset.topics.headphones, "São aparelhos que reproduzem sons para quem está usando o computador.", "Colocar os fones com cuidado e ouvir uma instrução.", "Duas conchas ligadas por uma faixa", "Começar com volume baixo e fazer uma pausa se o som incomodar."),
    topic("Webcam", "WEBCAM", asset.topics.webcam, "É uma câmera que pode mostrar imagens de quem está diante do computador.", "Olhar para a webcam quando uma atividade pedir uma imagem.", "Uma pequena câmera acima da tela", "Pedir ajuda antes de ligar a câmera ou participar de uma chamada."),
    topic("Microfone", "MICROFONE", asset.topics.microphone, "É o dispositivo que capta a voz e outros sons próximos.", "Falar perto do microfone quando a atividade pedir.", "Um pequeno microfone ao lado da tela", "Perguntar antes de compartilhar sua voz."),
    topic("Impressora", "IMPRESSORA", asset.topics.printer, "É o aparelho que coloca textos e imagens do computador no papel.", "Escolher imprimir somente depois de conferir o documento.", "Uma folha saindo do aparelho", "Pedir ajuda antes de imprimir para evitar desperdício."),
    topic("Dispositivo USB", "USB", asset.topics.usb, "É um dispositivo pequeno que pode guardar e transportar arquivos.", "Conectar o dispositivo somente quando for orientado.", "Um pequeno dispositivo ligado a uma porta USB", "Ejetar o dispositivo antes de retirá-lo.")
  ]
};

function rotateOptions(correct, pool, seed) {
  const available = [correct].concat(pool.filter(function (value) {
    return value !== correct;
  })).slice(0, 4);
  const shift = seed % available.length;
  return available.slice(shift).concat(available.slice(0, shift));
}

function sentence(value) {
  return String(value || "").trim().replace(/[.!?]+$/, "");
}

function answerCopy(item, kind) {
  const name = sentence(item.name).toLowerCase();
  if (kind === "meaning") return sentence(item.meaning) + ". Essa explicação ajuda a identificar " + name + " durante a atividade.";
  if (kind === "action") return sentence(item.action) + ". Faça uma etapa por vez e observe o resultado.";
  if (kind === "example") return sentence(item.example) + ". Use esse exemplo como uma pista para reconhecer o tema.";
  if (kind === "name") return sentence(item.name) + ". Esse é o nome apresentado nesta atividade.";
  return sentence(item.safe) + ". Assim, você pode revisar antes de seguir.";
}

function hintCopy(item, kind) {
  const name = sentence(item.name).toLowerCase();
  if (kind === "meaning") return "Pense na função principal de " + name + ": " + sentence(item.meaning) + ". A resposta certa deve explicar essa função, sem trocar o tema por outro.";
  if (kind === "action") return "Imagine a sequência com calma: " + sentence(item.action).toLowerCase() + ". Procure a alternativa que descreve esses movimentos na mesma ordem.";
  if (kind === "example") return "Use a pista visual: " + sentence(item.example).toLowerCase() + ". Escolha a alternativa que apresenta essa situação como um exemplo do tema.";
  if (kind === "name") return "Compare os nomes das opções com a imagem e com o assunto da tela. Procure a alternativa que nomeia exatamente o item mostrado, sem confundir com outra parte.";
  return "Pense no cuidado durante a atividade: " + sentence(item.safe).toLowerCase() + ". Escolha a alternativa que orienta uma atitude tranquila antes de avançar.";
}

function lessonSupportCopy(item, stage) {
  if (stage === 0) return "Observe a imagem e procure " + sentence(item.example).toLowerCase() + ". Essa pista ajuda a ligar o desenho à ideia explicada.";
  if (stage === 1) return "Quando encontrar o tema, lembre-se de " + sentence(item.safe).toLowerCase() + ". Assim, você pode fazer uma escolha por vez.";
  return "A ação sugerida é " + sentence(item.action).toLowerCase() + ". Faça devagar e compare o resultado com o exemplo aprendido.";
}

const lessonResources = {
  computer: {
    type: "Guia ilustrado",
    title: "Introdução ao Microsoft 365 para a Web",
    text: "Veja como Word, Excel e PowerPoint aparecem no navegador e onde começar.",
    url: "https://support.microsoft.com/pt-br/office/get-started-with-microsoft-365-for-the-web-in-microsoft-365"
  },
  windows: {
    type: "Guias e vídeos",
    title: "Ajuda e aprendizagem do Windows",
    text: "Encontre explicações visuais sobre Área de trabalho, barra de tarefas, arquivos e acessibilidade.",
    url: "https://support.microsoft.com/pt-br/windows/"
  },
  word: {
    type: "Guia com imagens",
    title: "Conhecer o Word para a Web",
    text: "Acompanhe a tela inicial, a criação de documentos e as principais guias do Word.",
    url: "https://support.microsoft.com/pt-BR/Word/training/get-to-know-word-for-the-web"
  },
  powerpoint: {
    type: "Guia com vídeo",
    title: "Criar uma apresentação no PowerPoint para a Web",
    text: "Veja um passo a passo para abrir uma apresentação, adicionar slides e salvar o trabalho.",
    url: "https://support.microsoft.com/pt-br/powerpoint/training/create-a-presentation-in-powerpoint-for-the-web"
  },
  excel: {
    type: "Guia com vídeo",
    title: "O que é o Excel?",
    text: "Observe exemplos de células, entrada de dados e organização de uma planilha.",
    url: "https://support.microsoft.com/pt-br/excel/get-started/what-is-excel"
  }
};

function lessonCopy(item, stage) {
  const name = sentence(item.name).toLowerCase();
  const meaning = sentence(item.meaning);
  const actionText = sentence(item.action);
  const example = sentence(item.example).toLowerCase();
  const safe = sentence(item.safe).toLowerCase();
  if (stage === 0) return "Vamos observar " + name + " com calma. " + meaning + ". Um exemplo para reconhecer isso é " + example + ".";
  if (stage === 1) return "Agora vamos ligar a ideia à prática. " + meaning + ". Pense em " + example + " e lembre-se: " + safe + ".";
  return "Sua vez de praticar. " + actionText + ". Depois, confira o resultado. Para seguir com calma, lembre-se de " + safe + ".";
}

function makeQuestions(plan) {
  const data = plan.topics;
  const meanings = data.map(function (item) { return answerCopy(item, "meaning"); });
  const actions = data.map(function (item) { return answerCopy(item, "action"); });
  const examples = data.map(function (item) { return answerCopy(item, "example"); });
  const names = data.map(function (item) { return answerCopy(item, "name"); });
  const safeChoices = data.map(function (item) { return answerCopy(item, "safe"); });
  return data.flatMap(function (item, index) {
    return [
      question("Leia a explicação com atenção: o que é " + item.name + " e como podemos reconhecê-lo nesta atividade?", rotateOptions(answerCopy(item, "meaning"), meanings, index), answerCopy(item, "meaning"), item.icon, hintCopy(item, "meaning")),
      question("Pensando em " + item.name + ", qual ação descreve melhor o que devemos fazer, passo a passo?", rotateOptions(answerCopy(item, "action"), actions, index + 1), answerCopy(item, "action"), item.icon, hintCopy(item, "action")),
      question("Qual exemplo apresenta uma pista clara para reconhecer " + item.name + " durante a atividade?", rotateOptions(answerCopy(item, "example"), examples, index + 2), answerCopy(item, "example"), item.icon, hintCopy(item, "example")),
      question("Observe o tema da atividade: qual nome devemos procurar para identificar esta parte do computador ou aplicativo?", rotateOptions(answerCopy(item, "name"), names, index + 3), answerCopy(item, "name"), item.icon, hintCopy(item, "name")),
      question("Qual atitude torna o uso de " + item.name + " mais seguro, organizado e tranquilo para quem está aprendendo?", rotateOptions(answerCopy(item, "safe"), safeChoices, index + 4), answerCopy(item, "safe"), item.icon, hintCopy(item, "safe"))
    ];
  });
}

Object.values(plans).forEach(function (plan) {
  plan.questions = makeQuestions(plan);
});
introPlan.questions = makeQuestions(introPlan);

function normalizeWord(value) {
  return value.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toUpperCase().replace(/[^A-Z]/g, "");
}

function makeWords(plan, index) {
  const terms = plan.topics.map(function (item) { return item.term; });
  const words = [];
  for (let offset = 0; offset < terms.length && words.length < 5; offset += 1) {
    const value = normalizeWord(terms[(index + offset) % terms.length]);
    if (value.length >= 3 && value.length <= GRID_SIZE && !words.includes(value)) words.push(value);
  }
  return words;
}

function makeGame(plan, index) {
  const card = plan.topics[index % plan.topics.length];
  if (index % 3 === 1) {
    return { type: "sequence", title: "Coloque os passos em ordem", text: "Leia a sequência com calma e escolha o próximo passo para completar a atividade.", steps: plan.sequence };
  }
  if (index % 3 === 2) {
    const alternatives = plan.topics.filter(function (item) { return item.name !== card.name; }).slice(0, 3);
    return {
      type: "match",
      title: "Escolha a ação combinada",
      text: "Pense no que aprendemos sobre " + card.name + ". Qual ação combina melhor com esse tema, passo a passo?",
      answer: answerCopy(card, "action"),
      options: [answerCopy(card, "action")].concat(alternatives.map(function (item) { return answerCopy(item, "action"); })),
      image: card.icon
    };
  }
  const alternatives = plan.topics.filter(function (item) { return item.name !== card.name; }).slice(0, 3);
  return {
    type: "identify",
    title: "Encontre o tema certo",
    text: "Qual cartão mostra " + card.name + "?",
    answer: card.name,
    options: [card].concat(alternatives),
    image: card.icon
  };
}

function makeModules(plan, count) {
  const total = count || 30;
  return Array.from({ length: total }, function (_, index) {
    const card = plan.topics[index % plan.topics.length];
    const stage = stageNames[Math.floor(index / plan.topics.length)];
    return {
      id: plan.key + "-" + index,
      title: stage + ": " + card.name,
      description: "Aprenda a reconhecer, entender e praticar " + card.name.toLowerCase() + " em etapas curtas.",
      icon: card.icon,
      topic: card,
      resource: lessonResources[plan.key] || lessonResources.computer,
      lessons: [
        { title: "Veja", text: lessonCopy(card, 0), image: card.icon },
        { title: "Entenda", text: lessonCopy(card, 1), image: card.icon },
        { title: "Faça", text: lessonCopy(card, 2), image: card.icon }
      ],
      questions: Array.from({ length: 16 }, function (_, questionIndex) {
        return plan.questions[(index * 5 + questionIndex) % plan.questions.length];
      }),
      words: makeWords(plan, index),
      game: makeGame(plan, index)
    };
  });
}

const categories = [
  { key: introPlan.key, label: introPlan.label, title: introPlan.title, color: introPlan.color, logo: introPlan.logo, intro: introPlan.intro, modules: makeModules(introPlan, introPlan.topics.length) }
].concat(Object.values(plans).map(function (plan) {
  return { key: plan.key, label: plan.label, title: plan.title, color: plan.color, logo: plan.logo, intro: plan.intro, modules: makeModules(plan, 30) };
}));

const crosswordLabels = {
  DESKTOP: "desktop", ICONE: "ícone", FUNDO: "fundo", TAREFAS: "tarefas", INICIAR: "iniciar", PROGRAMA: "programa", JANELA: "janela", PASTA: "pasta", ARQUIVO: "arquivo", DESLIGAR: "desligar",
  WORD: "Word", ABRIR: "abrir", PAGINA: "página", CURSOR: "cursor", DIGITAR: "digitar", APAGAR: "apagar", NEGRITO: "negrito", COR: "cor", TAMANHO: "tamanho", SALVAR: "salvar",
  POWERPOINT: "PowerPoint", SLIDES: "slides", SLIDE: "slide", TEXTO: "texto", IMAGEM: "imagem", NOVO: "novo", TEMA: "tema", LAYOUT: "layout", PASSAR: "passar", TELA: "tela",
  EXCEL: "Excel", PLANILHA: "planilha", CELULA: "célula", LINHAS: "linhas", COLUNAS: "colunas", DADOS: "dados", NUMERO: "número", TABELA: "tabela", SELECIONAR: "selecionar", SOMA: "soma",
  MONITOR: "monitor", MOUSE: "mouse", TECLADO: "teclado", CLICAR: "clicar", ARRASTAR: "arrastar", LIGAR: "ligar", FONES: "fones", WEBCAM: "webcam", MICROFONE: "microfone", IMPRESSORA: "impressora", USB: "USB"
};

const mascotMessages = [
  "Olá! Vamos descobrir uma coisa nova?",
  "Observe primeiro. Depois tente com calma.",
  "Você pode pedir uma dica sempre que precisar.",
  "Cada pequena tentativa conta!"
];
let mascotMessageIndex = 0;
let navigationVersion = 0;
let speechRequestId = 0;
const voiceRates = [0.85, 1.08, 1.30];

function readStoredObject(key, fallback) {
  try {
    const value = JSON.parse(localStorage.getItem(key) || "null");
    return value && typeof value === "object" && !Array.isArray(value) ? value : fallback;
  } catch (error) {
    return fallback;
  }
}

function normalizeVoiceRate(value) {
  const numeric = Number(value);
  if (!Number.isFinite(numeric)) return 1.08;
  return voiceRates.reduce(function (closest, rate) {
    return Math.abs(rate - numeric) < Math.abs(closest - numeric) ? rate : closest;
  }, voiceRates[1]);
}

function esc(value) {
  return String(value).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
}

function uiIcon(name, className) {
  return "<img class=\"" + (className || "button-icon") + "\" src=\"" + asset.ui[name] + "\" alt=\"\" aria-hidden=\"true\">";
}

function backButton(label, page) {
  return "<button class=\"back-link\" " + action("go", [page]) + ">" + uiIcon("back") + "<span>" + esc(label) + "</span></button>";
}

function forwardLabel(label) {
  return "<span>" + esc(label) + "</span>" + uiIcon("next");
}

function action(name, args) {
  return "onclick=\"" + name + "(" + args.map(function (value) {
    if (value === "this" || value === "event") return value;
    if (typeof value === "number") return String(value);
    return "'" + String(value).replace(/\\/g, "\\\\").replace(/'/g, "\\'") + "'";
  }).join(",") + ")\"";
}

const savedSettings = readStoredObject("byte-settings", {});
const completed = readStoredObject("byte-completed", {});
const savedVoiceMemory = readStoredObject("byte-voice-memory", {});
const state = {
  page: "home",
  activeCategory: "computer",
  moduleIndex: 0,
  questionIndex: 0,
  lessonIndex: 0,
  lessonsCompleted: [],
  questionsCompleted: [],
  gameStep: 0,
  gameSolved: false,
  level: Number(localStorage.getItem("byte-level") || 0) || null,
  introDone: localStorage.getItem("byte-intro-done") === "1",
  tutorialDone: localStorage.getItem("byte-tutorial-done") === "1",
  tutorialStep: 0,
  tutorialStepDone: false,
  tutorialDragging: false,
  pendingModule: null,
  completed,
  sound: savedSettings.sound === true,
  music: savedSettings.music === true,
  volume: Number(savedSettings.volume == null ? 0.25 : savedSettings.volume),
  narration: savedSettings.narration !== false,
  reduceMotion: savedSettings.reduceMotion === true,
  visualDensity: savedSettings.visualDensity || "normal",
  responseTime: savedSettings.responseTime || "calm",
  voiceRate: normalizeVoiceRate(savedSettings.voiceRate),
  voiceMemory: savedVoiceMemory,
  activeSpeechKey: "",
  speaking: false,
  tutorialDragOver: false,
  tutorialDragStart: { x: 0, y: 0 },
  tutorialPointerId: null,
  gameDragging: null,
  gameDropOver: false,
  foundWords: [],
  puzzle: null,
  crosswordHintWord: "",
  selectionPointerId: null,
  selectionPointerTarget: null,
  round: 0,
  crosswordStartedAt: 0,
  timerHandle: null,
  selection: null,
  lastMessage: "",
  lastMessageClass: "",
  finalTime: ""
};

const totalModules = categories.reduce(function (total, category) { return total + category.modules.length; }, 0);

function currentCategory() {
  return categories.find(function (category) { return category.key === state.activeCategory; }) || categories[0];
}

function currentModule() {
  const category = currentCategory();
  return category.modules[state.moduleIndex] || category.modules[0];
}

function moduleJourney(phase) {
  const module = currentModule();
  const lessonLabels = ["Veja", "Entenda", "Faça"];
  const items = [];
  module.lessons.forEach(function (lesson, index) {
    items.push({
      label: lessonLabels[index] || ("Etapa " + (index + 1)),
      detail: lesson.title,
      current: phase === "lesson" && state.lessonIndex === index,
      done: state.lessonsCompleted.includes(index)
    });
  });
  module.questions.forEach(function (_, index) {
    items.push({
      label: "Perg. " + (index + 1),
      detail: "Pergunta " + (index + 1),
      current: phase === "activity" && state.questionIndex === index,
      done: state.questionsCompleted.includes(index)
    });
  });
  items.push({
    label: "Jogo",
    detail: "Jogo do módulo",
    current: phase === "game",
    done: state.gameSolved
  });
  items.push({
    label: "Palavras",
    detail: "Caça-palavras",
    current: phase === "crossword",
    done: state.foundWords.length === module.words.length
  });
  const doneCount = items.filter(function (item) { return item.done; }).length;
  const partialWords = state.foundWords.length < module.words.length ? state.foundWords.length / module.words.length : 0;
  const percentage = Math.floor((doneCount + partialWords) / items.length * 100);
  return "<section class=\"module-journey\" aria-label=\"Progresso deste módulo\"><div class=\"module-journey-heading\"><span>Seu caminho <small>" + doneCount + " de " + items.length + " etapas</small></span><strong aria-live=\"polite\">" + percentage + "%</strong></div><div class=\"journey-bar\" role=\"progressbar\" aria-label=\"Etapas concluídas no módulo\" aria-valuemin=\"0\" aria-valuemax=\"100\" aria-valuenow=\"" + percentage + "\"><span style=\"width:" + percentage + "%\"></span></div><div class=\"journey-controls\"><button class=\"journey-scroll-button\" aria-label=\"Ver etapas anteriores\" " + action("scrollJourney", [-1]) + ">" + uiIcon("back") + "</button><div class=\"module-progress-scroll\" tabindex=\"0\" role=\"region\" aria-label=\"Etapas do módulo. Deslize ou use as setas do teclado para explorar.\"><div class=\"module-progress-track\" role=\"list\">" + items.map(function (item, index) {
    const status = (item.current ? "current " : "") + (item.done ? "done" : "");
    const marker = item.done ? uiIcon("check", "journey-check") : String(index + 1);
    return "<span class=\"journey-node " + status + "\" role=\"listitem\" aria-label=\"" + esc(item.detail) + (item.done ? ", concluída" : item.current ? ", etapa atual" : ", a fazer") + "\" title=\"" + esc(item.detail) + "\"" + (item.current ? " aria-current=\"step\"" : "") + "><span class=\"journey-marker\" aria-hidden=\"true\">" + marker + "</span><span class=\"journey-label\">" + esc(item.label) + "</span></span>";
  }).join("") + "</div></div><button class=\"journey-scroll-button\" aria-label=\"Ver próximas etapas\" " + action("scrollJourney", [1]) + ">" + uiIcon("nextDark") + "</button></div></section>";
}

function motionIsReduced() {
  return state.reduceMotion || window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

function scrollJourney(direction) {
  const rail = document.querySelector(".module-progress-scroll");
  if (rail) rail.scrollBy({ left: direction * rail.clientWidth * 0.7, behavior: motionIsReduced() ? "auto" : "smooth" });
}

function centerModuleJourney() {
  const rail = document.querySelector(".module-progress-scroll");
  const current = document.querySelector(".journey-node.current");
  if (!rail || !current) return;
  rail.scrollLeft += current.getBoundingClientRect().left - rail.getBoundingClientRect().left - (rail.clientWidth - current.clientWidth) / 2;
}

function syncModuleJourney() {
  const rail = document.querySelector(".module-progress-scroll");
  if (!rail) return;
  centerModuleJourney();
  rail.addEventListener("keydown", function (event) {
    if (!["ArrowLeft", "ArrowRight", "Home", "End"].includes(event.key)) return;
    event.preventDefault();
    const left = event.key === "Home" ? 0 : event.key === "End" ? rail.scrollWidth : rail.scrollLeft + (event.key === "ArrowLeft" ? -140 : 140);
    rail.scrollTo({ left: left, behavior: motionIsReduced() ? "auto" : "smooth" });
  });
  rail.addEventListener("wheel", function (event) {
    if (event.ctrlKey || Math.abs(event.deltaX) > Math.abs(event.deltaY)) return;
    const canScroll = event.deltaY > 0 ? rail.scrollLeft < rail.scrollWidth - rail.clientWidth - 1 : rail.scrollLeft > 0;
    if (!canScroll) return;
    event.preventDefault();
    rail.scrollLeft += event.deltaY * (event.deltaMode === 1 ? 24 : event.deltaMode === 2 ? rail.clientWidth : 1);
  }, { passive: false });
}

function refreshModuleJourney() {
  const journey = document.querySelector(".module-journey");
  if (!journey) return;
  journey.outerHTML = moduleJourney(state.page);
  syncModuleJourney();
}

function saveSettings() {
  localStorage.setItem("byte-settings", JSON.stringify({
    sound: state.sound,
    music: state.music,
    volume: state.volume,
    narration: state.narration,
    reduceMotion: state.reduceMotion,
    visualDensity: state.visualDensity,
    responseTime: state.responseTime,
    voiceRate: state.voiceRate
  }));
}

function saveVoiceMemory() {
  const keys = Object.keys(state.voiceMemory);
  if (keys.length > 500) {
    keys.slice(0, keys.length - 500).forEach(function (key) { delete state.voiceMemory[key]; });
  }
  localStorage.setItem("byte-voice-memory", JSON.stringify(state.voiceMemory));
}

function voiceRateLabel(rate) {
  return normalizeVoiceRate(rate).toFixed(2).replace(".", ",") + "×";
}

function rememberSpeech(key) {
  if (!key) return;
  state.voiceMemory[key] = Date.now();
  saveVoiceMemory();
}

function saveProgress() {
  localStorage.setItem("byte-completed", JSON.stringify(state.completed));
}

function playSound(kind) {
  if (!state.sound) return;
  const audio = document.getElementById(kind === "reward" ? "rewardSound" : "selectSound");
  if (!audio) return;
  audio.volume = state.volume;
  audio.currentTime = 0;
  audio.play().catch(function () {});
}

let musicContext = null;
let musicMaster = null;
let musicTimer = null;
let musicStep = 0;
const focusNotes = [261.63, 329.63, 392.00, 329.63, 293.66, 349.23, 440.00, 349.23];

function musicLevel() {
  return Math.max(0, Math.min(1, state.volume)) * 0.12;
}

function updateMusicVolume() {
  if (!musicContext || !musicMaster) return;
  const target = state.music && !state.speaking ? musicLevel() : 0;
  musicMaster.gain.setTargetAtTime(target, musicContext.currentTime, 0.35);
}

function scheduleFocusNote(frequency, startTime) {
  if (!musicContext || !musicMaster) return;
  const oscillator = musicContext.createOscillator();
  const envelope = musicContext.createGain();
  oscillator.type = "sine";
  oscillator.frequency.value = frequency;
  envelope.gain.setValueAtTime(0.0001, startTime);
  envelope.gain.exponentialRampToValueAtTime(0.34, startTime + 0.35);
  envelope.gain.exponentialRampToValueAtTime(0.0001, startTime + 2.35);
  oscillator.connect(envelope);
  envelope.connect(musicMaster);
  oscillator.start(startTime);
  oscillator.stop(startTime + 2.4);
}

function startBackgroundMusic() {
  if (!state.music) return;
  const AudioContextClass = window.AudioContext || window.webkitAudioContext;
  if (!AudioContextClass) return;
  if (!musicContext) {
    musicContext = new AudioContextClass();
    musicMaster = musicContext.createGain();
    musicMaster.gain.value = 0;
    musicMaster.connect(musicContext.destination);
  }
  const resume = musicContext.state === "suspended" ? musicContext.resume() : Promise.resolve();
  resume.then(function () {
    if (!state.music || musicTimer) return;
    updateMusicVolume();
    const tick = function () {
      if (!musicContext || !state.music) return;
      scheduleFocusNote(focusNotes[musicStep % focusNotes.length], musicContext.currentTime + 0.05);
      musicStep += 1;
    };
    tick();
    musicTimer = window.setInterval(tick, 2200);
  }).catch(function () {});
}

function stopBackgroundMusic() {
  if (musicTimer) window.clearInterval(musicTimer);
  musicTimer = null;
  updateMusicVolume();
}

function setSpeechLock(locked) {
  state.speaking = Boolean(locked);
  updateMusicVolume();
  const page = document.querySelector(".page");
  if (!page) return;
  page.classList.toggle("speech-locked", state.speaking);
  page.setAttribute("aria-busy", state.speaking ? "true" : "false");
  const wait = document.getElementById("speechWait");
  if (wait) {
    wait.hidden = !state.speaking;
    wait.setAttribute("aria-hidden", state.speaking ? "false" : "true");
  }
}

function cancelSpeech() {
  speechRequestId += 1;
  state.activeSpeechKey = "";
  if ("speechSynthesis" in window) window.speechSynthesis.cancel();
  setSpeechLock(false);
  const mascotButton = document.querySelector(".mascot-button");
  if (mascotButton) mascotButton.classList.remove("mascot-speaking");
}

function speak(text, callbacks) {
  const options = callbacks || {};
  const onStart = options.onStart;
  const onEnd = options.onEnd;
  const key = options.key || "";
  if (!state.narration || !("speechSynthesis" in window) || typeof SpeechSynthesisUtterance === "undefined") {
    setSpeechLock(false);
    if (onEnd) onEnd();
    return;
  }
  if (!options.force && key && (state.voiceMemory[key] || state.activeSpeechKey === key)) {
    setSpeechLock(false);
    if (onEnd) onEnd();
    return;
  }
  const requestId = ++speechRequestId;
  state.activeSpeechKey = key;
  window.speechSynthesis.cancel();
  setSpeechLock(true);
  const finish = function () {
    if (requestId !== speechRequestId) return;
    state.activeSpeechKey = "";
    setSpeechLock(false);
    if (onEnd) onEnd();
  };
  try {
    const utterance = new SpeechSynthesisUtterance(String(text));
    utterance.lang = "pt-BR";
    utterance.rate = normalizeVoiceRate(state.voiceRate);
    utterance.onstart = function () {
      if (requestId !== speechRequestId) return;
      if (onStart) onStart();
    };
    utterance.onend = function () {
      if (requestId !== speechRequestId) return;
      rememberSpeech(key);
      finish();
    };
    utterance.onerror = finish;
    window.speechSynthesis.speak(utterance);
  } catch (error) {
    finish();
  }
}

function speakOnce(text, key, callbacks) {
  const options = Object.assign({}, callbacks || {}, { key: key });
  return speak(text, options);
}

function speakMascot(text, key) {
  const button = document.querySelector(".mascot-button");
  if (!button) return speak(text);
  const callbacks = {
    onStart: function () { button.classList.add("mascot-speaking"); },
    onEnd: function () { button.classList.remove("mascot-speaking"); }
  };
  return key ? speakOnce(text, key, callbacks) : speak(text, callbacks);
}

function formatTime(seconds) {
  const minutes = Math.floor(seconds / 60).toString().padStart(2, "0");
  const rest = (seconds % 60).toString().padStart(2, "0");
  return minutes + ":" + rest;
}

function elapsedTime() {
  return state.crosswordStartedAt ? Math.floor((Date.now() - state.crosswordStartedAt) / 1000) : 0;
}

function stopTimer() {
  if (state.timerHandle) clearInterval(state.timerHandle);
  state.timerHandle = null;
}

function startTimer() {
  stopTimer();
  if (!state.crosswordStartedAt) state.crosswordStartedAt = Date.now();
  state.timerHandle = setInterval(function () {
    const timer = document.getElementById("timer");
    if (timer) timer.textContent = formatTime(elapsedTime());
  }, 1000);
}

function layout(content) {
  const inModule = ["lesson", "activity", "game", "crossword", "complete"].includes(state.page);
  const voiceIcon = state.narration ? asset.ui.volumeOn : asset.ui.volumeOff;
  const voiceLabel = state.narration ? "Voz ligada" : "Voz desligada";
  const navigation = state.page === "welcome" ? "" : "<button " + action("go", ["modules"]) + "" + (state.page === "modules" || inModule ? " aria-current=\"page\"" : "") + ">Atividades</button><button " + action("go", ["adult"]) + "" + (state.page === "adult" ? " aria-current=\"page\"" : "") + ">Progresso</button><button class=\"voice-toggle\" role=\"switch\" aria-checked=\"" + state.narration + "\" aria-label=\"" + voiceLabel + "\" title=\"" + voiceLabel + "\" " + action("toggleNarration", []) + "><img src=\"" + voiceIcon + "\" alt=\"\"><span>" + voiceLabel + "</span></button><button class=\"settings-button\" " + action("go", ["settings"]) + " aria-label=\"Abrir configurações\"><img src=\"" + asset.ui.settings + "\" alt=\"\"></button>";
  return "<a class=\"skip-link\" href=\"#main-content\">Ir para a atividade</a><div id=\"speechWait\" class=\"speech-wait\" role=\"status\" aria-live=\"polite\" aria-hidden=\"true\" hidden><span class=\"speech-wait-dot\" aria-hidden=\"true\">•</span><span>Aguarde o Byte terminar de falar para continuar.</span></div><div class=\"shell\"><header class=\"topbar\"><button class=\"brand\" " + action("go", ["home"]) + " aria-label=\"Voltar ao início\"><img class=\"brand-logo\" src=\"" + asset.logo + "\" alt=\"Byte\"></button><nav class=\"nav\" aria-label=\"Navegação principal\">" + navigation + "</nav></header><main id=\"main-content\" class=\"page" + (inModule ? " has-journey" : "") + "\" tabindex=\"-1\">" + content + (inModule ? moduleJourney(state.page) : "") + "</main><audio id=\"selectSound\" preload=\"metadata\" src=\"assets/audio/select-click.mp3\"></audio><audio id=\"rewardSound\" preload=\"metadata\" src=\"assets/audio/reward-chime.mp3\"></audio></div>";
}

function mascotButton(className) {
  return "<button class=\"mascot-button " + (className || "") + "\" data-no-sound=\"true\" " + action("mascotInteract", []) + " aria-label=\"Fazer o Byte pular e receber uma dica\">" + document.getElementById("byte-mascot-template").innerHTML + "</button>";
}

function home() {
  const buttonLabel = state.tutorialDone ? (state.level ? "Continuar atividades" : "Escolher meu perfil") : "Começar a aprender";
  return layout("<section class=\"hero\"><div class=\"hero-copy\"><span class=\"eyebrow\">UM PASSO DE CADA VEZ</span><h1>Oi! Eu sou o Byte.</h1><p>Vamos aprender informática com imagens claras, instruções curtas e tempo tranquilo?</p><button class=\"primary hero-button\" " + action("startLearning", []) + ">" + forwardLabel(buttonLabel) + "</button><button class=\"text-button\" " + action("go", ["tutorial"]) + ">Como usar o Byte</button></div><div class=\"mascot-stage\">" + mascotButton("home-mascot") + "<div id=\"mascotBubble\" class=\"mascot-bubble\" aria-live=\"polite\">Olá! Toque em mim: eu pulo e conto uma dica.</div><span class=\"mascot-hint\">Toque no Byte para brincar</span></div></section><section class=\"color-steps\" aria-label=\"Como funciona\"><div><b>1</b><span>Observe</span></div><div><b>2</b><span>Tente</span></div><div><b>3</b><span>Comemore</span></div></section>");
}

function welcome() {
  const mascot = document.getElementById("byte-mascot-template").innerHTML;
  return layout("<section class=\"section welcome-section\"><div class=\"card welcome-card\"><div class=\"welcome-top\"><div class=\"welcome-copy\"><span class=\"eyebrow\">BOAS-VINDAS</span><h1>Bem-vindo ao Byte!</h1><p>O Byte é um espaço tranquilo para aprender informática com imagens, explicações claras e atividades no seu ritmo.</p><p>Você pode observar um exemplo, tentar uma ação, responder perguntas e revisar quando quiser. Não existe contagem regressiva: cada passo pode ser repetido com calma.</p></div><div class=\"welcome-mascot\" aria-hidden=\"true\">" + mascot + "</div></div><div class=\"welcome-how\"><h2>Como o sistema funciona</h2><div class=\"welcome-points\"><div class=\"welcome-point\"><b>1</b><span><strong>Observe</strong><small>Veja a imagem e leia a explicação antes de agir.</small></span></div><div class=\"welcome-point\"><b>2</b><span><strong>Tente</strong><small>Faça uma etapa por vez e escolha uma resposta.</small></span></div><div class=\"welcome-point\"><b>3</b><span><strong>Comemore</strong><small>Receba feedback, dicas e acompanhe seu progresso.</small></span></div></div></div><div class=\"welcome-voice-choice\"><div><span class=\"eyebrow\">PREFERÊNCIA DE VOZ</span><h2>Você quer ouvir as instruções?</h2><p>Escolha agora. Essa opção pode ser alterada depois em Configurações.</p></div><div class=\"welcome-voice-actions\"><button class=\"primary\" " + action("finishWelcome", [1]) + ">Sim, ativar voz</button><button class=\"secondary-button\" " + action("finishWelcome", [0]) + ">Não, deixar desligada</button></div></div></div></section>");
}

function finishWelcome(enabled) {
  state.narration = Number(enabled) === 1;
  state.introDone = true;
  localStorage.setItem("byte-intro-done", "1");
  saveSettings();
  playSound("select");
  go("home");
}

function startLearning() {
  if (!state.tutorialDone) return go("tutorial");
  if (!state.level) return go("profile");
  go("modules");
}

function mascotInteract() {
  const bubble = document.getElementById("mascotBubble");
  const button = document.querySelector(".mascot-button");
  if (!button || state.speaking) return;
  mascotMessageIndex = (mascotMessageIndex + 1) % mascotMessages.length;
  const message = mascotMessages[mascotMessageIndex];
  if (bubble) {
    bubble.textContent = message;
    bubble.classList.remove("mascot-bubble-change");
    void bubble.offsetWidth;
    bubble.classList.add("mascot-bubble-change");
  }
  button.classList.remove("mascot-jumping");
  void button.offsetWidth;
  if (!motionIsReduced()) button.classList.add("mascot-jumping");
  playSound("select");
  speakMascot(message);
}

function tutorial() {
  const step = state.tutorialStep;
  let body = "";
  if (step === 0) {
    body = "<div class=\"tutorial-demo\"><button class=\"demo-button " + (state.tutorialStepDone ? "demo-done" : "") + "\" " + action("completeTutorialStep", []) + ">Toque ou clique aqui</button></div><p class=\"tutorial-note\">" + (state.tutorialStepDone ? "Muito bem! Você fez um clique." : "Clique uma vez no botão para testar.") + "</p>";
  } else if (step === 1) {
    const targetClass = state.tutorialStepDone ? "target-done" : (state.tutorialDragOver ? "target-hover" : "");
    const dragText = state.tutorialStepDone ? "Perfeito! A estrela chegou ao quadro." : "Segure a estrela, leve até o quadro e solte.";
    body = "<div class=\"drag-demo\" onpointermove=\"tutorialMoveDrag(event)\" onpointerup=\"tutorialDrop(event)\" onpointercancel=\"tutorialCancelDrag()\"><div class=\"drag-target " + targetClass + "\">Solte aqui</div><button class=\"drag-star " + (state.tutorialDragging ? "dragging" : "") + "\" onpointerdown=\"tutorialStartDrag(event)\" onkeydown=\"tutorialKeyboardAction(event)\" aria-label=\"Estrela para arrastar\"><img src=\"" + asset.ui.star + "\" alt=\"Estrela\"></button></div><p id=\"tutorialFeedback\" class=\"tutorial-note drag-feedback\" aria-live=\"polite\">" + dragText + "</p>";
  } else {
    body = "<div class=\"tutorial-demo\"><button class=\"primary demo-button\" " + action("completeTutorialStep", []) + ">" + forwardLabel("Avançar para uma nova tela") + "</button></div><p class=\"tutorial-note\">" + (state.tutorialStepDone ? "Você aprendeu o botão de avançar." : "Clique para praticar o botão que leva ao próximo passo.") + "</p>";
  }
  const doneLabel = step === 2 && state.tutorialStepDone ? "Escolher perfil" : "Próximo passo";
  return layout("<section class=\"section narrow\"><div class=\"card tutorial-card\"><div class=\"activity-top\"><span class=\"eyebrow\">TUTORIAL INICIAL · PASSO " + (step + 1) + " DE 3</span><span class=\"question-count\">Não há pressa</span></div><div class=\"tutorial-heading\">" + mascotButton("tutorial-mascot") + "<div><h1>Como usar a plataforma</h1><p>Vamos praticar uma ação por vez.</p></div></div><div class=\"tutorial-progress\"><i style=\"width:" + ((step + 1) / 3 * 100) + "%\"></i></div><h2>" + (step === 0 ? "Clique uma vez" : step === 1 ? "Arraste com calma" : "Avance quando estiver pronto") + "</h2>" + body + "<div class=\"tutorial-actions\">" + (state.tutorialStepDone ? "<button class=\"primary\" " + action("advanceTutorial", []) + ">" + forwardLabel(doneLabel) + "</button>" : "<span class=\"wait-note\">Complete o pequeno treino para continuar.</span>") + "</div></div></section>");
}

function completeTutorialStep() {
  if (state.speaking) return;
  state.tutorialStepDone = true;
  playSound("select");
  go("tutorial", { skipNarration: true });
  speakOnce("Muito bem! Você fez um clique. Agora pode avançar.", "tutorial-complete-0");
}

function tutorialStartDrag(event) {
  if (state.speaking) return;
  event.preventDefault();
  state.tutorialDragging = true;
  state.tutorialStepDone = false;
  state.tutorialDragOver = false;
  state.tutorialDragStart = { x: event.clientX || 0, y: event.clientY || 0 };
  state.tutorialPointerId = event.pointerId == null ? null : event.pointerId;
  const button = event.currentTarget || document.querySelector(".drag-star");
  if (button) {
    button.classList.add("dragging");
    button.style.setProperty("--drag-x", "0px");
    button.style.setProperty("--drag-y", "0px");
    if (state.tutorialPointerId !== null && button.setPointerCapture) {
      button.setPointerCapture(state.tutorialPointerId);
    }
  }
  document.body.classList.add("is-dragging");
  const feedback = document.getElementById("tutorialFeedback");
  if (feedback) {
    feedback.textContent = "Agora leve a estrela até o quadro.";
    feedback.className = "tutorial-note drag-feedback";
  }
  playSound("select");
}

function releaseTutorialPointer() {
  const button = document.querySelector(".drag-star");
  if (button && state.tutorialPointerId !== null && button.hasPointerCapture && button.hasPointerCapture(state.tutorialPointerId)) {
    button.releasePointerCapture(state.tutorialPointerId);
  }
  state.tutorialPointerId = null;
}

function tutorialMoveDrag(event) {
  if (!state.tutorialDragging || state.speaking) return;
  const button = document.querySelector(".drag-star");
  if (button) {
    button.style.setProperty("--drag-x", (event.clientX - state.tutorialDragStart.x) + "px");
    button.style.setProperty("--drag-y", (event.clientY - state.tutorialDragStart.y) + "px");
  }
  const overTarget = tutorialPointerOverTarget(event);
  if (overTarget === state.tutorialDragOver) return;
  state.tutorialDragOver = overTarget;
  const dragTarget = document.querySelector(".drag-target");
  if (dragTarget) dragTarget.classList.toggle("target-hover", overTarget);
  const feedback = document.getElementById("tutorialFeedback");
  if (feedback) {
    feedback.textContent = overTarget ? "Muito bem. Solte a estrela aqui." : "Leve a estrela até o quadro.";
    feedback.className = "tutorial-note drag-feedback";
  }
}

function tutorialPointerOverTarget(event) {
  const target = document.querySelector(".drag-target");
  if (!target) return false;
  const rect = target.getBoundingClientRect();
  return event.clientX >= rect.left && event.clientX <= rect.right &&
    event.clientY >= rect.top && event.clientY <= rect.bottom;
}

function tutorialCancelDrag() {
  if (!state.tutorialDragging) return;
  state.tutorialDragging = false;
  state.tutorialDragOver = false;
  document.body.classList.remove("is-dragging");
  const button = document.querySelector(".drag-star");
  if (button) {
    button.classList.remove("dragging");
    button.style.removeProperty("--drag-x");
    button.style.removeProperty("--drag-y");
  }
  releaseTutorialPointer();
  const target = document.querySelector(".drag-target");
  if (target) target.classList.remove("target-hover");
  const feedback = document.getElementById("tutorialFeedback");
  if (feedback) {
    feedback.textContent = "Ainda não. Tente levar a estrela até o quadro.";
    feedback.className = "tutorial-note drag-feedback incomplete";
  }
}

function tutorialDrop(event) {
  event.preventDefault();
  if (!state.tutorialDragging || state.speaking) return;
  if (!tutorialPointerOverTarget(event)) {
    tutorialCancelDrag();
    return;
  }
  state.tutorialDragging = false;
  state.tutorialStepDone = true;
  state.tutorialDragOver = false;
  document.body.classList.remove("is-dragging");
  const button = document.querySelector(".drag-star");
  if (button) {
    button.classList.remove("dragging");
    button.style.removeProperty("--drag-x");
    button.style.removeProperty("--drag-y");
  }
  releaseTutorialPointer();
  playSound("reward");
  go("tutorial", { skipNarration: true });
  speakOnce("Perfeito! A estrela chegou ao quadro. Agora você pode avançar.", "tutorial-complete-1");
}

function tutorialKeyboardAction(event) {
  if (state.speaking || (event.key !== "Enter" && event.key !== " ")) return;
  event.preventDefault();
  state.tutorialStepDone = true;
  state.tutorialDragOver = false;
  playSound("reward");
  go("tutorial", { skipNarration: true });
  speakOnce("Muito bem! Você praticou o arraste com calma. Agora pode avançar.", "tutorial-complete-1-keyboard");
}

function advanceTutorial() {
  if (!state.tutorialStepDone || state.speaking) return;
  if (state.tutorialStep < 2) {
    state.tutorialStep += 1;
    state.tutorialStepDone = false;
    go("tutorial");
    return;
  }
  state.tutorialDone = true;
  localStorage.setItem("byte-tutorial-done", "1");
  if (!state.level) go("profile");
  else if (state.pendingModule) {
    const pending = state.pendingModule;
    state.pendingModule = null;
    openModule(pending.categoryKey, pending.index);
  } else go("modules");
}

function profile() {
  const current = state.level;
  return layout("<section class=\"section narrow\"><div class=\"card\"><span class=\"eyebrow\">PERFIL DE APOIO</span><h1>Escolha o ritmo que combina com você</h1><p>Isso não é uma avaliação. O perfil só muda a quantidade de apoio e o espaço entre as etapas.</p><div class=\"level-list\"><button class=\"level-choice " + (current === 1 ? "chosen" : "") + "\" " + action("chooseLevel", [1]) + "><span class=\"level-number one\">1</span><span><b>Mais autonomia</b><small>Desafios um pouco maiores e menos repetição.</small></span>" + uiIcon("nextDark", "profile-choice-icon") + "</button><button class=\"level-choice " + (current === 2 ? "chosen" : "") + "\" " + action("chooseLevel", [2]) + "><span class=\"level-number two\">2</span><span><b>Mais apoio</b><small>Instruções divididas, repetição e pistas visuais.</small></span>" + uiIcon("nextDark", "profile-choice-icon") + "</button><button class=\"level-choice " + (current === 3 ? "chosen" : "") + "\" " + action("chooseLevel", [3]) + "><span class=\"level-number three\">3</span><span><b>Uma ação por vez</b><small>Máxima simplicidade, apoio visual e tempo sem limite.</small></span>" + uiIcon("nextDark", "profile-choice-icon") + "</button></div><p class=\"profile-note\">Você pode trocar esse perfil em Configurações.</p></div></section>");
}

function chooseLevel(level) {
  state.level = level;
  localStorage.setItem("byte-level", String(level));
  if (level === 3) state.reduceMotion = true;
  saveSettings();
  if (state.pendingModule) {
    const pending = state.pendingModule;
    state.pendingModule = null;
    openModule(pending.categoryKey, pending.index);
  } else go("modules");
}

function modulesPage() {
  const category = currentCategory();
  const completedCount = Object.keys(state.completed).length;
  const completedCategory = category.modules.filter(function (_, index) { return state.completed[category.key + "-" + index]; }).length;
  return layout("<section class=\"section module-picker\"><div class=\"map-card card\"><div class=\"module-picker-head\"><div><span class=\"eyebrow\">SEU CAMINHO</span><h1>Escolha sua próxima aventura</h1><p>Toque em uma área para ver os módulos e aprender no seu ritmo.</p></div><div class=\"overall-progress\"><span>Progresso geral</span><strong>" + Math.round(completedCount / totalModules * 100) + "%</strong><div class=\"progress\"><i style=\"width:" + (completedCount / totalModules * 100) + "%\"></i></div><small>" + completedCount + " de " + totalModules + " concluídos</small></div></div><div class=\"category-tabs\" role=\"tablist\" aria-label=\"Áreas de aprendizagem\">" + categories.map(function (item) {
    const count = item.modules.filter(function (_, index) { return state.completed[item.key + "-" + index]; }).length;
    return "<button class=\"category-tab " + (state.activeCategory === item.key ? "selected" : "") + "\" style=\"--category:" + item.color + "\" role=\"tab\" aria-selected=\"" + (state.activeCategory === item.key) + "\" " + action("setCategory", [item.key]) + "><span class=\"category-logo-wrap\">" + (item.logo ? "<img class=\"category-logo\" src=\"" + item.logo + "\" alt=\"\">" : "") + "</span><b>" + esc(item.label) + "</b><small>" + count + "/" + item.modules.length + " feitos</small></button>";
  }).join("") + "</div><div class=\"category-title\" style=\"--category:" + category.color + "\"><span class=\"category-title-logo\">" + (category.logo ? "<img class=\"title-logo\" src=\"" + category.logo + "\" alt=\"\">" : "") + "</span><div><span class=\"eyebrow\">ÁREA SELECIONADA</span><b>" + esc(category.title) + "</b><small>" + completedCategory + " de " + category.modules.length + " módulos concluídos</small></div></div><p class=\"category-intro\">" + esc(category.intro) + "</p><div class=\"module-list\" aria-label=\"Módulos de " + esc(category.label) + "\">" + category.modules.map(function (module, index) {
    const id = category.key + "-" + index;
    const done = Boolean(state.completed[id]);
    return "<button class=\"module-row available\" " + action("openModule", [category.key, index]) + "><span class=\"module-number\">" + String(index + 1).padStart(2, "0") + "</span><span class=\"module-icon-wrap\"><img class=\"module-icon\" src=\"" + module.icon + "\" alt=\"\"></span><span class=\"module-copy\"><b>" + esc(module.title) + "</b><small>" + (done ? "Concluído · jogar novamente" : "3 etapas · 16 perguntas · jogo · caça-palavras") + "</small></span><span class=\"module-status\">" + (done ? "Concluído" : "Começar") + "</span><span class=\"module-arrow\">" + uiIcon(done ? "check" : "nextDark", "module-status-icon") + "</span></button>";
  }).join("") + "</div></div></section>");
}

function setCategory(key) {
  state.activeCategory = key;
  state.moduleIndex = 0;
  go("modules");
}

function openModule(categoryKey, index) {
  if (!state.tutorialDone) {
    state.pendingModule = { categoryKey: categoryKey, index: index };
    return go("tutorial");
  }
  state.activeCategory = categoryKey;
  state.moduleIndex = index;
  state.lessonIndex = 0;
  state.questionIndex = 0;
  state.lessonsCompleted = [];
  state.questionsCompleted = [];
  state.gameStep = 0;
  state.gameSolved = false;
  state.gameDragging = null;
  state.gameDropOver = false;
  state.foundWords = [];
  state.puzzle = null;
  state.crosswordHintWord = "";
  state.selection = null;
  state.selectionPointerId = null;
  state.selectionPointerTarget = null;
  state.round = 0;
  state.crosswordStartedAt = 0;
  state.lastMessage = "";
  go("lesson");
}

function lessonPage() {
  const category = currentCategory();
  const module = currentModule();
  const lesson = module.lessons[state.lessonIndex];
  const isLast = state.lessonIndex === module.lessons.length - 1;
  const supportTitle = state.lessonIndex === 0 ? "Pista para observar" : state.lessonIndex === 1 ? "Para lembrar" : "Próximo passo";
  const supportText = lessonSupportCopy(module.topic, state.lessonIndex);
  const resource = module.resource;
  const resourceBlock = "<aside class=\"lesson-resource\"><div class=\"resource-copy\"><span class=\"eyebrow\">" + esc(resource.type.toUpperCase()) + "</span><strong>" + esc(resource.title) + "</strong><p>" + esc(resource.text) + "</p></div><a class=\"secondary-button resource-link\" href=\"" + esc(resource.url) + "\" target=\"_blank\" rel=\"noopener noreferrer\">Abrir material</a></aside>";
  return layout("<section class=\"section activity\"><div class=\"card lesson-card\"><div class=\"activity-top\">" + backButton("Categorias", "modules") + "<span class=\"question-count\">Etapa " + (state.lessonIndex + 1) + " de " + module.lessons.length + "</span></div><div class=\"activity-title\"><img class=\"module-badge image-badge\" src=\"" + module.icon + "\" alt=\"Ícone de " + esc(module.topic.name) + "\"><div><span class=\"eyebrow\">" + esc(category.label.toUpperCase()) + " · " + esc(module.title.toUpperCase()) + "</span><h1>" + esc(lesson.title) + "</h1></div></div>" + "<div class=\"lesson-visual\"><img src=\"" + lesson.image + "\" alt=\"Ilustração relacionada a " + esc(module.topic.name) + "\">" + mascotButton("lesson-mascot") + "</div><div class=\"lesson-copy\"><p class=\"instruction\">" + esc(lesson.text) + "</p><aside class=\"lesson-support\"><span class=\"eyebrow\">" + esc(supportTitle.toUpperCase()) + "</span><p>" + esc(supportText) + "</p></aside></div>" + resourceBlock + "<div class=\"support-actions\"><button class=\"help\" " + action("speak", [lesson.text]) + "><img class=\"control-icon\" src=\"" + asset.ui.volumeOn + "\" alt=\"\">Ouvir instrução</button></div><div class=\"lesson-actions\"><button class=\"primary\" " + action("nextLesson", []) + ">" + forwardLabel(isLast ? "Começar perguntas" : "Próxima etapa") + "</button></div></div></section>");
}

function nextLesson() {
  if (state.speaking) return;
  if (!state.lessonsCompleted.includes(state.lessonIndex)) state.lessonsCompleted.push(state.lessonIndex);
  if (state.lessonIndex < currentModule().lessons.length - 1) {
    state.lessonIndex += 1;
    go("lesson");
  } else {
    state.questionIndex = 0;
    go("activity");
  }
}

function activity() {
  const category = currentCategory();
  const module = currentModule();
  const item = module.questions[state.questionIndex];
  const answered = state.questionsCompleted.includes(state.questionIndex);
  const helpText = state.level === 1 ? "Se quiser uma pista" : "Pista disponível quando precisar";
  return layout("<section class=\"section activity\"><div class=\"card activity-card question-screen\"><div class=\"question-header\"><div class=\"question-step\"><span class=\"eyebrow\">DESAFIO " + esc(category.label.toUpperCase()) + "</span><strong>Pergunta " + String(state.questionIndex + 1).padStart(2, "0") + " <small>de " + module.questions.length + "</small></strong></div>" + backButton("Sair da atividade", "modules") + "</div><div class=\"question-topic\"><span class=\"module-badge image-badge\"><img src=\"" + module.icon + "\" alt=\"\"></span><div><span class=\"eyebrow\">" + esc(module.title.toUpperCase()) + "</span><h1>Vamos descobrir juntos</h1></div></div><div class=\"question-progress-line\"><span style=\"width:" + ((state.questionIndex + 1) / module.questions.length * 100) + "%\"></span></div>" + "<div class=\"question-visual\"><img src=\"" + item.image + "\" alt=\"Imagem de apoio para a pergunta\"><span>Observe, pense e escolha uma resposta.</span></div><p class=\"instruction\">" + esc(item.text) + "</p><div class=\"quiz-options\" role=\"group\" aria-label=\"Opções de resposta\">" + item.options.map(function (option, index) {
    return "<button class=\"answer-option" + (answered && option === item.answer ? " correct" : "") + "\" " + (answered ? "disabled " : "") + action("answer", [encodeURIComponent(option), "this"]) + "><span class=\"answer-letter\">" + String.fromCharCode(65 + index) + "</span><span>" + esc(option) + "</span></button>";
  }).join("") + "</div><div id=\"feedback\" class=\"feedback" + (answered ? " success" : "") + "\" aria-live=\"polite\">" + (answered ? nextQuestionButton() : "") + "</div><div class=\"question-actions\"><button id=\"helpButton\" " + (answered ? "hidden " : "") + "class=\"help\" " + action("showHint", [encodeURIComponent(item.hint || "Leia cada alternativa e compare-a com a explicação da pergunta.")]) + ">" + helpText + "</button><button class=\"help listen-button\" " + action("speak", [item.text]) + "><img class=\"control-icon\" src=\"" + asset.ui.volumeOn + "\" alt=\"\">Ouvir instrução</button></div></div></section>");
}

function showHint(encoded) {
  if (state.speaking) return;
  const feedback = document.getElementById("feedback");
  if (!feedback) return;
  const hintText = "Pista: " + decodeURIComponent(encoded);
  feedback.textContent = hintText;
  feedback.className = "feedback hint";
  playSound("select");
  speakOnce(hintText, "question-hint-" + state.activeCategory + "-" + state.moduleIndex + "-" + state.questionIndex);
}

function answer(encoded, element) {
  if (state.speaking) return;
  const option = decodeURIComponent(encoded);
  const item = currentModule().questions[state.questionIndex];
  const feedback = document.getElementById("feedback");
  if (!feedback || !element || element.disabled) return;
  if (option === item.answer) {
    if (!state.questionsCompleted.includes(state.questionIndex)) state.questionsCompleted.push(state.questionIndex);
    refreshModuleJourney();
    document.querySelectorAll(".answer-option").forEach(function (button) { button.disabled = true; });
    element.classList.add("correct");
    const help = document.getElementById("helpButton");
    if (help) help.hidden = true;
    const successText = "Muito bem! Você encontrou a resposta.";
    feedback.textContent = successText;
    feedback.className = "feedback success";
    playSound("reward");
    speakOnce(successText, "question-success-" + state.activeCategory + "-" + state.moduleIndex + "-" + state.questionIndex);
    const delay = state.responseTime === "calm" ? 460 : 220;
    window.setTimeout(function () {
      if (feedback.isConnected) feedback.innerHTML = nextQuestionButton();
    }, state.reduceMotion ? 0 : delay);
  } else {
    element.classList.add("wrong");
    const wrongText = "Essa tentativa contou. Você pode olhar de novo e tentar outra resposta.";
    feedback.textContent = wrongText;
    feedback.className = "feedback gentle-error";
    playSound("select");
    speakOnce(wrongText, "question-wrong-" + state.activeCategory + "-" + state.moduleIndex + "-" + state.questionIndex);
    window.setTimeout(function () { element.classList.remove("wrong"); }, state.reduceMotion ? 0 : 420);
  }
}

function nextQuestionButton() {
  const last = state.questionIndex === currentModule().questions.length - 1;
  return "<div class=\"next-step-actions\"><span class=\"next-step-label\">Resposta registrada</span><button class=\"primary next-button\" " + (last ? action("go", ["game"]) : action("nextQuestion", [])) + ">" + forwardLabel(last ? "Abrir jogo" : "Próxima pergunta") + "</button></div>";
}

function nextQuestion() {
  if (state.speaking || !state.questionsCompleted.includes(state.questionIndex) || state.questionIndex >= currentModule().questions.length - 1) return;
  state.questionIndex += 1;
  go("activity");
}

function gamePointerOverDrop(event) {
  const target = document.querySelector(".game-drop-zone");
  if (!target) return false;
  const rect = target.getBoundingClientRect();
  return event.clientX >= rect.left && event.clientX <= rect.right &&
    event.clientY >= rect.top && event.clientY <= rect.bottom;
}

function updateGameInteraction(message, className) {
  const feedback = document.getElementById("gameInteractionFeedback");
  if (feedback) {
    feedback.textContent = message;
    feedback.className = "game-interaction-feedback" + (className ? " " + className : "");
  }
  const target = document.querySelector(".game-drop-zone");
  if (target) target.classList.toggle("drop-hover", Boolean(state.gameDropOver));
}

function startGameDrag(event, index) {
  if (state.speaking) return;
  event.preventDefault();
  const button = event.currentTarget;
  state.gameDragging = {
    index: index,
    startX: event.clientX || 0,
    startY: event.clientY || 0,
    moved: false,
    pointerId: event.pointerId == null ? null : event.pointerId,
    button: button
  };
  state.gameDropOver = false;
  if (button) {
    button.classList.add("game-dragging");
    button.style.setProperty("--game-drag-x", "0px");
    button.style.setProperty("--game-drag-y", "0px");
    if (state.gameDragging.pointerId !== null && button.setPointerCapture) {
      button.setPointerCapture(state.gameDragging.pointerId);
    }
  }
  document.body.classList.add("is-dragging");
  updateGameInteraction("Agora leve o cartão até o quadro.", "active");
  playSound("select");
}

function moveGameDrag(event) {
  if (!state.gameDragging || state.speaking) return;
  const drag = state.gameDragging;
  const distance = Math.hypot((event.clientX || 0) - drag.startX, (event.clientY || 0) - drag.startY);
  if (distance > 8) drag.moved = true;
  if (drag.button) {
    drag.button.style.setProperty("--game-drag-x", ((event.clientX || 0) - drag.startX) + "px");
    drag.button.style.setProperty("--game-drag-y", ((event.clientY || 0) - drag.startY) + "px");
  }
  const overDrop = gamePointerOverDrop(event);
  if (overDrop !== state.gameDropOver) {
    state.gameDropOver = overDrop;
    updateGameInteraction(overDrop ? "Muito bem. Solte o cartão aqui." : "Leve o cartão até o quadro.", overDrop ? "ready" : "active");
  }
}

function releaseGamePointer() {
  const drag = state.gameDragging;
  if (drag && drag.button && drag.pointerId !== null && drag.button.hasPointerCapture && drag.button.hasPointerCapture(drag.pointerId)) {
    drag.button.releasePointerCapture(drag.pointerId);
  }
}

function clearGameDrag() {
  const drag = state.gameDragging;
  releaseGamePointer();
  if (drag && drag.button) {
    drag.button.classList.remove("game-dragging");
    drag.button.style.removeProperty("--game-drag-x");
    drag.button.style.removeProperty("--game-drag-y");
  }
  document.body.classList.remove("is-dragging");
  state.gameDragging = null;
  state.gameDropOver = false;
  const target = document.querySelector(".game-drop-zone");
  if (target) target.classList.remove("drop-hover");
}

function cancelGameDrag() {
  if (!state.gameDragging) return;
  clearGameDrag();
  const cancelText = "Arraste cancelado. Você pode tentar novamente.";
  updateGameInteraction(cancelText, "incomplete");
  speakOnce(cancelText, "game-drag-cancel-" + state.activeCategory + "-" + state.moduleIndex);
}

function finishGameDrag(event) {
  if (!state.gameDragging || state.speaking) return;
  event.preventDefault();
  const drag = state.gameDragging;
  const overDrop = gamePointerOverDrop(event) || state.gameDropOver;
  const shouldChoose = overDrop || !drag.moved;
  clearGameDrag();
  if (shouldChoose) {
    gameChoose(drag.index);
  } else {
    const incompleteText = "Solte o cartão dentro do quadro para responder.";
    updateGameInteraction(incompleteText, "incomplete");
    speakOnce(incompleteText, "game-drag-incomplete-" + state.activeCategory + "-" + state.moduleIndex);
  }
}

function game() {
  const module = currentModule();
  const category = currentCategory();
  const gameData = module.game;
  let content = "";
  if (gameData.type === "identify") {
    content = "<div class=\"game-board\"><div class=\"game-drop-zone\" aria-label=\"Quadro para soltar sua escolha\"><img src=\"" + asset.ui.star + "\" alt=\"\"><b>Solte sua escolha aqui</b><small>ou toque em um cartão</small></div><div class=\"game-cards drag-cards\">" + gameData.options.map(function (item, index) {
      return "<button class=\"game-choice\" data-game-index=\"" + index + "\" " + action("gameChoose", [index]) + " onpointerdown=\"startGameDrag(event," + index + ")\" onpointerup=\"finishGameDrag(event)\"><span class=\"answer-letter\">" + String.fromCharCode(65 + index) + "</span><b>" + esc(item.name) + "</b></button>";
    }).join("") + "</div><p id=\"gameInteractionFeedback\" class=\"game-interaction-feedback\" aria-live=\"polite\">Arraste um cartão até o quadro ou toque para escolher.</p></div>";
  } else if (gameData.type === "match") {
    content = "<div class=\"game-board\"><div class=\"game-drop-zone\" aria-label=\"Quadro para soltar sua escolha\"><img src=\"" + asset.ui.star + "\" alt=\"\"><b>Solte sua escolha aqui</b><small>ou toque em um cartão</small></div><div class=\"game-cards drag-cards\">" + gameData.options.map(function (item, index) {
      return "<button class=\"game-choice text-choice\" data-game-index=\"" + index + "\" " + action("gameChoose", [index]) + " onpointerdown=\"startGameDrag(event," + index + ")\" onpointerup=\"finishGameDrag(event)\"><span class=\"answer-letter\">" + String.fromCharCode(65 + index) + "</span><b>" + esc(item) + "</b></button>";
    }).join("") + "</div><p id=\"gameInteractionFeedback\" class=\"game-interaction-feedback\" aria-live=\"polite\">Arraste um cartão até o quadro ou toque para escolher.</p></div>";
  } else {
    content = "<div class=\"sequence-board\"><p class=\"game-interaction-feedback\">Toque no próximo passo da sequência. Os passos corretos ficam marcados.</p><div class=\"sequence-list\">" + gameData.steps.map(function (step, index) {
      return "<button class=\"sequence-choice " + (index < state.gameStep ? "sequence-done" : "") + "\" " + action("gameChoose", [index]) + "><span>" + (index + 1) + "</span><b>" + esc(step) + "</b></button>";
    }).join("") + "</div></div>";
  }
  return layout("<section class=\"section activity\"><div class=\"card activity-card game-card\"><div class=\"activity-top\">" + backButton("Perguntas", "activity") + "<span class=\"question-count\">Jogo do módulo</span></div><div class=\"activity-title\"><img class=\"module-badge image-badge\" src=\"" + module.icon + "\" alt=\"Ícone de " + esc(module.topic.name) + "\"><div><span class=\"eyebrow\">" + esc(category.label.toUpperCase()) + "</span><h1>" + esc(gameData.title) + "</h1></div></div>" + "<p class=\"instruction\">" + esc(gameData.text) + "</p>" + content + "<div id=\"gameFeedback\" class=\"feedback " + state.lastMessageClass + "\" aria-live=\"polite\">" + esc(state.lastMessage || "Faça uma tentativa. Você pode tentar de novo.") + "</div>" + (state.gameSolved ? "<button class=\"primary\" " + action("go", ["crossword"]) + ">" + forwardLabel("Abrir caça-palavras") + "</button>" : "") + "</div></section>");
}

function gameChoose(index) {
  const gameData = currentModule().game;
  if (state.speaking || state.gameSolved || !Number.isInteger(index)) return;
  let resultText = "";
  let resultKey = "game-feedback-" + state.activeCategory + "-" + state.moduleIndex;
  if (gameData.type === "sequence") {
    if (index < 0 || index >= gameData.steps.length) return;
    if (index === state.gameStep) {
      state.gameStep += 1;
      if (state.gameStep === gameData.steps.length) {
        state.gameSolved = true;
        resultText = "Muito bem! A sequência ficou pronta. Agora você pode abrir o caça-palavras.";
        resultKey = "game-sequence-complete-" + state.activeCategory + "-" + state.moduleIndex;
        state.lastMessage = "Muito bem! A sequência ficou pronta.";
        state.lastMessageClass = "success";
        playSound("reward");
      } else {
        resultText = "Certo. Agora procure o próximo passo.";
        resultKey = "game-sequence-step-" + state.activeCategory + "-" + state.moduleIndex + "-" + state.gameStep;
        state.lastMessage = resultText;
        state.lastMessageClass = "success";
        playSound("select");
      }
    } else {
      resultText = "Quase! Observe o passo que vem antes e tente novamente.";
      resultKey = "game-sequence-wrong-" + state.activeCategory + "-" + state.moduleIndex + "-" + state.gameStep;
      state.lastMessage = resultText;
      state.lastMessageClass = "gentle-error";
      playSound("select");
    }
  } else if (gameData.type === "identify") {
    if (!gameData.options[index]) return;
    if (gameData.options[index].name === gameData.answer) {
      state.gameSolved = true;
      resultText = "Você encontrou o tema certo! Agora pode abrir o caça-palavras.";
      resultKey = "game-success-" + state.activeCategory + "-" + state.moduleIndex;
      state.lastMessage = "Você encontrou o tema certo!";
      state.lastMessageClass = "success";
      playSound("reward");
    } else {
      resultText = "Boa tentativa. Compare o nome com o tema e tente outro cartão.";
      state.lastMessage = resultText;
      state.lastMessageClass = "gentle-error";
      playSound("select");
    }
  } else if (gameData.options[index] === gameData.answer) {
    state.gameSolved = true;
    resultText = "Muito bem! Essa ação combina com o tema. Agora pode abrir o caça-palavras.";
    resultKey = "game-success-" + state.activeCategory + "-" + state.moduleIndex;
    state.lastMessage = "Muito bem! Essa ação combina com o tema.";
    state.lastMessageClass = "success";
    playSound("reward");
  } else {
    resultText = "Boa tentativa. Leia a instrução novamente e escolha outra opção.";
    state.lastMessage = resultText;
    state.lastMessageClass = "gentle-error";
    playSound("select");
  }
  go("game", { skipNarration: true });
  if (resultText) speakOnce(resultText, resultKey);
}

function seeded(seed) {
  let value = (seed + 1) * 9301 + 49297;
  return function () {
    value = (value * 233280 + 12345) % 1000003;
    return value / 1000003;
  };
}

function cellKey(cell) {
  return cell.row + "-" + cell.col;
}

function lineCells(start, end) {
  const dr = end.row - start.row;
  const dc = end.col - start.col;
  if (!(dr === 0 || dc === 0 || Math.abs(dr) === Math.abs(dc))) return [];
  const stepRow = Math.sign(dr);
  const stepCol = Math.sign(dc);
  const length = Math.max(Math.abs(dr), Math.abs(dc));
  return Array.from({ length: length + 1 }, function (_, index) {
    return { row: start.row + stepRow * index, col: start.col + stepCol * index };
  });
}

function canPlace(grid, word, row, col, dr, dc, occupied, enforceSpacing) {
  const endRow = row + dr * (word.length - 1);
  const endCol = col + dc * (word.length - 1);
  if (endRow < 0 || endRow >= GRID_SIZE || endCol < 0 || endCol >= GRID_SIZE) return null;
  const cells = [];
  for (let index = 0; index < word.length; index += 1) {
    const cell = { row: row + dr * index, col: col + dc * index };
    if (grid[cell.row][cell.col] && grid[cell.row][cell.col] !== word[index]) return null;
    cells.push(cell);
  }
  if (enforceSpacing) {
    for (const cell of cells) {
      for (const other of occupied) {
        const same = cellKey(cell) === cellKey(other);
        const distance = Math.max(Math.abs(cell.row - other.row), Math.abs(cell.col - other.col));
        if (!same && distance === 1 && !cells.some(function (candidate) { return cellKey(candidate) === cellKey(other); })) return null;
      }
    }
  }
  return cells;
}

function buildPuzzle(words, round) {
  const random = seeded(round + state.moduleIndex * 17 + state.activeCategory.length);
  const grid = Array.from({ length: GRID_SIZE }, function () { return Array(GRID_SIZE).fill(""); });
  const placements = {};
  const occupied = [];
  words.forEach(function (word, wordIndex) {
    let placed = null;
    const preferred = DIRECTIONS[(round + wordIndex + state.moduleIndex) % DIRECTIONS.length];
    const directions = [preferred].concat(DIRECTIONS.filter(function (direction) {
      return direction !== preferred;
    }));
    for (let attempt = 0; attempt < 7000 && !placed; attempt += 1) {
      const direction = directions[attempt % directions.length];
      const row = Math.floor(random() * GRID_SIZE);
      const col = Math.floor(random() * GRID_SIZE);
      placed = canPlace(grid, word, row, col, direction[0], direction[1], occupied, true);
    }
    if (!placed) {
      for (let attempt = 0; attempt < 2000 && !placed; attempt += 1) {
        const direction = DIRECTIONS[attempt % DIRECTIONS.length];
        const row = Math.floor(random() * GRID_SIZE);
        const col = Math.floor(random() * GRID_SIZE);
        placed = canPlace(grid, word, row, col, direction[0], direction[1], occupied, false);
      }
    }
    if (!placed) {
      const fallbackRow = Math.min(wordIndex * 2, GRID_SIZE - 1);
      placed = canPlace(grid, word, fallbackRow, 0, 0, 1, occupied, false) || [{ row: fallbackRow, col: 0 }];
    }
    placements[word] = placed;
    placed.forEach(function (cell, index) {
      grid[cell.row][cell.col] = word[index];
      occupied.push(cell);
    });
  });
  for (let row = 0; row < GRID_SIZE; row += 1) {
    for (let col = 0; col < GRID_SIZE; col += 1) {
      if (!grid[row][col]) grid[row][col] = "ABCDEFGHIJKLMNOPQRSTUVWXYZ"[Math.floor(random() * 26)];
    }
  }
  return { grid, placements };
}

function ensurePuzzle() {
  const module = currentModule();
  const id = state.activeCategory + "-" + state.moduleIndex + "-" + state.round;
  if (!state.puzzle || state.puzzle.id !== id) state.puzzle = Object.assign({ id: id }, buildPuzzle(module.words, state.round));
}

function crossword() {
  const category = currentCategory();
  const module = currentModule();
  ensurePuzzle();
  const found = state.foundWords || [];
  const highlighted = new Set(found.flatMap(function (word) {
    return (state.puzzle.placements[word] || []).map(cellKey);
  }));
  const hintedWord = state.crosswordHintWord && !found.includes(state.crosswordHintWord) ? state.crosswordHintWord : "";
  const hintedCells = new Set(((state.puzzle.placements[hintedWord] || []).slice(0, 1)).map(cellKey));
  return layout("<section class=\"section activity\"><div class=\"card activity-card crossword-card\"><div class=\"activity-top\">" + backButton("Jogo", "game") + "<div class=\"timer-box\" aria-label=\"Tempo tranquilo decorrido\"><img class=\"control-icon\" src=\"" + asset.ui.timer + "\" alt=\"\">Tempo <strong id=\"timer\">" + formatTime(elapsedTime()) + "</strong></div></div><div class=\"activity-title\"><img class=\"module-badge image-badge\" src=\"" + module.icon + "\" alt=\"Ícone de " + esc(module.topic.name) + "\"><div><span class=\"eyebrow\">" + esc(category.label.toUpperCase()) + " · MÓDULO " + String(state.moduleIndex + 1).padStart(2, "0") + "</span><h1>Caça-palavras</h1></div></div>" + "<div class=\"crossword-status\"><b>" + found.length + " de " + module.words.length + " encontradas</b><span>" + (module.words.length - found.length) + " restantes</span></div><p class=\"instruction\">Clique e arraste em linha reta, coluna ou diagonal. Use “Mostrar dica” para iluminar o início de uma palavra.</p><div class=\"word-grid\" aria-label=\"Caça-palavras\">" + state.puzzle.grid.map(function (row, rowIndex) {
    return row.map(function (letter, colIndex) {
      const key = rowIndex + "-" + colIndex;
      const cellClass = (highlighted.has(key) ? "found-cell " : "") + (hintedCells.has(key) ? "hint-cell" : "");
      return "<button class=\"puzzle-cell " + cellClass + "\" data-row=\"" + rowIndex + "\" data-col=\"" + colIndex + "\" onpointerdown=\"startSelection(event," + rowIndex + "," + colIndex + ")\" onpointerenter=\"moveSelection(" + rowIndex + "," + colIndex + ")\" onpointerup=\"finishSelection(event)\" aria-label=\"Letra " + letter + " linha " + (rowIndex + 1) + " coluna " + (colIndex + 1) + "\">" + letter + "</button>";
    }).join("");
  }).join("") + "</div><div class=\"word-list\" role=\"group\" aria-label=\"Palavras para encontrar\">" + module.words.map(function (word) {
    return "<span class=\"word-chip " + (found.includes(word) ? "found" : "") + (word === hintedWord ? " hinted" : "") + "\">" + esc(crosswordLabels[word] || word.toLowerCase()) + (found.includes(word) ? uiIcon("check", "word-found-icon") : "") + "</span>";
  }).join("") + "</div><div id=\"crosswordFeedback\" class=\"feedback " + esc(state.lastMessageClass) + "\" aria-live=\"polite\">" + esc(state.lastMessage || "Encontre todas as palavras.") + "</div><div class=\"crossword-actions\"><button class=\"help\" " + action("crosswordHint", []) + ">Mostrar dica</button><button class=\"secondary-button icon-button\" " + action("newRound", []) + ">" + uiIcon("refresh", "button-icon") + "<span>Nova rodada</span></button>" + (found.length === module.words.length ? "<button class=\"primary\" " + action("finishModule", []) + ">" + forwardLabel("Concluir módulo") + "</button>" : "") + "</div></div></section>");
}

function renderSelection() {
  document.querySelectorAll(".puzzle-cell").forEach(function (cell) {
    const selected = state.selection && state.selection.cells.some(function (item) {
      return cellKey(item) === cell.dataset.row + "-" + cell.dataset.col;
    });
    cell.classList.toggle("selected-cell", Boolean(selected));
  });
}

function startSelection(event, row, col) {
  if (state.speaking) return;
  event.preventDefault();
  state.selectionPointerId = event.pointerId == null ? null : event.pointerId;
  state.selectionPointerTarget = event.currentTarget || null;
  state.selection = { start: { row: row, col: col }, current: { row: row, col: col }, cells: [{ row: row, col: col }] };
  if (event.currentTarget && state.selectionPointerId !== null && event.currentTarget.setPointerCapture) {
    event.currentTarget.setPointerCapture(state.selectionPointerId);
  }
  state.lastMessage = "";
  state.lastMessageClass = "";
  renderSelection();
}

function moveSelection(row, col) {
  if (!state.selection) return;
  state.selection.current = { row: row, col: col };
  state.selection.cells = lineCells(state.selection.start, state.selection.current);
  if (!state.selection.cells.length) state.selection.cells = [state.selection.start];
  renderSelection();
}

function releaseSelectionPointer() {
  const cell = state.selectionPointerTarget;
  if (cell && state.selectionPointerId !== null && cell.hasPointerCapture && cell.hasPointerCapture(state.selectionPointerId)) {
    cell.releasePointerCapture(state.selectionPointerId);
  }
  state.selectionPointerId = null;
  state.selectionPointerTarget = null;
}

function finishSelection(event) {
  if (!state.selection || state.speaking) return;
  if (event) event.preventDefault();
  const cells = state.selection.cells || [];
  releaseSelectionPointer();
  state.selection = null;
  renderSelection();
  if (cells.length < 2) {
    state.lastMessage = "Seleção incompleta. Deslize por pelo menos duas letras.";
    state.lastMessageClass = "incomplete";
    updateCrosswordFeedback();
    speakOnce(state.lastMessage, "crossword-incomplete-" + state.activeCategory + "-" + state.moduleIndex + "-" + state.round);
    return;
  }
  const module = currentModule();
  const match = module.words.find(function (word) {
    const placement = state.puzzle.placements[word] || [];
    const forward = placement.length === cells.length && placement.every(function (cell, index) { return cellKey(cell) === cellKey(cells[index]); });
    const backward = placement.length === cells.length && placement.every(function (cell, index) { return cellKey(cell) === cellKey(cells[cells.length - index - 1]); });
    return forward || backward;
  });
  if (match && !state.foundWords.includes(match)) {
    state.foundWords.push(match);
    state.crosswordHintWord = "";
    const wordLabel = crosswordLabels[match] || match.toLowerCase();
    const allWordsFound = state.foundWords.length === module.words.length;
    const foundText = allWordsFound ? "Muito bem! Você encontrou " + wordLabel + ". Todas as palavras foram encontradas. Clique em Concluir módulo." : "Muito bem! Você encontrou " + wordLabel + ".";
    state.lastMessage = allWordsFound ? "Muito bem! Todas as palavras foram encontradas." : "Muito bem! Palavra encontrada.";
    state.lastMessageClass = "success";
    playSound("reward");
    const selectionVersion = navigationVersion;
    window.setTimeout(function () {
      if (selectionVersion !== navigationVersion || state.page !== "crossword") return;
      go("crossword", { skipNarration: true });
      speakOnce(foundText, "crossword-found-" + state.activeCategory + "-" + state.moduleIndex + "-" + state.round + "-" + match);
    }, state.reduceMotion ? 0 : 240);
  } else {
    state.lastMessage = "Ainda não. Tente outra linha, coluna ou diagonal.";
    state.lastMessageClass = "incorrect";
    playSound("select");
    updateCrosswordFeedback();
    speakOnce(state.lastMessage, "crossword-wrong-" + state.activeCategory + "-" + state.moduleIndex + "-" + state.round);
  }
}

function updateCrosswordFeedback() {
  const feedback = document.getElementById("crosswordFeedback");
  if (feedback) {
    feedback.textContent = state.lastMessage;
    feedback.className = "feedback " + state.lastMessageClass;
  }
}

function crosswordHint() {
  if (state.speaking) return;
  const module = currentModule();
  const nextWord = module.words.find(function (word) { return !state.foundWords.includes(word); });
  if (!nextWord) {
    state.lastMessage = "Todas as palavras já foram encontradas.";
    state.lastMessageClass = "success";
    updateCrosswordFeedback();
    return;
  }
  const placement = state.puzzle && state.puzzle.placements[nextWord];
  if (!placement || !placement.length) {
    state.lastMessage = "A dica não está disponível nesta rodada. Tente outra palavra.";
    state.lastMessageClass = "hint";
    updateCrosswordFeedback();
    return;
  }
  state.crosswordHintWord = nextWord;
  const start = placement[0];
  const label = crosswordLabels[nextWord] || nextWord.toLowerCase();
  state.lastMessage = "Dica: procure “" + label + "”. Começa na linha " + (start.row + 1) + ", coluna " + (start.col + 1) + " e tem " + nextWord.length + " letras.";
  state.lastMessageClass = "hint";
  playSound("select");
  renderCrosswordHint();
  speakOnce(state.lastMessage, "crossword-hint-" + state.activeCategory + "-" + state.moduleIndex + "-" + state.round + "-" + nextWord);
}

function renderCrosswordHint() {
  const found = state.foundWords || [];
  const word = state.crosswordHintWord && !found.includes(state.crosswordHintWord) ? state.crosswordHintWord : "";
  const hintedCells = new Set((((state.puzzle && state.puzzle.placements[word]) || []).slice(0, 1)).map(cellKey));
  document.querySelectorAll(".puzzle-cell").forEach(function (cell) {
    cell.classList.toggle("hint-cell", hintedCells.has(cell.dataset.row + "-" + cell.dataset.col));
  });
  document.querySelectorAll(".word-chip").forEach(function (chip) {
    chip.classList.toggle("hinted", chip.textContent.toLowerCase().includes((crosswordLabels[word] || word).toLowerCase()));
  });
  updateCrosswordFeedback();
}

function newRound() {
  state.round += 1;
  state.foundWords = [];
  state.puzzle = null;
  state.crosswordHintWord = "";
  state.selection = null;
  state.selectionPointerId = null;
  state.selectionPointerTarget = null;
  state.crosswordStartedAt = Date.now();
  state.lastMessage = "Nova rodada pronta. As palavras mudaram de lugar.";
  state.lastMessageClass = "hint";
  go("crossword", { skipNarration: true });
  speakOnce("Nova rodada pronta. As palavras mudaram de lugar.", "crossword-new-round-" + state.activeCategory + "-" + state.moduleIndex + "-" + state.round);
}

function finishModule() {
  const seconds = elapsedTime();
  state.completed[state.activeCategory + "-" + state.moduleIndex] = true;
  saveProgress();
  state.finalTime = formatTime(seconds);
  stopTimer();
  go("complete");
}

function complete() {
  const module = currentModule();
  return layout("<section class=\"section narrow\"><div class=\"card completion-card\"><span class=\"eyebrow\">MÓDULO CONCLUÍDO</span><img class=\"completion-star\" src=\"" + asset.ui.star + "\" alt=\"Selo de conquista\"><img class=\"completion-icon\" src=\"" + module.icon + "\" alt=\"Ícone de " + esc(module.topic.name) + "\"><h1>Parabéns!</h1><p>Você completou <b>" + esc(module.title) + "</b>.</p><p class=\"completion-time\">Tempo tranquilo do caça-palavras: <strong>" + esc(state.finalTime || "00:00") + "</strong></p><button class=\"primary full\" " + action("go", ["modules"]) + ">" + uiIcon("back") + "<span>Voltar às atividades</span></button></div></section>");
}

function settings() {
  const rateIndex = voiceRates.indexOf(state.voiceRate);
  const slowerDisabled = rateIndex <= 0 ? "disabled" : "";
  const fasterDisabled = rateIndex >= voiceRates.length - 1 ? "disabled" : "";
  const voiceSpeedControl = "<div class=\"setting-row voice-rate-row\"><span><b>Velocidade da voz</b><small>Escolha a velocidade que fica mais confortável.</small></span><div class=\"voice-speed-controls\"><button class=\"secondary-button\" " + slowerDisabled + " " + action("changeVoiceRate", [-1]) + ">Mais devagar</button><strong class=\"voice-speed-value\" aria-live=\"polite\">" + voiceRateLabel(state.voiceRate) + "</strong><button class=\"secondary-button\" " + fasterDisabled + " " + action("changeVoiceRate", [1]) + ">Mais rápido</button></div></div>";
  return layout("<section class=\"section narrow\"><div class=\"card settings-card\"><span class=\"eyebrow\">CONFORTO E APOIO</span><h1>Configurações</h1><p>Escolha o que deixa a experiência mais confortável para você.</p><div class=\"setting-row\"><span><b>Sons suaves</b><small>Desligados por padrão. Sem sons de erro.</small></span><button class=\"toggle " + (state.sound ? "on" : "") + "\" role=\"switch\" aria-checked=\"" + state.sound + "\" " + action("toggleSound", []) + ">" + (state.sound ? "Ligados" : "Desligados") + "</button></div><div class=\"setting-row\"><span><b>Música de fundo</b><small>Melodia instrumental, lenta e em volume baixo para acompanhar a concentração.</small></span><button class=\"toggle " + (state.music ? "on" : "") + "\" role=\"switch\" aria-checked=\"" + state.music + "\" " + action("toggleMusic", []) + ">" + (state.music ? "Ligada" : "Desligada") + "</button></div><div class=\"setting-row\"><label for=\"volume\"><b>Volume</b><small>" + Math.round(state.volume * 100) + "%</small></label><input id=\"volume\" type=\"range\" min=\"0\" max=\"1\" step=\"0.05\" value=\"" + state.volume + "\" oninput=\"setVolume(this.value)\"></div><div class=\"setting-row\"><span><b>Narração</b><small>Cada instrução automática é lida uma vez. O botão Ouvir repete quando você quiser.</small></span><button class=\"toggle " + (state.narration ? "on" : "") + "\" role=\"switch\" aria-checked=\"" + state.narration + "\" " + action("toggleNarration", []) + ">" + (state.narration ? "Ligada" : "Desligada") + "</button></div>" + voiceSpeedControl + "<div class=\"setting-row\"><span><b>Movimento</b><small>Transições calmas e sem efeitos rápidos.</small></span><button class=\"toggle " + (state.reduceMotion ? "on" : "") + "\" role=\"switch\" aria-checked=\"" + state.reduceMotion + "\" " + action("toggleMotion", []) + ">" + (state.reduceMotion ? "Mais calmo" : "Normal") + "</button></div><div class=\"setting-row\"><span><b>Espaço visual</b><small>Mais espaço ajuda a separar os botões.</small></span><button class=\"toggle " + (state.visualDensity === "low" ? "on" : "") + "\" " + action("toggleDensity", []) + ">" + (state.visualDensity === "low" ? "Mais espaço" : "Padrão") + "</button></div><div class=\"setting-row\"><span><b>Tempo de resposta</b><small>Nunca existe contagem regressiva.</small></span><button class=\"toggle on\" " + action("toggleResponse", []) + ">" + (state.responseTime === "calm" ? "Pausa maior" : "Pausa curta") + "</button></div><button class=\"secondary-button full\" " + action("go", ["profile"]) + ">Trocar perfil de apoio</button><button class=\"secondary-button full\" " + action("go", ["tutorial"]) + ">Rever tutorial inicial</button><button class=\"primary full\" " + action("go", ["home"]) + ">Pronto</button></div></section>");
}

function toggleSound() {
  state.sound = !state.sound;
  saveSettings();
  go("settings");
}

function toggleMusic() {
  state.music = !state.music;
  saveSettings();
  if (state.music) startBackgroundMusic();
  else stopBackgroundMusic();
  go("settings", { skipNarration: true });
}

function setVolume(value) {
  state.volume = Number(value);
  saveSettings();
  updateMusicVolume();
  const input = document.querySelector("#volume");
  const small = input && input.parentElement.querySelector("small");
  if (small) small.textContent = Math.round(state.volume * 100) + "%";
}

function toggleNarration() {
  state.narration = !state.narration;
  saveSettings();
  cancelSpeech();
  go(state.page, { skipNarration: true });
  if (state.narration) speak("Voz ligada. A leitura automática acontece uma vez em cada parte da atividade.", { force: true });
}

function changeVoiceRate(direction) {
  const currentIndex = voiceRates.indexOf(state.voiceRate);
  const nextIndex = Math.max(0, Math.min(voiceRates.length - 1, currentIndex + Number(direction)));
  if (nextIndex === currentIndex) return;
  state.voiceRate = voiceRates[nextIndex];
  saveSettings();
  cancelSpeech();
  go("settings", { skipNarration: true });
  speakOnce("Velocidade da voz: " + voiceRateLabel(state.voiceRate) + ".", "voice-rate-" + state.voiceRate);
}

function toggleMotion() {
  state.reduceMotion = !state.reduceMotion;
  saveSettings();
  go("settings");
}

function toggleDensity() {
  state.visualDensity = state.visualDensity === "low" ? "normal" : "low";
  saveSettings();
  go("settings");
}

function toggleResponse() {
  state.responseTime = state.responseTime === "calm" ? "short" : "calm";
  saveSettings();
  go("settings");
}

function adult() {
  const completedCount = Object.keys(state.completed).length;
  const rewards = completedCount ? '<img class="inline-icon" src="' + asset.ui.star + '" alt="">' + completedCount : "Nenhuma ainda";
  return layout("<section class=\"section narrow\"><div class=\"card\"><span class=\"eyebrow\">VISÃO GERAL</span><h1>Meu progresso</h1><p>Um resumo simples do que já foi realizado.</p><div class=\"summary\"><div><b>Módulos concluídos</b><strong>" + completedCount + " de " + totalModules + "</strong></div><div><b>Recompensas</b><strong>" + rewards + "</strong></div></div><div class=\"progress large-progress\"><i style=\"width:" + (completedCount / totalModules * 100) + "%\"></i></div><button class=\"primary full\" " + action("go", ["modules"]) + ">" + forwardLabel("Continuar aprendendo") + "</button></div></section>");
}

function readPage(page) {
  const category = currentCategory();
  const module = currentModule();
  const scope = state.activeCategory + "-" + state.moduleIndex;
  if (page === "welcome") return;
  if (page === "home") return speakMascot("Oi! Eu sou o Byte. Clique em mim para ouvir uma dica ou escolha como começar.", "page-home");
  if (page === "profile") return speakOnce("Escolha o ritmo que combina com você. Isso não é uma avaliação.", "page-profile");
  if (page === "modules") return speakOnce("Escolha uma categoria. " + category.label + " tem " + category.modules.length + " módulos para você explorar.", "page-modules-" + category.key);
  if (page === "tutorial") {
    const tutorialText = [
      "Tutorial inicial. Clique uma vez no botão para praticar.",
      "Tutorial inicial. Arraste com calma. Segure a estrela, leve até o quadro e solte.",
      "Tutorial inicial. Avance quando estiver pronto. Clique no botão para praticar."
    ][state.tutorialStep];
    return speakOnce(tutorialText, "tutorial-step-" + state.tutorialStep);
  }
  if (page === "lesson") {
    const lesson = module.lessons[state.lessonIndex];
    return speakOnce("Etapa " + (state.lessonIndex + 1) + ". " + lesson.title + ". " + lesson.text, "lesson-" + scope + "-" + state.lessonIndex);
  }
  if (page === "activity") {
    const item = module.questions[state.questionIndex];
    return speakOnce("Pergunta " + (state.questionIndex + 1) + ". " + item.text, "question-" + scope + "-" + state.questionIndex);
  }
  if (page === "game") return speakOnce(module.game.title + ". " + module.game.text, "game-" + scope);
  if (page === "crossword") {
    return speakOnce("Caça-palavras do tema " + module.topic.name + ". Encontre " + module.words.length + " palavras. Clique e arraste em linha reta, coluna ou diagonal.", "crossword-" + scope + "-" + state.round);
  }
  if (page === "complete") {
    return speakOnce("Parabéns! Você concluiu " + module.title + ". O tempo do caça-palavras foi " + (state.finalTime || "zero minutos") + ".", "complete-" + scope);
  }
  if (page === "settings") {
    return speakOnce("Configurações. Aqui você pode ligar ou desligar a voz, escolher uma música de fundo calma, ajustar sua velocidade e escolher o ritmo da experiência.", "page-settings");
  }
  if (page === "adult") {
    const completedCount = Object.keys(state.completed).length;
    return speakOnce("Meu progresso. Você concluiu " + completedCount + " de " + totalModules + " módulos.", "page-adult-" + completedCount);
  }
}

function go(page, options) {
  navigationVersion += 1;
  stopTimer();
  cancelSpeech();
  if (!state.introDone && page !== "welcome") page = "welcome";
  state.page = page;
  const pages = { welcome: welcome, home: home, profile: profile, modules: modulesPage, lesson: lessonPage, activity: activity, game: game, crossword: crossword, complete: complete, settings: settings, adult: adult, tutorial: tutorial };
  document.getElementById("app").innerHTML = pages[page]();
  document.body.classList.toggle("reduce-motion", state.reduceMotion);
  document.body.dataset.density = state.visualDensity;
  window.scrollTo({ top: 0, behavior: "instant" });
  syncModuleJourney();
  if (state.music) startBackgroundMusic();
  if (page === "crossword") startTimer();
  if (!options || !options.skipNarration) readPage(page);
}

document.addEventListener("pointermove", function (event) {
  if (state.selection) {
    const cell = document.elementFromPoint(event.clientX, event.clientY);
    const puzzleCell = cell && cell.closest(".puzzle-cell");
    if (puzzleCell) moveSelection(Number(puzzleCell.dataset.row), Number(puzzleCell.dataset.col));
  }
  if (state.gameDragging) moveGameDrag(event);
  if (state.tutorialDragging) tutorialMoveDrag(event);
});
document.addEventListener("pointerup", function (event) {
  if (state.selection) finishSelection(event);
  if (state.gameDragging) finishGameDrag(event);
  if (state.tutorialDragging) {
    tutorialDrop(event);
  }
});
document.addEventListener("pointercancel", function () {
  if (state.selection) releaseSelectionPointer();
  state.selection = null;
  if (state.gameDragging) cancelGameDrag();
  tutorialCancelDrag();
  renderSelection();
});
function showSpeechWaitFeedback() {
  const wait = document.getElementById("speechWait");
  if (!wait) return;
  wait.classList.remove("speech-wait-pulse");
  void wait.offsetWidth;
  wait.classList.add("speech-wait-pulse");
}

document.addEventListener("pointerdown", function (event) {
  if (!state.speaking) return;
  const blockedButton = event.target.closest("button");
  if (!blockedButton) return;
  event.preventDefault();
  event.stopPropagation();
  showSpeechWaitFeedback();
}, true);

document.addEventListener("click", function (event) {
  if (state.speaking) {
    const blockedButton = event.target.closest("button");
    if (blockedButton) {
      event.preventDefault();
      event.stopPropagation();
      showSpeechWaitFeedback();
    }
    return;
  }
  const button = event.target.closest("button");
  if (button && !button.dataset.noSound && !button.classList.contains("answer-option") && !button.classList.contains("puzzle-cell")) playSound("select");
}, true);

window.addEventListener("resize", centerModuleJourney);

go(state.introDone ? "home" : "welcome");
