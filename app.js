"use strict";

/*
 * Byte
 * Aplicação estática, sem bibliotecas externas e sem chamadas de rede.
 * O conteúdo é organizado por categoria, tema, lições, questões e caça-palavras.
 */

const DIRECTIONS = [
  [-1, -1], [-1, 0], [-1, 1],
  [0, -1],            [0, 1],
  [1, -1],  [1, 0],   [1, 1]
];
const GRID_SIZE = 10;
const stageNames = ["Conhecer", "Praticar", "Revisar"];
const photoLibrary = window.BytePhotos;

const asset = {
  mascot: "assets/images/characters/byte-mascot.webp",
  logo: "assets/images/logos/byte.webp",
  computer: photoLibrary.paths.computer,
  ui: {},
  logos: {
    windows: "assets/images/logos/windows-11.webp",
    word: "assets/images/logos/word-365.webp",
    powerpoint: "assets/images/logos/powerpoint-365.webp",
    excel: "assets/images/logos/excel-365.webp"
  },
  context: {
    windows: "assets/images/logos/windows-11.webp",
    word: "assets/images/logos/word-365.webp",
    excel: "assets/images/logos/excel-365.webp",
    powerpoint: "assets/images/logos/powerpoint-365.webp",
    computerParts: photoLibrary.paths.computer,
    monitor: photoLibrary.paths.monitor,
    cpu: photoLibrary.paths.computer,
    mouse: photoLibrary.paths.mouse,
    mouseSvg: photoLibrary.paths.mouse,
    keyboard: photoLibrary.paths.keyboard,
    headphones: photoLibrary.paths.headphones,
    headphonesSvg: photoLibrary.paths.headphones,
    webcam: photoLibrary.paths.webcam,
    microphone: photoLibrary.paths.microphone,
    printer: photoLibrary.paths.printer,
    usb: photoLibrary.paths.usb,
    soundWave: "assets/images/icons/graphic_eq.webp",
    musicNote: "assets/images/icons/music_note.webp",
    magicWand: "assets/images/icons/auto_awesome.webp",
    starTrophy: "assets/images/icons/emoji_events.webp",
    comfortHeart: "assets/images/icons/favorite.webp",
    turtle: "assets/images/icons/spa.webp",
    rabbit: "assets/images/icons/cruelty_free.webp",
    byteNormal: "assets/images/context/byte-normal.webp"
  },
  pecs: {
    click: "assets/images/icons/touch_app.webp",
    drag: "assets/images/icons/mouse.webp",
    keyboard: "assets/images/icons/keyboard.webp",
    listen: "assets/images/icons/volume_up.webp",
    screen: "assets/images/icons/desktop_windows.webp"
  },
  topics: {
    desktop: photoLibrary.paths.windows,
    mouse: photoLibrary.paths.mouse,
    keyboard: photoLibrary.paths.keyboard,
    folder: topicPhoto("PASTA"),
    file: topicPhoto("ARQUIVO"),
    taskbar: topicPhoto("TAREFAS"),
    start: topicPhoto("INICIAR"),
    window: topicPhoto("JANELA"),
    power: topicPhoto("DESLIGAR"),
    text: photoLibrary.paths.word,
    bold: topicPhoto("NEGRITO"),
    slide: photoLibrary.paths.powerpoint,
    image: photoLibrary.paths.powerpoint,
    table: photoLibrary.paths.excel,
    headphones: photoLibrary.paths.headphones,
    webcam: photoLibrary.paths.webcam,
    microphone: photoLibrary.paths.microphone,
    printer: photoLibrary.paths.printer,
    usb: photoLibrary.paths.usb
  }
};

function topicPhoto(term) {
  const clean = String(term || "").toLowerCase().trim();
  return photoLibrary.topics[clean] || photoLibrary.paths.computer;
}
function photoAlt(src) {
  const logos = { windows: "Windows 11", word: "Word", powerpoint: "PowerPoint", excel: "Excel" };
  const product = Object.keys(logos).find(function (key) { return asset.logos[key] === src; });
  return product ? "Logomarca do " + logos[product] : (photoLibrary.descriptions[src] || "Imagem educativa");
}
function question(text, options, answer, image, hint, topicName) {
  return { text, options, answer, image, hint, topicName: topicName || "" };
}

function topic(name, term, icon, meaning, action, example, safe) {
  const photo = topicPhoto(term);
  return { name, term, icon, photo, meaning, action, example, safe };
}

const plans = {
  windows: {
    key: "windows",
    label: "Windows 11",
    title: "Conhecendo o Windows 11",
    color: "var(--primary)",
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
    color: "var(--primary)",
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
    color: "var(--primary)",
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
    color: "var(--primary)",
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
  color: "var(--primary)",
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
    const photo = item.photo || topicPhoto(item.term);
    return [
      question("Leia a explicação com atenção: o que é " + item.name + " e como podemos reconhecê-lo nesta atividade?", rotateOptions(answerCopy(item, "meaning"), meanings, index), answerCopy(item, "meaning"), photo, hintCopy(item, "meaning"), item.name),
      question("Pensando em " + item.name + ", qual ação descreve melhor o que devemos fazer, passo a passo?", rotateOptions(answerCopy(item, "action"), actions, index + 1), answerCopy(item, "action"), photo, hintCopy(item, "action"), item.name),
      question("Qual exemplo apresenta uma pista clara para reconhecer " + item.name + " durante a atividade?", rotateOptions(answerCopy(item, "example"), examples, index + 2), answerCopy(item, "example"), photo, hintCopy(item, "example"), item.name),
      question("Observe o tema da atividade: qual nome devemos procurar para identificar esta parte do computador ou aplicativo?", rotateOptions(answerCopy(item, "name"), names, index + 3), answerCopy(item, "name"), photo, hintCopy(item, "name"), item.name),
      question("Qual atitude torna o uso de " + item.name + " mais seguro, organizado e tranquilo para quem está aprendendo?", rotateOptions(answerCopy(item, "safe"), safeChoices, index + 4), answerCopy(item, "safe"), photo, hintCopy(item, "safe"), item.name)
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

function makeModules(plan, count) {
  const total = count || 30;
  return Array.from({ length: total }, function (_, index) {
    const card = plan.topics[index % plan.topics.length];
    const stageIndex = Math.floor(index / plan.topics.length);
    const stage = stageNames[stageIndex] || stageNames[0];
    const cardPhoto = card.photo || topicPhoto(card.term);
    return {
      id: plan.key + "-" + index,
      title: stage + ": " + card.name,
      stage: stage,
      stageIndex: stageIndex,
      description: "Aprenda a reconhecer, entender e praticar " + card.name.toLowerCase() + " em etapas curtas.",
      icon: card.icon,
      photo: cardPhoto,
      topic: card,
      resource: lessonResources[plan.key] || lessonResources.computer,
      lessons: [
        { title: "Veja a Imagem", text: lessonCopy(card, 0), image: cardPhoto, stepType: "observe", tag: "Imagem real: " + card.name + " · Reconhecimento do objeto" },
        { title: "Entenda a Ideia", text: lessonCopy(card, 1), image: cardPhoto, stepType: "concept", tag: "Conceito essencial: " + card.name + " · Para que serve" },
        { title: "Como Usar", text: lessonCopy(card, 2), image: cardPhoto, stepType: "practice", tag: "Prática guiada: " + card.name + " · Ação prática e segura" }
      ],
      questions: Array.from({ length: 16 }, function (_, questionIndex) {
        return plan.questions[(index * 5 + questionIndex) % plan.questions.length];
      }),
      words: makeWords(plan, index)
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

const mascotScreenMessages = {
  "welcome": [
    "Oi! Eu sou o Byte. Vamos aprender juntos?",
    "Aqui você pode aprender no seu ritmo."
  ],
  "home": [
    "Uma descoberta de cada vez. Estou aqui com você.",
    "Vamos continuar de onde você parou?"
  ],
  "profile": [
    "Escolha o apoio que deixa você confortável.",
    "Você pode mudar seu ritmo quando quiser."
  ],
  "tutorial": [
    "Observe, tente e avance quando estiver pronto.",
    "Você também pode usar o teclado."
  ],
  "modules": [
    "Escolha um tema para descobrir.",
    "Seu progresso fica guardado neste navegador."
  ],
  "lesson": [
    "Observe a imagem e leia uma parte de cada vez.",
    "Use a dica para lembrar da ideia principal."
  ],
  "activity": [
    "Compare as quatro opções com a imagem.",
    "Pode tentar de novo. Aprender leva prática."
  ],
  "crossword": [
    "Ligue as letras para encontrar uma palavra.",
    "A dica mostra onde uma palavra começa."
  ],
  "complete": [
    "Você terminou! Cada descoberta conta.",
    "Vamos conhecer o próximo tema?"
  ],
  "settings": [
    "Deixe o Byte confortável para você.",
    "Som, voz e movimento ficam sob seu controle."
  ],
  "adult": [
    "Cada etapa conta. Continue no seu ritmo.",
    "Veja o que já aprendeu e escolha o próximo passo."
  ]
};

const mascotScreenIndices = {};

function getMascotMessageForScreen(screen, increment) {
  const currentScreen = screen || state.page || "home";
  const list = mascotScreenMessages[currentScreen] || mascotMessages;
  if (mascotScreenIndices[currentScreen] === undefined) {
    mascotScreenIndices[currentScreen] = 0;
  }
  if (increment) {
    mascotScreenIndices[currentScreen] = (mascotScreenIndices[currentScreen] + 1) % list.length;
  }
  return list[mascotScreenIndices[currentScreen] % list.length];
}
let navigationVersion = 0;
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

const iconMap = {
  settings: "settings",
  volumeOn: "volume_up",
  volumeOff: "volume_off",
  star: "star",
  timer: "schedule",
  back: "arrow_back",
  next: "arrow_forward",
  nextDark: "arrow_forward",
  check: "check_circle",
  refresh: "refresh",
  eye: "visibility",
  handTouch: "touch_app",
  trophy: "emoji_events",
  bookOpen: "menu_book",
  chartUp: "insights",
  doorExit: "logout",
  ear: "hearing",
  lightbulb: "lightbulb",
  puzzlePiece: "extension",
  searchWord: "manage_search",
  thumbsUp: "thumb_up",
  tryAgain: "replay",
  turtle: "hourglass_bottom",
  rabbit: "cruelty_free",
  heartHands: "volunteer_activism",
  nextArrow: "arrow_forward"
};

function sym(name, className) {
  const names = { home: "Início", menu_book: "Livro aberto", insights: "Progresso", settings: "Ajustes", spa: "Conforto", volume_off: "Som desligado", volume_up: "Som ligado", arrow_forward: "Avançar", arrow_back: "Voltar", check_circle: "Concluído", lock: "Bloqueado", play_arrow: "Começar", favorite: "Coração", touch_app: "Clique", star: "Estrela", hearing: "Ouvir", search: "Buscar", lightbulb: "Dica", info: "Informação", stop: "Parar", replay: "Repetir" };
  const safeName = String(name).replace(/[^a-z0-9_]/g, "");
  return '<img class="sym ' + (className || '') + '" src="assets/images/icons/' + safeName + '.webp" alt="' + esc(names[name] || name.replace(/_/g, ' ')) + '" aria-hidden="true" width="24" height="24" decoding="async">';
}

function uiIcon(name, className) {
  return sym(iconMap[name] || name, className || "button-icon");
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
const moduleProgress = readStoredObject("byte-module-progress", {});
const moduleStages = ["lesson", "activity", "crossword", "game"];
const canvasGameProgress = readStoredObject("byte-canvas-games-v1", {});
function hasCanvasGame(categoryKey) {
  return ["windows", "word", "excel", "powerpoint"].includes(categoryKey || state.activeCategory);
}
function canvasContentVersion(categoryKey) {
  const key = categoryKey || state.activeCategory;
  return { windows: "windows-1", word: "word-1", excel: "excel-1" }[key] || "proof-1";
}
Object.values(moduleProgress).forEach(function (saved) {
  if (!saved || typeof saved !== "object") return;
  if (saved.page === "game" && saved.canvasStageVersion !== 1) saved.page = "crossword";
  delete saved.gameStep;
  delete saved.gameSolved;
});
const savedBrowse = readStoredObject("byte-browse", {});
let progressModuleKey = null;
const state = {
  page: "home",
  activeCategory: "computer",
  moduleIndex: 0,
  questionIndex: 0,
  lessonIndex: 0,
  lessonsCompleted: [],
  questionsCompleted: [],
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
  haptics: savedSettings.haptics === true,
  lessonSwipe: savedSettings.lessonSwipe === true,
  comfortBefore: readStoredObject("byte-comfort-before", null),
  activeModulePage: null,
  activeModule: null,
  modulePage: Number.isInteger(savedBrowse.page) ? savedBrowse.page : 0,
  catalogCategory: categories.some(function (item) { return item.key === savedBrowse.category; }) ? savedBrowse.category : "computer",
  moduleQuery: typeof savedBrowse.query === "string" ? savedBrowse.query.slice(0, 80) : "",
  moduleFilter: ["all", "available", "started", "done"].includes(savedBrowse.filter) ? savedBrowse.filter : "all",
  settingsPanel: "visual",
  progressCategory: categories.some(function (item) { return item.key === savedBrowse.progressCategory; }) ? savedBrowse.progressCategory : "computer",
  progressPage: Number.isInteger(savedBrowse.progressPage) ? savedBrowse.progressPage : 0,
  speaking: false,
  tutorialDragOver: false,
  tutorialDragStart: { x: 0, y: 0 },
  tutorialPointerId: null,
  foundWords: [],
  foundPaths: {},
  puzzleFocus: { row: 0, col: 0 },
  keyboardSelecting: false,
  puzzle: null,
  crosswordHintWord: "",
  selectionPointerId: null,
  selectionPointerTarget: null,
  round: 0,
  crosswordStartedAt: 0,
  timerHandle: null,
  selection: null,
  touchCrosswordStart: null,
  lastMessage: "",
  lastMessageClass: "",
  finalTime: ""
};

const voicePreferences = window.ByteVoice.preferences.createPreferences(window.localStorage, {
  introDone: localStorage.getItem("byte-intro-done") === "1",
  legacy: savedSettings
});
const voiceEngine = window.ByteVoice.engine.createBrowserEngine(window);
const voiceController = window.ByteVoice.controller.createController({
  engine: voiceEngine,
  preferences: voicePreferences,
  startupTimeoutMs: 5000,
  durationTimeoutMs: 30000
});
let voiceControlsBinding = null;
window.voiceController = voiceController;
let mascotJumpTimer = null;

let currentVoiceVisit = "";
const initialVoicePreferences = voicePreferences.get();
state.voiceMode = initialVoicePreferences.mode;
state.narration = initialVoicePreferences.mode !== "off";
state.voiceRate = initialVoicePreferences.rate;
state.voiceVolume = initialVoicePreferences.volume;

const totalModules = categories.reduce(function (total, category) { return total + category.modules.length; }, 0);

function currentCategory() {
  return categories.find(function (category) { return category.key === state.activeCategory; }) || categories[0];
}

function currentModule() {
  const category = currentCategory();
  return category.modules[state.moduleIndex] || category.modules[0];
}

function moduleProgressKey() {
  return state.activeCategory + "-" + state.moduleIndex;
}

function moduleAccess() {
  const module = currentModule();
  const done = Boolean(state.completed[moduleProgressKey()]);
  const lessons = done || module.lessons.every(function (_, index) { return state.lessonsCompleted.includes(index); });
  const questions = lessons && (done || module.questions.every(function (_, index) { return state.questionsCompleted.includes(index); }));
  const words = questions && (done || module.words.every(function (word) { return state.foundWords.includes(word); }));
  return { lesson: true, activity: lessons, crossword: questions, game: hasCanvasGame() && words, complete: done };
}

function accessibleModulePage(page) {
  const access = moduleAccess();
  if (access[page]) return page;
  return !access.activity ? "lesson" : !access.crossword ? "activity" : hasCanvasGame() && access.game ? "game" : "crossword";
}

function saveModuleProgress() {
  const key = moduleProgressKey();
  if (progressModuleKey !== key) return;
  moduleProgress[key] = {
    lessons: state.lessonsCompleted.slice(), questions: state.questionsCompleted.slice(),
    lessonIndex: state.lessonIndex, questionIndex: state.questionIndex,
    foundWords: state.foundWords.slice(), foundPaths: state.foundPaths, round: state.round,
    crosswordStartedAt: state.crosswordStartedAt,
    page: state.activeModulePage || "lesson",
    ...(hasCanvasGame() ? { canvasStageVersion: 1, finalTime: state.finalTime } : {})
  };
  try {
    localStorage.setItem("byte-module-progress", JSON.stringify(moduleProgress));
    if (state.activeModule && state.activeModulePage) {
      localStorage.setItem("byte-active-module", JSON.stringify(state.activeModule));
    }
  } catch (_) { /* The current session remains usable when storage is unavailable. */ }
}

function restoreModuleProgress() {
  const module = currentModule();
  const saved = moduleProgress[moduleProgressKey()] || {};
  const indices = function (list, count) {
    return Array.isArray(list) ? Array.from(new Set(list.filter(function (index) { return Number.isInteger(index) && index >= 0 && index < count; }))) : [];
  };
  const index = function (value, count) { return Number.isInteger(value) ? Math.max(0, Math.min(count - 1, value)) : 0; };
  state.lessonsCompleted = indices(saved.lessons, module.lessons.length);
  state.questionsCompleted = moduleAccess().activity ? indices(saved.questions, module.questions.length) : [];
  state.lessonIndex = index(saved.lessonIndex, module.lessons.length);
  state.questionIndex = moduleAccess().activity ? index(saved.questionIndex, module.questions.length) : 0;
  state.foundWords = moduleAccess().crossword && Array.isArray(saved.foundWords) ? Array.from(new Set(saved.foundWords.filter(function (word) { return module.words.includes(word); }))) : [];
  state.foundPaths = {};
  if (saved.foundPaths && typeof saved.foundPaths === "object") {
    state.foundWords.forEach(function (word) {
      const cells = saved.foundPaths[word];
      if (Array.isArray(cells) && cells.length === word.length && cells.every(validPuzzleCell)) {
        state.foundPaths[word] = cells.map(function (cell) { return { row: cell.row, col: cell.col }; });
      }
    });
  }
  state.round = Number.isSafeInteger(saved.round) && saved.round >= 0 ? saved.round : 0;
  state.crosswordStartedAt = Number.isFinite(saved.crosswordStartedAt) && saved.crosswordStartedAt > 0 ? saved.crosswordStartedAt : 0;
  state.finalTime = typeof saved.finalTime === "string" && /^\d{1,12}:\d{2}$/.test(saved.finalTime) ? saved.finalTime : "";
  progressModuleKey = moduleProgressKey();
  return moduleStages.includes(saved.page) ? accessibleModulePage(saved.page) : "lesson";
}

function restoreActiveModule() {
  const saved = readStoredObject("byte-active-module", null);
  const category = saved && categories.find(function (item) { return item.key === saved.categoryKey; });
  if (!category || !Number.isInteger(saved.index) || !category.modules[saved.index]) return;
  if (!state.completed["computer-0"] && (category.key !== "computer" || saved.index !== 0)) return;
  state.activeCategory = category.key;
  state.moduleIndex = saved.index;
  state.activeModule = { categoryKey: category.key, index: saved.index };
  state.activeModulePage = restoreModuleProgress();
}

function moduleJourney(phase) {
  const module = currentModule();
  const access = moduleAccess();
  const lessonDone = access.activity;
  const questionsDone = access.crossword;
  const crosswordDone = Boolean(state.completed[moduleProgressKey()]) || state.foundWords.length === module.words.length;

  const lessonProgress = lessonDone ? 1 : module.lessons.length ? (state.lessonsCompleted.length / module.lessons.length) : 0;
  const questionProgress = questionsDone ? 1 : module.questions.length ? (state.questionsCompleted.length / module.questions.length) : 0;
  const wordsProgress = crosswordDone ? 1 : module.words.length ? (state.foundWords.length / module.words.length) : 0;
  const includesGame = hasCanvasGame();
  const gameProgress = canvasGameProgress[moduleProgressKey()];
  const gameDone = Boolean(state.completed[moduleProgressKey()] || (gameProgress?.content === canvasContentVersion() && gameProgress.done));
  const percentage = Math.round((lessonProgress + questionProgress + wordsProgress + (includesGame && gameDone ? 1 : 0)) / (includesGame ? 4 : 3) * 100);

  const steps = [
    {
      id: "lesson",
      icon: "visibility",
      label: "Veja",
      badge: state.lessonsCompleted.length + "/" + module.lessons.length,
      current: phase === "lesson",
      done: lessonDone,
      target: "lesson"
    },
    {
      id: "activity",
      icon: "touch_app",
      label: "Pratique",
      badge: state.questionsCompleted.length + "/" + module.questions.length,
      current: phase === "activity",
      done: questionsDone,
      target: "activity"
    },
    {
      id: "crossword",
      icon: "manage_search",
      label: "Palavras",
      badge: state.foundWords.length + "/" + module.words.length,
      current: phase === "crossword",
      done: crosswordDone,
      target: "crossword"
    }
  ];

  if (includesGame) steps.push({ id: "game", icon: "touch_app", label: "Jogo", badge: gameDone ? "1/1" : "0/1", current: phase === "game", done: gameDone, target: "game" });
  return "<section class=\"module-journey slim-journey\" aria-label=\"Progresso da missão atual\">" +
    "<div class=\"journey-bar-slim\" role=\"progressbar\" aria-label=\"Progresso total da missão\" aria-valuemin=\"0\" aria-valuemax=\"100\" aria-valuenow=\"" + percentage + "\">" +
      "<span style=\"width:" + percentage + "%\"></span>" +
    "</div>" +
    "<div class=\"journey-compact-body\">" +
      "<div class=\"journey-progress-pill\" title=\"Progresso total da missão\">" +
        sym("flag", "journey-flag-icon") +
        "<span class=\"journey-percent-value\">" + percentage + "%</span>" +
      "</div>" +
      "<div class=\"journey-macro-steps\" role=\"group\" aria-label=\"Etapas da missão\">" +
        steps.map(function (step) {
          const locked = !access[step.target];
          const previous = steps[steps.indexOf(step) - 1];
          const prerequisite = locked ? "Conclua " + previous.label + " para liberar " + step.label + "." : "";
          const statusClass = (locked ? " locked" : "") + (step.current ? " current" : "") + (step.done ? " done" : "");
          const statusIcon = step.done ? sym("check_circle", "step-indicator-icon done-check") : (step.current ? sym("arrow_right", "step-indicator-icon") : "");
          return "<button class=\"macro-step-pill" + statusClass + "\" " + (locked ? "disabled title=\"" + esc(prerequisite) + "\"" : action("go", [step.target])) + (step.current ? " aria-current=\"step\"" : "") + " aria-label=\"Etapa " + esc(step.label) + (locked ? ", bloqueada. " + esc(prerequisite) : step.done ? ", concluída" : step.current ? ", etapa atual" : ", a fazer") + "\">" +
            sym(locked ? "lock" : step.icon, "step-icon") +
            "<span class=\"step-text\">" + esc(step.label) + "</span>" +
            "<span class=\"step-count-badge\">" + esc(step.badge) + "</span>" +
            statusIcon +
          "</button>";
        }).join("") +
      "</div>" +
    "</div>" +
  "</section>";
}

function motionIsReduced() {
  return state.reduceMotion || window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

function scrollJourney() {}
function centerModuleJourney() {}
function syncModuleJourney() {}

function refreshModuleJourney() {
  saveModuleProgress();
  const journey = document.querySelector(".module-journey");
  if (!journey) return;
  journey.outerHTML = moduleJourney(state.page);
}

function saveSettings() {
  const voice = voicePreferences ? voicePreferences.get() : {
    mode: state.narration ? "automatic" : "off",
    voiceURI: "",
    language: "pt-BR",
    rate: state.voiceRate,
    volume: state.volume
  };
  localStorage.setItem("byte-settings", JSON.stringify({
    sound: state.sound,
    music: state.music,
    volume: state.volume,
    narration: voice.mode !== "off",
    voiceMode: voice.mode,
    voiceURI: voice.voiceURI,
    language: voice.language,
    voiceRate: voice.rate,
    voiceVolume: voice.volume,
    reduceMotion: state.reduceMotion,
    visualDensity: state.visualDensity,
    responseTime: state.responseTime,
    haptics: state.haptics,
    lessonSwipe: state.lessonSwipe
  }));
  if (state.comfortBefore) {
    localStorage.setItem("byte-comfort-before", JSON.stringify(state.comfortBefore));
  } else {
    localStorage.removeItem("byte-comfort-before");
  }
}

function voiceRateLabel(rate) {
  return normalizeVoiceRate(rate).toFixed(2).replace(".", ",") + "×";
}

function saveProgress() {
  localStorage.setItem("byte-completed", JSON.stringify(state.completed));
}

/* -------------------------------------------------------
   Efeitos sonoros sintetizados via Web Audio API
   Fallback para <audio> mp3 se Web Audio nao disponivel
   ------------------------------------------------------- */
let _sfxContext = null;

function _getSfxContext() {
  if (_sfxContext && _sfxContext.state !== "closed") return _sfxContext;
  const Ctx = window.AudioContext || window.webkitAudioContext;
  if (!Ctx) return null;
  _sfxContext = new Ctx();
  return _sfxContext;
}

function _synthSelect(vol) {
  const ctx = _getSfxContext();
  if (!ctx) return;
  if (ctx.state === "suspended") ctx.resume();
  const now = ctx.currentTime;
  const osc = ctx.createOscillator();
  const env = ctx.createGain();
  osc.type = "sine";
  osc.frequency.setValueAtTime(880, now);
  osc.frequency.exponentialRampToValueAtTime(440, now + 0.06);
  env.gain.setValueAtTime(vol * 0.35, now);
  env.gain.exponentialRampToValueAtTime(0.0001, now + 0.08);
  osc.connect(env);
  env.connect(ctx.destination);
  osc.start(now);
  osc.stop(now + 0.1);
}

function _synthReward(vol) {
  const ctx = _getSfxContext();
  if (!ctx) return;
  if (ctx.state === "suspended") ctx.resume();
  const notes = [523.25, 659.25, 783.99, 880.00, 1046.50];
  const step = 0.115;
  const now = ctx.currentTime;
  notes.forEach(function (freq, i) {
    const t = now + i * step;
    const osc = ctx.createOscillator();
    const osc2 = ctx.createOscillator();
    const env = ctx.createGain();
    osc.type = "triangle";
    osc2.type = "sine";
    osc.frequency.value = freq;
    osc2.frequency.value = freq * 2.01;
    env.gain.setValueAtTime(0.0001, t);
    env.gain.exponentialRampToValueAtTime(vol * 0.28, t + 0.025);
    env.gain.exponentialRampToValueAtTime(vol * 0.18, t + step * 0.6);
    env.gain.exponentialRampToValueAtTime(0.0001, t + step + 0.06);
    osc.connect(env);
    osc2.connect(env);
    env.connect(ctx.destination);
    osc.start(t);
    osc2.start(t);
    osc.stop(t + step + 0.08);
    osc2.stop(t + step + 0.08);
  });
}

function triggerHaptic(kind) {
  if (!state.haptics || motionIsReduced()) return;
  if (typeof navigator !== "undefined" && typeof navigator.vibrate === "function") {
    try {
      if (kind === "tap") {
        navigator.vibrate(20);
      } else if (kind === "success") {
        navigator.vibrate([25, 35, 45]);
      } else if (kind === "error") {
        navigator.vibrate(35);
      }
    } catch (_) {}
  }
}

function playSound(kind) {
  triggerHaptic(kind === "reward" ? "success" : "tap");
  if (!state.sound) return;
  const vol = Math.max(0, Math.min(1, state.volume));
  const useWebAudio = !!(window.AudioContext || window.webkitAudioContext);
  if (useWebAudio) {
    if (kind === "reward") _synthReward(vol);
    else _synthSelect(vol);
    return;
  }
  const audio = document.getElementById(kind === "reward" ? "rewardSound" : "selectSound");
  if (!audio) return;
  audio.volume = vol;
  audio.currentTime = 0;
  audio.play().catch(function () {});
}

/* -------------------------------------------------------
   Motor de musica generativa dinamica e variavel - foco para TEA
   4 seções tematicas (Brisa, Exploracao, Ceu Aberto, Estrelas),
   instrumentos organicos (marimba, kalimba, sinos celestes,
   pad analogico quente e percussao acustica suave filtrada).
   Master chain com low-pass e compressor suave (zero picos).
   ------------------------------------------------------- */
let musicContext = null;
let musicMaster = null;
let musicFilter = null;
let musicSchedulerTimer = null;
let _musicRunning = false;

const _musicBPM = 76;
const _musicBeat = 60 / _musicBPM;
const _musicLookahead = 0.12;
const _musicScheduleInterval = 50;

let _musicBeat16 = 0;
let _musicNextBeat = 0;
let _musicPhrase = 0;
let _musicSectionIndex = 0;

/* Escalas pentatonicas e notas de apoio */
const _scalePentatonic = [
  261.63, 293.66, 329.63, 392.00, 440.00,
  523.25, 587.33, 659.25, 783.99, 880.00, 1046.50
];

const _musicSections = [
  {
    name: "Brisa Serena",
    chords: [
      [130.81, 196.00, 246.94, 293.66], /* Cmaj9 */
      [110.00, 164.81, 220.00, 293.66], /* Am9 */
      [174.61, 220.00, 261.63, 329.63], /* Fmaj7 */
      [196.00, 246.94, 293.66, 329.63]  /* G6 */
    ],
    bass: [65.41, 55.00, 87.31, 98.00],
    kickPattern:   [1,0,0,0, 0,0,0,0, 1,0,0,0, 0,0,0,0],
    shakerPattern: [0,0,1,0, 0,0,1,0, 0,0,1,0, 0,0,1,0],
    tapPattern:    [0,0,0,0, 1,0,0,0, 0,0,0,0, 1,0,0,0],
    melodyPatterns: [
      [0, -1, 2, -1, 4, -1, 2, -1, 5, -1, 4, -1, 2, -1, 0, -1],
      [-1, 2, -1, 4, -1, 7, -1, 5, -1, 4, -1, 2, 0, -1, -1, -1]
    ]
  },
  {
    name: "Exploracao Curiosa",
    chords: [
      [174.61, 220.00, 261.63, 329.63], /* Fmaj7 */
      [196.00, 261.63, 293.66, 392.00], /* Gsus4 */
      [164.81, 196.00, 246.94, 293.66], /* Em7 */
      [110.00, 174.61, 220.00, 261.63]  /* Am7 */
    ],
    bass: [87.31, 98.00, 82.41, 55.00],
    kickPattern:   [1,0,0,0, 0,0,1,0, 0,0,0,0, 1,0,0,0],
    shakerPattern: [1,0,1,0, 1,0,1,0, 1,0,1,0, 1,0,1,0],
    tapPattern:    [0,0,0,0, 1,0,0,0, 0,0,1,0, 0,0,1,0],
    melodyPatterns: [
      [2, -1, 3, -1, 5, -1, 4, 2, -1, 3, -1, 5, 7, -1, 5, -1],
      [-1, 4, -1, 2, 0, -1, 2, -1, 4, -1, 7, -1, 5, -1, 4, -1]
    ]
  },
  {
    name: "Ceu Aberto",
    chords: [
      [146.83, 174.61, 220.00, 261.63], /* Dm7 */
      [164.81, 196.00, 246.94, 329.63], /* Em7 */
      [174.61, 220.00, 261.63, 329.63], /* Fmaj7 */
      [196.00, 246.94, 293.66, 392.00]  /* G */
    ],
    bass: [73.42, 82.41, 87.31, 98.00],
    kickPattern:   [1,0,0,0, 0,0,0,0, 0,0,1,0, 0,0,0,0],
    shakerPattern: [0,0,1,0, 0,0,0,0, 0,0,1,0, 0,0,1,0],
    tapPattern:    [0,0,0,0, 1,0,0,0, 0,0,0,0, 0,0,1,0],
    melodyPatterns: [
      [4, -1, 5, -1, 7, -1, 8, -1, 7, -1, 5, -1, 4, -1, 2, -1],
      [2, -1, 4, -1, 5, -1, 7, -1, 5, -1, 4, -1, 2, 0, 2, -1]
    ]
  },
  {
    name: "Chuva de Estrelas",
    chords: [
      [130.81, 196.00, 246.94, 329.63], /* Cmaj7 */
      [123.47, 196.00, 246.94, 293.66], /* G/B */
      [110.00, 164.81, 220.00, 261.63], /* Am7 */
      [174.61, 220.00, 261.63, 329.63]  /* Fmaj7 */
    ],
    bass: [65.41, 61.74, 55.00, 87.31],
    kickPattern:   [1,0,0,0, 0,0,0,0, 1,0,0,0, 0,0,0,0],
    shakerPattern: [0,0,1,0, 0,0,1,0, 0,0,1,0, 0,0,1,0],
    tapPattern:    [0,0,0,0, 1,0,0,0, 0,0,0,0, 1,0,0,0],
    melodyPatterns: [
      [7, -1, 8, -1, 10, -1, 8, -1, 7, -1, 5, -1, 4, -1, 5, -1],
      [-1, 5, -1, 7, -1, 8, -1, 10, -1, 8, -1, 7, 5, -1, 4, -1]
    ]
  }
];

function musicLevel() {
  return Math.max(0, Math.min(1, state.volume)) * 0.11;
}

function updateMusicVolume() {
  if (!musicContext || !musicMaster) return;
  const target = state.music && !state.speaking ? musicLevel() : 0;
  musicMaster.gain.setTargetAtTime(target, musicContext.currentTime, 0.35);
}

/* Bumbo suave arredondado sem estalo */
function _schedSoftKick(t) {
  if (!musicContext || !musicMaster) return;
  const osc = musicContext.createOscillator();
  const env = musicContext.createGain();
  osc.type = "sine";
  osc.frequency.setValueAtTime(88, t);
  osc.frequency.exponentialRampToValueAtTime(42, t + 0.12);
  env.gain.setValueAtTime(0.45, t);
  env.gain.exponentialRampToValueAtTime(0.0001, t + 0.22);
  osc.connect(env);
  env.connect(musicMaster);
  osc.start(t);
  osc.stop(t + 0.24);
}

/* Shaker sutil com filtro passa-faixa suave */
function _schedShaker(t) {
  if (!musicContext || !musicMaster) return;
  const sampleRate = musicContext.sampleRate;
  const bufLen = Math.floor(sampleRate * 0.035);
  const buf = musicContext.createBuffer(1, bufLen, sampleRate);
  const data = buf.getChannelData(0);
  for (let i = 0; i < bufLen; i++) data[i] = (Math.random() * 2 - 1) * 0.18;
  const src = musicContext.createBufferSource();
  const band = musicContext.createBiquadFilter();
  const env = musicContext.createGain();
  band.type = "bandpass";
  band.frequency.value = 4500;
  band.Q.value = 2.0;
  src.buffer = buf;
  env.gain.setValueAtTime(0.18, t);
  env.gain.exponentialRampToValueAtTime(0.0001, t + 0.035);
  src.connect(band);
  band.connect(env);
  env.connect(musicMaster);
  src.start(t);
}

/* Toque amadeirado tipo woodblock acolhedor */
function _schedWoodTap(t) {
  if (!musicContext || !musicMaster) return;
  const osc = musicContext.createOscillator();
  const env = musicContext.createGain();
  osc.type = "triangle";
  osc.frequency.setValueAtTime(950, t);
  osc.frequency.exponentialRampToValueAtTime(480, t + 0.03);
  env.gain.setValueAtTime(0.16, t);
  env.gain.exponentialRampToValueAtTime(0.0001, t + 0.045);
  osc.connect(env);
  env.connect(musicMaster);
  osc.start(t);
  osc.stop(t + 0.05);
}

/* Baixo quente e aveludado */
function _schedBass(t, freq) {
  if (!musicContext || !musicMaster || !freq) return;
  const osc = musicContext.createOscillator();
  const env = musicContext.createGain();
  osc.type = "sine";
  osc.frequency.setValueAtTime(freq, t);
  const dur = _musicBeat * 1.8;
  env.gain.setValueAtTime(0.0001, t);
  env.gain.linearRampToValueAtTime(0.24, t + 0.04);
  env.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  osc.connect(env);
  env.connect(musicMaster);
  osc.start(t);
  osc.stop(t + dur + 0.02);
}

/* Pad harmonico envolvente com leve detune */
function _schedPad(t, duration, chord) {
  if (!musicContext || !musicMaster || !chord) return;
  chord.forEach(function (freq, i) {
    const osc1 = musicContext.createOscillator();
    const osc2 = musicContext.createOscillator();
    const env = musicContext.createGain();
    osc1.type = "sine";
    osc2.type = "triangle";
    osc1.frequency.value = freq;
    osc2.frequency.value = freq * 1.002;
    env.gain.setValueAtTime(0.0001, t);
    env.gain.linearRampToValueAtTime(0.09 - i * 0.015, t + 0.8);
    env.gain.setValueAtTime(0.09 - i * 0.015, t + duration - 0.7);
    env.gain.linearRampToValueAtTime(0.0001, t + duration);
    osc1.connect(env);
    osc2.connect(env);
    env.connect(musicMaster);
    osc1.start(t);
    osc2.start(t);
    osc1.stop(t + duration + 0.05);
    osc2.stop(t + duration + 0.05);
  });
}

/* Marimba acustica e kalimba suave */
function _schedMarimba(t, noteIndex, accent) {
  if (!musicContext || !musicMaster || noteIndex < 0) return;
  const freq = _scalePentatonic[noteIndex % _scalePentatonic.length];
  const oscFundamental = musicContext.createOscillator();
  const oscHarmonic = musicContext.createOscillator();
  const env = musicContext.createGain();
  const envHarmonic = musicContext.createGain();

  oscFundamental.type = "sine";
  oscHarmonic.type = "sine";
  oscFundamental.frequency.value = freq;
  oscHarmonic.frequency.value = freq * 3.98;

  const dur = _musicBeat * (accent ? 0.45 : 0.28);
  const vol = accent ? 0.24 : 0.18;

  env.gain.setValueAtTime(0.0001, t);
  env.gain.exponentialRampToValueAtTime(vol, t + 0.012);
  env.gain.exponentialRampToValueAtTime(0.0001, t + dur);

  envHarmonic.gain.setValueAtTime(0.0001, t);
  envHarmonic.gain.exponentialRampToValueAtTime(vol * 0.35, t + 0.008);
  envHarmonic.gain.exponentialRampToValueAtTime(0.0001, t + dur * 0.4);

  oscFundamental.connect(env);
  oscHarmonic.connect(envHarmonic);
  env.connect(musicMaster);
  envHarmonic.connect(musicMaster);

  oscFundamental.start(t);
  oscHarmonic.start(t);
  oscFundamental.stop(t + dur + 0.02);
  oscHarmonic.stop(t + dur + 0.02);
}

/* Sino celeste / sparkle cintilante suave */
function _schedSparkle(t, noteIndex) {
  if (!musicContext || !musicMaster) return;
  const freq = _scalePentatonic[noteIndex % _scalePentatonic.length] * 2;
  const osc = musicContext.createOscillator();
  const env = musicContext.createGain();
  osc.type = "sine";
  osc.frequency.value = freq;
  const dur = _musicBeat * 0.5;
  env.gain.setValueAtTime(0.0001, t);
  env.gain.exponentialRampToValueAtTime(0.08, t + 0.015);
  env.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  osc.connect(env);
  env.connect(musicMaster);
  osc.start(t);
  osc.stop(t + dur + 0.02);
}

function _musicTick() {
  if (!musicContext || !_musicRunning) return;
  const now = musicContext.currentTime;

  while (_musicNextBeat < now + _musicLookahead) {
    const step16 = _musicBeat16 % 16;
    const t = _musicNextBeat;
    const currentSec = _musicSections[_musicSectionIndex % _musicSections.length];
    const phraseInSec = Math.floor(_musicPhrase / 4) % currentSec.chords.length;

    /* Pad harmonico e baixo na cabeca do compasso de 16 passos */
    if (step16 === 0) {
      const currentChord = currentSec.chords[phraseInSec];
      const currentBass = currentSec.bass[phraseInSec];
      _schedPad(t, _musicBeat * 16 * 0.96, currentChord);
      _schedBass(t, currentBass);

      _musicPhrase++;
      /* Alterna entre as seções tematicas a cada 16 compassos */
      if (_musicPhrase > 0 && _musicPhrase % 16 === 0) {
        _musicSectionIndex = (_musicSectionIndex + 1) % _musicSections.length;
      }
    }

    /* Percussao dinamica e suave */
    if (currentSec.kickPattern[step16]) _schedSoftKick(t);
    if (currentSec.shakerPattern[step16]) _schedShaker(t);
    if (currentSec.tapPattern[step16]) _schedWoodTap(t);

    /* Linha melodica viva e variada */
    const melodyPatternList = currentSec.melodyPatterns;
    const patIdx = Math.floor(_musicPhrase / 2) % melodyPatternList.length;
    const pattern = melodyPatternList[patIdx];
    const noteIdx = pattern[step16];
    if (noteIdx >= 0) {
      const isAccent = (step16 === 0 || step16 === 8);
      _schedMarimba(t, noteIdx, isAccent);
    }

    /* Brilho estelar pontual generativo (acento organico sem sobrecarga) */
    if ((step16 === 7 || step16 === 15) && Math.random() > 0.6) {
      _schedSparkle(t, 6 + Math.floor(Math.random() * 4));
    }

    _musicBeat16++;
    _musicNextBeat += _musicBeat * 0.25;
  }
  musicSchedulerTimer = setTimeout(_musicTick, _musicScheduleInterval);
}

function startBackgroundMusic() {
  if (!state.music) return;
  const AudioContextClass = window.AudioContext || window.webkitAudioContext;
  if (!AudioContextClass) return;
  if (!musicContext) {
    musicContext = new AudioContextClass();

    /* Filtro master anti-fadiga para autistas: suaviza frequencias cortantes */
    musicFilter = musicContext.createBiquadFilter();
    musicFilter.type = "lowpass";
    musicFilter.frequency.value = 4600;
    musicFilter.Q.value = 0.7;

    musicMaster = musicContext.createGain();
    musicMaster.gain.value = 0;

    musicMaster.connect(musicFilter);
    musicFilter.connect(musicContext.destination);
  }
  const resume = musicContext.state === "suspended" ? musicContext.resume() : Promise.resolve();
  resume.then(function () {
    if (!state.music || _musicRunning) return;
    _musicRunning = true;
    _musicNextBeat = musicContext.currentTime + 0.05;
    updateMusicVolume();
    _musicTick();
  }).catch(function () {});
}

function stopBackgroundMusic() {
  _musicRunning = false;
  if (musicSchedulerTimer) { clearTimeout(musicSchedulerTimer); musicSchedulerTimer = null; }
  updateMusicVolume();
}
function syncMascotPresentation(snapshot) {
  const value = snapshot || voiceController.getSnapshot();
  const prefs = value.preferences || voicePreferences.get();
  const current = Boolean(value.active && value.request && value.request.screenId === state.page &&
    value.request.visitId === currentVoiceVisit && prefs.mode !== "off" && Number(prefs.volume) > 0 && !document.hidden);
  const status = current && value.status === "speaking" ? "speaking" : current && value.status === "preparing" ? "preparing" : "idle";
  const quiet = motionIsReduced() || document.body.dataset.calm === "1" || document.hidden;
  if ((status !== "idle" || quiet) && mascotJumpTimer) {
    clearTimeout(mascotJumpTimer);
    mascotJumpTimer = null;
  }
  document.body.classList.toggle("byte-is-speaking", status === "speaking");
  const duration = Math.round(Math.max(480, Math.min(900, 720 * 1.08 / (Number(prefs.rate) || 1.08))));
  document.querySelectorAll(".mascot-button, .welcome-mascot-avatar, .welcome-mascot-pod").forEach(function (el) {
    if (status !== "idle" || quiet) el.classList.remove("mascot-jumping");
    el.dataset.byteState = status === "idle" && el.classList.contains("mascot-jumping") ? "interacting" : status;
    el.dataset.byteMotion = quiet ? "off" : "on";
    el.classList.toggle("mascot-speaking", status === "speaking");
    el.style.setProperty("--byte-talk-duration", duration + "ms");
  });
}

function syncVoiceSnapshot(snapshot) {
  const value = snapshot || voiceController.getSnapshot();
  const prefs = value.preferences || voicePreferences.get();
  state.speaking = Boolean(value.active);
  state.voiceMode = prefs.mode;
  state.narration = prefs.mode !== "off";
  state.voiceRate = prefs.rate;
  state.voiceVolume = prefs.volume;
  updateMusicVolume();
  const page = document.querySelector(".page");
  if (page) {
    page.classList.toggle("speech-locked", state.speaking);
    page.setAttribute("aria-busy", state.speaking ? "true" : "false");
  }
  syncMascotPresentation(value);
  if (voiceControlsBinding && typeof voiceControlsBinding.refresh === "function") voiceControlsBinding.refresh(value);
}

voiceController.subscribe(syncVoiceSnapshot);

function initializeVoiceControls() {
  if (voiceControlsBinding && typeof voiceControlsBinding.destroy === "function") voiceControlsBinding.destroy();
  const appRoot = document.getElementById("app");
  if (!appRoot || !window.ByteVoice.controls) return;
  voiceControlsBinding = window.ByteVoice.controls.bind(voiceController, {
    root: appRoot,
    onRead: function () { readCurrentVoice("manual"); },
    onEnable: function () {
      voiceController.configure({ mode: "manual" });
      readCurrentVoice("manual", { force: true });
    },
    onTest: function () {
      readVoiceContent("manual", "Esta é uma frase de teste. Se você ouvir minha voz com clareza, o volume e a velocidade estão prontos.", "voice-test", { force: true });
    }
  });
}

function readVoiceContent(source, text, contentId, options) {
  const value = String(text == null ? "" : text).trim();
  if (!value) return false;
  const config = options || {};
  const segments = window.ByteVoice.content.segment([{ id: contentId || "voice-content", text: value }], { maxLength: 240 });
  return voiceController.read({
    screenId: state.page,
    visitId: currentVoiceVisit,
    contentId: contentId || "voice-content",
    source: source || "manual",
    force: Boolean(config.force),
    segments: segments,
    onstart: config.onStart,
    onend: config.onEnd,
    onerror: config.onError
  });
}

function cancelSpeech(reason) {
  return voiceController.stop(reason || "cancelled");
}

function speak(text, callbacks) {
  const options = callbacks || {};
  return readVoiceContent("manual", text, options.key || "manual-" + state.page, {
    force: Boolean(options.force),
    onStart: options.onStart,
    onEnd: options.onEnd,
    onError: options.onError
  });
}

function speakOnce(text, key, callbacks) {
  const options = Object.assign({}, callbacks || {}, { key: key, force: true });
  return readVoiceContent("feedback", text, key || "feedback-" + state.page, {
    force: options.force,
    onStart: options.onStart,
    onEnd: options.onEnd,
    onError: options.onError
  });
}

function speakMascot(text, key) {
  return readVoiceContent("manual", text, key || "mascot-" + state.page, { force: true });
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
  const inModule = ["lesson", "activity", "crossword", "game", "complete"].includes(state.page);
  const voiceMode = voicePreferences ? voicePreferences.get().mode : (state.narration ? "automatic" : "off");
  const voiceIcon = sym(voiceMode === "off" ? "volume_off" : "volume_up", "nav-icon");
  const voiceLabel = voiceMode === "off" ? "Voz desligada" : voiceMode === "manual" ? "Voz manual" : "Voz automática";
  const isFirstModuleUnlocked = Boolean(state.completed["computer-0"]);
  const hasActiveMission = Boolean(state.activeModulePage);
  const modulesAction = hasActiveMission ? action("resumeSession", []) : (!isFirstModuleUnlocked ? action("openModule", ["computer", 0]) : action("go", ["modules"]));
  const modulesLabel = hasActiveMission ? "Atividade atual" : (!isFirstModuleUnlocked ? "1ª Aventura" : "Atividades");
  const navigation = state.page === "welcome" ? "" :
    "<button class=\"nav-destination\" data-destination=\"home\" " + action("go", ["home"]) + (state.page === "home" ? " aria-current=\"page\"" : "") + ">" +
      sym("home", "nav-icon") +
      "<span class=\"nav-label\">Início</span>" +
    "</button>" +
    "<button class=\"nav-destination\" data-destination=\"modules\" " + modulesAction + "" + (state.page === "modules" || inModule ? " aria-current=\"page\"" : "") + ">" +
      sym("menu_book", "nav-icon") +
      "<span class=\"nav-label\">" + modulesLabel + "</span>" +
    "</button>" +
    "<button class=\"nav-destination\" data-destination=\"adult\" " + action("go", ["adult"]) + "" + (state.page === "adult" ? " aria-current=\"page\"" : "") + ">" +
      sym("insights", "nav-icon") +
      "<span class=\"nav-label\">Progresso</span>" +
    "</button>" +
    "<button class=\"nav-destination settings-button\" data-destination=\"settings\" " + action("go", ["settings"]) + "" + (state.page === "settings" ? " aria-current=\"page\"" : "") + " aria-label=\"Abrir configurações\">" +
      sym("settings", "nav-icon") +
      "<span class=\"nav-label\">Ajustes</span>" +
    "</button>";
  const voicePanel = state.page === "welcome" ? "" : (window.ByteVoice.controls ? window.ByteVoice.controls.panelHTML() : "");
  const bookmarkedCategory = state.activeModule && categories.find(function (category) { return category.key === state.activeModule.categoryKey; });
  const bookmarkedModule = bookmarkedCategory && bookmarkedCategory.modules[state.activeModule.index];
  const sessionModuleTitle = bookmarkedModule ? bookmarkedModule.title : currentModule().title;
  const sessionReturnHtml = (state.activeModulePage && !inModule && (state.page === "settings" || state.page === "adult" || state.page === "home" || state.page === "modules")) ?
    ("<button class=\"session-return\" " + action("resumeSession", []) + " aria-label=\"Retomar missão atual\">" +
      sym("play_arrow", "session-icon") +
      "<span>Retomar missão: <b>" + esc(sessionModuleTitle) + "</b> <small>(" + (state.activeModulePage === "lesson" ? "Lição" : state.activeModulePage === "activity" ? "Pratique" : state.activeModulePage === "game" ? "Jogo" : "Caça-palavras") + ")</small></span>" +
    "</button>") : "";
  const comfortShortcut = state.page === "welcome" ? "" :
    ("<button class=\"comfort-shortcut\" role=\"button\" aria-pressed=\"" + Boolean(state.comfortBefore) + "\" " + action("toggleComfort", []) + " aria-label=\"Menos estímulos\">" +
      sym("spa", "comfort-icon") +
      "<span>Menos estímulos</span>" +
    "</button>");
  const voiceToggle = state.page === "welcome" ? "" :
    ("<button class=\"desktop-voice-toggle voice-toggle\" data-voice-control role=\"switch\" aria-checked=\"" + (voiceMode !== "off") + "\" aria-label=\"" + voiceLabel + "\" title=\"" + voiceLabel + "\" " + action("toggleNarration", []) + ">" +
      voiceIcon + "<span class=\"voice-label\">" + voiceLabel + "</span></button>");
  const pageLabels = { home: "Início", modules: "Áreas de aprendizagem", lesson: "Veja", activity: "Pratique", crossword: "Caça-palavras", game: "Jogo", complete: "Missão concluída", profile: "Perfil de apoio", tutorial: "Tutorial", settings: "Ajustes", adult: "Progresso" };
  const desktopToolbar = state.page === "welcome" ? "" :
    ("<div class=\"desktop-toolbar\"><div class=\"desktop-context\"><span>Você está em</span><strong>" + esc(pageLabels[state.page] || "Byte") + "</strong></div><div class=\"desktop-toolbar-actions\">" + sessionReturnHtml + voiceToggle + voicePanel + "</div></div>");
  return "<a class=\"skip-link\" href=\"#main-content\">Ir para a atividade</a><div class=\"shell page-shell-" + state.page + (state.page !== "welcome" ? " has-app-navigation" : "") + "\" data-page=\"" + state.page + "\"><header class=\"topbar\"><button class=\"brand\" " + action("go", ["home"]) + " aria-label=\"Voltar ao início\"><img class=\"brand-logo\" src=\"" + asset.logo + "\" alt=\"Byte\"><span class=\"brand-wordmark\">byte<span>.</span></span></button><nav class=\"nav app-navigation\" aria-label=\"Navegação principal\">" + navigation + "</nav>" + comfortShortcut + "</header>" + desktopToolbar + "<main id=\"main-content\" class=\"page page-" + state.page + (inModule ? " has-journey" : "") + "\" tabindex=\"-1\">" + content + (inModule ? moduleJourney(state.page) : "") + "</main></div>";
}

function resumeSession() {
  if (state.activeModulePage) {
    if (state.activeModule) {
      state.activeCategory = state.activeModule.categoryKey;
      state.moduleIndex = state.activeModule.index;
    }
    go(state.activeModulePage);
  }
}

function toggleComfort() {
  if (state.comfortBefore) {
    const prev = state.comfortBefore;
    state.comfortBefore = null;
    state.reduceMotion = prev.reduceMotion;
    state.visualDensity = prev.visualDensity;
    state.sound = prev.sound;
    state.music = prev.music;
    state.haptics = prev.haptics;
    if (prev.voiceMode) {
      voiceController.configure({ mode: prev.voiceMode });
      state.voiceMode = prev.voiceMode;
      state.narration = prev.voiceMode !== "off";
    }
  } else {
    state.comfortBefore = {
      reduceMotion: state.reduceMotion,
      visualDensity: state.visualDensity,
      sound: state.sound,
      music: state.music,
      haptics: state.haptics,
      voiceMode: voicePreferences.get().mode
    };
    state.reduceMotion = true;
    state.visualDensity = "low";
    state.sound = false;
    state.music = false;
    state.haptics = false;
    const currentMode = voicePreferences.get().mode;
    if (currentMode !== "off") {
      voiceController.configure({ mode: "manual" });
      state.voiceMode = "manual";
      state.narration = true;
    }
  }
  saveSettings();
  go(state.page, { preserveScroll: true, skipNarration: true });
}

function mascotGraphic(className) {
  const tpl = typeof document !== "undefined" ? document.getElementById("byte-mascot-template") : null;
  if (!tpl) return "";
  const graphic = tpl.content.firstElementChild.cloneNode(true);
  if (className) graphic.setAttribute("class", "byte-static " + className);
  return graphic.outerHTML;
}

function mascotButton(className) {
  return "<button class=\"mascot-button " + (className || "") + "\" data-no-sound=\"true\" " + action("mascotInteract", []) + " aria-label=\"Receber uma dica do Byte\">" + mascotGraphic() + "</button>";
}

function startLearning() {
  if (!state.tutorialDone) {
    go("tutorial");
  } else if (!state.level) {
    go("profile");
  } else if (!state.completed["computer-0"]) {
    openModule("computer", 0, true);
  } else {
    const next = recommendedModule();
    if (next && !next.done) {
      openModule(next.category.key, next.index, true);
    } else {
      go("modules");
    }
  }
}

function home() {
  const entries = categories.flatMap(function (category) {
    return category.modules.map(function (_, index) { return moduleOverview(category, index); });
  });
  const done = entries.filter(function (entry) { return entry.done; }).length;
  const next = recommendedModule();
  const unlocked = Boolean(state.completed["computer-0"]);
  const hasSession = Boolean(state.activeModulePage && state.activeModule && state.tutorialDone && state.level);
  let heading = next.module.title;
  let description = "Vamos conhecer, praticar e brincar. Uma etapa de cada vez.";
  let label = next.started ? "Continuar meu aprendizado" : "Começar a aprender";
  let eyebrow = next.started ? "CONTINUE DE ONDE PAROU" : "SEU PRÓXIMO PASSO";
  if (!state.tutorialDone) {
    heading = "Pequenos passos. Novas descobertas.";
    description = "Conheça o Byte e pratique o clique e o arraste. Eu vou com você.";
    label = "Conhecer o Byte";
    eyebrow = "VAMOS COMEÇAR JUNTOS";
  } else if (!state.level) {
    heading = "Um jeito de aprender que é seu.";
    description = "Escolha o apoio que deixa você confortável. Pode mudar depois.";
    label = "Escolher meu ritmo";
  } else if (hasSession) {
    const current = entries.find(function (entry) { return entry.category.key === state.activeModule.categoryKey && entry.index === state.activeModule.index; });
    if (current) heading = current.module.title;
    label = "Continuar de onde parei";
    eyebrow = "SUA ATIVIDADE ESTÁ AQUI";
  }
  const message = "Oi! Eu sou o Byte. Vamos descobrir juntos, no seu ritmo?";
  const categoryDescriptions = { computer: "Os primeiros cliques", windows: "Explore o computador", word: "Dê vida às palavras", powerpoint: "Compartilhe suas ideias", excel: "Descubra os números" };
  const paths = categories.map(function (category, index) {
    const count = category.modules.filter(function (_, i) { return state.completed[category.key + "-" + i]; }).length;
    const locked = !unlocked && index > 0;
    const destination = unlocked ? action("openLearningArea", [category.key]) : action("startLearning", []);
    return '<button class="home-path-card' + (locked ? ' is-locked' : '') + '" ' + (locked ? 'disabled title="Conclua o primeiro módulo para liberar esta área"' : destination) + '>' +
      '<img src="' + category.logo + '" alt="' + esc(photoAlt(category.logo)) + '" width="64" height="64">' +
      '<b>' + esc(category.label) + '</b><span>' + categoryDescriptions[category.key] + '</span>' +
      '<small>' + sym(locked ? "lock" : count ? "check_circle" : "arrow_forward") + (locked ? 'Após o primeiro módulo' : count + ' de ' + category.modules.length + ' concluídos') + '</small></button>';
  }).join('');
  return layout('<section class="home-dashboard">' +
    '<header class="home-greeting"><div><span class="eyebrow">SEU CANTINHO DE APRENDER</span><h1>Que bom ter você aqui.</h1><p>Uma nova descoberta começa com um pequeno passo.</p></div><span class="home-welcome-tag">' + sym('spa') + 'No seu ritmo</span></header>' +
    '<div class="home-feature"><div class="home-feature-copy"><span class="eyebrow">' + eyebrow + '</span><h2>' + esc(heading) + '</h2><p>' + esc(description) + '</p>' +
    '<button class="primary mission-play-btn" ' + (hasSession ? action('resumeSession', []) : action('startLearning', [])) + '>' + sym('play_arrow') + '<span>' + label + '</span>' + sym('arrow_forward') + '</button><div class="home-feature-note">' + sym('check_circle') + '<span>Sem pressa. Você pode tentar quantas vezes quiser.</span></div></div>' +
    '<div class="home-feature-companion">' + mascotButton('home-mascot') + '<div id="mascotBubble" class="mascot-bubble" role="button" tabindex="0" ' + action('repeatMascotSpeech', []) + ' aria-label="Ouvir novamente o que o Byte disse" title="Toque para ouvir o Byte"><span class="bubble-text">' + esc(message) + '</span><span class="bubble-audio-indicator" aria-hidden="true">' + sym('volume_up') + '</span></div></div></div>' +
    '<section class="home-paths"><div class="home-section-heading"><h2>O que vamos descobrir?</h2><span>5 áreas para explorar</span></div><div class="home-path-grid">' + paths + '</div></section>' +
    '<div class="home-summary"><div>' + sym('check_circle') + '<span><b>' + done + (done === 1 ? ' módulo concluído' : ' módulos concluídos') + '</b><small>Cada descoberta conta.</small></span><button class="text-button" ' + action('go', ['adult']) + '>Ver meu progresso ' + sym('arrow_forward') + '</button></div>' +
    '<button class="home-help-link" ' + action('go', ['tutorial']) + '>' + sym('touch_app') + '<span><b>Vamos praticar os movimentos?</b><small>Reveja como clicar e arrastar.</small></span>' + sym('arrow_forward') + '</button></div>' +
    '<footer class="home-footer">' + sym('favorite') + '<span>Um espaço para aprender do seu jeito.</span><button class="text-button" ' + action('go', ['profile']) + '>Meu ritmo de apoio</button></footer></section>');
}

function openLearningArea(key) {
  state.catalogCategory = categories.some(function (category) { return category.key === key; }) ? key : "computer";
  state.modulePage = 0;
  state.moduleQuery = "";
  state.moduleFilter = "all";
  saveBrowse();
  go("modules");
}

function welcome() {
  const mascot = mascotGraphic();
  const greetingText = getMascotMessageForScreen("welcome", false);
  const musicActive = Boolean(state.music);

  return layout(
    "<section class=\"section welcome-section\" aria-label=\"Boas-vindas ao Byte\">" +
      "<div class=\"card welcome-card-modern welcome-autism-friendly\">" +
        "<div class=\"welcome-desktop-grid\">" +
          "<div class=\"welcome-left-col\">" +
            /* Hero Zone com Mascote e Balão de Acolhimento */
            "<div class=\"welcome-hero-zone\">" +
              "<div class=\"welcome-mascot-pod\">" +
                mascotButton("welcome-mascot-avatar") +
              "</div>" +
              "<div class=\"welcome-dialog-bubble\" role=\"region\" aria-label=\"Mensagem do Byte\">" +
                "<div class=\"dialog-bubble-tail\" aria-hidden=\"true\"></div>" +
                "<h1>Olá! Bem-vindo ao Byte!</h1>" +
                "<p id=\"mascotBubble\" class=\"welcome-dialog-text\">" + esc(greetingText) + "</p>" +
                "<button type=\"button\" class=\"welcome-bubble-listen-btn\" " + action("speakMascot", [greetingText]) + " aria-label=\"Ouvir o Byte falar a mensagem de boas-vindas\">" +
                  sym("volume_up", "btn-icon") + " <span>Ouvir o Byte falar</span>" +
                "</button>" +
              "</div>" +
            "</div>" +

            /* Roteiro Visual de Previsibilidade (3 passos simples e visuais) */
            "<div class=\"welcome-routine-container\">" +
              "<h2 class=\"welcome-routine-title\">" + sym("checklist", "routine-title-icon") + " O que vamos fazer juntos:</h2>" +
              "<div class=\"welcome-routine-grid\">" +
                "<div class=\"routine-card routine-step-1\">" +
                  "<div class=\"routine-badge\" aria-hidden=\"true\">1</div>" +
                  "<div class=\"routine-icon-box\">" + sym("visibility") + "</div>" +
                  "<div class=\"routine-info\">" +
                    "<b>Veja com calma</b>" +
                    "<p>Fotos reais e botões bem visíveis para você conhecer cada parte.</p>" +
                  "</div>" +
                "</div>" +
                "<div class=\"routine-card routine-step-2\">" +
                  "<div class=\"routine-badge\" aria-hidden=\"true\">2</div>" +
                  "<div class=\"routine-icon-box\">" + sym("touch_app") + "</div>" +
                  "<div class=\"routine-info\">" +
                    "<b>Pratique sem pressa</b>" +
                    "<p>Toque e arraste com liberdade. Não há relógio nem contagem regressiva.</p>" +
                  "</div>" +
                "</div>" +
                "<div class=\"routine-card routine-step-3\">" +
                  "<div class=\"routine-badge\" aria-hidden=\"true\">3</div>" +
                  "<div class=\"routine-icon-box\">" + sym("stars") + "</div>" +
                  "<div class=\"routine-info\">" +
                    "<b>Aprenda brincando</b>" +
                    "<p>Você ganha estrelas, dicas carinhosas e comemora cada passo.</p>" +
                  "</div>" +
                "</div>" +
              "</div>" +
            "</div>" +
          "</div>" +

          "<div class=\"welcome-right-col\">" +
            /* Painel de Autonomia Sensorial (Som e Voz) */
            "<div class=\"welcome-comfort-zone\">" +
              "<div class=\"comfort-zone-header\">" +
                "<h2>Como você prefere usar o Byte hoje?</h2>" +
                "<p>Escolha seu conforto. Você pode mudar quando quiser.</p>" +
              "</div>" +
              "<div class=\"voice-cards-grid\">" +
                "<button class=\"voice-option-card voice-on\" " + action("finishWelcome", [1]) + " aria-label=\"Quero ouvir o Byte: Voz ativada com leitura das instruções\">" +
                  "<div class=\"voice-option-icon\">" + sym("volume_up") + "</div>" +
                  "<div class=\"voice-option-text\">" +
                    "<b>Quero ouvir o Byte</b>" +
                    "<small>O Byte lê cada pergunta e botão para você em voz alta</small>" +
                  "</div>" +
                  sym("arrow_forward", "voice-arrow") +
                "</button>" +
                "<button class=\"voice-option-card voice-off\" " + action("finishWelcome", [0]) + " aria-label=\"Prefiro em silêncio: Leio no meu ritmo sem voz\">" +
                  "<div class=\"voice-option-icon\">" + sym("volume_off") + "</div>" +
                  "<div class=\"voice-option-text\">" +
                    "<b>Prefiro em silêncio</b>" +
                    "<small>Você lê no seu próprio tempo, sem leitura por voz</small>" +
                  "</div>" +
                  sym("arrow_forward", "voice-arrow") +
                "</button>" +
              "</div>" +
              "<div class=\"welcome-music-row\">" +
                "<div class=\"music-row-label\">" +
                  sym("music_note", "music-icon") +
                  "<div><b>Música de fundo calma</b><small>Melodia suave de marimba e sinos para concentração</small></div>" +
                "</div>" +
                "<button type=\"button\" class=\"toggle " + (musicActive ? "on" : "") + "\" role=\"switch\" aria-checked=\"" + musicActive + "\" " + action("welcomeToggleMusic", []) + ">" +
                  (musicActive ? "Música Ligada" : "Música Desligada") +
                "</button>" +
              "</div>" +
            "</div>" +

            /* Ação direta de início */
            "<div class=\"welcome-bottom-action\">" +
              "<button class=\"primary welcome-start-btn\" " + action("finishWelcome", [state.voiceMode === "off" ? 0 : 1]) + ">" +
                sym("rocket_launch", "start-icon") + " <span>Começar Minha Aventura!</span> " + sym("arrow_forward", "start-arrow") +
              "</button>" +
            "</div>" +
          "</div>" +
        "</div>" +
      "</div>" +
    "</section>"
  );
}

function welcomeToggleMusic() {
  state.music = !state.music;
  saveSettings();
  if (state.music) startBackgroundMusic();
  else stopBackgroundMusic();
  go("welcome", { skipNarration: true });
}

function finishWelcome(enabled) {
  const mode = Number(enabled) === 1 ? "automatic" : "off";
  voiceController.configure({ mode: mode });
  state.voiceMode = mode;
  state.narration = mode !== "off";
  state.introDone = true;
  localStorage.setItem("byte-intro-done", "1");
  saveSettings();
  playSound("select");
  go("home");
}

function repeatMascotSpeech() {
  const bubble = document.getElementById("mascotBubble") || document.querySelector(".welcome-dialog-text");
  if (!bubble) return;
  const textEl = bubble.querySelector(".bubble-text") || bubble.querySelector("b") || bubble;
  const message = textEl.textContent.trim();
  if (!message) return;
  bubble.classList.remove("mascot-bubble-pulse");
  void bubble.offsetWidth;
  bubble.classList.add("mascot-bubble-pulse");
  playSound("reward");
  speakMascot(message);
}

if (typeof window !== "undefined") {
  document.addEventListener("keydown", function(e) {
    if ((e.key === "Enter" || e.key === " ") && document.activeElement && document.activeElement.id === "mascotBubble") {
      e.preventDefault();
      repeatMascotSpeech();
    }
  });
}

function mascotInteract() {
  let bubble = document.getElementById("mascotBubble") || document.querySelector(".welcome-dialog-text");
  const button = document.querySelector(".mascot-button");
  if (!button) return;
  if (state.speaking && window.voiceController && typeof window.voiceController.stop === "function") {
    window.voiceController.stop();
  }
  const message = getMascotMessageForScreen(state.page, true);
  const mascotContainer = button.closest(".question-mascot-zone") || button.parentElement;
  if (!bubble) {
    bubble = document.createElement("div");
    bubble.id = "mascotBubble";
    bubble.className = "mascot-bubble mascot-bubble-change mascot-floating-bubble";
    bubble.setAttribute("aria-live", "polite");
    bubble.setAttribute("role", "button");
    bubble.setAttribute("tabindex", "0");
    bubble.setAttribute("aria-label", "Ouvir novamente o que o Byte disse");
    bubble.setAttribute("title", "Toque para ouvir o Byte");
    bubble.onclick = repeatMascotSpeech;
    bubble.innerHTML = '<span class="bubble-text">' + esc(message) + '</span><span class="bubble-audio-indicator" aria-hidden="true">' + sym("volume_up") + '</span>';
    if (mascotContainer) {
      mascotContainer.classList.add("has-floating-bubble");
      mascotContainer.appendChild(bubble);
    } else {
      button.insertAdjacentElement("afterend", bubble);
    }
  } else {
    if (bubble.classList.contains("mascot-floating-bubble") && mascotContainer && bubble.parentElement !== mascotContainer) {
      mascotContainer.classList.add("has-floating-bubble");
      mascotContainer.appendChild(bubble);
    }
    const textEl = bubble.querySelector(".bubble-text") || bubble.querySelector("b");
    if (textEl) textEl.textContent = message;
    else bubble.textContent = message;
    bubble.setAttribute("role", "button");
    bubble.setAttribute("tabindex", "0");
    bubble.setAttribute("aria-label", "Ouvir novamente o que o Byte disse");
    bubble.setAttribute("title", "Toque para ouvir o Byte");
    bubble.onclick = repeatMascotSpeech;
    bubble.classList.remove("mascot-bubble-change");
    void bubble.offsetWidth;
    bubble.classList.add("mascot-bubble-change");
  }
  if (!mascotJumpTimer && !motionIsReduced() && document.body.dataset.calm !== "1" && !state.speaking && !document.body.classList.contains("byte-is-speaking")) {
    button.classList.add("mascot-jumping");
    button.dataset.byteState = "interacting";
    mascotJumpTimer = setTimeout(function () {
      button.classList.remove("mascot-jumping");
      mascotJumpTimer = null;
      syncMascotPresentation();
    }, 200);
  }
  playSound("reward");
  speakMascot(message);
}

function tutorial() {
  const step = state.tutorialStep;
  const isDone = Boolean(state.tutorialStepDone);

  const stepItems = [
    { num: 1, label: "Toque", icon: "touch_app" },
    { num: 2, label: "Encaixe", icon: "star" },
    { num: 3, label: "Avanço", icon: "arrow_forward" }
  ];

  let body = "";
  let stepTitle = "";
  let stepDesc = "";
  let stepAudioText = "";

  if (step === 0) {
    stepTitle = "Vamos praticar o clique";
    stepDesc = "Toque ou clique no botão colorido para praticar.";
    stepAudioText = "Vamos praticar o toque! Toque uma vez no botão colorido para testar.";
    body = "<div class=\"tutorial-demo-box\">" +
      "<button class=\"magic-touch-btn" + (isDone ? " touched-success" : "") + "\" " + action("completeTutorialStep", []) + " aria-label=\"Toque aqui para praticar\">" +
        (isDone ? sym("check_circle", "touch-btn-icon done-check") : sym("touch_app", "touch-btn-icon")) +
        "<span>" + (isDone ? "Muito bem! Você tocou!" : "Toque no botão do Byte!") + "</span>" +
      "</button>" +
    "</div>" +
    "<p class=\"tutorial-feedback-text" + (isDone ? " success" : "") + "\" aria-live=\"polite\">" +
      (isDone ? sym("check_circle", "feedback-icon") + "<span>Muito bem! Você aprendeu a tocar no botão.</span>" : "<span>Clique ou toque uma vez no botão acima para testar.</span>") +
    "</p>";
  } else if (step === 1) {
    stepTitle = "Vamos praticar o arraste";
    stepDesc = "Arraste a estrela até o quadro ou toque nela.";
    stepAudioText = "Agora vamos praticar o encaixe! Você pode arrastar a estrela até o quadro ou simplesmente tocar nela.";
    const targetClass = isDone ? "target-done" : (state.tutorialDragOver ? "target-hover" : "");
    const dragText = isDone ? "Muito bem! A estrela foi encaixada." : "Arraste a estrela até a mesa ou toque nela.";
    body = "<div class=\"drag-demo-assisted\" onpointermove=\"tutorialMoveDrag(event)\" onpointerup=\"tutorialDrop(event)\" onpointercancel=\"tutorialCancelDrag()\">" +
      "<div class=\"drag-target " + targetClass + "\" aria-label=\"Mesa de encaixe\">" +
        (isDone ? sym("check_circle", "drop-icon-done") + "<b>Encaixado!</b>" : sym("star_border", "drop-icon-border") + "<b>Mesa de Encaixe</b><small>Solte aqui ou toque na estrela</small>") +
      "</div>" +
      "<button class=\"drag-star" + (state.tutorialDragging ? " dragging" : "") + (isDone ? " star-done" : "") + "\" " +
        "onpointerdown=\"tutorialStartDrag(event)\" onclick=\"tutorialTapStar()\" onkeydown=\"tutorialKeyboardAction(event)\" " +
        "aria-label=\"Estrela mágica: arraste ou toque para encaixar\">" +
        sym("star") +
      "</button>" +
    "</div>" +
    "<p id=\"tutorialFeedback\" class=\"tutorial-feedback-text drag-feedback" + (isDone ? " success" : "") + "\" aria-live=\"polite\">" +
      (isDone ? sym("check_circle", "feedback-icon") : sym("lightbulb", "feedback-icon")) +
      "<span>" + dragText + "</span>" +
    "</p>";
  } else {
    stepTitle = "Vamos seguir em frente";
    stepDesc = "Ao terminar, use este botão para continuar.";
    stepAudioText = "Este é o botão de avançar! Toque nele para praticar como passar para a próxima tela.";
    body = "<div class=\"tutorial-demo-box\">" +
      "<button class=\"" + (isDone ? "secondary-button" : "primary") + " advance-practice-btn" + (isDone ? " advance-practiced" : "") + "\" " + action("completeTutorialStep", []) + " aria-label=\"Praticar avanço\">" +
        (isDone ? sym("check_circle", "action-icon") : sym("arrow_forward", "action-icon")) +
        "<span>" + (isDone ? "Avanço praticado com sucesso!" : "Toque para praticar o avanço") + "</span>" +
      "</button>" +
    "</div>" +
    "<p class=\"tutorial-feedback-text" + (isDone ? " success" : "") + "\" aria-live=\"polite\">" +
      (isDone ? sym("check_circle", "feedback-icon") + "<span>Muito bem! Você praticou todos os gestos do Byte.</span>" : "<span>Toque no botão para praticar como ir para a próxima tela.</span>") +
    "</p>";
  }

  const doneLabel = step === 2 && isDone ? "Concluir tutorial" : "Próximo passo";

  return layout(
    "<section class=\"section narrow tutorial-section\">" +
      "<div class=\"card tutorial-card-modern\">" +
        "<div class=\"tutorial-desktop-grid\">" +
          "<div class=\"tutorial-left-col\">" +
            "<div class=\"tutorial-top-nav\">" +
              backButton("Início", "home") +
            "</div>" +

            "<div class=\"tutorial-stepper\" role=\"list\" aria-label=\"Passos do tutorial\">" +
              stepItems.map(function (item, idx) {
                const isStepDone = idx < step || (idx === step && isDone);
                const isCurrent = idx === step;
                const statusClass = (isCurrent ? " current" : "") + (isStepDone ? " done" : "");
                return "<div class=\"tutorial-stepper-node" + statusClass + "\" role=\"listitem\">" +
                  "<span class=\"stepper-circle\">" +
                    (isStepDone ? sym("check_circle", "stepper-check") : sym(item.icon, "stepper-icon")) +
                  "</span>" +
                  "<span class=\"stepper-label\">" + item.num + ". " + item.label + "</span>" +
                "</div>";
              }).join("<div class=\"stepper-line\"></div>") +
            "</div>" +

            "<div class=\"tutorial-header-modern\">" +
              mascotButton("tutorial-mascot") +
              "<div class=\"tutorial-header-text\">" +
                "<h1>" + esc(stepTitle) + "</h1>" +
                "<p>" + esc(stepDesc) + "</p>" +
              "</div>" +
            "</div>" +
          "</div>" +

          "<div class=\"tutorial-right-col\">" +
            body +

            "<div class=\"tutorial-audio-bar\">" +
              "<button class=\"help listen-button\" " + action("speak", [stepAudioText]) + ">" +
                sym("hearing", "control-icon") + " <span>Ouvir instrução</span>" +
              "</button>" +
            "</div>" +

            "<div id=\"tutorialActions\" class=\"tutorial-actions-modern\">" +
              (isDone ?
                "<button class=\"primary tutorial-next-btn\" " + action("advanceTutorial", []) + ">" +
                  forwardLabel(doneLabel) +
                "</button>" :
                "<div class=\"tutorial-waiting-pill\">" +
                  sym("info", "waiting-icon") +
                  "<span>Faça a ação acima para liberar o próximo passo.</span>" +
                "</div>") +
            "</div>" +
          "</div>" +
        "</div>" +
      "</div>" +
    "</section>"
  );
}

function completeTutorialStep() {
  if (state.speaking) return;
  state.tutorialStepDone = true;
  playSound("reward");
  go("tutorial", { skipNarration: true });
  speakOnce("Muito bem! Você concluiu este treino. Agora pode avançar.", "tutorial-step-done-" + state.tutorialStep);
}

function tutorialTapStar() {
  if (state.speaking || state.tutorialStepDone) return;
  state.tutorialStepDone = true;
  state.tutorialDragOver = false;
  state.tutorialDragging = false;
  playSound("reward");
  go("tutorial", { skipNarration: true });
  speakOnce("Perfeito! A estrela chegou ao quadro. Agora você pode avançar.", "tutorial-complete-1");
}

function tutorialStartDrag(event) {
  if (state.speaking) return;
  event.preventDefault();
  state.tutorialDragging = true;
  state.tutorialDragMoved = false;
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
    feedback.innerHTML = sym("lightbulb", "feedback-icon") + " <span>Agora leve a estrela até a mesa de encaixe.</span>";
    feedback.className = "tutorial-feedback-text drag-feedback";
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
  const dx = (event.clientX || 0) - state.tutorialDragStart.x;
  const dy = (event.clientY || 0) - state.tutorialDragStart.y;
  if (Math.hypot(dx, dy) > 8) state.tutorialDragMoved = true;
  if (button) {
    button.style.setProperty("--drag-x", dx + "px");
    button.style.setProperty("--drag-y", dy + "px");
  }
  const overTarget = tutorialPointerOverTarget(event);
  if (overTarget === state.tutorialDragOver) return;
  state.tutorialDragOver = overTarget;
  const dragTarget = document.querySelector(".drag-target");
  if (dragTarget) dragTarget.classList.toggle("target-hover", overTarget);
  const feedback = document.getElementById("tutorialFeedback");
  if (feedback) {
    feedback.innerHTML = sym(overTarget ? "thumb_up" : "lightbulb", "feedback-icon") +
      " <span>" + (overTarget ? "Muito bem. Solte a estrela aqui!" : "Leve a estrela até a mesa de encaixe.") + "</span>";
    feedback.className = "tutorial-feedback-text drag-feedback" + (overTarget ? " success" : "");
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
    feedback.innerHTML = sym("replay", "feedback-icon") + " <span>Tudo bem tentar de novo! Arraste até o quadro ou apenas dê um toque na estrela.</span>";
    feedback.className = "tutorial-feedback-text drag-feedback incomplete";
  }
}

function tutorialDrop(event) {
  event.preventDefault();
  if (!state.tutorialDragging || state.speaking) return;
  const isOver = tutorialPointerOverTarget(event);
  const wasTap = !state.tutorialDragMoved;
  if (isOver || wasTap) {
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
  } else {
    tutorialCancelDrag();
  }
}

function tutorialKeyboardAction(event) {
  if (state.speaking || (event.key !== "Enter" && event.key !== " ")) return;
  event.preventDefault();
  tutorialTapStar();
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
  } else if (!state.completed["computer-0"]) {
    openModule("computer", 0);
  } else go("modules");
}

function profile() {
  const current = state.level;
  const mascotSpeech = getMascotMessageForScreen("profile", false);
  const mascotHeader = "<div class=\"profile-mascot-zone\">" +
    mascotButton("profile-mascot") +
    "<div class=\"profile-speech-bubble\" id=\"mascotBubble\">" +
      "<b>" + esc(mascotSpeech) + "</b>" +
      "<button class=\"mascot-listen-pill\" " + action("speak", [mascotSpeech]) + " aria-label=\"Ouvir dica do Byte\">" +
        sym("hearing", "listen-icon") + " <span>Ouvir o Byte</span>" +
      "</button>" +
    "</div>" +
  "</div>";

  return layout(
    "<section class=\"section narrow profile-section\">" +
      "<div class=\"card profile-card\">" +
        "<div class=\"profile-desktop-grid\">" +
          "<div class=\"profile-left-col\">" +
            "<h1>Escolha o ritmo que combina com você</h1>" +
            "<p>Isso não é uma avaliação. O perfil só muda a quantidade de apoio e o espaço entre as etapas.</p>" +
            mascotHeader +
          "</div>" +
          "<div class=\"profile-right-col\">" +
            "<div class=\"level-list\">" +
              "<button class=\"level-choice " + (current === 1 ? "chosen" : "") + "\" " + action("chooseLevel", [1]) + ">" +
                sym("cruelty_free", "profile-icon") +
                "<span><b>Mais autonomia</b><small>Desafios um pouco maiores e menos repetição.</small></span>" +
                uiIcon("nextDark", "profile-choice-icon") +
              "</button>" +
              "<button class=\"level-choice " + (current === 2 ? "chosen" : "") + "\" " + action("chooseLevel", [2]) + ">" +
                sym("volunteer_activism", "profile-icon") +
                "<span><b>Mais apoio</b><small>Instruções divididas, repetição e pistas visuais.</small></span>" +
                uiIcon("nextDark", "profile-choice-icon") +
              "</button>" +
              "<button class=\"level-choice " + (current === 3 ? "chosen" : "") + "\" " + action("chooseLevel", [3]) + ">" +
                sym("hourglass_bottom", "profile-icon") +
                "<span><b>Uma ação por vez</b><small>Máxima simplicidade, apoio visual e tempo sem limite.</small></span>" +
                uiIcon("nextDark", "profile-choice-icon") +
              "</button>" +
            "</div>" +
            "<p class=\"profile-note\">Você pode trocar esse perfil em Configurações.</p>" +
          "</div>" +
        "</div>" +
      "</div>" +
    "</section>"
  );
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
  } else if (!state.completed["computer-0"]) {
    openModule("computer", 0);
  } else go("modules");
}

function moduleOverview(category, index) {
  const module = category.modules[index];
  const key = category.key + "-" + index;
  const saved = moduleProgress[key];
  const done = Boolean(state.completed[key]);
  const locked = !state.completed["computer-0"] && key !== "computer-0";
  const progress = saved && typeof saved === "object" ? saved : {};
  const count = function (values, total) {
    return Array.isArray(values) ? new Set(values.filter(function (value) { return Number.isInteger(value) && value >= 0 && value < total; })).size : 0;
  };
  const lessons = count(progress.lessons, module.lessons.length);
  const questions = lessons === module.lessons.length ? count(progress.questions, module.questions.length) : 0;
  const questionsDone = questions === module.questions.length;
  const words = questionsDone && Array.isArray(progress.foundWords) ? new Set(progress.foundWords.filter(function (word) { return module.words.includes(word); })).size : 0;
  const unlocked = { lesson: true, activity: lessons === module.lessons.length, crossword: questionsDone, game: hasCanvasGame(category.key) && words === module.words.length };
  const next = !unlocked.activity ? "lesson" : !unlocked.crossword ? "activity" : unlocked.game ? "game" : "crossword";
  const page = moduleStages.includes(progress.page) && unlocked[progress.page] ? progress.page : next;
  const started = Boolean(saved) && !done && !locked;
  const details = {
    lesson: "Veja · " + lessons + "/" + module.lessons.length + " etapas",
    activity: "Pratique · " + questions + "/" + module.questions.length + " respostas",
    crossword: "Palavras · " + words + "/" + module.words.length + " encontradas",
    game: "Jogo · prática final"
  };
  return {
    category: category, module: module, index: index, done: done, locked: locked, started: started, page: page,
    status: locked ? "Bloqueado" : done ? "Concluído" : started ? "Em andamento" : "Disponível",
    icon: locked ? "lock" : done ? "check_circle" : started ? "play_circle" : "radio_button_unchecked",
    action: done ? "Revisar" : started ? "Continuar" : "Começar",
    detail: locked ? "Conclua o primeiro módulo." : done ? "Todas as etapas concluídas" : started ? details[page] : "Veja · 3 etapas para começar"
  };
}

function catalogCategory() {
  return categories.find(function (item) { return item.key === state.catalogCategory; }) || categories[0];
}

function catalogEntries() {
  const category = catalogCategory();
  const normalize = function (text) { return String(text).normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase(); };
  const query = normalize(state.moduleQuery).trim();
  return category.modules.map(function (_, index) { return moduleOverview(category, index); }).filter(function (entry) {
    const matches = !query || normalize(entry.module.title + " " + entry.module.topic.name).includes(query);
    const status = state.moduleFilter === "all" || (state.moduleFilter === "done" && entry.done) ||
      (state.moduleFilter === "started" && entry.started) || (state.moduleFilter === "available" && !entry.done && !entry.started && !entry.locked);
    return matches && status;
  });
}

function saveBrowse() {
  try {
    localStorage.setItem("byte-browse", JSON.stringify({ category: state.catalogCategory, query: state.moduleQuery,
      filter: state.moduleFilter, page: state.modulePage, progressCategory: state.progressCategory, progressPage: state.progressPage }));
  } catch (_) { /* Browsing remains available without persistence. */ }
}

function setModuleSearch(query, filter) {
  state.moduleQuery = String(query || "").slice(0, 80).trim();
  state.moduleFilter = ["all", "available", "started", "done"].includes(filter) ? filter : "all";
  state.modulePage = 0;
  saveBrowse();
  go("modules", { preserveScroll: true, skipNarration: true });
}

function recommendedModule(categoryKey) {
  const entries = categories.filter(function (category) { return !categoryKey || category.key === categoryKey; }).flatMap(function (category) {
    return category.modules.map(function (_, index) { return moduleOverview(category, index); });
  }).filter(function (entry) { return !entry.locked; });
  const active = state.activeModule;
  return entries.find(function (entry) { return !entry.done && active && entry.category.key === active.categoryKey && entry.index === active.index; }) ||
    entries.find(function (entry) { return entry.started; }) || entries.find(function (entry) { return !entry.done; }) || entries[0];
}

function moduleCard(entry, compact) {
  const statusClass = entry.done ? "is-done" : entry.started ? "is-current" : "is-available";
  const number = String(entry.index + 1).padStart(2, "0");
  const content = "<img class=\"trail-icon\" src=\"" + entry.module.photo + "\" alt=\"" + esc(photoAlt(entry.module.photo)) + "\" loading=\"lazy\" onerror=\"this.onerror=null;this.src='assets/images/photos/hardware/desktop-computer.jpg'\">" +
    "<span class=\"module-card-copy\"><b>" + number + ". " + esc(entry.module.title) + "</b>" +
    "<small class=\"module-stage-detail\">" + esc(entry.detail) + "</small>" +
    "<span class=\"module-card-status\">" + sym(entry.icon) + esc(entry.status) + "</span></span>" +
    "<span class=\"trail-action-btn\">" + (entry.locked ? "" : entry.action) + sym(entry.locked ? "lock" : "arrow_forward") + "</span>";
  const button = "<button class=\"module-browser-card " + (compact ? "progress-page-card" : "trail-card") + " " + statusClass + (entry.done ? " done" : "") + "\" " +
    (entry.locked ? "disabled title=\"Conclua o primeiro módulo para liberar.\"" : action("openModule", [entry.category.key, entry.index, true])) +
    " aria-label=\"" + esc((entry.locked ? "Bloqueado" : entry.action) + ": " + entry.module.title + ". " + entry.detail) + "\">" + content + "</button>";
  return compact ? button : "<div class=\"trail-node " + statusClass + "\" role=\"listitem\">" + button + "</div>";
}

function findNextAdventure(category) {
  for (let i = 0; i < category.modules.length; i++) {
    if (!state.completed[category.key + "-" + i]) {
      return { module: category.modules[i], index: i, isDone: false };
    }
  }
  return { module: category.modules[0], index: 0, isDone: true };
}

function modulesPage() {
  if (!state.completed["computer-0"]) { openModule("computer", 0); return ""; }
  const category = catalogCategory();
  const entries = catalogEntries();
  const pageCount = Math.max(1, Math.ceil(entries.length / 6));
  state.modulePage = Math.max(0, Math.min(pageCount - 1, state.modulePage));
  const visible = entries.slice(state.modulePage * 6, state.modulePage * 6 + 6);
  const next = recommendedModule(category.key);
  const message = "Escolha um tema ou continue de onde parou.";
  const head = "<div class=\"module-picker-head\"><div class=\"picker-title-group\">" +
    "<div class=\"modules-mascot-zone\">" + mascotButton("modules-mascot") +
    "<div class=\"modules-speech-bubble\" id=\"mascotBubble\"><b>" + message + "</b>" +
    (state.voiceMode !== "off" ? "<button class=\"mascot-listen-pill\" " + action("speak", [message]) + " aria-label=\"Ouvir dica do Byte\">" + sym("hearing") + "<span>Ouvir o Byte</span></button>" : "") +
    "</div></div><h1>Escolher módulo</h1></div>";
  const nextCard = "<section class=\"hero-adventure-card catalog-next\"><div class=\"hero-adv-info\">" +
    "<span>" + (next.done ? "Área concluída" : next.started ? "Continue de onde parou" : "Sugestão para começar") + "</span>" +
    "<h2>" + esc(next.module.title) + "</h2><p>" + esc(next.detail) + "</p></div>" +
    "<button class=\"primary hero-play-btn\" " + action("openModule", [category.key, next.index, true]) + ">" + sym(next.done ? "replay" : "play_arrow") + "<span>" + next.action + " módulo</span></button></section>";
  const categoryList = "<div class=\"category-section-wrap\"><h2>Áreas</h2><div class=\"category-grid\" role=\"tablist\" aria-label=\"Áreas de aprendizagem\">" +
    categories.map(function (item) {
      const selected = category.key === item.key;
      const count = item.modules.filter(function (_, index) { return state.completed[item.key + "-" + index]; }).length;
      return "<button class=\"category-card " + (selected ? "selected" : "") + "\" role=\"tab\" aria-selected=\"" + selected + "\" " + action("setCategory", [item.key]) + ">" +
        "<span class=\"cat-card-icon-wrap\"><img class=\"cat-card-logo\" src=\"" + item.logo + "\" alt=\"" + esc(item.label) + "\"></span><span class=\"cat-card-details\"><b>" + esc(item.label) + "</b><small>" + count + " de " + item.modules.length + " concluídos</small></span></button>";
    }).join("") + "</div></div>";
  const filters = "<form class=\"catalog-tools\" role=\"search\" aria-label=\"Buscar módulos\" onsubmit=\"event.preventDefault();setModuleSearch(this.elements.query.value,this.elements.status.value)\">" +
    "<input id=\"module-search\" name=\"query\" type=\"search\" maxlength=\"80\" value=\"" + esc(state.moduleQuery) + "\" placeholder=\"Buscar tema nesta área\" aria-label=\"Buscar tema nesta área\">" +
    "<select id=\"module-status\" name=\"status\" aria-label=\"Situação dos módulos\" onchange=\"setModuleSearch(this.form.elements.query.value,this.value)\">" +
    [["all", "Todos"], ["available", "Disponíveis"], ["started", "Em andamento"], ["done", "Concluídos"]].map(function (option) {
      return "<option value=\"" + option[0] + "\"" + (state.moduleFilter === option[0] ? " selected" : "") + ">" + option[1] + "</option>";
    }).join("") + "</select><button type=\"submit\" class=\"secondary-button\">" + sym("search") + "<span>Buscar</span></button></form>";
  const results = visible.length ? visible.map(function (entry) { return moduleCard(entry, false); }).join("") :
    "<div class=\"catalog-empty\"><b>Nenhum módulo encontrado</b><p>Tente outro tema ou limpe os filtros.</p><button class=\"secondary-button\" " + action("setModuleSearch", ["", "all"]) + ">Limpar filtros</button></div>";
  const trail = "<div class=\"adventure-trail-wrap\"><div class=\"trail-header\"><h2>" + esc(category.label) + "</h2><span role=\"status\" aria-live=\"polite\">" + entries.length + " módulos encontrados</span></div>" + filters +
    "<div class=\"adventure-trail\" role=\"list\">" + results + "</div>" +
    "<div class=\"desktop-pager module-pager\" role=\"group\" aria-label=\"Páginas de fases\"><button class=\"secondary-button\" " + action("setModulePage", [state.modulePage - 1]) + (state.modulePage === 0 ? " disabled" : "") + ">" + sym("arrow_back") + "<span>Anterior</span></button>" +
    "<span class=\"pager-status\">Página " + (state.modulePage + 1) + " de " + pageCount + "</span><button class=\"secondary-button\" " + action("setModulePage", [state.modulePage + 1]) + (state.modulePage >= pageCount - 1 ? " disabled" : "") + "><span>Próxima</span>" + sym("arrow_forward") + "</button></div></div>";
  return layout("<section class=\"section module-picker catalog-redesign\"><div class=\"map-card card\">" + head + nextCard + "</div>" +
    "<div class=\"map-desktop-grid\"><div class=\"map-sidebar-col\">" + categoryList + "</div><div class=\"map-trail-col\">" + trail + "</div></div></div></section>");
}

function setCategory(key) {
  if (!categories.some(function (category) { return category.key === key; })) return;
  saveModuleProgress();
  state.catalogCategory = key;
  state.activeCategory = key;
  state.moduleIndex = 0;
  state.modulePage = 0;
  saveBrowse();
  go("modules", { preserveScroll: true, skipNarration: true });
}

function setModulePage(page) {
  const total = Math.max(1, Math.ceil(catalogEntries().length / 6));
  state.modulePage = Math.max(0, Math.min(total - 1, Math.floor(Number(page) || 0)));
  saveBrowse();
  go("modules", { preserveScroll: true, skipNarration: true });
}

function openModule(categoryKey, index, resume) {
  saveModuleProgress();
  const category = categories.find(function (item) { return item.key === categoryKey; });
  if (!category || !Number.isInteger(index) || !category.modules[index]) return;
  if (!state.completed["computer-0"] && (categoryKey !== "computer" || index !== 0)) return openModule("computer", 0);
  if (!state.tutorialDone) {
    state.pendingModule = { categoryKey: categoryKey, index: index };
    return go("tutorial");
  }
  state.activeCategory = categoryKey;
  state.moduleIndex = index;
  state.activeModule = { categoryKey: categoryKey, index: index };
  state.lessonIndex = 0;
  state.questionIndex = 0;
  state.lessonsCompleted = [];
  state.questionsCompleted = [];
  state.foundWords = [];
  state.foundPaths = {};
  state.puzzleFocus = { row: 0, col: 0 };
  state.keyboardSelecting = false;
  state.puzzle = null;
  state.crosswordHintWord = "";
  state.selection = null;
  state.selectionPointerId = null;
  state.selectionPointerTarget = null;
  state.round = 0;
  state.crosswordStartedAt = 0;
  state.lastMessage = "";
  const restoredPage = restoreModuleProgress();
  state.activeModulePage = resume && !state.completed[categoryKey + "-" + index] ? restoredPage : "lesson";
  go(state.activeModulePage);
}

function setLessonStep(step) {
  if (state.speaking) return;
  const num = Math.max(0, Math.min(2, parseInt(step, 10) || 0));
  state.lessonIndex = num;
  go("lesson", { preserveScroll: true });
}

let lessonSwipeStart = null;

function handleLessonPointerDown(event) {
  if (state.speaking || !state.lessonSwipe) return;
  if (event.isPrimary === false) {
    lessonSwipeStart = null;
    return;
  }
  if (event.pointerType === "mouse") return;
  if (event.target && event.target.closest("button, a, input, select, textarea")) return;
  event.preventDefault();
  lessonSwipeStart = {
    x: event.clientX || 0,
    y: event.clientY || 0,
    time: Date.now()
  };
}

function handleLessonPointerUp(event) {
  if (!lessonSwipeStart || state.speaking || !state.lessonSwipe) return;
  if (event.isPrimary === false) return;
  if (event.pointerType === "mouse") return;
  const endX = event.clientX || 0;
  const endY = event.clientY || 0;
  const deltaX = endX - lessonSwipeStart.x;
  const deltaY = Math.abs(endY - lessonSwipeStart.y);
  const deltaTime = Date.now() - lessonSwipeStart.time;
  lessonSwipeStart = null;

  if (Math.abs(deltaX) > 45 && deltaY < 65 && deltaTime < 800) {
    if (event.preventDefault) event.preventDefault();
    if (event.stopPropagation) event.stopPropagation();
    if (deltaX < -45) {
      triggerHaptic("tap");
      nextLesson();
    } else if (deltaX > 45 && state.lessonIndex > 0) {
      triggerHaptic("tap");
      setLessonStep(state.lessonIndex - 1);
    }
  }
}

function handleLessonPointerCancel() {
  lessonSwipeStart = null;
}

function lessonPage() {
  const category = currentCategory();
  const module = currentModule();
  const lesson = module.lessons[state.lessonIndex];
  const isLast = state.lessonIndex === module.lessons.length - 1;
  const supportTitle = state.lessonIndex === 0 ? "Pista para observar" : state.lessonIndex === 1 ? "Para lembrar" : "Como praticar";
  const supportText = lessonSupportCopy(module.topic, state.lessonIndex);
  const backBtn = !state.completed["computer-0"] ? backButton("Início", "home") : backButton("Aventuras", "modules");
  const photoUrl = lesson.image || module.topic.photo || topicPhoto(module.topic.term);
  const steps = [
    { title: "Veja a Imagem", desc: "Reconheça o objeto real" },
    { title: "Entenda a Ideia", desc: "Para que serve" },
    { title: "Como Usar", desc: "Ação prática e segura" }
  ];

  const stepperHtml = "<div class=\"lesson-stepper\" role=\"tablist\" aria-label=\"Trilha de 3 etapas da lição\">" +
    steps.map(function (s, idx) {
      const isActive = state.lessonIndex === idx;
      const isDone = state.lessonsCompleted.includes(idx);
      const iconContent = isDone && !isActive ? sym("check", "step-check-icon") : String(idx + 1);
      return "<button class=\"lesson-step-tab" + (isActive ? " active" : "") + (isDone ? " done" : "") + "\" " +
        action("setLessonStep", [idx]) + " role=\"tab\" aria-selected=\"" + isActive + "\" aria-label=\"Etapa " + (idx + 1) + ": " + s.title + "\">" +
        "<span class=\"step-badge\">" + iconContent + "</span>" +
        "<div class=\"step-info\"><span class=\"step-title\">" + s.title + "</span><span class=\"step-desc\">" + s.desc + "</span></div>" +
      "</button>";
    }).join("") +
  "</div>";

  const nextStepName = state.lessonIndex === 0 ? "Entenda a Ideia" : "Como Usar";
  const forwardAction = isLast ?
    (sym("touch_app", "control-icon") + " <span>Pronto! Ir para o Pratique</span>") :
    (sym("arrow_forward", "control-icon") + " <span>Próxima Etapa: " + nextStepName + "</span>");

  return layout(
    "<section class=\"section activity lesson-section\">" +
      "<div class=\"card lesson-card\" onpointerdown=\"handleLessonPointerDown(event)\" onpointerup=\"handleLessonPointerUp(event)\" onpointercancel=\"handleLessonPointerCancel()\">" +
        "<div class=\"activity-top\">" +
          backBtn +
          "<div class=\"lesson-stage-pill\">" +
            sym("menu_book", "control-icon") +
            "<span>Etapa <b>" + (state.lessonIndex + 1) + "</b> de " + module.lessons.length + "</span>" +
          "</div>" +
        "</div>" +

        "<div class=\"activity-title lesson-header\">" +
          "<div class=\"lesson-header-text\">" +
            "<span class=\"eyebrow\">" + esc(category.label.toUpperCase()) + " · " + esc(module.title.toUpperCase()) + "</span>" +
            "<h1>" + esc(lesson.title) + ": " + esc(module.topic.name) + "</h1>" +
          "</div>" +
        "</div>" +

        "<div class=\"lesson-desktop-split\">" +
          "<div class=\"lesson-visual-col\">" +
            stepperHtml +
            "<div class=\"lesson-photo-frame lesson-step-" + state.lessonIndex + "\">" +
              "<img class=\"lesson-photo-img\" src=\"" + photoUrl + "\" alt=\"" + esc(photoAlt(photoUrl)) + "\" onerror=\"this.onerror=null;this.src='assets/images/photos/hardware/desktop-computer.jpg'\">" +

              "<div class=\"touch-swipe-cue\" aria-hidden=\"true\">" + sym("touch_app", "swipe-cue-icon") + " <span>Deslize para trocar de etapa</span></div>" +
            "</div>" +
            "<div class=\"support-actions lesson-audio-actions\">" +
              "<button class=\"help listen-button\" " + action("speak", [lesson.text + ". " + supportText]) + " aria-label=\"Ouvir explicação em áudio\">" +
                sym("hearing", "control-icon") + "Ouvir o Byte" +
              "</button>" +
            "</div>" +
          "</div>" +
          "<div class=\"lesson-content-col\">" +
            "<div class=\"lesson-copy lesson-copy-card\">" +
              mascotButton("lesson-header-mascot") +
              "<p class=\"instruction lesson-main-text\">" + esc(lesson.text) + "</p>" +
              "<div class=\"lesson-support-box lesson-byte-tip\">" +
                "<div class=\"byte-tip-header\">" +
                  sym("lightbulb", "tip-icon") +
                  "<strong>Dica Amiga do Byte (" + esc(supportTitle) + ")</strong>" +
                "</div>" +
                "<p class=\"byte-tip-text\">" + esc(supportText) + "</p>" +
              "</div>" +
            "</div>" +
            "<div class=\"lesson-actions\">" +
              (state.lessonIndex > 0 ?
                "<button class=\"secondary-button previous-lesson-btn\" " + action("setLessonStep", [state.lessonIndex - 1]) + " aria-label=\"Voltar para etapa anterior\">" +
                  sym("arrow_back", "control-icon") + " <span>Etapa anterior</span>" +
                "</button>" : "") +
              "<button class=\"primary next-lesson-btn\" " + action("nextLesson", []) + ">" +
                forwardAction +
              "</button>" +
            "</div>" +
          "</div>" +
        "</div>" +
      "</div>" +
    "</section>"
  );
}

function nextLesson() {
  if (state.speaking || state.page !== "lesson") return;
  if (!state.lessonsCompleted.includes(state.lessonIndex)) state.lessonsCompleted.push(state.lessonIndex);
  if (state.lessonIndex < currentModule().lessons.length - 1) {
    state.lessonIndex += 1;
    go("lesson");
  } else if (!moduleAccess().activity) {
    state.lessonIndex = currentModule().lessons.findIndex(function (_, index) { return !state.lessonsCompleted.includes(index); });
    go("lesson");
  } else {
    go("activity");
  }
}

function activity() {
  const category = currentCategory();
  const module = currentModule();
  const item = module.questions[state.questionIndex];
  const answered = state.questionsCompleted.includes(state.questionIndex);
  const helpText = "Ver dica mágica";
  const backTarget = !state.completed["computer-0"] ? "home" : "modules";
  const backLabel = !state.completed["computer-0"] ? "Início" : "Aventuras";
  const currentNum = state.questionIndex + 1;
  const totalNum = module.questions.length;
  const qPercent = Math.round((currentNum / totalNum) * 100);
  const photoUrl = item.image || module.topic.photo || topicPhoto(module.topic.term);
  const questionTopicName = item.topicName || module.topic.name;
  const pastelClasses = ["pastel-purple", "pastel-mint", "pastel-amber", "pastel-rose"];

  const qDotsHtml = "<div class=\"question-dots-track\" role=\"group\" aria-label=\"Progresso das perguntas\">" +
    Array.from({ length: totalNum }).map(function (_, i) {
      const isDone = state.questionsCompleted.includes(i);
      const isCurrent = i === state.questionIndex;
      return "<span class=\"q-dot dot-star" + (isDone ? " done is-done" : "") + (isCurrent ? " current is-current" : "") + "\" aria-label=\"Pergunta " + (i + 1) + (isDone ? ", concluída" : "") + "\">" +
        (isDone ? sym("star", "q-dot-star") : "<span>" + (i + 1) + "</span>") +
      "</span>";
    }).join("") +
  "</div>";

  return layout(
    "<section class=\"section activity question-section\">" +
      "<div class=\"card activity-card question-card\">" +
        "<div class=\"question-nav-bar\">" +
          backButton(backLabel, backTarget) +
          "<div class=\"question-badge-pill\" aria-label=\"Pergunta " + currentNum + " de " + totalNum + "\">" +
            sym("touch_app", "badge-pill-icon") +
            "<span>Pergunta <b>" + currentNum + "</b> de " + totalNum + "</span>" +
          "</div>" +
        "</div>" +
        "<div class=\"question-header-banner\">" +
          "<div class=\"question-header-info\">" +
            "<div class=\"module-badge question-topic-badge\"><img src=\"" + module.photo + "\" alt=\"" + esc(module.topic.name) + "\" class=\"badge-icon-img\"></div>" +
            "<div class=\"question-header-text\">" +
              "<span class=\"eyebrow\">" + esc(category.label.toUpperCase()) + " · " + esc(module.title.toUpperCase()) + "</span>" +
              "<h1>Pergunta " + currentNum + " de " + totalNum + "</h1>" +
            "</div>" +
          "</div>" +
          "<div class=\"question-progress-summary\" role=\"progressbar\" aria-label=\"Progresso do questionário\" aria-valuemin=\"0\" aria-valuemax=\"100\" aria-valuenow=\"" + qPercent + "\">" +
            "<div class=\"question-progress-copy\"><b>Seu caminho</b><span>" + currentNum + " de " + totalNum + "</span></div>" +
            "<div class=\"question-progress-meter\"><i style=\"width:" + qPercent + "%\"></i></div>" +
          "</div>" +
        "</div>" +
        qDotsHtml +
        "<div class=\"activity-desktop-split\">" +
          "<div class=\"activity-visual-col\">" +
            "<div class=\"question-mascot-zone\">" +
              mascotButton("activity-mascot") +
            "</div>" +
            "<div class=\"question-panel-heading question-observe-heading\">" +
              "<span class=\"question-panel-number\">1</span>" +
              "<span><b>Observe com calma</b><small>Veja a imagem e leia a pergunta.</small></span>" +
            "</div>" +
            "<p class=\"instruction question-prompt-text\">" + esc(item.text) + "</p>" +
            "<div class=\"question-visual-frame activity-photo-frame\">" +
              "<img class=\"activity-photo-img\" src=\"" + photoUrl + "\" alt=\"" + esc(photoAlt(photoUrl)) + "\" onerror=\"this.onerror=null;this.src='assets/images/photos/hardware/desktop-computer.jpg'\">" +

            "</div>" +
            "<div class=\"activity-support-actions\">" +
              "<button id=\"helpButton\" " + (answered ? "hidden " : "") + "class=\"help hint-btn\" " + action("showHint", [encodeURIComponent(item.hint || "Observe a foto e compare com o que aprendemos.")]) + ">" +
                "<img src=\"assets/images/icons/auto_awesome.webp\" alt=\"Dica do Byte\" class=\"btn-wand-icon\"> " + helpText +
              "</button>" +
              (state.voiceMode !== "off" ? "<button class=\"help listen-button\" " + action("speak", [item.text]) + ">" +
                sym("hearing", "control-icon") + "Ouvir pergunta" +
              "</button>" : "") +
            (state.voiceMode !== "off" ?
              "<div class=\"question-actions activity-options-actions\">" +
                "<button class=\"help listen-button alternatives-listen-button\" data-voice-control " + action("readAlternatives", []) + ">" +
                  sym("format_list_numbered", "control-icon") + "Ouvir alternativas" +
                "</button>" +
              "</div>" : "") +
            "</div>" +
          "</div>" +
          "<div class=\"activity-options-col\">" +
            "<div class=\"question-panel-heading question-choose-heading\">" +
              "<span class=\"question-panel-number\">2</span>" +
              "<span><b>Escolha uma resposta</b><small>Uma opção por vez. Você pode tentar novamente.</small></span>" +
            "</div>" +
            "<div class=\"quiz-options\" role=\"group\" aria-label=\"Opções de resposta\">" +
              item.options.map(function (option, index) {
                const isCorrect = answered && option === item.answer;
                const letter = String.fromCharCode(65 + index);
                const pastelClass = pastelClasses[index % pastelClasses.length];
                return "<div class=\"answer-option-row\">" +
                  "<button class=\"answer-option " + pastelClass + (isCorrect ? " correct" : "") + "\" " +
                    (answered ? "disabled " : "") +
                    action("answer", [encodeURIComponent(option), "this"]) +
                    " aria-label=\"Opção " + letter + ": " + esc(option) + "\">" +
                      "<span class=\"answer-letter " + pastelClass + "\">" + letter + "</span>" +
                      "<span class=\"answer-text\">" + esc(option) + "</span>" +
                      (isCorrect ? sym("check_circle", "answer-check-icon") : "") +
                  "</button>" +
                  (state.voiceMode !== "off" ?
                  "<button type=\"button\" class=\"answer-speaker-btn " + pastelClass + "\" " +
                    action("speakOption", [letter, encodeURIComponent(option)]) +
                    " aria-label=\"Ouvir opção " + letter + "\">" +
                    sym("volume_up", "speaker-icon") +
                  "</button>" : "") +
                "</div>";
              }).join("") +
            "</div>" +
            "<div id=\"feedback\" class=\"feedback" + (answered ? " success" : "") + "\" aria-live=\"polite\">" +
              (answered ? nextQuestionButton() : "") +
            "</div>" +

          "</div>" +
        "</div>" +
      "</div>" +
    "</section>"
  );
}

function speakOption(letter, encoded) {
  if (state.speaking && window.voiceController && typeof window.voiceController.stop === "function") {
    window.voiceController.stop();
  }
  const text = decodeURIComponent(encoded);
  playSound("select");
  speakOnce("Opção " + letter + ". " + text, "opt-" + letter + "-" + state.questionIndex);
}

function showHint(encoded) {
  if (state.speaking && window.voiceController && typeof window.voiceController.stop === "function") {
    window.voiceController.stop();
  }
  const feedback = document.getElementById("feedback");
  if (!feedback) return;
  const help = document.getElementById("helpButton");
  if (help) help.hidden = true;
  const hintText = decodeURIComponent(encoded);
  feedback.innerHTML = "<div class=\"hint-spotlight-card\">" +
    "<div class=\"hint-spotlight-header\">" +
      "<img src=\"assets/images/icons/auto_awesome.webp\" alt=\"Dica do Byte\" class=\"hint-wand-img\">" +
      "<strong>Dica Mágica do Byte</strong>" +
    "</div>" +
    "<p class=\"hint-spotlight-text\">" + esc(hintText) + "</p>" +
    (state.voiceMode !== "off" ?
      "<button class=\"hint-listen-pill\" " + action("speak", ["Dica mágica: " + hintText]) + " aria-label=\"Ouvir dica mágica\">" +
        sym("hearing", "listen-icon") + " <span>Ouvir dica mágica</span>" +
      "</button>" : "") +
  "</div>";
  feedback.className = "feedback hint has-spotlight";
  playSound("select");
  speakOnce("Dica mágica: " + hintText, "question-hint-" + state.activeCategory + "-" + state.moduleIndex + "-" + state.questionIndex);
}

function answer(encoded, element) {
  if (state.page !== "activity" || !moduleAccess().activity) return;
  if (state.speaking) {
    cancelSpeech("answer");
  }
  const option = decodeURIComponent(encoded);
  const item = currentModule().questions[state.questionIndex];
  const feedback = document.getElementById("feedback");
  if (!feedback || !element || element.disabled) return;
  if (option === item.answer) {
    if (!state.questionsCompleted.includes(state.questionIndex)) state.questionsCompleted.push(state.questionIndex);
    refreshModuleJourney();
    document.querySelectorAll(".answer-option").forEach(function (button) { button.disabled = true; });
    element.classList.add("correct");
    if (!element.querySelector(".answer-check-icon")) {
      element.insertAdjacentHTML("beforeend", sym("check_circle", "answer-check-icon"));
    }
    const help = document.getElementById("helpButton");
    if (help) help.hidden = true;
    const successText = "<div class=\"answer-success-badge\">" +
      sym("check_circle", "feedback-icon") +
      "<b>Muito bem!</b>" +
    "</div>";
    feedback.innerHTML = successText;
    feedback.className = "feedback success";
    playSound("reward");
    speakOnce("Muito bem! Você encontrou a resposta certa.", "question-success-" + state.activeCategory + "-" + state.moduleIndex + "-" + state.questionIndex);
    const delay = state.responseTime === "calm" ? 460 : 220;
    window.setTimeout(function () {
      if (feedback.isConnected) feedback.innerHTML = nextQuestionButton();
    }, state.reduceMotion ? 0 : delay);
  } else {
    element.classList.add("wrong");
    const wrongText = sym("replay", "feedback-icon") + "<span>Tudo bem, tente de novo. Observe a foto com calma.</span>";
    feedback.innerHTML = wrongText;
    feedback.className = "feedback gentle-error";
    playSound("select");
    speakOnce("Tudo bem tentar de novo! Observe a foto com carinho e escolha outra opção com calma.", "question-wrong-" + state.activeCategory + "-" + state.moduleIndex + "-" + state.questionIndex);
    window.setTimeout(function () { element.classList.remove("wrong"); }, state.reduceMotion ? 0 : 500);
  }
}

function nextQuestionButton() {
  const last = state.questionIndex === currentModule().questions.length - 1;
  return "<div class=\"next-step-actions\"><span class=\"next-step-label\">" + sym("check_circle", "feedback-icon") + " Muito bem!</span><button class=\"primary next-button\" " + (last ? action("go", ["crossword"]) : action("nextQuestion", [])) + ">" + (last ? sym("manage_search", "action-icon") + " <span>Ir para o caça-palavras</span>" : sym("arrow_forward", "action-icon") + " <span>Próxima pergunta</span>") + "</button></div>";
}

function nextQuestion() {
  if (state.page !== "activity" || !moduleAccess().activity) return;
  if (state.speaking || !state.questionsCompleted.includes(state.questionIndex) || state.questionIndex >= currentModule().questions.length - 1) return;
  state.questionIndex += 1;
  go("activity");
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
function validPuzzleCell(cell) {
  return Boolean(cell && Number.isInteger(cell.row) && Number.isInteger(cell.col) && cell.row >= 0 && cell.row < GRID_SIZE && cell.col >= 0 && cell.col < GRID_SIZE);
}
function puzzlePathMatches(cells, word) {
  if (!Array.isArray(cells) || cells.length !== word.length || !cells.every(validPuzzleCell) || !state.puzzle) return false;
  const line = lineCells(cells[0], cells[cells.length - 1]);
  if (line.length !== cells.length || line.some(function (cell, index) { return cellKey(cell) !== cellKey(cells[index]); })) return false;
  const letters = cells.map(function (cell) { return state.puzzle.grid[cell.row][cell.col]; }).join("");
  return letters === word || letters.split("").reverse().join("") === word;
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
  let needsSafeLayout = false;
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
      needsSafeLayout = true;
      return;
    }
    placements[word] = placed;
    placed.forEach(function (cell, index) {
      grid[cell.row][cell.col] = word[index];
      occupied.push(cell);
    });
  });
  if (needsSafeLayout) {
    grid.forEach(function (row) { row.fill(""); });
    words.forEach(function (word, index) {
      placements[word] = Array.from(word, function (letter, col) {
        const row = index * 2;
        grid[row][col] = letter;
        return { row: row, col: col };
      });
    });
  }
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
  if (!state.puzzle || state.puzzle.id !== id) {
    state.puzzle = Object.assign({ id: id }, buildPuzzle(module.words, state.round));
    state.foundWords.forEach(function (word) {
      const cells = state.foundPaths[word];
      if (!puzzlePathMatches(cells, word)) {
        state.foundPaths[word] = state.puzzle.placements[word];
      }
    });
  }
}

function crossword() {
  const category = currentCategory();
  const module = currentModule();
  ensurePuzzle();
  const found = state.foundWords || [];
  const highlighted = new Set(found.flatMap(function (word) {
    return (state.foundPaths[word] || state.puzzle.placements[word] || []).map(cellKey);
  }));
  const hintedWord = state.crosswordHintWord && !found.includes(state.crosswordHintWord) ? state.crosswordHintWord : "";
  const hintedCells = new Set(((state.puzzle.placements[hintedWord] || []).slice(0, 1)).map(cellKey));
  let cwIcon = "";
  if (state.lastMessageClass === "success") cwIcon = sym("thumb_up", "feedback-icon");
  else if (state.lastMessageClass === "hint") cwIcon = sym("lightbulb", "feedback-icon");
  else if (state.lastMessageClass === "incorrect" || state.lastMessageClass === "incomplete") cwIcon = sym("replay", "feedback-icon");

  const totalWords = module.words.length;
  const foundCount = found.length;
  const isFinished = foundCount === totalWords;

  return layout(
    "<section class=\"section activity\">" +
      "<div class=\"card activity-card crossword-card\">" +
        "<div class=\"question-nav-bar\">" +
          backButton("Pratique", "activity") +
          "<div class=\"timer-box calm-timer\" aria-label=\"Tempo tranquilo decorrido\">" +
            sym("schedule", "timer-icon") +
            "<span>Tempo: <strong id=\"timer\">" + formatTime(elapsedTime()) + "</strong></span>" +
          "</div>" +
        "</div>" +
        "<div class=\"question-header-banner crossword-header-banner\">" +
          "<img class=\"module-badge image-badge\" src=\"" + module.photo + "\" alt=\"" + esc(photoAlt(module.photo)) + "\">" +
          "<div class=\"question-header-text\">" +
            "<span class=\"eyebrow\">" + esc(category.label.toUpperCase()) + " · MÓDULO " + String(state.moduleIndex + 1).padStart(2, "0") + "</span>" +
            "<h1>Encontre as palavras</h1>" +
          "</div>" +
          mascotButton("crossword-mascot") +
        "</div>" +
        "<p id=\"crosswordInstructions\" class=\"instruction crossword-instruction crossword-instructions-short\">Toque na primeira e na última letra, ou deslize em linha reta. Procure nas linhas, colunas e diagonais, nos dois sentidos.</p>" +
        "<div class=\"crossword-desktop-layout\">" +
          "<div class=\"crossword-grid-col\">" +
            "<div id=\"crosswordTouchPreview\" class=\"crossword-touch-preview\" aria-live=\"polite\">" +
              "<span class=\"preview-hint-icon\">" + sym("touch_app", "preview-icon") + "</span>" +
              "<span class=\"preview-text\">Toque na 1ª letra e depois na última (ou deslize)</span>" +
            "</div>" +
            "<div class=\"word-grid\" role=\"grid\" aria-rowcount=\"10\" aria-colcount=\"10\" aria-describedby=\"crosswordInstructions crosswordKeyboardHelp\" aria-label=\"Grade do caça-palavras\">" +
              state.puzzle.grid.map(function (row, rowIndex) {
                return "<div class=\"puzzle-row\" role=\"row\">" + row.map(function (letter, colIndex) {
                  const key = rowIndex + "-" + colIndex;
                  const cellClass = (highlighted.has(key) ? "found-cell " : "") + (hintedCells.has(key) ? "hint-cell" : "");
                  const focused = state.puzzleFocus.row === rowIndex && state.puzzleFocus.col === colIndex;
                  return "<button type=\"button\" role=\"gridcell\" aria-selected=\"false\" tabindex=\"" + (focused ? "0" : "-1") + "\" class=\"puzzle-cell " + cellClass + "\" data-row=\"" + rowIndex + "\" data-col=\"" + colIndex + "\" onkeydown=\"handlePuzzleKey(event," + rowIndex + "," + colIndex + ")\" onclick=\"crosswordCellClick(event," + rowIndex + "," + colIndex + ")\" onpointerdown=\"startSelection(event," + rowIndex + "," + colIndex + ")\" onpointerup=\"finishSelection(event)\" aria-label=\"Letra " + letter + ", linha " + (rowIndex + 1) + ", coluna " + (colIndex + 1) + (highlighted.has(key) ? ", palavra encontrada" : "") + "\">" + letter + "</button>";
                }).join("") + "</div>";
              }).join("") +
            "</div>" +
            "<small id=\"crosswordKeyboardHelp\" class=\"crossword-keyboard-help\">Teclado: use as setas para mover. Enter ou Espaço marca o início e o fim. Esc cancela.</small>" +
          "</div>" +
          "<div class=\"crossword-panel-col\">" +
            "<div class=\"crossword-status-bar\">" +
              "<div class=\"words-counter-pill\">" +
                sym("check_circle", "words-pill-icon") +
                "<b>" + foundCount + " de " + totalWords + " palavras encontradas</b>" +
              "</div>" +
              (isFinished ? "<span class=\"crossword-all-found-badge\">" + sym("celebration") + " Todas encontradas!</span>" : "<span class=\"words-remaining-tag\">Faltam " + (totalWords - foundCount) + "</span>") +
            "</div>" +
            "<div class=\"crossword-word-progress\" role=\"progressbar\" aria-label=\"Palavras encontradas\" aria-valuemin=\"0\" aria-valuemax=\"" + totalWords + "\" aria-valuenow=\"" + foundCount + "\"><span style=\"width:" + Math.round(foundCount / totalWords * 100) + "%\"></span></div>" +
            "<div class=\"word-bank-container\" role=\"group\" aria-label=\"Banco de palavras a encontrar\">" +
              "<div class=\"word-bank-header\">" + sym("search", "bank-icon") + " <span>Palavras para encontrar:</span></div>" +
              "<div class=\"word-list\">" +
                module.words.map(function (word) {
                  const isWordFound = found.includes(word);
                  return "<button type=\"button\" data-word=\"" + word + "\" class=\"word-chip " + (isWordFound ? "found" : "") + (word === hintedWord ? " hinted" : "") + "\" " + (isWordFound ? "disabled aria-label=\"" + word + ", encontrada\"" : action("crosswordHint", [word]) + " aria-label=\"Dica para " + word + "\"") + ">" +
                    (isWordFound ? sym("check_circle", "word-chip-check") : sym("search", "word-chip-search")) +
                    "<span>" + word + "</span>" +
                  "</button>";
                }).join("") +
              "</div>" +
            "</div>" +
            "<div id=\"crosswordFeedback\" class=\"feedback " + esc(state.lastMessageClass) + "\" aria-live=\"polite\">" +
              cwIcon +
              "<span>" + esc(state.lastMessage || (isFinished ? "Incrível! Você encontrou todas as palavras!" : "Encontre as palavras na grade com calma.")) + "</span>" +
            "</div>" +
            "<div class=\"crossword-actions\">" +
              "<button type=\"button\" class=\"secondary-button crossword-selection-cancel\" disabled " + action("cancelCrosswordSelection", []) + ">" + sym("close", "button-icon") + "<span>Cancelar seleção</span></button>" +
              "<button class=\"help hint-btn\" " + action("crosswordHint", []) + ">" +
                sym("lightbulb", "control-icon") + "Dica mágica" +
              "</button>" +
              "<button class=\"secondary-button icon-button\" " + action("newRound", []) + ">" +
                sym("refresh", "button-icon") + "<span>Nova rodada</span>" +
              "</button>" +
              (isFinished ?
                "<button class=\"primary celebratory-button next-button\" " + action("finishModule", []) + ">" +
                  sym("emoji_events", "action-icon") + " <span>" + (hasCanvasGame() ? "Abrir jogo" : "Concluir módulo") + "</span> " + sym("arrow_forward", "action-icon") +
                "</button>" : "") +
            "</div>" +
          "</div>" +
        "</div>" +
      "</div>" +
    "</section>"
  );
}

function updateTouchPreview() {
  const preview = document.getElementById("crosswordTouchPreview");
  if (!preview) return;

  if (state.selection && state.selection.cells && state.selection.cells.length > 1) {
    const letters = state.selection.cells.map(function (c) {
      return (state.puzzle && state.puzzle.grid[c.row] && state.puzzle.grid[c.row][c.col]) || "";
    }).join(" · ");
    preview.innerHTML = "<span class=\"preview-word-active\">" + esc(letters) + "</span>";
    preview.classList.add("active");
  } else if (state.touchCrosswordStart) {
    const s = state.touchCrosswordStart;
    const letter = (state.puzzle && state.puzzle.grid[s.row] && state.puzzle.grid[s.row][s.col]) || "";
    preview.innerHTML = "<span class=\"preview-word-start\">Início: <b>" + esc(letter) + "</b></span> <span class=\"preview-hint-sub\">• Agora toque na última letra</span>";
    preview.classList.add("active");
  } else {
    preview.innerHTML = "<span class=\"preview-hint-icon\">" + sym("touch_app", "preview-icon") + "</span> <span class=\"preview-text\">Toque na 1ª letra e depois na última (ou deslize o dedo)</span>";
    preview.classList.remove("active");
  }
}

function renderSelection() {
  const dragging = Boolean(state.selection && state.selection.cells && state.selection.cells.length > 0);
  const startCell = state.touchCrosswordStart;

  document.querySelectorAll(".puzzle-cell").forEach(function (cell) {
    const r = Number(cell.dataset.row);
    const c = Number(cell.dataset.col);
    const isSelected = dragging && state.selection.cells.some(function (item) {
      return item.row === r && item.col === c;
    });
    const isStart = Boolean(startCell && startCell.row === r && startCell.col === c);

    cell.classList.toggle("selected-cell", isSelected);
    cell.classList.toggle("touch-start-cell", isStart);
    cell.setAttribute("aria-selected", String(isSelected || isStart));
  });
  const cancel = document.querySelector(".crossword-selection-cancel");
  if (cancel) cancel.disabled = !dragging && !startCell;
  updateTouchPreview();
}

function focusPuzzleCell(row, col) {
  if (!validPuzzleCell({ row: row, col: col })) return;
  state.puzzleFocus = { row: row, col: col };
  document.querySelectorAll(".puzzle-cell").forEach(function (cell) {
    cell.tabIndex = Number(cell.dataset.row) === row && Number(cell.dataset.col) === col ? 0 : -1;
  });
  const cell = document.querySelector('.puzzle-cell[data-row="' + row + '"][data-col="' + col + '"]');
  if (cell) cell.focus({ preventScroll: true });
}

function cancelCrosswordSelection(silent) {
  releaseSelectionPointer();
  state.selection = null;
  state.touchCrosswordStart = null;
  state.keyboardSelecting = false;
  state.selectionMoved = false;
  if (!silent) {
    state.lastMessage = "Seleção cancelada. Escolha a primeira letra de uma palavra.";
    state.lastMessageClass = "hint";
    updateCrosswordFeedback();
  }
  renderSelection();
}

function handlePuzzleKey(event, row, col) {
  if (state.page !== "crossword") return;
  const keys = ["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight", "Home", "End", "Enter", " ", "Escape"];
  if (!keys.includes(event.key)) return;
  event.preventDefault();
  event.stopPropagation();
  if (state.speaking) return;
  if (event.repeat && (event.key === "Enter" || event.key === " ")) return;
  if (event.key === "Escape") return cancelCrosswordSelection();
  if (event.key === "Enter" || event.key === " ") {
    state.selection = null;
    state.keyboardSelecting = false;
    handleCrosswordCellTap(row, col);
    return;
  }
  let nextRow = row;
  let nextCol = col;
  if (event.key === "ArrowUp") nextRow = Math.max(0, row - 1);
  if (event.key === "ArrowDown") nextRow = Math.min(GRID_SIZE - 1, row + 1);
  if (event.key === "ArrowLeft") nextCol = Math.max(0, col - 1);
  if (event.key === "ArrowRight") nextCol = Math.min(GRID_SIZE - 1, col + 1);
  if (event.key === "Home") { nextCol = 0; if (event.ctrlKey) nextRow = 0; }
  if (event.key === "End") { nextCol = GRID_SIZE - 1; if (event.ctrlKey) nextRow = GRID_SIZE - 1; }
  focusPuzzleCell(nextRow, nextCol);
  if (state.touchCrosswordStart) {
    state.keyboardSelecting = true;
    state.selection = { start: state.touchCrosswordStart, current: { row: nextRow, col: nextCol }, cells: [] };
    moveSelection(nextRow, nextCol);
  }
}

function crosswordCellClick(event, row, col) {
  // Native keyboard and assistive-technology activation have no pointer detail.
  if (event.detail !== 0 || state.speaking || state.page !== "crossword") return;
  state.selection = null;
  state.keyboardSelecting = false;
  focusPuzzleCell(row, col);
  handleCrosswordCellTap(row, col);
}

function startSelection(event, row, col) {
  if (state.page !== "crossword" || state.speaking || event.isPrimary === false || (event.button != null && event.button !== 0) || !validPuzzleCell({ row: row, col: col })) return;
  if (state.selectionPointerId !== null) return;
  event.preventDefault();
  state.keyboardSelecting = false;
  focusPuzzleCell(row, col);
  state.selectionPointerId = event.pointerId == null ? null : event.pointerId;
  state.selectionPointerTarget = event.currentTarget || null;
  state.selectionMoved = false;
  state.selection = { start: { row: row, col: col }, current: { row: row, col: col }, cells: [{ row: row, col: col }] };
  if (event.currentTarget && state.selectionPointerId !== null && event.currentTarget.setPointerCapture) {
    event.currentTarget.setPointerCapture(state.selectionPointerId);
  }
  state.lastMessage = "";
  state.lastMessageClass = "";
  renderSelection();
}

function moveSelection(row, col) {
  if (!state.selection || !validPuzzleCell({ row: row, col: col })) return;
  state.selection.current = { row: row, col: col };
  state.selection.cells = lineCells(state.selection.start, state.selection.current);
  if (!state.selection.cells.length) state.selection.cells = [state.selection.start];
  if (state.selection.cells.length > 1) {
    state.selectionMoved = true;
  }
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

function handleCrosswordCellTap(row, col) {
  if (state.page !== "crossword" || !moduleAccess().crossword || !validPuzzleCell({ row: row, col: col })) return;
  const letter = (state.puzzle && state.puzzle.grid[row] && state.puzzle.grid[row][col]) || "";
  if (!state.touchCrosswordStart) {
    state.touchCrosswordStart = { row: row, col: col };
    state.lastMessage = "Letra " + letter + " selecionada. Toque na última letra da palavra.";
    state.lastMessageClass = "hint";
    triggerHaptic("tap");
    playSound("select");
    renderSelection();
    updateCrosswordFeedback();
    return;
  }

  const start = state.touchCrosswordStart;
  if (start.row === row && start.col === col) {
    state.touchCrosswordStart = null;
    state.lastMessage = "Seleção cancelada. Toque na primeira letra de uma palavra.";
    state.lastMessageClass = "hint";
    triggerHaptic("tap");
    playSound("select");
    renderSelection();
    updateCrosswordFeedback();
    return;
  }

  const cells = lineCells(start, { row: row, col: col });
  if (!cells.length) {
    state.touchCrosswordStart = { row: row, col: col };
    state.lastMessage = "Novo início: letra " + letter + ". Toque na última letra em linha reta.";
    state.lastMessageClass = "hint";
    triggerHaptic("tap");
    playSound("select");
    renderSelection();
    updateCrosswordFeedback();
    return;
  }

  state.touchCrosswordStart = null;
  renderSelection();
  evaluateCrosswordSelection(cells);
}

function evaluateCrosswordSelection(cells) {
  if (state.page !== "crossword" || !moduleAccess().crossword) return;
  if (!cells || cells.length < 2) {
    state.lastMessage = "Seleção incompleta. Toque ou deslize por pelo menos duas letras.";
    state.lastMessageClass = "incomplete";
    updateCrosswordFeedback();
    speakOnce(state.lastMessage, "crossword-incomplete-" + state.activeCategory + "-" + state.moduleIndex + "-" + state.round);
    return;
  }
  const module = currentModule();
  const match = module.words.find(function (word) { return puzzlePathMatches(cells, word); });
  if (match && !state.foundWords.includes(match)) {
    state.foundWords.push(match);
    state.foundPaths[match] = cells.map(function (cell) { return { row: cell.row, col: cell.col }; });
    saveModuleProgress();
    state.crosswordHintWord = "";
    const wordLabel = crosswordLabels[match] || match.toLowerCase();
    const allWordsFound = state.foundWords.length === module.words.length;
    const foundText = allWordsFound ? "Muito bem! Você encontrou " + wordLabel + ". Todas as palavras foram encontradas. Clique em " + (hasCanvasGame() ? "Abrir jogo." : "Concluir módulo.") : "Muito bem! Você encontrou " + wordLabel + ".";
    state.lastMessage = allWordsFound ? "Muito bem! Todas as palavras foram encontradas." : "Muito bem! Palavra encontrada: " + wordLabel + ".";
    state.lastMessageClass = "success";
    playSound("reward");
    triggerHaptic("success");
    const selectionVersion = navigationVersion;
    window.setTimeout(function () {
      if (selectionVersion !== navigationVersion || state.page !== "crossword") return;
      go("crossword", { skipNarration: true });
      speakOnce(foundText, "crossword-found-" + state.activeCategory + "-" + state.moduleIndex + "-" + state.round + "-" + match);
    }, state.reduceMotion ? 0 : 240);
  } else if (match) {
    state.lastMessage = "Você já encontrou " + match + ". Procure outra palavra da lista.";
    state.lastMessageClass = "hint";
    updateCrosswordFeedback();
  } else {
    state.lastMessage = "Ainda não. Tente outra linha, coluna ou diagonal.";
    state.lastMessageClass = "incorrect";
    playSound("select");
    triggerHaptic("error");
    updateCrosswordFeedback();
    speakOnce(state.lastMessage, "crossword-wrong-" + state.activeCategory + "-" + state.moduleIndex + "-" + state.round);
  }
}

function finishSelection(event) {
  if (!state.selection || state.keyboardSelecting) return;
  if (event && state.selectionPointerId !== null && event.pointerId !== state.selectionPointerId) return;
  if (event) event.preventDefault();
  const cells = state.selection.cells || [];
  const start = state.selection.start;
  const wasDrag = state.selectionMoved || cells.length >= 2;
  releaseSelectionPointer();
  state.selection = null;
  renderSelection();

  if (!wasDrag) {
    handleCrosswordCellTap(start.row, start.col);
    return;
  }
  state.touchCrosswordStart = null;
  renderSelection();
  evaluateCrosswordSelection(cells);
}

function updateCrosswordFeedback() {
  const feedback = document.getElementById("crosswordFeedback");
  if (feedback) {
    let cwIcon = "";
    if (state.lastMessageClass === "success") cwIcon = sym("thumb_up", "feedback-icon");
    else if (state.lastMessageClass === "hint") cwIcon = sym("lightbulb", "feedback-icon");
    else if (state.lastMessageClass === "incorrect" || state.lastMessageClass === "incomplete") cwIcon = sym("replay", "feedback-icon");
    feedback.innerHTML = cwIcon + "<span>" + esc(state.lastMessage) + "</span>";
    feedback.className = "feedback " + state.lastMessageClass;
  }
}

function crosswordHint(word) {
  if (state.page !== "crossword" || !moduleAccess().crossword || state.speaking) return;
  cancelCrosswordSelection(true);
  const module = currentModule();
  const nextWord = module.words.includes(word) && !state.foundWords.includes(word) ? word : module.words.find(function (word) { return !state.foundWords.includes(word); });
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
    chip.classList.toggle("hinted", Boolean(word && chip.dataset.word === word));
  });
  updateCrosswordFeedback();
}

function newRound() {
  if (state.page !== "crossword" || !moduleAccess().crossword || state.speaking) return;
  releaseSelectionPointer();
  state.round += 1;
  state.foundWords = [];
  state.foundPaths = {};
  state.puzzleFocus = { row: 0, col: 0 };
  state.keyboardSelecting = false;
  state.puzzle = null;
  state.crosswordHintWord = "";
  state.selection = null;
  state.touchCrosswordStart = null;
  state.selectionPointerId = null;
  state.selectionPointerTarget = null;
  state.crosswordStartedAt = Date.now();
  state.lastMessage = "Nova rodada pronta. As palavras mudaram de lugar.";
  state.lastMessageClass = "hint";
  go("crossword", { skipNarration: true });
  speakOnce("Nova rodada pronta. As palavras mudaram de lugar.", "crossword-new-round-" + state.activeCategory + "-" + state.moduleIndex + "-" + state.round);
}

function finishModule() {
  if (!["crossword", "game"].includes(state.page) || !moduleAccess().crossword) return;
  if (!state.completed[moduleProgressKey()] && !currentModule().words.every(function (word) { return state.foundWords.includes(word); })) return;
  if (hasCanvasGame() && state.page === "crossword") {
    state.finalTime = formatTime(elapsedTime());
    go("game");
    return;
  }
  if (state.page === "game" && (!hasCanvasGame() || canvasGameProgress[moduleProgressKey()]?.content !== canvasContentVersion() || !canvasGameProgress[moduleProgressKey()]?.done)) return;
  state.completed[state.activeCategory + "-" + state.moduleIndex] = true;
  saveProgress();
  if (state.page === "crossword") state.finalTime = formatTime(elapsedTime());
  stopTimer();
  go("complete");
}

let canvasGameInstance = null;
let canvasGameVisit = 0;
let canvasGameKey = null;
let canvasGameContent = null;
let canvasGamePending = false;
let canvasGamesCreated = 0;
let canvasGamesDestroyed = 0;
let canvasLastDisposed = null;
let canvasLastCompleted = null;
let canvasLoadFailures = 0;
let canvasLoadError = "";

function saveCanvasGames() {
  try { localStorage.setItem("byte-canvas-games-v1", JSON.stringify(canvasGameProgress)); }
  catch (_) { /* The current attempt remains available in this session. */ }
}

function persistCanvasSnapshot(key, snapshot) {
  const previous = canvasGameProgress[key];
  canvasGameProgress[key] = { version: 1, content: canvasGameContent, done: Boolean(previous?.content === canvasGameContent && previous.done), snapshot: snapshot };
  saveCanvasGames();
}

function disposeCanvasGame() {
  canvasGameVisit++;
  canvasGamePending = false;
  if (canvasGameInstance) {
    persistCanvasSnapshot(canvasGameKey, canvasGameInstance.getSnapshot());
    canvasGameInstance.destroy();
    canvasLastDisposed = canvasGameInstance.getSnapshot();
    canvasGamesDestroyed++;
    canvasGameInstance = null;
  }
  canvasGameKey = null;
  canvasGameContent = null;
}

function canvasGameScreen() {
  const module = currentModule();
  const windows = state.activeCategory === "windows";
  const word = state.activeCategory === "word";
  const excel = state.activeCategory === "excel";
  return layout(
    '<section class="canvas-game-screen" data-game-kind="' + (windows ? 'windows' : word ? 'word' : excel ? 'excel' : 'proof') + '" aria-labelledby="canvas-game-title">' +
      '<header class="canvas-game-header"><button id="canvas-game-exit" class="back-link" ' + action("go", ["modules"]) + '>' + sym("arrow_back") + ' Sair do jogo</button><h1 id="canvas-game-title">Jogo · ' + esc(module.topic.name) + '</h1><span id="canvas-game-phase">Preparação</span></header>' +
      '<div class="canvas-game-workspace"><aside class="canvas-game-guide">' +
        '<img class="canvas-game-byte" src="assets/images/characters/byte-mascot.webp" alt="Byte, seu companheiro de aprendizagem" width="112" height="112">' +
        '<p id="canvas-game-instruction">' + (windows ? 'Recolha três pistas do tema e confirme no checkpoint.' : word ? 'Recolha as ferramentas para criar o documento-alvo.' : excel ? 'Caminhe pelas células e resolva o objetivo da planilha.' : 'Leve o quadrado até o alvo e pressione Enter para confirmar.') + '</p>' +
        '<p id="canvas-game-help" class="canvas-game-help">Setas ou WASD movem. Espaço ' + (windows ? 'pula' : word ? 'coleta' : excel ? 'aplica' : 'age') + '. Enter confirma. P ou Esc pausa.</p>' +
        '<button id="canvas-game-listen" class="secondary-button" ' + action("listenCanvasGame", []) + '>' + sym("hearing") + ' Ouvir</button>' +
      '</aside><div class="canvas-game-play">' +
        '<canvas id="byte-game-canvas" width="640" height="320" tabindex="0" role="img" aria-label="Área de prática: um quadrado deve alcançar o alvo" aria-describedby="canvas-game-instruction canvas-game-status">Use as setas ou os botões para levar o quadrado ao alvo.</canvas>' +
        '<p id="canvas-game-status" role="status" aria-live="polite" aria-atomic="true">Preparando o jogo…</p>' +
        '<div id="canvas-game-controls" class="canvas-game-inputs" role="group" aria-label="Controles do jogo">' +
          [['left', 'Esquerda'], ['right', 'Direita'], ['up', 'Cima'], ['down', 'Baixo'], ['action', 'Ação'], ['confirm', 'Confirmar']].map(function (input) {
            const label = input[0] === 'action' ? windows ? 'Pular' : word ? 'Coletar' : excel ? 'Aplicar' : input[1] : input[1];
            return '<button type="button" class="secondary-button" data-game-input="' + input[0] + '" aria-label="' + label + '" disabled>' + label + '</button>';
          }).join('') +
        '</div><div id="canvas-game-question" class="canvas-game-question" role="group" aria-labelledby="canvas-game-question-prompt" hidden><h2 id="canvas-game-question-prompt" class="sr-only"></h2><div class="canvas-game-answers"></div></div><div class="canvas-game-actions">' +
          '<button id="canvas-game-start" class="primary" disabled ' + action("startCanvasGame", []) + '>Iniciar jogo</button>' +
          '<button id="canvas-game-pause" class="secondary-button" disabled ' + action("pauseCanvasGame", []) + '>Pausar</button>' +
          '<button id="canvas-game-undo" class="secondary-button" hidden disabled ' + action("undoCanvasGame", []) + '>Desfazer</button>' +
          '<button id="canvas-game-skip" class="tertiary" hidden ' + action("skipCanvasGame", []) + '>Pular esta fase</button>' +
        '</div></div></div>' +
    '</section>'
  );
}

function updateCanvasControls(snapshot) {
  if (state.page !== "game") return;
  const start = document.getElementById("canvas-game-start");
  if (!start) return;
  const status = snapshot?.status;
  const running = status === "running";
  const interaction = snapshot?.interaction;
  const asking = interaction?.kind === "question";
  start.hidden = running;
  start.disabled = canvasGamePending || (!canvasGameInstance && !canvasLoadError);
  start.textContent = canvasLoadError ? "Tentar novamente" : status === "paused" ? "Retomar jogo" : "Iniciar jogo";
  const pause = document.getElementById("canvas-game-pause");
  pause.disabled = !running;
  pause.setAttribute("aria-pressed", String(status === "paused"));
  const undo = document.getElementById("canvas-game-undo");
  undo.hidden = state.activeCategory !== "excel";
  undo.disabled = !running || !snapshot?.extra?.canUndo;
  document.getElementById("canvas-game-skip").hidden = !(snapshot?.canSkip || (!canvasGameInstance && canvasLoadFailures >= 3));
  document.querySelectorAll("[data-game-input]").forEach(function (button) {
    button.disabled = !running;
    button.hidden = state.activeCategory === "word" && ["up", "down"].includes(button.dataset.gameInput);
    button.classList.toggle("primary", running && button.dataset.gameInput === "confirm");
    button.classList.toggle("secondary-button", !(running && button.dataset.gameInput === "confirm"));
  });
  document.getElementById("canvas-game-controls").hidden = asking;
  const question = document.getElementById("canvas-game-question");
  const wasAsking = !question.hidden;
  question.hidden = !asking;
  if (asking) {
    const stamp = JSON.stringify([snapshot.phaseId, interaction.prompt, interaction.options]);
    const changed = question.dataset.stamp !== stamp;
    const changedSelection = question.dataset.selected !== String(interaction.selected);
    if (changed) {
      question.dataset.stamp = stamp;
      document.getElementById("canvas-game-question-prompt").textContent = interaction.prompt;
      question.querySelector(".canvas-game-answers").innerHTML = interaction.options.map(function (option, index) {
        return '<button type="button" data-game-answer="' + index + '" ' + action("answerCanvasGame", [index]) + '>' + String.fromCharCode(65 + index) + ' · ' + esc(option) + '</button>';
      }).join("");
    }
    question.dataset.selected = String(interaction.selected);
    question.querySelectorAll("[data-game-answer]").forEach(function (button, index) {
      button.disabled = !running;
      button.tabIndex = index === interaction.selected ? 0 : -1;
      button.setAttribute("aria-pressed", String(index === interaction.selected));
      button.className = running && index === interaction.selected ? "primary" : "secondary-button";
    });
    if (running && (changed || changedSelection)) question.querySelector('[data-game-answer="' + interaction.selected + '"]').focus({ preventScroll: true });
  } else if (wasAsking && running) document.getElementById("byte-game-canvas").focus({ preventScroll: true });
  if (snapshot) {
    document.getElementById("canvas-game-phase").textContent = snapshot.phaseTitle || "Preparação";
    document.getElementById("canvas-game-instruction").textContent = asking ? interaction.prompt : snapshot.instruction;
    document.getElementById("byte-game-canvas").setAttribute("aria-label", "Jogo de " + currentModule().topic.name + ". " + (asking ? interaction.prompt : snapshot.instruction));
    if (state.activeCategory === "word" && snapshot.extra) {
      document.getElementById("canvas-game-help").innerHTML = '<span>Alvo: ' + esc(snapshot.extra.targetSummary) + '.</span> <span>Agora: ' + esc(snapshot.extra.documentSummary) + '.</span>';
      document.getElementById("byte-game-canvas").setAttribute("aria-label", "Jogo de " + currentModule().topic.name + ". " + snapshot.instruction + " Alvo: " + snapshot.extra.targetSummary + ". Agora: " + snapshot.extra.documentSummary + ".");
    }
    if (state.activeCategory === "excel" && snapshot.extra) {
      document.getElementById("canvas-game-help").innerHTML = '<span>Alvo: ' + esc(snapshot.extra.targetSummary) + '.</span> <span>Agora: ' + esc(snapshot.extra.gridSummary) + '.</span>';
      document.getElementById("byte-game-canvas").setAttribute("aria-label", "Planilha de " + currentModule().topic.name + ". " + snapshot.instruction + " Alvo: " + snapshot.extra.targetSummary + ". Agora: " + snapshot.extra.gridSummary + ". Desfazer ou Z volta um passo.");
    }
  }
}

async function mountCanvasGame() {
  if (canvasGamePending || canvasGameInstance || state.page !== "game") return;
  const visit = ++canvasGameVisit;
  const key = moduleProgressKey();
  const module = currentModule();
  const windows = state.activeCategory === "windows";
  const word = state.activeCategory === "word";
  const excel = state.activeCategory === "excel";
  const content = canvasContentVersion();
  const isCurrent = function () { return visit === canvasGameVisit && state.page === "game" && key === moduleProgressKey(); };
  canvasGamePending = true;
  canvasLoadError = "";
  updateCanvasControls(null);
  document.getElementById("canvas-game-status").textContent = "Preparando o jogo…";
  let game;
  try {
    // file:// disallows browser ES module imports; report before causing a CORS error.
    if (location.protocol === "file:") throw new Error("Abra Byte por HTTP local para usar os jogos. A instrução está no README.");
    const [engine, gameModule] = await Promise.all([import("./games/engine.js"), windows ? import("./games/windows11.js") : word ? import("./games/word365.js") : excel ? import("./games/excel365.js") : import("./games/proof.js")]);
    if (!isCurrent()) return;
    const style = getComputedStyle(document.body);
    const palette = {};
    for (const [name, token] of Object.entries({ bg: "--bg", surface: "--surface", ink: "--ink", primary: "--primary", success: "--ok-soft", border: "--line" })) palette[name] = style.getPropertyValue(token).trim();
    let lastWrite = performance.now();
    let previousUI = "";
    const saved = canvasGameProgress[key];
    game = windows ? gameModule.createWindowsGame(module, { palette: palette }) : word ? gameModule.createWordGame(module, { palette: palette }) : excel ? gameModule.createExcelGame(module, { palette: palette }) : { phases: gameModule.createProofPhases(module) };
    canvasGameKey = key;
    canvasGameContent = content;
    canvasGameInstance = engine.createEngine({
      canvas: document.getElementById("byte-game-canvas"), controls: document.getElementById("canvas-game-controls"),
      phases: game.phases, extension: game.extension, spriteUrl: game.spriteUrl,
      calm: motionIsReduced() || document.body.dataset.calm === "1", palette: palette,
      saved: saved?.version === 1 && saved.content === content && !saved.done ? saved.snapshot : null,
      isInputBlocked: function () { return state.speaking; },
      onEvent: function (message) {
        if (isCurrent()) document.getElementById("canvas-game-status").innerHTML = (String(message).startsWith("Muito bem!") ? sym("check_circle", "canvas-game-event-icon") : "") + '<span>' + esc(String(message)) + '</span>';
      },
      onProgress: function (snapshot) {
        if (!isCurrent()) return;
        const stamp = snapshot.status + ":" + snapshot.phaseIndex + ":" + snapshot.attempts + ":" + JSON.stringify([snapshot.interaction, snapshot.extra]);
        if (stamp !== previousUI) {
          previousUI = stamp;
          updateCanvasControls(snapshot);
          persistCanvasSnapshot(key, snapshot);
          lastWrite = performance.now();
        } else if (performance.now() - lastWrite >= 1000) {
          persistCanvasSnapshot(key, snapshot);
          lastWrite = performance.now();
        }
      },
      onComplete: function (snapshot) {
        if (!isCurrent()) return;
        canvasLastCompleted = snapshot;
        canvasGameProgress[key] = { version: 1, content: content, done: true, snapshot: snapshot };
        saveCanvasGames();
        finishModule();
      }
    });
    canvasGamesCreated++;
    const instance = canvasGameInstance;
    await Promise.all([instance.ready, game.ready]);
    if (!isCurrent() || instance !== canvasGameInstance) return;
    canvasGamePending = false;
    updateCanvasControls(instance.getSnapshot());
    document.getElementById("canvas-game-status").textContent = "Tudo pronto. Inicie quando quiser.";
  } catch (error) {
    if (!isCurrent()) return;
    if (canvasGameInstance) {
      canvasGameInstance.destroy();
      canvasLastDisposed = canvasGameInstance.getSnapshot();
      canvasGamesDestroyed++;
      canvasGameInstance = null;
    } else game?.extension?.destroy();
    canvasGamePending = false;
    canvasLoadFailures++;
    canvasLoadError = String(error.message || error);
    document.getElementById("canvas-game-status").textContent = location.protocol === "file:" ? canvasLoadError : "Não foi possível preparar o jogo. Tente novamente ou saia para voltar depois.";
    updateCanvasControls(null);
  }
}

function startCanvasGame() {
  if (state.speaking || state.page !== "game") return;
  if (!canvasGameInstance) { mountCanvasGame(); return; }
  canvasGameInstance.start();
  updateCanvasControls(canvasGameInstance.getSnapshot());
  const interaction = canvasGameInstance.getSnapshot().interaction;
  const focus = interaction?.kind === "question" ? document.querySelector('[data-game-answer="' + interaction.selected + '"]') : document.getElementById("byte-game-canvas");
  focus?.focus({ preventScroll: true });
}

function answerCanvasGame(index) {
  if (state.speaking || state.page !== "game" || !Number.isInteger(index) || index < 0 || index > 3) return;
  canvasGameInstance?.interact("answer:" + index);
}

function undoCanvasGame() {
  if (state.page !== "game" || state.activeCategory !== "excel" || state.speaking) return;
  canvasGameInstance?.interact("undo");
  if (canvasGameInstance?.getSnapshot().status === "running") document.getElementById("byte-game-canvas").focus({ preventScroll: true });
}

window.addEventListener("keydown", function (event) {
  if (event.defaultPrevented || event.repeat || event.code !== "KeyZ" || state.page !== "game" || state.activeCategory !== "excel" || state.speaking || event.target?.closest?.('input, textarea, select, [contenteditable="true"]')) return;
  event.preventDefault();
  undoCanvasGame();
});

function pauseCanvasGame() {
  if (state.page === "game") canvasGameInstance?.pause();
}

function listenCanvasGame() {
  if (state.page !== "game") return;
  canvasGameInstance?.pause();
  readCurrentVoice("manual");
}

function skipCanvasGame() {
  if (state.speaking || state.page !== "game") return;
  if (canvasGameInstance) { canvasGameInstance.skip(); return; }
  if (canvasGamePending || canvasLoadFailures < 3) return;
  canvasGameProgress[moduleProgressKey()] = { version: 1, content: canvasContentVersion(), done: true, reason: "unavailable" };
  saveCanvasGames();
  finishModule();
}

window.byteGameDiagnostics = function () {
  return structuredClone({ pending: canvasGamePending, active: Boolean(canvasGameInstance), created: canvasGamesCreated,
    destroyed: canvasGamesDestroyed, snapshot: canvasGameInstance?.getSnapshot() || null,
    lastCompleted: canvasLastCompleted, lastDisposed: canvasLastDisposed });
};
window.addEventListener("pagehide", disposeCanvasGame);
window.addEventListener("pageshow", function (event) {
  if (event.persisted && state.page === "game") mountCanvasGame();
});

function complete() {
  const module = currentModule();
  const isFirstModuleUnlock = state.activeCategory === "computer" && state.moduleIndex === 0;
  let unlockCard = "";
  let actionBtn = "";

  if (isFirstModuleUnlock) {
    unlockCard = "<div class=\"unlock-card-special\"><div class=\"unlock-badge\">" + sym("explore", "unlock-icon") + " <span>MAPA DE AVENTURAS DESBLOQUEADO</span></div><h2>Você liberou todas as aventuras!</h2><p>Parabéns! Você concluiu sua primeira missão com o Byte. Agora o Mapa de Aventuras completo está disponível para você explorar no seu ritmo.</p></div>";
    actionBtn = "<button class=\"primary full hero-unlock-button\" " + action("go", ["modules"]) + ">" + sym("explore", "action-icon") + " <span>Explorar Mapa de Aventuras</span> " + sym("arrow_forward", "action-icon") + "</button>";
  } else {
    actionBtn = "<button class=\"primary full\" " + action("go", ["modules"]) + ">" + sym("arrow_back", "action-icon") + " <span>Voltar ao Mapa de Aventuras</span></button>";
  }

  const next = recommendedModule();
  if (!isFirstModuleUnlock && next && !next.done) {
    actionBtn = '<button class="primary full" ' + action("openModule", [next.category.key, next.index, true]) + '>' + forwardLabel("Próximo módulo: " + next.module.topic.name) + '</button><button class="secondary-button full" ' + action("go", ["modules"]) + '>Escolher outro módulo</button>';
  }

  const congratsSpeech = getMascotMessageForScreen("complete", false);
  const mascotCelebration = "<div class=\"completion-mascot-zone\">" +
    mascotButton("completion-mascot") +
    "<div class=\"completion-speech-bubble\" id=\"mascotBubble\">" +
      "<b>" + esc(congratsSpeech) + "</b>" +
      "<button class=\"mascot-listen-pill\" " + action("speak", [congratsSpeech]) + " aria-label=\"Ouvir parabéns do Byte\">" +
        sym("hearing", "listen-icon") + " <span>Ouvir o Byte</span>" +
      "</button>" +
    "</div>" +
  "</div>";

  return layout(
    "<section class=\"section narrow completion-section\">" +
      "<div class=\"card completion-card\">" +
        "<div class=\"complete-desktop-grid\">" +
          "<div class=\"complete-left-col\">" +
            mascotCelebration +
            "<div class=\"completion-badges-row\">" +
              sym("emoji_events", "completion-trophy") +
              "<img class=\"completion-icon\" src=\"" + module.photo + "\" alt=\"" + esc(photoAlt(module.photo)) + "\">" +
            "</div>" +
          "</div>" +
          "<div class=\"complete-right-col\">" +
            "<h1>Parabéns!</h1>" +
            "<p>Você completou <b>" + esc(module.title) + "</b>.</p>" +
            "<p class=\"completion-time\">Tempo tranquilo do caça-palavras: <strong>" + esc(state.finalTime || "00:00") + "</strong></p>" +
            unlockCard +
            actionBtn +
          "</div>" +
        "</div>" +
      "</div>" +
    "</section>"
  );
}

function settings() {
  const currentRate = normalizeVoiceRate(voicePreferences ? voicePreferences.get().rate : (state.voiceRate || 1.08));
  const voiceSettings = window.ByteVoice && window.ByteVoice.controls ? window.ByteVoice.controls.settingsHTML(voiceController.getSnapshot()) : "";

  const isSuperCalm = Boolean(state.comfortBefore || (state.reduceMotion && state.visualDensity === "low"));
  const comfortHero =
    "<div class=\"settings-comfort-hero" + (isSuperCalm ? " calm-active" : "") + "\">" +
      "<div class=\"comfort-hero-content\">" +
        "<img src=\"assets/images/icons/favorite.webp\" alt=\"Coração: conforto\" class=\"comfort-hero-icon\" onerror=\"this.onerror=null;this.src='assets/images/ui/settings.webp'\">" +
        "<div class=\"comfort-hero-text\">" +
          "<h3>Modo Super Tranquilo</h3>" +
          "<p>Configura o Byte com sons mínimos, voz pausada, movimento suave e mais espaço visual em um único clique.</p>" +
        "</div>" +
      "</div>" +
      "<button id=\"super-calm-btn\" class=\"secondary-button comfort-preset-btn" + (isSuperCalm ? " is-active" : "") + "\" " + action("applySuperCalmMode", []) + " aria-label=\"" + (isSuperCalm ? "Desativar Modo Super Tranquilo" : "Ativar Modo Super Tranquilo") + "\">" +
        sym(isSuperCalm ? "check_circle" : "volunteer_activism", "action-icon") + " <span>" + (isSuperCalm ? "Modo Tranquilo: Ativo" : "Ativar Modo Tranquilo") + "</span>" +
      "</button>" +
    "</div>";

  const soundCard =
    "<div class=\"settings-section-card settings-card-sound\">" +
      "<div class=\"settings-section-header\">" +
        "<img src=\"assets/images/icons/graphic_eq.webp\" alt=\"Ondas de som\" class=\"settings-card-icon-img\" onerror=\"this.onerror=null;this.src='assets/images/ui/volume-on.webp'\">" +
        "<div><h2>Som e Áudio Amigável</h2><p>Sons de interação, melodia calma e resposta tátil.</p></div>" +
      "</div>" +
      "<div class=\"setting-row\">" +
        "<span><b>Sons suaves</b><small>Feedback sonoro ao tocar botões. Desligados por padrão.</small></span>" +
        "<button id=\"sound-toggle\" class=\"toggle " + (state.sound ? "on" : "") + "\" role=\"switch\" aria-checked=\"" + state.sound + "\" aria-label=\"Sons suaves\" " + action("toggleSound", []) + ">" + (state.sound ? "Ligados" : "Desligados") + "</button>" +
      "</div>" +
      "<div class=\"settings-preview-row\">" +
        "<button class=\"secondary-button preview-btn\" " + action("previewSounds", []) + " aria-label=\"Testar sons de clique e vitória\">" +
          "<span class=\"sym action-icon\">hearing</span> <span>Testar sons agora</span>" +
          "<span class=\"preview-wave-bars\" aria-hidden=\"true\"><span class=\"wbar w1\"></span><span class=\"wbar w2\"></span><span class=\"wbar w3\"></span></span>" +
        "</button>" +
      "</div>" +
      "<div class=\"setting-row\">" +
        "<span><b>Música de fundo</b><small>Melodia instrumental variada e calma. Desligada por padrão.</small></span>" +
        "<button id=\"music-toggle\" class=\"toggle " + (state.music ? "on" : "") + "\" role=\"switch\" aria-checked=\"" + state.music + "\" aria-label=\"Música de fundo\" " + action("toggleMusic", []) + ">" + (state.music ? "Ligada" : "Desligada") + "</button>" +
      "</div>" +
      "<div class=\"settings-preview-row\">" +
        "<button class=\"secondary-button preview-btn\" " + action("testCalmMusic", []) + " aria-label=\"Testar melodia calma\">" +
          sym("music_note", "action-icon") + " <span>" + (state.music ? "Pausar melodia" : "Ouvir trecho da melodia") + "</span>" +
        "</button>" +
      "</div>" +
      "<div class=\"setting-row\">" +
        "<span><b>Resposta tátil</b><small>Vibração suave ao tocar nos botões (em celulares compatíveis).</small></span>" +
        "<button id=\"haptics-toggle\" class=\"toggle " + (state.haptics ? "on" : "") + "\" role=\"switch\" aria-checked=\"" + state.haptics + "\" aria-label=\"Resposta tátil\" " + action("toggleHaptics", []) + ">" + (state.haptics ? "Ligada" : "Desligada") + "</button>" +
      "</div>" +
      "<div class=\"setting-row volume-row\">" +
        "<label for=\"volume\"><b>Volume geral</b><small class=\"volume-badge\">" + Math.round(state.volume * 100) + "%</small></label>" +
        "<input id=\"volume\" type=\"range\" min=\"0\" max=\"1\" step=\"0.05\" value=\"" + state.volume + "\" oninput=\"setVolume(this.value)\" aria-label=\"Volume geral\">" +
      "</div>" +
    "</div>";

  const voiceCard =
    "<div class=\"settings-section-card settings-card-voice\">" +
      "<div class=\"settings-section-header\">" +
        mascotGraphic("settings-card-icon-img") +
        "<div><h2>Voz e Leitura do Byte</h2><p>Escolha o ritmo da fala do Byte e teste em tempo real.</p></div>" +
      "</div>" +
      "<div class=\"voice-speed-block\">" +
        "<span class=\"setting-sublabel\"><b>Ritmo da Fala do Mascote</b>:</span>" +
        "<div class=\"voice-speed-grid\" role=\"group\" aria-label=\"Velocidade da fala\">" +
          "<button type=\"button\" class=\"voice-speed-card" + (currentRate <= 0.9 ? " active" : "") + "\" " + action("setVoiceRateDirect", [0.85]) + " aria-label=\"Ritmo Tartaruga: Calmo e Pausado\">" +
            "<img src=\"assets/images/icons/spa.webp\" alt=\"Tartaruga: ritmo mais lento\" class=\"speed-card-img\">" +
            "<strong>Tartaruga</strong>" +
            "<small>Calmo · 0.85×</small>" +
          "</button>" +
          "<button type=\"button\" class=\"voice-speed-card" + (currentRate > 0.9 && currentRate <= 1.15 ? " active" : "") + "\" " + action("setVoiceRateDirect", [1.08]) + " aria-label=\"Ritmo Byte: Padrão Confortável\">" +
            mascotGraphic("speed-card-img") +
            "<strong>Byte Amigo</strong>" +
            "<small>Padrão · 1.08×</small>" +
          "</button>" +
          "<button type=\"button\" class=\"voice-speed-card" + (currentRate > 1.15 ? " active" : "") + "\" " + action("setVoiceRateDirect", [1.3]) + " aria-label=\"Ritmo Coelho: Ágil e Animado\">" +
            "<img src=\"assets/images/icons/cruelty_free.webp\" alt=\"Coelho: ritmo mais rápido\" class=\"speed-card-img\">" +
            "<strong>Coelho</strong>" +
            "<small>Ágil · 1.30×</small>" +
          "</button>" +
        "</div>" +
      "</div>" +
      "<div class=\"voice-live-test-box\">" +
        "<button type=\"button\" class=\"secondary-button test-mascot-voice-btn\" " + action("testMascotVoice", []) + " aria-label=\"Testar voz do Byte\">" +
          sym("record_voice_over", "action-icon") + " <span>Ouvir o Byte falar agora</span>" +
        "</button>" +
      "</div>" +
      voiceSettings +
    "</div>";

  const visualCard =
    "<div class=\"settings-section-card settings-card-visual\">" +
      "<div class=\"settings-section-header\">" +
        "<img src=\"assets/images/icons/favorite.webp\" alt=\"Coração: conforto\" class=\"settings-card-icon-img\" onerror=\"this.onerror=null;this.src='assets/images/ui/settings.webp'\">" +
        "<div><h2>Visual e Conforto Sensorial</h2><p>Ajuste movimento, espaço e tempo para evitar sobrecarga.</p></div>" +
      "</div>" +
      "<div class=\"setting-row\">" +
        "<span><b>Movimento</b><small>Transições calmas e sem efeitos rápidos ou saltos bruscos.</small></span>" +
        "<button id=\"motion-toggle\" class=\"toggle " + (state.reduceMotion ? "on" : "") + "\" role=\"switch\" aria-checked=\"" + state.reduceMotion + "\" aria-label=\"Movimento\" " + action("toggleMotion", []) + ">" + (state.reduceMotion ? "Mais calmo" : "Normal") + "</button>" +
      "</div>" +
      "<div class=\"setting-row\">" +
        "<span><b>Espaço visual</b><small>Mais espaço ajuda a separar os botões e evita toques acidentais.</small></span>" +
        "<button id=\"density-toggle\" class=\"toggle " + (state.visualDensity === "low" ? "on" : "") + "\" role=\"switch\" aria-checked=\"" + (state.visualDensity === "low") + "\" aria-label=\"Espaço visual\" " + action("toggleDensity", []) + ">" + (state.visualDensity === "low" ? "Mais espaço" : "Padrão") + "</button>" +
      "</div>" +
      "<div class=\"setting-row\">" +
        "<span><b>Tempo de resposta</b><small>Sem pressão: nunca existe contagem regressiva no Byte.</small></span>" +
        "<button id=\"response-toggle\" class=\"toggle on\" role=\"switch\" aria-checked=\"true\" aria-label=\"Tempo de resposta\" " + action("toggleResponse", []) + ">" + (state.responseTime === "calm" ? "Pausa maior" : "Pausa curta") + "</button>" +
      "</div>" +
      "<div class=\"setting-row\">" +
        "<span><b>Deslizar lições</b><small>Permite mudar de etapa arrastando o dedo na tela.</small></span>" +
        "<button id=\"lesson-swipe-toggle\" class=\"toggle " + (state.lessonSwipe ? "on" : "") + "\" role=\"switch\" aria-checked=\"" + state.lessonSwipe + "\" aria-label=\"Deslizar lições\" " + action("toggleLessonSwipe", []) + ">" + (state.lessonSwipe ? "Ligado" : "Desligado") + "</button>" +
      "</div>" +
    "</div>";

  const actionsBlock =
    "<div class=\"settings-actions\">" +
      "<button class=\"secondary-button\" " + action("go", ["profile"]) + ">" + sym("volunteer_activism", "action-icon") + " <span>Trocar perfil de apoio</span></button>" +
      "<button class=\"secondary-button\" " + action("go", ["tutorial"]) + ">" + sym("touch_app", "action-icon") + " <span>Rever tutorial inicial</span></button>" +
      "<button class=\"primary full\" " + action("go", ["home"]) + ">" + sym("check_circle", "action-icon") + " <span>Pronto</span></button>" +
    "</div>";

  const mascotSpeech = getMascotMessageForScreen("settings", false);
  const mascotHeader = "<div class=\"settings-mascot-zone\">" +
    mascotButton("settings-mascot") +
    "<div class=\"settings-speech-bubble\" id=\"mascotBubble\">" +
      "<b>" + esc(mascotSpeech) + "</b>" +
      "<button class=\"mascot-listen-pill\" " + action("speak", [mascotSpeech]) + " aria-label=\"Ouvir dica do Byte\">" +
        sym("hearing", "listen-icon") + " <span>Ouvir o Byte</span>" +
      "</button>" +
    "</div>" +
  "</div>";

  const settingPanels = { visual: comfortHero + visualCard, sound: soundCard, voice: voiceCard };
  if (!settingPanels[state.settingsPanel]) state.settingsPanel = "visual";
  const settingsTabs = "<div class=\"settings-tabs\" role=\"tablist\" aria-label=\"Grupos de ajustes\">" +
    [{ key: "visual", icon: "visibility", label: "Visual e conforto" }, { key: "sound", icon: "music_note", label: "Som e vibração" }, { key: "voice", icon: "record_voice_over", label: "Voz e leitura" }].map(function (tab) {
      const selected = state.settingsPanel === tab.key;
      return "<button id=\"settings-tab-" + tab.key + "\" class=\"settings-tab" + (selected ? " selected" : "") + "\" role=\"tab\" aria-controls=\"settings-panel\" aria-selected=\"" + selected + "\" " + action("setSettingsPanel", [tab.key]) + ">" + sym(tab.icon) + "<span>" + tab.label + "</span></button>";
    }).join("") + "</div>";
  const desktopCards = settingsTabs + "<div id=\"settings-panel\" class=\"settings-panel\" role=\"tabpanel\" aria-labelledby=\"settings-tab-" + state.settingsPanel + "\">" + settingPanels[state.settingsPanel] + "</div>";

  return layout(
    "<section class=\"section narrow settings-section\">" +
      "<div class=\"settings-page-header\">" +
        "<div class=\"settings-header-copy\">" +
          "<h1>Configurações</h1>" +
          "<p>Ajuste a experiência para você. <a href=\"assets/images/photos/credits.html\" target=\"_blank\" rel=\"noopener\">Créditos das imagens</a></p>" +
        "</div>" +
        mascotHeader +
      "</div>" +
      desktopCards + actionsBlock +
    "</section>"
  );
}
function setSettingsPanel(panel) {
  if (!["visual", "sound", "voice"].includes(panel)) return;
  state.settingsPanel = panel;
  go("settings", { preserveScroll: true, skipNarration: true });
}

function toggleSound() {
  state.sound = !state.sound;
  saveSettings();
  go("settings", { preserveScroll: true });
}

function toggleMusic() {
  state.music = !state.music;
  saveSettings();
  if (state.music) startBackgroundMusic();
  else stopBackgroundMusic();
  go("settings", { skipNarration: true, preserveScroll: true });
}

function toggleHaptics() {
  state.haptics = !state.haptics;
  saveSettings();
  go("settings", { preserveScroll: true });
}

function toggleLessonSwipe() {
  state.lessonSwipe = !state.lessonSwipe;
  saveSettings();
  go("settings", { preserveScroll: true });
}

function setVolume(value) {
  state.volume = Number(value);
  saveSettings();
  updateMusicVolume();
  const input = document.querySelector("#volume");
  const small = input && input.parentElement.querySelector("small");
  if (small) small.textContent = Math.round(state.volume * 100) + "%";
}

function previewSounds() {
  const prevSound = state.sound;
  state.sound = true;
  _synthSelect(Math.max(0.15, state.volume));
  setTimeout(function () {
    _synthReward(Math.max(0.15, state.volume));
    state.sound = prevSound;
  }, 400);
}

function testCalmMusic() {
  if (state.music) {
    stopBackgroundMusic();
    state.music = false;
    saveSettings();
    go("settings", { skipNarration: true, preserveScroll: true });
    return;
  }
  startBackgroundMusic();
  state.music = true;
  saveSettings();
  go("settings", { skipNarration: true, preserveScroll: true });
  setTimeout(function () {
    if (state.page === "settings" && state.music) {
      stopBackgroundMusic();
      state.music = false;
      saveSettings();
      go("settings", { skipNarration: true, preserveScroll: true });
    }
  }, 6000);
}

function applySuperCalmMode() {
  if (state.comfortBefore || (state.reduceMotion && state.visualDensity === "low")) {
    toggleComfort();
    go("settings", { skipNarration: true, preserveScroll: true });
    speakMascot("Modo normal restaurado com carinho.");
    return;
  }
  state.comfortBefore = {
    reduceMotion: state.reduceMotion,
    visualDensity: state.visualDensity,
    sound: state.sound,
    music: state.music,
    haptics: state.haptics,
    voiceMode: (typeof voicePreferences !== "undefined" && voicePreferences) ? voicePreferences.get().mode : state.voiceMode
  };
  state.sound = false;
  state.music = false;
  state.volume = 0.25;
  state.reduceMotion = true;
  state.visualDensity = "low";
  state.responseTime = "calm";
  state.haptics = false;
  if (typeof voicePreferences !== "undefined" && voicePreferences && typeof voicePreferences.set === "function") {
    voicePreferences.set({ rate: 0.85, mode: "manual", volume: 0.75 });
  }
  if (window.voiceController) {
    voiceController.configure({ rate: 0.85, mode: "manual", volume: 0.75 });
  }
  state.voiceMode = "manual";
  state.narration = true;
  state.voiceRate = 0.85;
  saveSettings();
  updateMusicVolume();
  playSound("reward");
  go("settings", { skipNarration: true, preserveScroll: true });
  speakMascot("Modo super tranquilo ativado com carinho! Tudo ajustado no seu ritmo calmo.");
}

function setVoiceRateDirect(rate) {
  const r = Number(rate);
  if (typeof voicePreferences !== "undefined" && voicePreferences && typeof voicePreferences.set === "function") {
    voicePreferences.set({ rate: r });
  }
  if (window.voiceController) {
    voiceController.configure({ rate: r });
  }
  state.voiceRate = r;
  saveSettings();
  playSound("select");
  go("settings", { skipNarration: true, preserveScroll: true });
  const label = r <= 0.9 ? "calmo como uma tartaruga" : r <= 1.15 ? "padrão do Byte" : "ágil como um coelho";
  speakMascot("Velocidade ajustada: ritmo " + label + ".");
}

function testMascotVoice() {
  speakMascot("Olá, amigo! Eu sou o Byte e estou muito feliz de aprender com você no seu próprio ritmo!");
}

function toggleNarration() {
  const nextMode = voicePreferences.get().mode === "off" ? "manual" : "off";
  voiceController.configure({ mode: nextMode });
  state.voiceMode = nextMode;
  state.narration = nextMode !== "off";
  cancelSpeech("voice-mode");
  saveSettings();
  go(state.page, { skipNarration: true, preserveScroll: true });
  if (state.narration) readVoiceContent("manual", "Voz ligada no modo manual. Toque em Ouvir quando quiser escutar.", "voice-mode-enabled", { force: true });
}

function changeVoiceRate(direction) {
  const currentIndex = voiceRates.indexOf(normalizeVoiceRate(voicePreferences.get().rate));
  const nextIndex = Math.max(0, Math.min(voiceRates.length - 1, currentIndex + Number(direction)));
  if (nextIndex === currentIndex) return;
  voiceController.configure({ rate: voiceRates[nextIndex] });
  state.voiceRate = voiceRates[nextIndex];
  saveSettings();
  cancelSpeech("voice-rate");
  go("settings", { skipNarration: true, preserveScroll: true });
  readVoiceContent("manual", "Velocidade da voz: " + voiceRateLabel(state.voiceRate) + ".", "voice-rate-" + state.voiceRate, { force: true });
}

function toggleMotion() {
  state.reduceMotion = !state.reduceMotion;
  saveSettings();
  go("settings", { preserveScroll: true });
}

function toggleDensity() {
  state.visualDensity = state.visualDensity === "low" ? "normal" : "low";
  saveSettings();
  go("settings", { preserveScroll: true });
}

function toggleResponse() {
  state.responseTime = state.responseTime === "calm" ? "short" : "calm";
  saveSettings();
  go("settings", { preserveScroll: true });
}

function progressCategoryPanel() {
  const active = categories.find(function (category) { return category.key === state.progressCategory; }) || categories[0];
  state.progressCategory = active.key;
  const pageSize = 6;
  const pageCount = Math.max(1, Math.ceil(active.modules.length / pageSize));
  state.progressPage = Math.max(0, Math.min(pageCount - 1, state.progressPage || 0));
  const start = state.progressPage * pageSize;
  const items = active.modules.map(function (module, index) { return { module: module, index: index }; }).slice(start, start + pageSize);
  const completedCount = active.modules.filter(function (_, index) { return state.completed[active.key + "-" + index]; }).length;
  const percent = Math.round(completedCount / active.modules.length * 100);
  const tabs = "<div class=\"progress-category-tabs\" role=\"group\" aria-label=\"Áreas do progresso\">" + categories.map(function (category) {
    const selected = category.key === active.key;
    return "<button aria-pressed=\"" + selected + "\" class=\"progress-category-tab" + (selected ? " selected" : "") + "\" " + action("setProgressCategory", [category.key]) + ">" + (category.logo ? "<img src=\"" + category.logo + "\" alt=\"" + esc(category.label) + "\">" : sym("category")) + "<span>" + esc(category.label) + "<small>" + category.modules.filter(function (_, index) { return state.completed[category.key + "-" + index]; }).length + "/" + category.modules.length + "</small></span></button>";
  }).join("") + "</div>";
  const cards = "<div class=\"progress-page-grid\" role=\"group\" aria-label=\"Fases da área selecionada\">" + items.map(function (entry) {
    return moduleCard(moduleOverview(active, entry.index), true);
  }).join("") + "</div>";
  return "<section class=\"progress-category-panel card\">" + tabs +
    "<div class=\"progress-category-summary\"><h2>" + esc(active.label) + "</h2><span>" + completedCount + " de " + active.modules.length + " concluídos</span></div>" + cards +
    "<div class=\"desktop-pager progress-pager\" role=\"group\" aria-label=\"Páginas do progresso\"><button class=\"secondary-button\" " + action("setProgressPage", [state.progressPage - 1]) + (state.progressPage === 0 ? " disabled" : "") + ">" + sym("arrow_back") + "<span>Anterior</span></button><span class=\"pager-status\">Página " + (state.progressPage + 1) + " de " + pageCount + "</span><button class=\"secondary-button\" " + action("setProgressPage", [state.progressPage + 1]) + (state.progressPage >= pageCount - 1 ? " disabled" : "") + "><span>Próxima</span>" + sym("arrow_forward") + "</button></div>" +
  "</section>";
}

function setProgressCategory(key) {
  if (!categories.some(function (category) { return category.key === key; })) return;
  state.progressCategory = key;
  state.progressPage = 0;
  saveBrowse();
  go("adult", { preserveScroll: true, skipNarration: true });
}

function setProgressPage(page) {
  const active = categories.find(function (category) { return category.key === state.progressCategory; }) || categories[0];
  const pageCount = Math.max(1, Math.ceil(active.modules.length / 6));
  state.progressPage = Math.max(0, Math.min(pageCount - 1, Math.floor(Number(page) || 0)));
  saveBrowse();
  go("adult", { preserveScroll: true, skipNarration: true });
}

function adult() {
  const entries = categories.flatMap(function (category) { return category.modules.map(function (_, index) { return moduleOverview(category, index); }); });
  const completedCount = entries.filter(function (entry) { return entry.done; }).length;
  const startedCount = entries.filter(function (entry) { return entry.started; }).length;
  const next = recommendedModule();
  const allDone = completedCount === totalModules;
  const message = allDone ? "Você concluiu todos os módulos. Escolha um para revisar." : "Cada etapa conta. Continue no seu ritmo.";
  const hero = "<div class=\"progress-hero-banner card\"><div class=\"progress-hero-left\"><h1>Meu progresso</h1>" +
    "<div class=\"progress-speech-bubble\" id=\"mascotBubble\"><b>" + message + "</b>" +
    (state.voiceMode !== "off" ? "<button class=\"mascot-listen-pill progress-listen-btn\" " + action("speak", [message]) + " aria-label=\"Ouvir mensagem do Byte\">" + sym("hearing") + "<span>Ouvir o Byte</span></button>" : "") +
    "</div></div><div class=\"progress-hero-mascot\">" + mascotButton("progress-mascot-btn") + "</div></div>";
  const metrics = "<div class=\"progress-metrics-grid\"><div class=\"progress-metric-card\">" + sym("check_circle") +
    "<div class=\"metric-info\"><span>Módulos concluídos</span><strong>" + completedCount + " de " + totalModules + "</strong></div></div>" +
    "<div class=\"progress-metric-card\">" + sym("play_circle") + "<div class=\"metric-info\"><span>Em andamento</span><strong>" + startedCount + " " + (startedCount === 1 ? "módulo" : "módulos") + "</strong></div></div></div>";
  const continuation = "<section class=\"progress-resume-card card\"><div><h2>" + (allDone ? "Tudo concluído" : next.started ? "Continue de onde parou" : "Seu próximo módulo") + "</h2>" +
    "<p>" + esc(next.category.label) + "</p></div><img src=\"" + next.module.photo + "\" alt=\"" + esc(next.module.topic.name) + "\"><div><h3>" + esc(next.module.title) + "</h3><p>" + esc(next.detail) + "</p></div>" +
    "<button class=\"primary progress-continue\" " + action("openModule", [next.category.key, next.index, true]) + ">" + sym(next.done ? "replay" : "play_arrow") + "<span>" + next.action + " módulo</span></button></section>";
  const footer = "<div class=\"progress-footer-actions\"><button class=\"secondary-button progress-nav-btn\" " + action("go", ["modules"]) + ">" + sym("apps") + "<span>Escolher módulo</span></button><button class=\"secondary-button progress-home-btn\" " + action("go", ["home"]) + ">" + sym("home") + "<span>Voltar ao início</span></button></div>";
  return layout('<section class="section progress-dashboard-section progress-redesign"><div class="progress-dashboard">' + hero + metrics +
    '<div class="progress-desktop-body"><div class="progress-categories-col">' + progressCategoryPanel() + '</div>' +
    '<div class="progress-resume-col" id="progress-detail">' + continuation + '</div></div>' + footer + '</div></section>');
}

function voicePageContent(page) {
  const category = currentCategory();
  const module = currentModule();
  const scope = state.activeCategory + "-" + state.moduleIndex;
  if (page === "welcome") {
    return {
      id: "page-welcome",
      text: "Boas-vindas ao Byte. Aprenda informática no seu próprio ritmo, com fotos reais, atividades visuais e acolhimento. Veja o passo a passo na tela e toque em Começar a aprender para iniciar."
    };
  }
  if (page === "home") {
    return {
      id: "page-home",
      text: "Tela inicial do Byte. Escolha uma missão para começar e avance no seu próprio ritmo. Você pode tocar no Byte a qualquer momento para ouvir uma dica amiga."
    };
  }
  if (page === "profile") {
    return {
      id: "page-profile",
      text: "Perfil de apoio. Escolha o ritmo que combina melhor com você: mais calmo ou padrão. Isso não é uma avaliação e a opção escolhida pode ser alterada nas configurações sempre que desejar."
    };
  }
  if (page === "modules") {
    return {
      id: "page-modules-" + category.key,
      text: "Mapa de Aventuras. Navegue pelas categorias: Computador, Teclado, Mouse e Internet. O card em destaque mostra o seu próximo passo. Você também pode explorar as fases da trilha e rever uma missão quando quiser."
    };
  }
  if (page === "tutorial") {
    const stepTexts = [
      "Tutorial inicial, passo 1 de 3: Praticar o toque. Toque uma vez no botão colorido do Byte para praticar. Não é preciso tocar muitas vezes.",
      "Tutorial inicial, passo 2 de 3: Praticar o encaixe. Segure a estrela com carinho, leve até o quadro e solte quando ela estiver no lugar.",
      "Tutorial inicial, passo 3 de 3: Avançar. Este é o botão de avançar. Toque nele quando terminar a etapa e estiver pronto para continuar."
    ];
    return { id: "tutorial-step-" + state.tutorialStep, text: stepTexts[state.tutorialStep] || stepTexts[0] };
  }
  if (page === "lesson") {
    const lesson = module.lessons[state.lessonIndex];
    return { id: "lesson-" + scope + "-" + state.lessonIndex, blocks: [
      { id: "lesson-title", text: "Etapa " + (state.lessonIndex + 1) + ". " + lesson.title + ". Tema: " + module.topic.name + "." },
      { id: "lesson-text", text: lesson.text },
      { id: "lesson-support", text: lessonSupportCopy(module.topic, state.lessonIndex) }
    ] };
  }
  if (page === "activity") {
    const item = module.questions[state.questionIndex];
    return { id: "question-" + scope + "-" + state.questionIndex, blocks: [
      { id: "question-title", text: "Pergunta " + (state.questionIndex + 1) + " de " + module.questions.length + "." },
      { id: "question-text", text: item.text },
      { id: "question-topic", text: "Observe a imagem relacionada a " + (item.topicName || module.topic.name) + " antes de escolher uma alternativa. Você também pode pedir para ouvir as alternativas ou pedir uma dica mágica." }
    ] };
  }
  if (page === "crossword") {
    return { id: "crossword-" + scope + "-" + state.round, text: "Caça-palavras do tema " + module.topic.name + ". Encontre " + module.words.length + " palavras. Toque na primeira e na última letra, ou deslize em linha reta. Procure nas linhas, colunas e diagonais, nos dois sentidos. No teclado, mova com as setas, marque o início e o fim com Enter ou Espaço e cancele com Esc. Toque em uma palavra da lista para ver sua dica." };
  }
  if (page === "game") {
    if (state.activeCategory === "windows") {
      const snapshot = canvasGameInstance?.getSnapshot();
      const question = snapshot?.interaction;
      const text = question?.kind === "question" ? question.prompt + " " + question.options.map(function (option, index) { return "Opção " + String.fromCharCode(65 + index) + ": " + option + "."; }).join(" ") : (snapshot?.instruction || "Recolha três pistas de " + module.topic.name + " e confirme no checkpoint.") + " Use as setas ou W A S D para mover, Espaço para pular e Enter para confirmar.";
      return { id: "windows-game-" + scope + "-" + (snapshot?.phaseIndex || 0) + "-" + (question ? "question" : "route"), text: text + " P ou Escape pausa. Você pode sair quando quiser." };
    }
    if (state.activeCategory === "word") {
      const snapshot = canvasGameInstance?.getSnapshot();
      const text = (snapshot?.instruction || "Recolha as ferramentas para criar o documento-alvo de " + module.topic.name + ".") + " " + (snapshot?.extra?.supportCue || module.topic.meaning) + (snapshot?.extra ? " Alvo: " + snapshot.extra.targetSummary + ". Agora: " + snapshot.extra.documentSummary + "." : "");
      return { id: "word-game-" + scope + "-" + (snapshot?.phaseIndex || 0) + "-" + (snapshot?.extra?.collected.length || 0), text: text + " Setas esquerda e direita ou A e D movem. Espaço ou Coletar usa a ferramenta. Enter confirma em Conferir. P ou Escape pausa." };
    }
    if (state.activeCategory === "excel") {
      const snapshot = canvasGameInstance?.getSnapshot();
      const extra = snapshot?.extra;
      const text = (snapshot?.instruction || "Resolva o objetivo da planilha de " + module.topic.name + ".") + " " + (extra?.supportCue || module.topic.meaning) + (extra ? " Alvo: " + extra.targetSummary + ". Agora: " + extra.gridSummary + "." : "");
      return { id: "excel-game-" + scope + "-" + (snapshot?.phaseIndex || 0) + "-" + (extra?.history?.length || 0), text: text + " Setas ou W A S D movem uma célula. Espaço aplica ou seleciona. Enter confere. Desfazer ou Z volta um passo, sem limite. P ou Escape pausa." };
    }
    return { id: "canvas-game-" + scope, text: "Prática dos controles para " + module.topic.name + ". Leve o quadrado até o alvo usando as setas, W A S D ou os botões na tela. Pressione Enter para confirmar. P ou Escape pausa a prática. Você pode ouvir a instrução e sair quando quiser." };
  }
  if (page === "complete") {
    const isFirstModuleUnlock = state.activeCategory === "computer" && state.moduleIndex === 0;
    if (isFirstModuleUnlock) {
      return { id: "complete-first-module", text: "Parabéns! Você concluiu sua primeira missão e desbloqueou o Mapa de Aventuras. Agora você pode explorar todas as atividades no seu ritmo!" };
    }
    return { id: "complete-" + scope, text: "Parabéns! Você concluiu com sucesso " + module.title + "! Você ganhou uma medalha de ouro. O tempo do caça-palavras foi " + (state.finalTime || "zero minutos") + "." };
  }
  if (page === "settings") {
    return { id: "page-settings", text: "Configurações do Byte. Escolha entre leitura automática, leitura manual ou leitura desligada. Você também pode testar a voz, ajustar o volume da fala, regular a velocidade e personalizar sons, música, resposta tátil, movimento e espaço visual." };
  }
  if (page === "adult") {
    const completedCount = Object.keys(state.completed).length;
    let speech = "Painel de conquistas e progresso. Você concluiu " + completedCount + " de " + totalModules + " aventuras. ";
    if (completedCount === 0) speech += "Escolha sua primeira missão para começar!";
    else if (completedCount >= totalModules) speech += "Parabéns, você completou todas as " + totalModules + " missões do Byte!";
    else speech += "Continue aprendendo com calma e no seu próprio ritmo.";
    return { id: "page-adult-" + completedCount, text: speech };
  }
  return null;
}

function readCurrentVoice(source, options) {
  const content = voicePageContent(state.page);
  if (!content) return false;
  const config = options || {};
  const blocks = content.blocks || [{ id: content.id, text: content.text }];
  const segments = window.ByteVoice.content.segment(blocks, { maxLength: 240 });
  return voiceController.read({
    screenId: state.page,
    visitId: currentVoiceVisit,
    contentId: content.id,
    source: source || "manual",
    force: Boolean(config.force),
    segments: segments
  });
}

function readAlternatives() {
  if (state.page !== "activity") return false;
  const module = currentModule();
  const item = module.questions[state.questionIndex];
  if (!item) return false;
  const options = item.options.map(function (option, index) {
    return { id: "alternative-" + index, text: "Alternativa " + String.fromCharCode(65 + index) + ": " + option };
  });
  const segments = window.ByteVoice.content.segment(options, { maxLength: 240 });
  return voiceController.read({
    screenId: "activity",
    visitId: currentVoiceVisit,
    contentId: "alternatives-" + state.activeCategory + "-" + state.moduleIndex + "-" + state.questionIndex,
    source: "manual",
    force: true,
    segments: segments
  });
}

function readPage(page) {
  if (page === "welcome") return false;
  return readCurrentVoice("automatic");
}

let touchSwipeStart = null;

function setupLessonSwipe() {
  touchSwipeStart = null;
}

let lastInteractedElement = null;
let lastInteractedTime = 0;

function captureElementSignature(el) {
  if (el && el.classList && el.classList.contains("puzzle-cell")) {
    return { type: "puzzle-cell", selector: '.puzzle-cell[data-row="' + el.dataset.row + '"][data-col="' + el.dataset.col + '"]' };
  }
  if (!el || !el.getAttribute) return null;
  if (el.id) {
    return { type: "id", value: el.id, selector: "#" + el.id };
  }
  if (el.hasAttribute("data-voice-action")) {
    return { type: "voice-action", selector: '[data-voice-action="' + el.getAttribute("data-voice-action") + '"]' };
  }
  if (el.hasAttribute("data-voice-setting")) {
    return { type: "voice-setting", selector: '[data-voice-setting="' + el.getAttribute("data-voice-setting") + '"]' };
  }
  if (el.hasAttribute("data-voice-mode")) {
    return { type: "voice-mode", selector: '[data-voice-mode="' + el.getAttribute("data-voice-mode") + '"]' };
  }
  if (el.hasAttribute("data-destination")) {
    return { type: "destination", selector: '[data-destination="' + el.getAttribute("data-destination") + '"]' };
  }
  const role = el.getAttribute("role");
  const ariaLabel = el.getAttribute("aria-label");
  if (role && ariaLabel) {
    return { type: "role-label", selector: '[' + 'role="' + role + '"][aria-label="' + ariaLabel.replace(/"/g, '\\"') + '"]' };
  }
  const onclick = el.getAttribute("onclick");
  if (onclick) {
    return { type: "onclick", onclick: onclick, tagName: el.tagName.toLowerCase() };
  }
  if (el.className && typeof el.className === "string") {
    const classes = el.className.trim().split(/\s+/).filter(Boolean);
    if (classes.length) {
      const firstClass = classes[0];
      const allWithClass = Array.from(document.querySelectorAll("." + firstClass));
      const index = allWithClass.indexOf(el);
      return { type: "class-index", className: firstClass, index: Math.max(0, index) };
    }
  }
  return null;
}

function restoreElementFocus(sig) {
  if (!sig) return false;
  let target = null;
  try {
    if (sig.selector) {
      target = document.querySelector(sig.selector);
    } else if (sig.type === "onclick") {
      target = document.querySelector(sig.tagName + '[onclick="' + sig.onclick.replace(/"/g, '\\"') + '"]') ||
               Array.from(document.querySelectorAll(sig.tagName)).find(function (btn) {
                 return btn.getAttribute("onclick") === sig.onclick;
               });
    } else if (sig.type === "class-index") {
      const elements = document.querySelectorAll("." + sig.className);
      target = elements[sig.index] || elements[0];
    }
  } catch (_) {}

  if (target && typeof target.focus === "function") {
    try {
      target.focus({ preventScroll: true });
      return true;
    } catch (_) {
      try {
        target.focus();
        return true;
      } catch (_) {}
    }
  }
  return false;
}

function go(page, options) {
  if (page === "game" && !hasCanvasGame()) page = "crossword";
  disposeCanvasGame();
  releaseSelectionPointer();
  state.selection = null;
  state.touchCrosswordStart = null;
  state.keyboardSelecting = false;
  saveModuleProgress();
  if (moduleStages.includes(page) || page === "complete") {
    if (!state.tutorialDone) return go("tutorial", options);
    if (!state.completed["computer-0"] && (state.activeCategory !== "computer" || state.moduleIndex !== 0)) return openModule("computer", 0);
    if (progressModuleKey !== moduleProgressKey()) restoreModuleProgress();
    state.activeModule = { categoryKey: state.activeCategory, index: state.moduleIndex };
    page = accessibleModulePage(page);
  }
  navigationVersion += 1;
  stopTimer();
  if (mascotJumpTimer) {
    clearTimeout(mascotJumpTimer);
    mascotJumpTimer = null;
  }
  document.body.classList.remove("byte-is-speaking");
  document.querySelectorAll(".mascot-jumping, .mascot-speaking").forEach(function (el) {
    el.classList.remove("mascot-jumping", "mascot-speaking");
  });
  cancelSpeech("navigation");
  if (!state.introDone && page !== "welcome") page = "welcome";
  if (page === "modules" && !state.completed["computer-0"]) {
    return openModule("computer", 0);
  }
  if (page !== "crossword") state.touchCrosswordStart = null;

  const prevPage = state.page;
  const isSamePage = (page === prevPage);
  const shouldPreserveScroll = Boolean(options && options.preserveScroll) || isSamePage;
  const savedScrollX = window.scrollX || window.pageXOffset || 0;
  const savedScrollY = window.scrollY || window.pageYOffset || 0;

  let elementToFocus = null;
  const active = document.activeElement;
  if (active && active !== document.body && document.getElementById("app") && document.getElementById("app").contains(active)) {
    elementToFocus = active;
  } else if (lastInteractedElement && (Date.now() - lastInteractedTime < 1500)) {
    elementToFocus = lastInteractedElement;
  }
  const focusSignature = captureElementSignature(elementToFocus);

  state.page = page;
  if (page === "game") { canvasLoadFailures = 0; canvasLoadError = ""; }
  if (["lesson", "activity", "crossword", "game"].includes(page)) {
    state.activeModulePage = page;
  } else if (page === "complete") {
    state.activeModulePage = null;
    state.activeModule = null;
    try { localStorage.removeItem("byte-active-module"); } catch (_) {}
  }
  saveModuleProgress();

  currentVoiceVisit = state.page + "-" + navigationVersion;
  voiceController.setContext(state.page, currentVoiceVisit);
  const pages = { welcome: welcome, home: home, profile: profile, modules: modulesPage, lesson: lessonPage, activity: activity, crossword: crossword, game: canvasGameScreen, complete: complete, settings: settings, adult: adult, tutorial: tutorial };
  document.getElementById("app").innerHTML = pages[page]();
  document.querySelectorAll('[role="tab"]').forEach(function (tab) {
    tab.tabIndex = tab.getAttribute("aria-selected") === "true" ? 0 : -1;
  });
  initializeVoiceControls();
  document.body.classList.toggle("reduce-motion", state.reduceMotion);
  document.body.dataset.density = state.visualDensity;
  const isCalmActive = Boolean(state.comfortBefore || (state.reduceMotion && state.visualDensity === "low"));
  document.body.dataset.calm = isCalmActive ? "1" : "0";
  syncMascotPresentation();

  if (shouldPreserveScroll) {
    window.scrollTo({ left: savedScrollX, top: savedScrollY, behavior: "instant" });
    restoreElementFocus(focusSignature);
    requestAnimationFrame(function () {
      window.scrollTo({ left: savedScrollX, top: savedScrollY, behavior: "instant" });
      restoreElementFocus(focusSignature);
    });
  } else {
    window.scrollTo({ top: 0, behavior: "instant" });
    const main = document.getElementById("main-content");
    if (main && typeof main.focus === "function") {
      try {
        main.focus({ preventScroll: true });
      } catch (_) {}
    }
  }

  syncModuleJourney();
  if (state.music) startBackgroundMusic();
  if (page === "crossword") startTimer();
  if (page === "lesson") setupLessonSwipe();
  if (page === "game") mountCanvasGame();
  if (!options || !options.skipNarration) readPage(page);
}


document.addEventListener("keydown", function (event) {
  const current = event.target.closest && event.target.closest('[role="tab"]');
  if (!current || !["ArrowLeft", "ArrowRight", "Home", "End"].includes(event.key)) return;
  const group = current.closest('[role="tablist"]');
  if (!group) return;
  const tabs = Array.from(group.querySelectorAll('[role="tab"]')).filter(function (tab) { return !tab.disabled; });
  if (!tabs.length) return;
  event.preventDefault();
  const index = tabs.indexOf(current);
  const next = event.key === "Home" ? 0 : event.key === "End" ? tabs.length - 1 : (index + (event.key === "ArrowRight" ? 1 : -1) + tabs.length) % tabs.length;
  tabs[next].focus();
  tabs[next].click();
});

// Photographs use JPEG fallbacks; artwork uses PNG. Both remain available offline.
document.addEventListener("error", function (event) {
  const img = event.target;
  if (!(img instanceof HTMLImageElement)) return;
  const src = img.getAttribute("src") || "";
  if (src.endsWith(".webp")) {
    img.onerror = null;
    img.src = src.replace(/\.webp$/, src.includes("assets/images/photos/") ? ".jpg" : ".png");
  }
}, true);

document.addEventListener("pointermove", function (event) {
  if (state.selection && !state.keyboardSelecting && state.selectionPointerId === event.pointerId) {
    const cell = document.elementFromPoint(event.clientX, event.clientY);
    const puzzleCell = cell && cell.closest(".puzzle-cell");
    if (puzzleCell) moveSelection(Number(puzzleCell.dataset.row), Number(puzzleCell.dataset.col));
  }
  if (state.tutorialDragging) tutorialMoveDrag(event);
});
document.addEventListener("pointerup", function (event) {
  if (touchSwipeStart) {
    const deltaX = event.clientX - touchSwipeStart.x;
    const deltaY = Math.abs(event.clientY - touchSwipeStart.y);
    const deltaTime = Date.now() - touchSwipeStart.time;
    touchSwipeStart = null;

    if (Math.abs(deltaX) >= 45 && deltaY < 60 && deltaTime < 700) {
      if (state.lessonSwipe) {
        if (deltaX < 0) {
          triggerHaptic("tap");
          nextLesson();
        } else if (deltaX > 0 && state.lessonIndex > 0) {
          triggerHaptic("tap");
          setLessonStep(state.lessonIndex - 1);
        }
      }
    }
  }
  if (state.selection) finishSelection(event);
  if (state.tutorialDragging) {
    tutorialDrop(event);
  }
});
document.addEventListener("pointercancel", function () {
  touchSwipeStart = null;
  cancelCrosswordSelection(true);
  tutorialCancelDrag();
});
function showSpeechWaitFeedback() {
  const panel = document.querySelector("[data-voice-panel]");
  if (!panel) return;
  panel.classList.remove("voice-wait-pulse");
  void panel.offsetWidth;
  panel.classList.add("voice-wait-pulse");
}

function isVoiceControl(element) {
  return Boolean(element && (
    element.closest("[data-voice-control]") ||
    element.closest(".voice-toggle") ||
    element.closest(".answer-speaker-btn") ||
    element.closest(".answer-option") ||
    element.closest(".mascot-listen-pill") ||
    element.closest(".hint-listen-pill") ||
    element.closest(".hint-btn") ||
    element.closest(".listen-button") ||
    element.closest("#helpButton")
  ));
}

document.addEventListener("pointerdown", function (event) {
  const interactive = event.target.closest("button, [role='button'], [role='switch'], input, select, a");
  if (interactive) {
    lastInteractedElement = interactive;
    lastInteractedTime = Date.now();
  }
  if (!state.speaking) return;
  if (!interactive || isVoiceControl(interactive)) return;
  event.preventDefault();
  event.stopPropagation();
  showSpeechWaitFeedback();
}, true);

document.addEventListener("click", function (event) {
  if (state.speaking) {
    const interactive = event.target.closest("button, input, select, textarea");
    if (!interactive || isVoiceControl(interactive)) return;
    event.preventDefault();
    event.stopPropagation();
    showSpeechWaitFeedback();
    return;
  }
  const button = event.target.closest("button");
  if (button && !button.dataset.noSound && !button.classList.contains("answer-option") && !button.classList.contains("puzzle-cell")) playSound("select");
}, true);

window.addEventListener("resize", centerModuleJourney);
window.matchMedia("(prefers-reduced-motion: reduce)").addEventListener("change", function () {
  syncMascotPresentation();
});
document.addEventListener("visibilitychange", function () {
  if (document.hidden) cancelSpeech("hidden");
  syncMascotPresentation();
});
window.addEventListener("pagehide", function () {
  cancelSpeech("pagehide");
});
document.addEventListener("keydown", function (event) {
  if (event.key === " " || event.key === "Enter") {
    const interactive = event.target.closest("button, [role='button'], [role='switch'], input, select, a");
    if (interactive) {
      lastInteractedElement = interactive;
      lastInteractedTime = Date.now();
    }
  }
  if (event.key !== "Escape" || !state.speaking) return;
  const target = event.target;
  if (target && (target.matches("input, textarea, select") || target.isContentEditable)) return;
  event.preventDefault();
  cancelSpeech("escape");
}, true);

restoreActiveModule();
go(state.introDone ? "home" : "welcome");
