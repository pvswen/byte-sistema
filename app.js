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
  ui: {},
  logos: {
    windows: "assets/images/logos/windows-11.svg",
    word: "assets/images/logos/word-365.svg",
    powerpoint: "assets/images/logos/powerpoint-365.svg",
    excel: "assets/images/logos/excel-365.svg"
  },
  context: {
    windows: "assets/images/context/windows-11-logo.png",
    word: "assets/images/context/word-logo.png",
    excel: "assets/images/context/excel-logo.png",
    powerpoint: "assets/images/context/powerpoint-logo.png",
    computerParts: "assets/images/context/computer-parts.png",
    monitor: "assets/images/context/monitor-hd.svg",
    cpu: "assets/images/context/cpu-tower.svg",
    mouse: "assets/images/context/mouse-optical.png",
    mouseSvg: "assets/images/context/mouse-optical.svg",
    keyboard: "assets/images/context/keyboard-mech.svg",
    headphones: "assets/images/context/headphones-hd.png",
    headphonesSvg: "assets/images/context/headphones-hd.svg",
    webcam: "assets/images/context/webcam-hd.svg",
    microphone: "assets/images/context/mic-studio.svg",
    printer: "assets/images/context/printer-color.svg",
    usb: "assets/images/context/usb-drive.svg",
    soundWave: "assets/images/context/sound-wave.svg",
    musicNote: "assets/images/context/music-note.svg",
    magicWand: "assets/images/context/magic-wand.svg",
    starTrophy: "assets/images/context/star-trophy.svg",
    comfortHeart: "assets/images/context/comfort-heart.svg",
    turtle: "assets/images/context/turtle-slow.svg",
    rabbit: "assets/images/context/rabbit-fast.svg",
    byteNormal: "assets/images/context/byte-normal.svg"
  },
  pecs: {
    click: "assets/images/pecs/pecs-click.svg",
    drag: "assets/images/pecs/pecs-drag.svg",
    keyboard: "assets/images/pecs/pecs-keyboard.svg",
    listen: "assets/images/pecs/pecs-listen.svg",
    screen: "assets/images/pecs/pecs-screen.svg"
  },
  topics: {
    desktop: "assets/images/topics/desktop.svg",
    mouse: "assets/images/context/mouse-optical.png",
    keyboard: "assets/images/context/keyboard-mech.svg",
    folder: "assets/images/topics/folder.svg",
    file: "assets/images/topics/file.svg",
    taskbar: "assets/images/topics/taskbar.svg",
    start: "assets/images/context/windows-11-logo.png",
    window: "assets/images/topics/window.svg",
    power: "assets/images/topics/power.svg",
    text: "assets/images/topics/text.svg",
    bold: "assets/images/topics/bold.svg",
    slide: "assets/images/topics/slide.svg",
    image: "assets/images/topics/image.svg",
    table: "assets/images/topics/table.svg",
    headphones: "assets/images/context/headphones-hd.png",
    webcam: "assets/images/context/webcam-hd.svg",
    microphone: "assets/images/context/mic-studio.svg",
    printer: "assets/images/context/printer-color.svg",
    usb: "assets/images/context/usb-drive.svg"
  }
};

function topicPhoto(term) {
  const clean = String(term || "").toLowerCase().trim();
  return "assets/images/photos/" + clean + ".jpg";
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

const topicGameDefs = {
  // Computer (11 topics)
  MONITOR: {
    type: "sim-action",
    actionType: "monitor-power",
    title: "Acender a Tela do Monitor",
    instruction: "Toque no botão de energia para ligar a tela do monitor!",
    audioText: "Vamos ligar o monitor! Toque no botão redondo de energia para ver a tela acender.",
    hint: "Toque no botão azul de energia embaixo da tela do monitor."
  },
  MOUSE: {
    type: "slot-puzzle",
    title: "Mesa do Mouse",
    instruction: "Leve o mouse até o tapetinho na mesa!",
    audioText: "O mouse precisa de um tapetinho para deslizar bem. Toque no mouse ou arraste até o mousepad.",
    hint: "Toque no mouse com o botão azul.",
    targetLabel: "Tapetinho (Mousepad)",
    targetIcon: "mouse",
    choices: [
      { name: "Mouse de Computador", icon: asset.topics.mouse, correct: true },
      { name: "Copo de Suco", symIcon: "local_cafe", correct: false }
    ]
  },
  TECLADO: {
    type: "sim-action",
    actionType: "press-key",
    title: "Teclar a Palavra Mágica",
    instruction: "Toque na tecla dourada da estrela para escrever no computador!",
    audioText: "O teclado tem muitas teclas para a gente escrever. Toque na tecla amarela da estrela!",
    hint: "Procure a tecla amarela com a estrela brilhante no teclado."
  },
  CLICAR: {
    type: "sim-action",
    actionType: "magic-click",
    title: "O Clique Mágico do Byte",
    instruction: "Dê um clique suave no botão brilhante do Byte!",
    audioText: "Clicar é apertar e soltar uma vez. Dê um clique no botão colorido!",
    hint: "Toque no botão central com o ícone de toque."
  },
  ARRASTAR: {
    type: "slot-puzzle",
    title: "Arrastar para a Caixa Mágica",
    instruction: "Arraste a estrela ou toque nela para guardar na caixa!",
    audioText: "Arrastar é segurar e levar até outro lugar. Arraste a estrela até a caixa, ou dê um toque nela!",
    hint: "Toque na estrela dourada para colocá-la na caixa.",
    targetLabel: "Caixa Mágica do Byte",
    targetIcon: "inventory_2",
    choices: [
      { name: "Estrela Dourada", symIcon: "star", correct: true },
      { name: "Nuvem", symIcon: "cloud", correct: false }
    ]
  },
  LIGAR: {
    type: "sim-action",
    actionType: "power-cpu",
    title: "Ligar o Computador",
    instruction: "Aperte o botão redondo de ligar no gabinete!",
    audioText: "Para usar o computador, começamos ligando o botão de energia. Toque no grande botão redondo!",
    hint: "Toque no botão com a luz verde de energia."
  },
  FONES: {
    type: "slot-puzzle",
    title: "Conectar os Fones de Ouvido",
    instruction: "Conecte os fones no computador para ouvir com conforto!",
    audioText: "Os fones de ouvido nos ajudam a ouvir com calma. Toque nos fones para conectá-los ao computador.",
    hint: "Toque nos fones de ouvido coloridos.",
    targetLabel: "Entrada de Áudio",
    targetIcon: "headphones",
    choices: [
      { name: "Fones de Ouvido", icon: asset.topics.headphones, correct: true },
      { name: "Óculos de Sol", symIcon: "glasses", correct: false }
    ]
  },
  WEBCAM: {
    type: "sim-action",
    actionType: "webcam-snap",
    title: "Tirar Foto com a Webcam",
    instruction: "Toque no botão da câmera para tirar uma foto do Byte!",
    audioText: "A webcam é a câmera do computador. Toque no botão de tirar foto para ver o Byte sorrir!",
    hint: "Toque no botão com a câmera fotográfica."
  },
  MICROFONE: {
    type: "sim-action",
    actionType: "mic-talk",
    title: "Ativar o Microfone",
    instruction: "Toque no microfone para ver as ondas de som dançarem!",
    audioText: "O microfone ouve nossa voz. Dê um toque no microfone para testar!",
    hint: "Toque no microfone colorido."
  },
  IMPRESSORA: {
    type: "sim-action",
    actionType: "print-page",
    title: "Imprimir a Folha no Papel",
    instruction: "Toque no botão Imprimir para a folha sair da impressora!",
    audioText: "A impressora passa o desenho da tela para a folha de papel. Toque em Imprimir!",
    hint: "Toque no botão verde de Imprimir."
  },
  USB: {
    type: "slot-puzzle",
    title: "Conectar o Dispositivo USB",
    instruction: "Encaixe o pendrive USB na entrada do computador!",
    audioText: "O pendrive guarda nossos arquivos para levar onde quisermos. Toque no pendrive para conectá-lo.",
    hint: "Toque no pendrive USB azul.",
    targetLabel: "Entrada USB do Computador",
    targetIcon: "usb",
    choices: [
      { name: "Dispositivo USB", icon: asset.topics.usb, correct: true },
      { name: "Chave de Metal", symIcon: "key", correct: false }
    ]
  },

  // Windows 11 (10 topics)
  DESKTOP: {
    type: "spot-finder",
    title: "Onde fica a Área de Trabalho?",
    instruction: "Toque no grande espaço central com papel de parede!",
    audioText: "A Área de trabalho é a tela principal com a imagem de fundo. Toque no espaço do meio da tela!",
    hint: "Toque na grande área central da tela do Windows.",
    zones: [
      { id: "desktop-area", label: "Área de Trabalho", correct: true },
      { id: "taskbar-area", label: "Faixa de Baixo", correct: false }
    ]
  },
  ICONE: {
    type: "slot-puzzle",
    title: "Organizar o Ícone na Tela",
    instruction: "Leve o ícone do programa para a Área de trabalho!",
    audioText: "Ícones são pequenos desenhos que abrem nossos programas. Toque no ícone para colocá-lo na tela.",
    hint: "Toque no ícone com o desenho do programa.",
    targetLabel: "Lugar do Ícone",
    targetIcon: "widgets",
    choices: [
      { name: "Ícone com Desenho", icon: asset.topics.start, correct: true },
      { name: "Borracha", symIcon: "ink_eraser", correct: false }
    ]
  },
  FUNDO: {
    type: "sim-action",
    actionType: "pick-wallpaper",
    title: "Escolher o Papel de Parede",
    instruction: "Toque em uma das cores para enfeitar a tela de fundo!",
    audioText: "Podemos deixar a Área de trabalho bonita com nossa cor favorita. Toque em uma cor!",
    hint: "Toque em qualquer um dos círculos de cores."
  },
  TAREFAS: {
    type: "spot-finder",
    title: "Onde fica a Barra de Tarefas?",
    instruction: "Toque na faixa que fica bem na parte de baixo da tela!",
    audioText: "A Barra de tarefas fica embaixo e guarda o Iniciar e os programas. Toque na faixa de baixo.",
    hint: "Olhe para a parte inferior e toque na barra comprida.",
    zones: [
      { id: "window-area", label: "Janela do Programa", correct: false },
      { id: "taskbar-area", label: "Barra de Tarefas", correct: true }
    ]
  },
  INICIAR: {
    type: "sim-action",
    actionType: "open-start",
    title: "Abrir o Menu Iniciar",
    instruction: "Toque no botão com o símbolo do Windows para abrir o menu!",
    audioText: "O botão Iniciar tem quatro quadradinhos azuis. Toque nele para abrir a lista de programas!",
    hint: "Toque no botão azul com o símbolo do Windows."
  },
  PROGRAMA: {
    type: "slot-puzzle",
    title: "Abrir o Programa do Byte",
    instruction: "Toque no cartão do programa para abrir a janela!",
    audioText: "Os programas servem para escrever, desenhar e jogar. Toque no cartão do programa.",
    hint: "Toque no cartão com o programa do Byte.",
    targetLabel: "Mesa de Programas",
    targetIcon: "apps",
    choices: [
      { name: "Programa do Byte", icon: asset.topics.desktop, correct: true },
      { name: "Caderno de Papel", symIcon: "menu_book", correct: false }
    ]
  },
  JANELA: {
    type: "sim-action",
    actionType: "close-window",
    title: "Fechar a Janela no Botão X",
    instruction: "Toque no botão vermelho com o X para fechar a janela!",
    audioText: "Quando terminamos de usar um programa, fechamos a janela no botão do X. Toque no botão com o X!",
    hint: "Toque no botão vermelho com a letrinha X no cantinho da janela."
  },
  PASTA: {
    type: "slot-puzzle",
    title: "Guardar Arquivo na Pasta",
    instruction: "Guarde o documento dentro da pastinha amarela!",
    audioText: "Pastas amarelas organizam nossos desenhos e textos. Toque no documento para guardá-lo na pasta.",
    hint: "Toque no documento para colocá-lo na pasta amarela.",
    targetLabel: "Pasta Amarela",
    targetIcon: "folder",
    choices: [
      { name: "Documento", icon: asset.topics.file, correct: true },
      { name: "Pedrinha", symIcon: "circle", correct: false }
    ]
  },
  ARQUIVO: {
    type: "slot-puzzle",
    title: "Reconhecer o Arquivo de Texto",
    instruction: "Encontre o cartão da folha de arquivo com o nome!",
    audioText: "Um arquivo é o que a gente salva com um nome bonito. Toque no cartão do arquivo.",
    hint: "Toque na folha de arquivo.",
    targetLabel: "Gaveta de Arquivos",
    targetIcon: "description",
    choices: [
      { name: "Arquivo Salvo", icon: asset.topics.file, correct: true },
      { name: "Tesoura", symIcon: "content_cut", correct: false }
    ]
  },
  DESLIGAR: {
    type: "step-sequence",
    title: "Desligar com Segurança",
    instruction: "Toque nos passos em ordem para desligar com cuidado:",
    audioText: "Para desligar o computador sem perder nada: primeiro abrimos o Iniciar, depois tocamos em Desligar.",
    hint: "Toque no passo 1 (Abrir Iniciar).",
    steps: ["1. Abrir Menu Iniciar", "2. Tocar no Botão Desligar"]
  },

  // Word 365 (10 topics)
  WORD: {
    type: "slot-puzzle",
    title: "O Aplicativo Word",
    instruction: "Encaixe o ícone do W azul para abrir o Word!",
    audioText: "O Word é o aplicativo onde escrevemos histórias e listas. Toque no ícone com o W azul.",
    hint: "Toque no ícone azul com a letra W.",
    targetLabel: "Mesa de Escrita",
    targetIcon: "edit_document",
    choices: [
      { name: "Word (W azul)", icon: asset.logos.word, correct: true },
      { name: "Calculadora", symIcon: "calculate", correct: false }
    ]
  },
  ABRIR: {
    type: "sim-action",
    actionType: "word-open-blank",
    title: "Abrir Novo Documento",
    instruction: "Toque no botão com a folha em branco para começar!",
    audioText: "Para começar um texto novo, criamos uma folha limpa. Toque no botão de folha em branco.",
    hint: "Toque na folha branca de documento novo."
  },
  PAGINA: {
    type: "spot-finder",
    title: "A Folha de Papel do Word",
    instruction: "Toque na folha de papel branca no meio da tela!",
    audioText: "A folha é a página do Word onde as palavras vão aparecer. Toque na folha branca no meio.",
    hint: "Toque no retângulo branco central da folha.",
    zones: [
      { id: "page-center", label: "Folha em Branco", correct: true },
      { id: "menu-top", label: "Menu Superior", correct: false }
    ]
  },
  CURSOR: {
    type: "sim-action",
    actionType: "place-cursor",
    title: "Posicionar o Cursor que Pisca",
    instruction: "Toque na folha para ver a barrinha do cursor piscar!",
    audioText: "O cursor é a linhazinha fina que pisca e mostra onde a gente vai escrever. Toque na linha!",
    hint: "Toque na linha pontilhada onde o cursor vai piscar."
  },
  DIGITAR: {
    type: "sim-action",
    actionType: "type-letter",
    title: "Digitar no Teclado Virtual",
    instruction: "Toque na letra colorida destacada para escrever BYTE!",
    audioText: "Vamos escrever! Toque na letra que está brilhando para ver ela aparecer na folha.",
    hint: "Toque na letra brilhante."
  },
  APAGAR: {
    type: "sim-action",
    actionType: "key-backspace",
    title: "Apagar com a Tecla Backspace",
    instruction: "Tinha uma letra a mais! Toque na tecla com a setinha para apagar.",
    audioText: "A tecla de apagar ajuda a gente a corrigir o texto com calma. Toque na tecla com a setinha!",
    hint: "Toque na tecla de apagar (Backspace)."
  },
  NEGRITO: {
    type: "sim-action",
    actionType: "toggle-bold",
    title: "Deixar a Letra em Negrito",
    instruction: "Toque no botão [ B ] para deixar a palavra BYTE forte e escura!",
    audioText: "O botão de Negrito deixa as letras bem gordinhas e destacadas. Toque no botão com a letra B!",
    hint: "Toque no botão com a letra B grande."
  },
  COR: {
    type: "sim-action",
    actionType: "color-word",
    title: "Mudar a Cor da Palavra",
    instruction: "Escolha uma cor para pintar o texto do Byte!",
    audioText: "No Word podemos pintar as palavras com cores alegres. Toque na cor que você mais gosta!",
    hint: "Toque em qualquer botão de cor."
  },
  TAMANHO: {
    type: "sim-action",
    actionType: "grow-font",
    title: "Aumentar o Tamanho da Letra",
    instruction: "Toque no botão [ A+ ] para fazer as letras crescerem!",
    audioText: "Para fazer um título bem grande, aumentamos o tamanho da letra. Toque no botão A grande!",
    hint: "Toque no botão A com a setinha para cima."
  },
  SALVAR: {
    type: "sim-action",
    actionType: "save-doc",
    title: "Salvar no Disquete Azul",
    instruction: "Toque no disquete azul de Salvar para guardar seu texto!",
    audioText: "Salvar é guardar o texto no computador com segurança. Toque no botão do disquete azul!",
    hint: "Toque no botão com o desenho do disquete azul."
  },

  // PowerPoint 365 (10 topics)
  POWERPOINT: {
    type: "slot-puzzle",
    title: "O Aplicativo PowerPoint",
    instruction: "Encaixe o ícone laranja do PowerPoint na mesa!",
    audioText: "O PowerPoint é o aplicativo para criar apresentações com slides. Toque no ícone com a letra P laranja.",
    hint: "Toque no ícone laranja com a letra P.",
    targetLabel: "Mesa de Apresentação",
    targetIcon: "co_present",
    choices: [
      { name: "PowerPoint (P laranja)", icon: asset.logos.powerpoint, correct: true },
      { name: "Globo", symIcon: "public", correct: false }
    ]
  },
  SLIDES: {
    type: "step-sequence",
    title: "Organizar a Fila de Slides",
    instruction: "Toque nos slides na ordem certa da apresentação:",
    audioText: "Uma apresentação tem começo, meio e fim. Toque no Slide 1, depois no Slide 2 e no Slide 3.",
    hint: "Toque no próximo slide da fila.",
    steps: ["1. Slide 1 (Capa)", "2. Slide 2 (História)", "3. Slide 3 (Fim)"]
  },
  SLIDE: {
    type: "spot-finder",
    title: "O Slide no Centro da Tela",
    instruction: "Toque no retângulo grande central do slide!",
    audioText: "Cada página da apresentação é um slide. Toque na folha do slide no meio da tela.",
    hint: "Toque no retângulo do slide grande.",
    zones: [
      { id: "slide-main", label: "Slide Principal", correct: true },
      { id: "side-strip", label: "Faixa Lateral", correct: false }
    ]
  },
  TEXTO: {
    type: "sim-action",
    actionType: "add-slide-title",
    title: "Escrever o Título do Slide",
    instruction: "Toque na caixa de título para colocar o nome da apresentação!",
    audioText: "Todo slide tem um título para explicar o assunto. Toque na caixa de título do slide!",
    hint: "Toque na caixa com borda tracejada onde diz Título."
  },
  IMAGEM: {
    type: "slot-puzzle",
    title: "Colocar a Foto no Slide",
    instruction: "Leve a foto do Byte até o meio do slide!",
    audioText: "Imagens deixam os slides mais alegres e divertidos. Coloque a foto do Byte no slide!",
    hint: "Toque na foto do Byte para encaixá-la no slide.",
    targetLabel: "Centro do Slide",
    targetIcon: "image",
    choices: [
      { name: "Foto do Byte", icon: asset.topics.image, correct: true },
      { name: "Giz", symIcon: "edit", correct: false }
    ]
  },
  NOVO: {
    type: "sim-action",
    actionType: "new-slide-btn",
    title: "Adicionar Novo Slide",
    instruction: "Toque no botão [+] Novo Slide para criar mais uma página!",
    audioText: "Para continuar a apresentação, criamos mais uma página. Toque no botão de novo slide!",
    hint: "Toque no botão com o sinal de mais (+) para criar o slide 2."
  },
  TEMA: {
    type: "sim-action",
    actionType: "pick-slide-theme",
    title: "Escolher o Tema de Cores",
    instruction: "Toque em um tema para mudar o fundo da apresentação!",
    audioText: "O tema decora todos os slides com cores bonitas. Toque em um dos temas para testar!",
    hint: "Toque em qualquer cartão de tema."
  },
  LAYOUT: {
    type: "slot-puzzle",
    title: "Escolher o Layout Organizado",
    instruction: "Escolha o modelo que tem título em cima e foto embaixo!",
    audioText: "O layout organiza as caixas no slide. Toque no cartão com título em cima e foto no meio.",
    hint: "Toque no modelo com título e espaço de imagem.",
    targetLabel: "Quadro de Layout",
    targetIcon: "dashboard",
    choices: [
      { name: "Título e Imagem", icon: asset.topics.slide, correct: true },
      { name: "Página Vazia", symIcon: "crop_square", correct: false }
    ]
  },
  PASSAR: {
    type: "sim-action",
    actionType: "pass-slide-forward",
    title: "Passar para o Próximo Slide",
    instruction: "Toque na seta para frente para avançar a apresentação!",
    audioText: "Quando terminamos de falar de um slide, passamos para o próximo. Toque na seta para frente!",
    hint: "Toque no botão com a seta apontando para a direita."
  },
  TELA: {
    type: "sim-action",
    actionType: "start-presentation",
    title: "Apresentar em Tela Cheia",
    instruction: "Toque no botão Apresentar para ver o slide grandão!",
    audioText: "O modo apresentação deixa a tela cheia como se fosse um cinema. Toque no botão Apresentar!",
    hint: "Toque no botão de apresentação em tela cheia."
  },

  // Excel 365 (10 topics)
  EXCEL: {
    type: "slot-puzzle",
    title: "O Aplicativo Excel",
    instruction: "Encaixe o ícone verde do Excel na mesa!",
    audioText: "O Excel organiza tabelas, listas e números em quadradinhos. Toque no ícone com o X verde.",
    hint: "Toque no ícone verde com a letra X.",
    targetLabel: "Mesa de Planilhas",
    targetIcon: "table_view",
    choices: [
      { name: "Excel (X verde)", icon: asset.logos.excel, correct: true },
      { name: "Rádio", symIcon: "radio", correct: false }
    ]
  },
  PLANILHA: {
    type: "spot-finder",
    title: "A Grade da Planilha",
    instruction: "Toque na grade cheia de quadradinhos da planilha!",
    audioText: "A planilha é uma folha quadriculada muito organizada. Toque na grade de quadradinhos!",
    hint: "Toque no centro da grade quadriculada.",
    zones: [
      { id: "excel-grid", label: "Grade de Quadradinhos", correct: true },
      { id: "top-formula", label: "Barra Superior", correct: false }
    ]
  },
  CELULA: {
    type: "sim-action",
    actionType: "select-star-cell",
    title: "Tocar na Célula com a Estrela",
    instruction: "Toque no quadradinho que tem uma estrelinha amarela!",
    audioText: "Cada quadradinho da planilha é uma célula. Toque na célula com a estrelinha!",
    hint: "Procure o quadradinho com a estrela amarela dentro e toque nele."
  },
  LINHAS: {
    type: "spot-finder",
    title: "A Linha Deitada (Horizontal)",
    instruction: "Toque na linha 1 que caminha deitada de um lado para o outro!",
    audioText: "As linhas no Excel ficam deitadas e têm números. Toque na fileira deitada da Linha 1!",
    hint: "Toque na primeira fileira deitada (Linha 1).",
    zones: [
      { id: "row-1", label: "Linha 1 (Deitada)", correct: true },
      { id: "col-c", label: "Coluna C", correct: false }
    ]
  },
  COLUNAS: {
    type: "spot-finder",
    title: "A Coluna em Pé (Vertical)",
    instruction: "Toque na coluna A que fica em pé, de cima para baixo!",
    audioText: "As colunas ficam em pé como postes e usam letras. Toque na Coluna A!",
    hint: "Toque na primeira fileira em pé (Coluna A).",
    zones: [
      { id: "col-a", label: "Coluna A (Em pé)", correct: true },
      { id: "row-3", label: "Linha 3", correct: false }
    ]
  },
  DADOS: {
    type: "slot-puzzle",
    title: "Colocar a Maçã na Célula",
    instruction: "Guarde a maçã dentro do quadradinho da planilha!",
    audioText: "Dados são as informações que colocamos nas células. Encaixe a fruta no quadradinho.",
    hint: "Toque na maçã para guardá-la na célula.",
    targetLabel: "Quadradinho da Célula",
    targetIcon: "grid_view",
    choices: [
      { name: "Maçã Vermelha", symIcon: "nutrition", correct: true },
      { name: "Nuvem", symIcon: "cloud", correct: false }
    ]
  },
  NUMERO: {
    type: "sim-action",
    actionType: "pick-count-3",
    title: "Contar 3 Estrelas",
    instruction: "Quantas estrelas você vê? (1, 2, 3) Toque no botão [ 3 ]!",
    audioText: "O Excel nos ajuda a contar números. Conte as estrelas e toque no botão do número 3!",
    hint: "Toque no botão com o número 3."
  },
  TABELA: {
    type: "slot-puzzle",
    title: "Colocar o Título na Tabela",
    instruction: "Encaixe a etiqueta FRUTAS no cabeçalho da tabela!",
    audioText: "Tabelas têm títulos para a gente saber o que está escrito. Encaixe o título Frutas no topo da tabela.",
    hint: "Toque na etiqueta Frutas.",
    targetLabel: "Cabeçalho da Tabela",
    targetIcon: "table_chart",
    choices: [
      { name: "Etiqueta FRUTAS", symIcon: "label", correct: true },
      { name: "Giz", symIcon: "edit", correct: false }
    ]
  },
  SELECIONAR: {
    type: "sim-action",
    actionType: "click-green-cell",
    title: "Selecionar a Célula no Excel",
    instruction: "Dê um clique na célula para ver o contorno verde acender!",
    audioText: "Quando selecionamos uma célula, ela ganha uma borda verde bonita. Toque no quadradinho!",
    hint: "Toque no quadradinho do meio para selecionar."
  },
  SOMA: {
    type: "sim-action",
    actionType: "sum-result-4",
    title: "A Soma Divertida: 2 + 2 = 4",
    instruction: "2 maçãs mais 2 maçãs são 4 maçãs! Toque no botão [ 4 ]!",
    audioText: "O Excel calcula somas na hora. Dois mais dois é igual a quatro. Toque no número 4!",
    hint: "Toque no botão com o número 4."
  }
};

function makeGame(plan, index) {
  const card = plan.topics[index % plan.topics.length];
  const def = topicGameDefs[card.term];
  if (def) {
    return {
      type: def.type,
      title: def.title,
      text: def.instruction,
      audioText: def.audioText,
      hint: def.hint,
      topic: card,
      data: def
    };
  }
  return {
    type: "sim-action",
    title: "Explorar " + card.name,
    text: "Toque no botão colorido para completar a missão!",
    audioText: "Toque no botão colorido para praticar com o Byte!",
    hint: "Toque no botão central.",
    topic: card,
    data: { actionType: "generic-touch", name: card.name }
  };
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
        { title: "Veja a Imagem", text: lessonCopy(card, 0), image: cardPhoto, stepType: "observe", tag: "Foto real: " + card.name + " · Reconhecimento do objeto" },
        { title: "Entenda a Ideia", text: lessonCopy(card, 1), image: cardPhoto, stepType: "concept", tag: "Conceito essencial: " + card.name + " · Para que serve" },
        { title: "Como Usar", text: lessonCopy(card, 2), image: cardPhoto, stepType: "practice", tag: "Prática guiada: " + card.name + " · Ação prática e segura" }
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

const mascotScreenMessages = {
  welcome: [
    "Olá! Eu sou o Byte! Seja muito bem-vindo ao nosso cantinho de aprender informática brincando!",
    "Aqui não há pressa e nem relógio correndo. Toque no botão verde lá embaixo quando quiser começar!",
    "Você pode tocar em mim sempre que quiser uma palavra amiga ou uma dica carinhosa!"
  ],
  home: [
    "Olá de novo! Que alegria ver você aqui. Qual missão vamos explorar juntos hoje?",
    "Olhe o card da missão em destaque ou escolha sua aventura favorita para aprender!",
    "Lembre-se: no Byte, cada pequena tentativa é uma grande vitória!"
  ],
  profile: [
    "Aqui você escolhe como prefere aprender: com mais calma ou no ritmo padrão.",
    "Isso não é uma prova nem avaliação! Você pode trocar o ritmo nas configurações sempre que quiser.",
    "No ritmo calmo, nós temos mais pausas e sons suaves para o seu conforto."
  ],
  tutorial: [
    "Vamos praticar os movimentos juntos! Toque no botão colorido para sentir como é fácil.",
    "Arraste a estrelinha com carinho até o quadro. Solte com calma quando ela estiver no lugar!",
    "Quando terminar cada passo, é só tocar no botão verde de avançar para continuarmos a jornada!"
  ],
  modules: [
    "Bem-vindo ao Mapa de Aventuras! Aqui você encontra todas as etapas do computador.",
    "Você pode escolher qualquer categoria e rever as missões que já completou quando quiser!",
    "As missões com estrelinhas douradas mostram tudo o que você já conquistou com o Byte!"
  ],
  lesson: [
    "Veja com calma a imagem e leia o texto. Cada parte do computador tem uma função muito especial!",
    "Se cansar de ler, toque no botão Ouvir que eu leio todo o texto para você com carinho.",
    "Depois de observar bem esta etapa, toque em Próxima lição para continuarmos!"
  ],
  activity: [
    "Leia a perguntinha com calma. Olhe para a foto antes de escolher a resposta!",
    "Se tiver dúvida, toque no botão de Ver Dica Mágica que eu te ajudo na hora!",
    "Tudo bem tentar de novo se errar! Aqui não existe pressão e você pode tentar até acertar."
  ],
  game: [
    "Hora da diversão! Encaixe os cartões certos no quadro de resposta para vencer o desafio.",
    "Olhe a foto e o texto com carinho. Você pode arrastar com o dedo ou tocar para selecionar!",
    "Muito bem! Encaixar as peças exercita sua memória e coordenação!"
  ],
  crossword: [
    "Encontre as palavras escondidas na grade! Elas podem estar deitadas ou em pé.",
    "Você pode arrastar o dedo pelas letras ou tocar na primeira e na última letrinha da palavra.",
    "Dê uma olhadinha na lista ao lado para ver quais palavras ainda faltam encontrar!"
  ],
  complete: [
    "Viva! Que orgulho de você! Você completou esta missão com muita dedicação e carinho!",
    "Olhe só o seu troféu brilhando! Você provou que com calma a gente aprende tudo!",
    "Toque para ir ao Mapa de Aventuras ou voltar para a página inicial!"
  ],
  settings: [
    "Nesta tela você personaliza o Byte do seu jeitinho: sons, música de fundo, voz e movimento.",
    "Se preferir um ambiente ainda mais calmo, experimente ativar a opção Menos Estímulos.",
    "Você também pode ajustar o volume e a velocidade da minha voz aqui!"
  ],
  adult: [
    "Este é o seu painel de conquistas! Aqui você vê todas as aventuras completadas e medalhas ganhas.",
    "Cada estrelinha representa seu esforço e perseverança no aprendizado de informática.",
    "Acompanhe o seu progresso com alegria! O mais importante é o prazer de aprender no seu tempo."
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
  return "<span class=\"sym " + (className || "") + "\" aria-hidden=\"true\">" + name + "</span>";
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
const moduleStages = ["lesson", "activity", "game", "crossword"];
let progressModuleKey = null;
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
  haptics: savedSettings.haptics === true,
  lessonSwipe: savedSettings.lessonSwipe === true,
  comfortBefore: readStoredObject("byte-comfort-before", null),
  activeModulePage: null,
  activeModule: null,
  modulePage: 0,
  settingsPanel: "visual",
  progressCategory: "computer",
  progressPage: 0,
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
  touchCrosswordStart: null,
  touchSelectedCard: null,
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
  return { lesson: true, activity: lessons, game: questions, crossword: questions && (done || state.gameSolved), complete: done };
}

function accessibleModulePage(page) {
  const access = moduleAccess();
  if (access[page]) return page;
  return !access.activity ? "lesson" : !access.game ? "activity" : !access.crossword ? "game" : "crossword";
}

function saveModuleProgress() {
  const key = moduleProgressKey();
  if (progressModuleKey !== key) return;
  moduleProgress[key] = {
    lessons: state.lessonsCompleted.slice(), questions: state.questionsCompleted.slice(),
    lessonIndex: state.lessonIndex, questionIndex: state.questionIndex,
    gameStep: state.gameStep, gameSolved: state.gameSolved,
    foundWords: state.foundWords.slice(), round: state.round,
    crosswordStartedAt: state.crosswordStartedAt,
    page: state.activeModulePage || "lesson"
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
  state.gameSolved = moduleAccess().game && saved.gameSolved === true;
  const steps = (module.game.data || {}).steps || [];
  state.gameStep = moduleAccess().game ? index(saved.gameStep, steps.length + 1) : 0;
  state.foundWords = moduleAccess().crossword && Array.isArray(saved.foundWords) ? Array.from(new Set(saved.foundWords.filter(function (word) { return module.words.includes(word); }))) : [];
  state.round = Number.isSafeInteger(saved.round) && saved.round >= 0 ? saved.round : 0;
  state.crosswordStartedAt = Number.isFinite(saved.crosswordStartedAt) && saved.crosswordStartedAt > 0 ? saved.crosswordStartedAt : 0;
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
  const questionsDone = access.game;
  const gameDone = access.crossword;
  const crosswordDone = state.foundWords.length === module.words.length;

  const lessonProgress = lessonDone ? 1 : module.lessons.length ? (state.lessonsCompleted.length / module.lessons.length) : 0;
  const questionProgress = questionsDone ? 1 : module.questions.length ? (state.questionsCompleted.length / module.questions.length) : 0;
  const gameProgress = gameDone ? 1 : 0;
  const wordsProgress = module.words.length ? (state.foundWords.length / module.words.length) : 0;
  const percentage = Math.round((lessonProgress + questionProgress + gameProgress + wordsProgress) / 4 * 100);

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
      id: "game",
      icon: "extension",
      label: "Jogo",
      badge: gameDone ? "OK" : "Mesa",
      current: phase === "game",
      done: gameDone,
      target: "game"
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
  const inModule = ["lesson", "activity", "game", "crossword", "complete"].includes(state.page);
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
  const pageLabels = { home: "Início", modules: "Mapa de aventuras", lesson: "Veja", activity: "Pratique", game: "Jogo", crossword: "Caça-palavras", complete: "Missão concluída", profile: "Perfil de apoio", tutorial: "Tutorial", settings: "Ajustes", adult: "Progresso" };
  const desktopToolbar = state.page === "welcome" ? "" :
    ("<div class=\"desktop-toolbar\"><div class=\"desktop-context\"><span>Você está em</span><strong>" + esc(pageLabels[state.page] || "Byte") + "</strong></div><div class=\"desktop-toolbar-actions\">" + sessionReturnHtml + voiceToggle + voicePanel + "</div></div>");
  return "<a class=\"skip-link\" href=\"#main-content\">Ir para a atividade</a><div class=\"shell page-shell-" + state.page + (state.page !== "welcome" ? " has-app-navigation" : "") + "\" data-page=\"" + state.page + "\"><header class=\"topbar\"><button class=\"brand\" " + action("go", ["home"]) + " aria-label=\"Voltar ao início\"><img class=\"brand-logo\" src=\"" + asset.logo + "\" alt=\"Byte\"></button><nav class=\"nav app-navigation\" aria-label=\"Navegação principal\">" + navigation + "</nav>" + comfortShortcut + "</header>" + desktopToolbar + "<main id=\"main-content\" class=\"page page-" + state.page + (inModule ? " has-journey" : "") + "\" tabindex=\"-1\">" + content + (inModule ? moduleJourney(state.page) : "") + "</main></div>";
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
  const graphic = document.getElementById("byte-mascot-template").content.firstElementChild.cloneNode(true);
  if (className) graphic.setAttribute("class", "byte-static " + className);
  return graphic.outerHTML;
}

function mascotButton(className) {
  return "<button class=\"mascot-button " + (className || "") + "\" data-no-sound=\"true\" " + action("mascotInteract", []) + " aria-label=\"Fazer o Byte pular e receber uma dica\">" + mascotGraphic() + "</button>";
}

function startLearning() {
  if (!state.tutorialDone) {
    go("tutorial");
  } else if (!state.level) {
    go("profile");
  } else if (!state.completed["computer-0"]) {
    openModule("computer", 0);
  } else {
    let nextMod = null;
    const cats = categories || [];
    for (let i = 0; i < cats.length; i++) {
      const c = cats[i];
      for (let m = 0; m < c.modules.length; m++) {
        if (!state.completed[c.key + "-" + m]) {
          nextMod = { catKey: c.key, index: m };
          break;
        }
      }
      if (nextMod) break;
    }
    if (nextMod) {
      openModule(nextMod.catKey, nextMod.index);
    } else {
      go("modules");
    }
  }
}

function home() {
  const category = currentCategory();
  const completedKeys = Object.keys(state.completed).filter(function (k) { return state.completed[k]; });
  const completedCount = completedKeys.length;

  let buttonLabel = "Começar a aprender";
  let missionTitle = "Conhecendo o Monitor";
  let missionSub = "Sua primeira aventura com o Byte";
  let missionIcon = topicPhoto("MONITOR");
  let missionCategory = "Computador e Windows";
  let isFirstModule = !state.completed["computer-0"];

  if (!state.tutorialDone) {
    buttonLabel = "Começar Treino de Gestos";
    missionTitle = "Treino de Gestos do Byte";
    missionSub = "Aprenda a tocar e arrastar sem pressa";
    missionIcon = topicPhoto("ARRASTAR");
  } else if (!state.level) {
    buttonLabel = "Escolher Meu Perfil";
    missionTitle = "Seu Ritmo de Apoio";
    missionSub = "Defina quanto apoio você deseja nas lições";
    missionIcon = topicPhoto("MONITOR");
  } else if (isFirstModule) {
    buttonLabel = "Começar 1ª Missão: O Monitor";
    missionTitle = "Módulo 1: O Monitor";
    missionSub = "Aprenda o que é a tela do computador com imagens e jogos";
    missionIcon = topicPhoto("MONITOR");
  } else {
    buttonLabel = "Continuar Aventuras";
    let nextMod = null;
    const cats = categories || [];
    for (let i = 0; i < cats.length; i++) {
      const c = cats[i];
      for (let m = 0; m < c.modules.length; m++) {
        if (!state.completed[c.key + "-" + m]) {
          nextMod = { cat: c, mod: c.modules[m], index: m };
          break;
        }
      }
      if (nextMod) break;
    }
    if (nextMod) {
      missionTitle = nextMod.mod.title;
      missionSub = "Próxima missão recomendada em " + nextMod.cat.label;
      missionIcon = nextMod.mod.photo || nextMod.mod.icon;
      missionCategory = nextMod.cat.label;
    } else {
      missionTitle = "Todas as Missões Concluídas!";
      missionSub = "Parabéns, você completou todas as lições do Byte!";
    }
  }

  const bubbleMessage = getMascotMessageForScreen("home", false);

  const trophyBar = completedCount > 0 ?
    ("<div class=\"trophy-summary-bar\">" +
      "<div class=\"trophy-summary-left\">" +
        sym("emoji_events", "trophy-summary-icon") +
        "<div><b>" + completedCount + " missões concluídas!</b><small>Você está indo muito bem.</small></div>" +
      "</div>" +
      "<button class=\"secondary-button icon-button trophy-map-btn\" " + action("go", ["modules"]) + ">" +
        sym("explore", "button-icon") + " <span>Ver Mapa de Aventuras</span>" +
      "</button>" +
    "</div>") : "";

  const missionCard = "<div class=\"mission-focus-card\">" +
    "<div class=\"mission-focus-badge\">" +
      sym(isFirstModule ? "flag" : "play_circle", "focus-badge-icon") +
      "<span>" + (isFirstModule ? "SUA PRIMEIRA MISSÃO" : "SUA MISSÃO AGORA") + "</span>" +
    "</div>" +
    "<div class=\"mission-focus-body\">" +
      "<div class=\"mission-focus-visual\">" +
        "<img src=\"" + missionIcon + "\" alt=\"" + esc(missionTitle) + "\" onerror=\"this.onerror=null;this.src='assets/images/photos/default-topic.jpg'\">" +
      "</div>" +
      "<div class=\"mission-focus-info\">" +
        "<span class=\"mission-category-tag\">" + esc(missionCategory) + "</span>" +
        "<h2>" + esc(missionTitle) + "</h2>" +
        "<p>" + esc(missionSub) + "</p>" +
        "<div class=\"mission-meta-chips\">" +
          "<span>" + sym("visibility") + " Veja</span>" +
          "<span>" + sym("touch_app") + " Pratique</span>" +
          "<span>" + sym("extension") + " Jogo</span>" +
          "<span>" + sym("manage_search") + " Palavras</span>" +
        "</div>" +
      "</div>" +
    "</div>" +
    "<div class=\"mission-focus-actions\">" +
      "<button class=\"primary mission-play-btn\" " + action("startLearning", []) + ">" +
        sym("play_arrow", "play-icon") + " <span>" + esc(buttonLabel) + "</span> " + sym("arrow_forward", "arrow-icon") +
      "</button>" +
    "</div>" +
  "</div>";

  const supportGrid = "<div class=\"home-support-grid\">" +
    "<button class=\"home-support-card\" " + action("go", ["tutorial"]) + ">" +
      "<div class=\"support-card-icon tutorial-icon-bg\">" + sym("school") + "</div>" +
      "<div class=\"support-card-text\">" +
        "<b>Como Usar o Byte</b>" +
        "<small>Treine o clique e o arraste de forma simples</small>" +
      "</div>" +
      sym("chevron_right", "support-chevron") +
    "</button>" +
    "<button class=\"home-support-card\" " + action("go", ["profile"]) + ">" +
      "<div class=\"support-card-icon profile-icon-bg\">" + sym("volunteer_activism") + "</div>" +
      "<div class=\"support-card-text\">" +
        "<b>Perfil de Conforto</b>" +
        "<small>Ajuste o nível de apoio e ritmo</small>" +
      "</div>" +
      sym("chevron_right", "support-chevron") +
    "</button>" +
  "</div>";

  const principlesBar = "<div class=\"principles-bar\" aria-label=\"Princípios do Byte\">" +
    "<div class=\"principle-item\">" +
      sym("schedule", "principle-icon") +
      "<span><b>Sem pressa</b><small>Você tem todo o tempo do mundo</small></span>" +
    "</div>" +
    "<div class=\"principle-item\">" +
      sym("favorite", "principle-icon") +
      "<span><b>Sem erros chatos</b><small>Tente quantas vezes quiser</small></span>" +
    "</div>" +
    "<div class=\"principle-item\">" +
      sym("star", "principle-icon") +
      "<span><b>Aprenda no seu ritmo</b><small>Passo a passo com o Byte</small></span>" +
    "</div>" +
  "</div>";

  const heroStationTop = "<div class=\"hero-station-top\">" +
    "<div class=\"hero-station-greeting\">" +
      "<h1>Olá, Explorador!</h1>" +
      "<p>Descubra a informática com imagens e jogos, no seu ritmo.</p>" +
    "</div>" +
    "<div class=\"hero-station-mascot-zone\">" +
      mascotButton("home-mascot") +
      "<div class=\"mascot-speech-container\">" +
        "<div id=\"mascotBubble\" class=\"mascot-bubble\" aria-live=\"polite\">" + esc(bubbleMessage) + "</div>" +
        "<button class=\"mascot-listen-pill\" " + action("speak", [bubbleMessage]) + " aria-label=\"Ouvir dica do Byte\">" +
          sym("hearing", "listen-icon") + " <span>Ouvir o Byte</span>" +
        "</button>" +
      "</div>" +
    "</div>" +
  "</div>";

  return layout(
    "<section class=\"hero-station-section\">" +
      "<div class=\"card hero-station-card\">" +
        "<div class=\"home-desktop-grid\">" +
          "<div class=\"home-left-col\">" +
            heroStationTop +
            principlesBar +
          "</div>" +
          "<div class=\"home-right-col\">" +
            trophyBar +
            missionCard +
            supportGrid +
          "</div>" +
        "</div>" +
      "</div>" +
    "</section>"
  );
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
    bubble.innerHTML = esc(message);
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
    const bold = bubble.querySelector("b");
    if (bold) bold.textContent = message;
    else bubble.textContent = message;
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
    stepTitle = "Praticar o Toque";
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
    stepTitle = "Mesa de Encaixe";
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
    stepTitle = "O Botão de Avançar";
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

  const doneLabel = step === 2 && isDone ? "Concluir Treino e Começar!" : "Próximo passo";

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

function findNextAdventure(category) {
  for (let i = 0; i < category.modules.length; i++) {
    if (!state.completed[category.key + "-" + i]) {
      return { module: category.modules[i], index: i, isDone: false };
    }
  }
  return { module: category.modules[0], index: 0, isDone: true };
}

function modulesPage() {
  if (!state.completed["computer-0"]) {
    openModule("computer", 0);
    return "";
  }

  const category = currentCategory();
  const completedCount = Object.keys(state.completed).length;
  const completedCategory = category.modules.filter(function (_, index) { return state.completed[category.key + "-" + index]; }).length;
  const nextAdv = findNextAdventure(category);
  const overallPct = Math.round((completedCount / totalModules) * 100);
  const catPct = Math.round((completedCategory / category.modules.length) * 100);
  const modulePageSize = 6;
  const modulePageCount = Math.max(1, Math.ceil(category.modules.length / modulePageSize));
  state.modulePage = Math.max(0, Math.min(modulePageCount - 1, state.modulePage || 0));
  const modulePageStart = state.modulePage * modulePageSize;
  const visibleModules = category.modules.map(function (module, index) {
    return { module: module, index: index };
  }).slice(modulePageStart, modulePageStart + modulePageSize);

  const mascotSpeech = getMascotMessageForScreen("modules", false);
  const mascotHeader = "<div class=\"modules-mascot-zone\">" +
    mascotButton("modules-mascot") +
    "<div class=\"modules-speech-bubble\" id=\"mascotBubble\">" +
      "<b>" + esc(mascotSpeech) + "</b>" +
      "<button class=\"mascot-listen-pill\" " + action("speak", [mascotSpeech]) + " aria-label=\"Ouvir dica do Byte\">" +
        sym("hearing", "listen-icon") + " <span>Ouvir o Byte</span>" +
      "</button>" +
    "</div>" +
  "</div>";

  const headHtml = "<div class=\"module-picker-head\">" +
    "<div class=\"picker-title-group\">" +
      "<span class=\"eyebrow\">" + sym("explore", "inline-icon") + " MAPA DE AVENTURAS</span>" +
      mascotHeader +
      "<h1>Escolha sua próxima aventura</h1>" +
      "<p>Explore com calma e no seu próprio ritmo. Siga a missão recomendada em destaque ou escolha qualquer fase da trilha abaixo.</p>" +
    "</div>" +
    "<div class=\"overall-progress-card\">" +
      "<div class=\"progress-info\">" +
        "<span>Progresso geral</span>" +
        "<strong>" + overallPct + "%</strong>" +
      "</div>" +
      "<div class=\"progress\"><i style=\"width:" + overallPct + "%\"></i></div>" +
      "<small>" + sym("emoji_events", "mini-icon") + " " + completedCount + " de " + totalModules + " aventuras concluídas</small>" +
    "</div>" +
  "</div>";

  const heroBadgeText = nextAdv.isDone ? "ÁREA COMPLETA! ⭐" : "SUA PRÓXIMA MISSÃO";
  const heroButtonLabel = nextAdv.isDone ? "Jogar Novamente" : "Continuar Esta Aventura";
  const heroIcon = nextAdv.isDone ? "refresh" : "play_arrow";
  const heroDesc = nextAdv.isDone ? "Você já completou todos os módulos desta área! Pode jogar novamente para reforçar com tranquilidade." : nextAdv.module.description;

  const heroCardHtml = "<div class=\"hero-adventure-card\" style=\"--cat-color:" + category.color + "\">" +
    "<div class=\"hero-adv-visual\">" +
      "<span class=\"hero-adv-badge\">" + sym("star", "mini-star") + " " + heroBadgeText + "</span>" +
      "<div class=\"hero-icon-container\"><img class=\"hero-adv-icon\" src=\"" + (nextAdv.module.photo || nextAdv.module.icon) + "\" alt=\"Imagem de " + esc(nextAdv.module.topic.name) + "\" onerror=\"this.onerror=null;this.src='assets/images/photos/default-topic.jpg'\"></div>" +
    "</div>" +
    "<div class=\"hero-adv-info\">" +
      "<span class=\"hero-adv-tag\" style=\"background:" + category.color + "18; color:" + category.color + "\">" + esc(category.label) + " · Fase " + String(nextAdv.index + 1).padStart(2, "0") + "</span>" +
      "<h2>" + esc(nextAdv.module.title) + "</h2>" +
      "<p>" + esc(heroDesc) + "</p>" +
      "<div class=\"hero-adv-meta\">" +
        "<span>" + sym("visibility", "meta-icon") + " 3 Etapas</span>" +
        "<span>" + sym("touch_app", "meta-icon") + " 16 Perguntas</span>" +
        "<span>" + sym("extension", "meta-icon") + " Jogo</span>" +
        "<span>" + sym("manage_search", "meta-icon") + " Caça-Palavras</span>" +
      "</div>" +
    "</div>" +
    "<div class=\"hero-adv-action\">" +
      "<button class=\"primary hero-play-btn\" " + action("openModule", [category.key, nextAdv.index]) + ">" +
        sym(heroIcon, "hero-btn-icon") +
        "<span>" + heroButtonLabel + "</span>" +
        sym("arrow_forward", "hero-btn-arrow") +
      "</button>" +
    "</div>" +
  "</div>";

  const categoriesHtml = "<div class=\"category-section-wrap\">" +
    "<div class=\"category-section-title\">" +
      "<h3>" + sym("category", "section-title-icon") + " Escolha uma Área de Aprendizado</h3>" +
      "<span class=\"category-hint\">Toque em um cartão para trocar de tema</span>" +
    "</div>" +
    "<div class=\"category-grid\" role=\"tablist\" aria-label=\"Áreas de aprendizagem\">" +
      categories.map(function (item) {
        const isSelected = state.activeCategory === item.key;
        const count = item.modules.filter(function (_, index) { return state.completed[item.key + "-" + index]; }).length;
        const itemPct = Math.round((count / item.modules.length) * 100);
        const isFullyDone = count === item.modules.length;
        return "<button class=\"category-card " + (isSelected ? "selected" : "") + "\" style=\"--category:" + item.color + "\" role=\"tab\" aria-selected=\"" + isSelected + "\" " + action("setCategory", [item.key]) + ">" +
          "<div class=\"cat-card-icon-wrap\" style=\"background:" + item.color + "18\">" +
            (item.logo ? "<img class=\"cat-card-logo\" src=\"" + item.logo + "\" alt=\"\">" : "") +
          "</div>" +
          "<div class=\"cat-card-details\">" +
            "<b>" + esc(item.label) + "</b>" +
            "<div class=\"cat-progress-mini\">" +
              "<div class=\"mini-bar\"><i style=\"width:" + itemPct + "%\"></i></div>" +
              "<small>" + count + "/" + item.modules.length + " concluídos</small>" +
            "</div>" +
          "</div>" +
          (isFullyDone ? "<span class=\"cat-star-done\" title=\"Área concluída!\">" + sym("verified", "cat-done-icon") + "</span>" : "") +
        "</button>";
      }).join("") +
    "</div>" +
  "</div>";

  const activeBannerHtml = "<div class=\"active-category-banner\" style=\"--category:" + category.color + "\">" +
    "<div class=\"active-cat-left\">" +
      "<span class=\"active-cat-logo-wrap\">" + (category.logo ? "<img class=\"active-cat-logo\" src=\"" + category.logo + "\" alt=\"\">" : "") + "</span>" +
      "<div>" +
        "<span class=\"eyebrow\">ÁREA ATIVA</span>" +
        "<h2>" + esc(category.title) + "</h2>" +
        "<p>" + esc(category.intro) + "</p>" +
      "</div>" +
    "</div>" +
    "<div class=\"active-cat-badge\">" +
      sym("emoji_events", "active-badge-trophy") +
      "<div>" +
        "<strong>" + completedCategory + " de " + category.modules.length + "</strong>" +
        "<span>fases concluídas (" + catPct + "%)</span>" +
      "</div>" +
    "</div>" +
  "</div>";

  const trailHtml = "<div class=\"adventure-trail-wrap\">" +
    "<div class=\"trail-header\">" +
      "<div>" +
        "<h3>" + sym("timeline", "section-title-icon") + " Trilha de Fases</h3>" +
        "<p>Escolha uma das fases desta página. Todas ficam disponíveis sem rolar a tela.</p>" +
      "</div>" +
      "<span class=\"pager-status\" aria-live=\"polite\">Página " + (state.modulePage + 1) + " de " + modulePageCount + "</span>" +
    "</div>" +
    "<div class=\"adventure-trail\" role=\"list\">" +
      visibleModules.map(function (entry) {
        const module = entry.module;
        const index = entry.index;
        const id = category.key + "-" + index;
        const done = Boolean(state.completed[id]);
        const isNext = index === nextAdv.index && !nextAdv.isDone;
        const phaseNum = String(index + 1).padStart(2, "0");

        let statusClass = "is-available";
        let statusBadge = "";
        let btnText = "Começar";
        let btnIcon = "arrow_forward";

        if (done) {
          statusClass = "is-done";
          statusBadge = "<span class=\"trail-tag-done\">" + sym("emoji_events", "tag-icon") + " Concluído</span>";
          btnText = "Jogar de novo";
          btnIcon = "refresh";
        } else if (isNext) {
          statusClass = "is-current";
          statusBadge = "<span class=\"trail-tag-current\">" + sym("star", "tag-icon") + " Recomendado Agora</span>";
          btnText = "Jogar agora";
          btnIcon = "play_arrow";
        }

        const stageName = module.stage || "Conhecer";
        const stageIndex = module.stageIndex !== undefined ? module.stageIndex : 0;
        const stageBadgeClass = "stage-badge-" + (stageIndex % 3);

        return "<div class=\"trail-node " + statusClass + "\" role=\"listitem\">" +
          "<div class=\"trail-step-circle\">" +
            (done ? sym("check", "circle-icon") : isNext ? sym("play_arrow", "circle-icon") : "<span>" + (index + 1) + "</span>") +
          "</div>" +
          "<button class=\"trail-card " + statusClass + "\" " + action("openModule", [category.key, index]) + ">" +
            "<div class=\"trail-icon-box\">" +
              "<img class=\"trail-icon\" src=\"" + (module.photo || module.icon) + "\" alt=\"Imagem de " + esc(module.topic.name) + "\" onerror=\"this.onerror=null;this.src='assets/images/photos/default-topic.jpg'\">" +
            "</div>" +
            "<div class=\"trail-info\">" +
              "<div class=\"trail-title-row\">" +
                "<span class=\"trail-phase-tag\">Fase " + phaseNum + "</span>" +
                "<span class=\"trail-stage-pill " + stageBadgeClass + "\">" + stageName + "</span>" +
                statusBadge +
              "</div>" +
              "<h4>" + esc(module.title) + "</h4>" +
              "<p>" + (done ? "Missão concluída! Toque para revisar e se divertir quando quiser." : "3 etapas de explicação · 16 perguntas · jogo · caça-palavras") + "</p>" +
            "</div>" +
            "<div class=\"trail-action-btn\">" +
              "<span>" + btnText + "</span>" +
              sym(btnIcon, "trail-btn-icon") +
            "</div>" +
          "</button>" +
        "</div>";
      }).join("") +
    "</div>" +
    "<div class=\"desktop-pager module-pager\" role=\"group\" aria-label=\"Páginas de fases\">" +
      "<button class=\"secondary-button\" " + action("setModulePage", [state.modulePage - 1]) + (state.modulePage === 0 ? " disabled" : "") + ">" + sym("arrow_back") + "<span>Página anterior</span></button>" +
      "<div class=\"pager-dots\" aria-hidden=\"true\">" + Array.from({ length: modulePageCount }, function (_, index) { return "<i class=\"" + (index === state.modulePage ? "current" : "") + "\"></i>"; }).join("") + "</div>" +
      "<button class=\"secondary-button\" " + action("setModulePage", [state.modulePage + 1]) + (state.modulePage >= modulePageCount - 1 ? " disabled" : "") + "><span>Próxima página</span>" + sym("arrow_forward") + "</button>" +
    "</div>" +
  "</div>";

  const desktopBody = "<div class=\"map-desktop-grid\">" +
    "<div class=\"map-sidebar-col\">" +
      heroCardHtml +
      categoriesHtml +
      activeBannerHtml +
    "</div>" +
    "<div class=\"map-trail-col\">" +
      trailHtml +
    "</div>" +
  "</div>";

  return layout("<section class=\"section module-picker\"><div class=\"map-card card\">" + headHtml + desktopBody + "</div></section>");
}

function setCategory(key) {
  saveModuleProgress();
  state.activeCategory = key;
  state.moduleIndex = 0;
  state.modulePage = 0;
  go("modules", { preserveScroll: true });
}

function setModulePage(page) {
  const total = Math.max(1, Math.ceil(currentCategory().modules.length / 6));
  state.modulePage = Math.max(0, Math.min(total - 1, Number(page) || 0));
  go("modules", { preserveScroll: true, skipNarration: true });
}

function openModule(categoryKey, index) {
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
  state.gameStep = 0;
  state.gameSolved = false;
  state.gameHintActive = false;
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
  restoreModuleProgress();
  state.activeModulePage = "lesson";
  go("lesson");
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
              "<img class=\"lesson-photo-img\" src=\"" + photoUrl + "\" alt=\"Foto real de " + esc(module.topic.name) + "\" onerror=\"this.onerror=null;this.src='assets/images/photos/default-topic.jpg'\">" +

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
            "<div class=\"module-badge question-topic-badge\"><img src=\"" + module.photo + "\" alt=\"\" class=\"badge-icon-img\"></div>" +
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
              "<img class=\"activity-photo-img\" src=\"" + photoUrl + "\" alt=\"Cena real de " + esc(questionTopicName) + "\" onerror=\"this.onerror=null;this.src='assets/images/photos/default-topic.jpg'\">" +

            "</div>" +
            "<div class=\"activity-support-actions\">" +
              "<button id=\"helpButton\" " + (answered ? "hidden " : "") + "class=\"help hint-btn\" " + action("showHint", [encodeURIComponent(item.hint || "Observe a foto e compare com o que aprendemos.")]) + ">" +
                "<img src=\"assets/images/context/magic-wand.svg\" alt=\"\" class=\"btn-wand-icon\"> " + helpText +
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
      "<img src=\"assets/images/context/magic-wand.svg\" alt=\"\" class=\"hint-wand-img\">" +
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
  return "<div class=\"next-step-actions\"><span class=\"next-step-label\">" + sym("check_circle", "feedback-icon") + " Muito bem!</span><button class=\"primary next-button\" " + (last ? action("go", ["game"]) : action("nextQuestion", [])) + ">" + (last ? sym("extension", "action-icon") + " <span>Avançar para o Jogo</span>" : sym("arrow_forward", "action-icon") + " <span>Próxima pergunta</span>") + "</button></div>";
}

function nextQuestion() {
  if (state.page !== "activity" || !moduleAccess().activity) return;
  if (state.speaking || !state.questionsCompleted.includes(state.questionIndex) || state.questionIndex >= currentModule().questions.length - 1) return;
  state.questionIndex += 1;
  go("activity");
}

function gamePointerOverDrop(event) {
  const target = document.querySelector(".game-drop-zone");
  if (!target) return false;
  const rect = target.getBoundingClientRect();
  const pad = 24;
  return event.clientX >= (rect.left - pad) && event.clientX <= (rect.right + pad) &&
    event.clientY >= (rect.top - pad) && event.clientY <= (rect.bottom + pad);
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

function renderGameCardSelection() {
  document.querySelectorAll(".game-choice").forEach(function (btn) {
    const idx = Number(btn.dataset.gameIndex);
    const isSelected = state.touchSelectedCard === idx;
    btn.classList.toggle("touch-selected-card", isSelected);
    let badge = btn.querySelector(".card-selected-badge");
    if (isSelected && !badge) {
      const span = document.createElement("span");
      span.className = "card-selected-badge";
      span.innerHTML = sym("check", "card-badge-icon");
      btn.appendChild(span);
    } else if (!isSelected && badge) {
      badge.remove();
    }
  });

  const dropZone = document.querySelector(".game-drop-zone");
  if (dropZone) {
    const hasSelection = state.touchSelectedCard !== null;
    dropZone.classList.toggle("waiting-touch-drop", hasSelection);
    const gameData = currentModule().game;
    const def = (gameData && gameData.data) || {};
    const choices = def.choices || [];
    const selectedCard = hasSelection ? choices[state.touchSelectedCard] : null;

    if (hasSelection) {
      dropZone.innerHTML = "<div class=\"drop-waiting-banner\"><span class=\"drop-touch-pointer\">👆</span> <b>" + esc(def.targetLabel || "Zona de Encaixe") + "</b><small class=\"drop-touch-callout\">Toque aqui para encaixar \"" + esc(selectedCard ? selectedCard.name : "o cartão") + "\"!</small></div>";
    } else {
      dropZone.innerHTML = "<div class=\"drop-prompt-banner\"><img class=\"drop-pecs-icon\" src=\"assets/images/pecs/pecs-drag.svg\" alt=\"\" onerror=\"this.onerror=null;this.src='assets/images/topics/desktop.svg'\"> <b>" + esc(def.targetLabel || "Zona de Encaixe") + "</b><small>Solte aqui ou toque no cartão certo</small></div>";
    }
  }
}

let lastGameCardTapTime = 0;

function handleGameCardTap(index) {
  const now = Date.now();
  if (now - lastGameCardTapTime < 80) return;
  lastGameCardTapTime = now;

  const gameData = currentModule().game;
  const def = (gameData && gameData.data) || {};

  if (def.type === "slot-puzzle") {
    if (state.touchSelectedCard === index) {
      state.touchSelectedCard = null;
      triggerHaptic("tap");
      gameChoose(index);
      return;
    }
    state.touchSelectedCard = index;
    triggerHaptic("tap");
    const choices = def.choices || [];
    const choiceName = (choices[index] && choices[index].name) || "cartão";
    updateGameInteraction("Cartão " + choiceName + " selecionado! Toque no quadro acima para encaixar.", "ready");
    renderGameCardSelection();
    return;
  }

  triggerHaptic("tap");
  gameChoose(index);
}

function confirmTouchDrop() {
  if (state.touchSelectedCard === null || state.speaking) return;
  const cardIndex = state.touchSelectedCard;
  state.touchSelectedCard = null;
  triggerHaptic("success");
  gameChoose(cardIndex);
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
  const cancelText = "Arraste cancelado. Você pode tentar novamente ou apenas tocar no cartão.";
  updateGameInteraction(cancelText, "incomplete");
}

function finishGameDrag(event) {
  if (!state.gameDragging || state.speaking) return;
  event.preventDefault();
  const drag = state.gameDragging;
  const overDrop = gamePointerOverDrop(event) || state.gameDropOver;
  const wasTap = !drag.moved;
  clearGameDrag();
  if (overDrop) {
    state.touchSelectedCard = null;
    triggerHaptic("success");
    gameChoose(drag.index);
  } else if (wasTap) {
    handleGameCardTap(drag.index);
  } else {
    cancelGameDrag();
  }
}

function renderSimActionStage(def, isDone) {
  const actionType = def.actionType;
  const pulseClass = state.gameHintActive ? " hint-target-pulse" : "";

  if (actionType === "monitor-power") {
    return "<div class=\"sim-stage monitor-sim-stage\">" +
      "<div class=\"monitor-sim-frame" + (isDone ? " screen-on" : " screen-off") + "\">" +
        (isDone ?
          "<div class=\"screen-celebration\"><img class=\"screen-mascot\" src=\"" + asset.mascot + "\" alt=\"Byte sorrindo\"><img class=\"screen-trophy-img\" src=\"assets/images/context/star-trophy.svg\" alt=\"\"><b>Olá, Explorador! Tela Ligada!</b></div>" :
          "<div class=\"screen-standby\"><img class=\"screen-device-icon\" src=\"assets/images/context/monitor-hd.svg\" alt=\"\"><span>Tela desligada</span><small>Toque no botão de energia abaixo</small></div>") +
        "<div class=\"monitor-bezel\"><button class=\"sim-power-btn" + (isDone ? " active" : "") + pulseClass + "\" " + action("gameAction", ["monitor-power"]) + " aria-label=\"Ligar monitor\">" +
          sym("power_settings_new") + " <span>" + (isDone ? "Monitor Ligado!" : "Ligar Monitor") + "</span>" +
        "</button></div>" +
      "</div>" +
      "<div class=\"monitor-stand\"></div>" +
    "</div>";
  }

  if (actionType === "power-cpu") {
    return "<div class=\"sim-stage cpu-sim-stage\">" +
      "<div class=\"cpu-sim-frame" + (isDone ? " cpu-on" : "") + "\">" +
        "<div class=\"cpu-visual-header\"><img class=\"cpu-device-icon\" src=\"assets/images/context/cpu-tower.svg\" alt=\"\"></div>" +
        "<div class=\"cpu-vent\"><span class=\"cpu-led" + (isDone ? " led-green" : " led-off") + "\"></span></div>" +
        "<button class=\"sim-cpu-power-btn" + (isDone ? " active" : "") + pulseClass + "\" " + action("gameAction", ["power-cpu"]) + " aria-label=\"Ligar computador\">" +
          sym("power_settings_new", "power-glyph") +
          "<b>" + (isDone ? "Computador Ligado!" : "Ligar Computador") + "</b>" +
        "</button>" +
        (isDone ? "<div class=\"cpu-status-text\">" + sym("check_circle") + " Sistema pronto para usar!</div>" : "") +
      "</div>" +
    "</div>";
  }

  if (actionType === "press-key") {
    return "<div class=\"sim-stage keyboard-sim-stage\">" +
      "<div class=\"keyboard-device-header\"><img class=\"keyboard-device-img\" src=\"assets/images/context/keyboard-mech.svg\" alt=\"\"></div>" +
      "<div class=\"sim-screen-preview\">" +
        "<span>Texto na tela: </span>" +
        "<strong class=\"typed-result\">" + (isDone ? "★ ESTRELA MÁGICA ★" : "...") + "</strong>" +
      "</div>" +
      "<div class=\"keyboard-sim-frame\">" +
        "<div class=\"key-row\">" +
          "<span class=\"key-cap dummy\">Q</span><span class=\"key-cap dummy\">W</span><span class=\"key-cap dummy\">E</span><span class=\"key-cap dummy\">R</span>" +
        "</div>" +
        "<div class=\"key-row special-row\">" +
          "<button class=\"key-cap key-star" + (isDone ? " key-pressed" : "") + pulseClass + "\" " + action("gameAction", ["press-key"]) + " aria-label=\"Tecla da Estrela\">" +
            sym("star", "key-star-icon") + " <b>ESTRELA</b>" +
          "</button>" +
        "</div>" +
      "</div>" +
    "</div>";
  }

  if (actionType === "magic-click") {
    return "<div class=\"sim-stage click-sim-stage\">" +
      "<button class=\"magic-bubble-btn" + (isDone ? " bubble-popped" : "") + pulseClass + "\" " + action("gameAction", ["magic-click"]) + " aria-label=\"Clique no botão do Byte\">" +
        (isDone ?
          "<img class=\"bubble-pecs-img\" src=\"assets/images/context/star-trophy.svg\" alt=\"\"><b>Clique Perfeito! Parabéns!</b>" :
          "<img class=\"bubble-pecs-img\" src=\"assets/images/pecs/pecs-click.svg\" alt=\"\"><b>Toque aqui no Byte!</b><small>Dê 1 clique suave</small>") +
      "</button>" +
    "</div>";
  }

  if (actionType === "webcam-snap") {
    return "<div class=\"sim-stage camera-sim-stage\">" +
      "<div class=\"webcam-device-top\"><img class=\"webcam-top-img\" src=\"assets/images/context/webcam-hd.svg\" alt=\"\"></div>" +
      "<div class=\"webcam-viewfinder" + (isDone ? " photo-taken" : "") + "\">" +
        "<img class=\"webcam-mascot\" src=\"" + asset.mascot + "\" alt=\"Byte acenando\">" +
        (isDone ? "<div class=\"photo-flash\"><img class=\"flash-star-img\" src=\"assets/images/context/star-trophy.svg\" alt=\"\"> <span>Foto Revelada! Ficou linda!</span></div>" : "") +
      "</div>" +
      "<button class=\"camera-shutter-btn" + (isDone ? " active" : "") + pulseClass + "\" " + action("gameAction", ["webcam-snap"]) + ">" +
        sym("photo_camera") + " <span>" + (isDone ? "Foto Salva!" : "Tirar Foto do Byte") + "</span>" +
      "</button>" +
    "</div>";
  }

  if (actionType === "mic-talk") {
    return "<div class=\"sim-stage mic-sim-stage\">" +
      "<div class=\"mic-device-top\"><img class=\"mic-top-img\" src=\"assets/images/context/mic-studio.svg\" alt=\"\"></div>" +
      "<div class=\"mic-sound-zone" + (isDone ? " sound-active" : "") + "\">" +
        "<div class=\"sound-wave wave-1\"></div><div class=\"sound-wave wave-2\"></div><div class=\"sound-wave wave-3\"></div><div class=\"sound-wave wave-4\"></div><div class=\"sound-wave wave-5\"></div>" +
      "</div>" +
      "<button class=\"mic-toggle-btn" + (isDone ? " active" : "") + pulseClass + "\" " + action("gameAction", ["mic-talk"]) + ">" +
        sym("mic") + " <span>" + (isDone ? "Microfone Ativado!" : "Ativar Microfone") + "</span>" +
      "</button>" +
    "</div>";
  }

  if (actionType === "print-page") {
    return "<div class=\"sim-stage printer-sim-stage\">" +
      "<div class=\"printer-device\">" +
        "<div class=\"printer-device-header\"><img class=\"printer-top-img\" src=\"assets/images/context/printer-color.svg\" alt=\"\"></div>" +
        "<div class=\"printer-slot\">" +
          "<div class=\"printer-sheet" + (isDone ? " sheet-out" : "") + "\">" +
            "<img class=\"sheet-star-img\" src=\"assets/images/context/star-trophy.svg\" alt=\"\"> <b>Desenho do Byte Impresso!</b>" +
          "</div>" +
        "</div>" +
      "</div>" +
      "<button class=\"print-action-btn" + (isDone ? " active" : "") + pulseClass + "\" " + action("gameAction", ["print-page"]) + ">" +
        sym("print") + " <span>" + (isDone ? "Folha Impressa!" : "Imprimir Folha") + "</span>" +
      "</button>" +
    "</div>";
  }

  if (actionType === "pick-wallpaper") {
    return "<div class=\"sim-stage wallpaper-sim-stage\">" +
      "<div class=\"desktop-preview-box" + (isDone ? " wallpaper-changed" : "") + "\" id=\"desktopPreview\">" +
        "<div class=\"preview-taskbar\"><img class=\"win-taskbar-logo\" src=\"assets/images/context/windows-11-logo.png\" alt=\"Windows\"></div>" +
        "<b>" + (isDone ? "Papel de Parede Novo!" : "Escolha a cor do fundo:") + "</b>" +
      "</div>" +
      "<div class=\"color-options-row\">" +
        "<button class=\"color-choice-btn color-sky" + pulseClass + "\" " + action("gameAction", ["pick-wallpaper", "sky"]) + ">" + sym("palette") + " Azul Céu</button>" +
        "<button class=\"color-choice-btn color-mint" + pulseClass + "\" " + action("gameAction", ["pick-wallpaper", "mint"]) + ">" + sym("palette") + " Verde Menta</button>" +
        "<button class=\"color-choice-btn color-lavender" + pulseClass + "\" " + action("gameAction", ["pick-wallpaper", "lavender"]) + ">" + sym("palette") + " Lavanda</button>" +
      "</div>" +
    "</div>";
  }

  if (actionType === "close-window") {
    return "<div class=\"sim-stage window-sim-stage\">" +
      (isDone ?
        "<div class=\"window-closed-box\">" + sym("check_circle", "closed-icon") + " <b>Janela fechada com sucesso!</b><small>Você usou o botão correto.</small></div>" :
        "<div class=\"sim-window-box\">" +
          "<div class=\"sim-window-titlebar\">" +
            "<span>" + sym("desktop_windows") + " Meu Programa</span>" +
            "<div class=\"win-buttons\">" +
              "<span class=\"win-btn min\">-</span><span class=\"win-btn max\">□</span>" +
              "<button class=\"win-btn close" + pulseClass + "\" " + action("gameAction", ["close-window"]) + " aria-label=\"Fechar janela no X\">X</button>" +
            "</div>" +
          "</div>" +
          "<div class=\"sim-window-body\"><p>Conteúdo da janela aberta.</p><small>Toque no X para fechar.</small></div>" +
        "</div>") +
    "</div>";
  }

  if (actionType === "open-start") {
    return "<div class=\"sim-stage start-sim-stage\">" +
      (isDone ?
        "<div class=\"start-menu-open-box\">" +
          "<div class=\"start-menu-header\"><img class=\"win-menu-logo\" src=\"assets/images/context/windows-11-logo.png\" alt=\"Windows\"> <b>Menu Iniciar Aberto!</b></div>" +
          "<div class=\"start-menu-apps\"><span>" + sym("apps") + " Word</span><span>" + sym("apps") + " Desenho</span><span>" + sym("apps") + " Jogos</span></div>" +
        "</div>" :
        "<div class=\"start-prompt-box\">" +
          "<p>Toque no botão com o símbolo do Windows para abrir o Iniciar:</p>" +
          "<button class=\"start-action-btn" + pulseClass + "\" " + action("gameAction", ["open-start"]) + ">" +
            "<img class=\"win-logo-btn\" src=\"assets/images/context/windows-11-logo.png\" alt=\"\"> <b>Iniciar</b>" +
          "</button>" +
        "</div>") +
    "</div>";
  }

  if (actionType === "word-open-blank") {
    return "<div class=\"sim-stage blank-doc-stage\">" +
      "<div class=\"sim-app-badge\"><img class=\"sim-app-logo\" src=\"assets/images/context/word-logo.png\" alt=\"Word\"> <span>Microsoft Word</span></div>" +
      (isDone ?
        "<div class=\"doc-opened-box\">" + sym("description", "doc-opened-icon") + " <b>Folha em Branco Aberta!</b><small>Pronta para você escrever histórias.</small></div>" :
        "<button class=\"blank-doc-btn" + pulseClass + "\" " + action("gameAction", ["word-open-blank"]) + ">" +
          sym("note_add", "blank-icon") + " <b>Novo Documento em Branco</b><small>Toque para abrir a folha limpa</small>" +
        "</button>") +
    "</div>";
  }

  if (actionType === "place-cursor") {
    return "<div class=\"sim-stage cursor-sim-stage\">" +
      "<div class=\"sim-app-badge\"><img class=\"sim-app-logo\" src=\"assets/images/context/word-logo.png\" alt=\"Word\"> <span>Microsoft Word</span></div>" +
      "<div class=\"doc-sheet-sim\">" +
        "<p>Aqui vai o texto da sua história:</p>" +
        "<div class=\"cursor-line-target" + (isDone ? " cursor-placed" : "") + pulseClass + "\" " + (isDone ? "" : action("gameAction", ["place-cursor"])) + ">" +
          (isDone ? "<span class=\"blinking-cursor-bar\">|</span> <i>O cursor está piscando aqui!</i>" : "<span>Toque nesta linha para posicionar o cursor</span> " + sym("touch_app")) +
        "</div>" +
      "</div>" +
    "</div>";
  }

  if (actionType === "type-letter") {
    return "<div class=\"sim-stage type-sim-stage\">" +
      "<div class=\"sim-app-badge\"><img class=\"sim-app-logo\" src=\"assets/images/context/word-logo.png\" alt=\"Word\"> <span>Microsoft Word</span></div>" +
      "<div class=\"doc-typed-box\">" +
        "<span>Palavra na folha: </span>" +
        "<strong class=\"typed-word\">" + (isDone ? "B Y T E" : "B Y T _") + "</strong>" +
      "</div>" +
      "<div class=\"letter-keyboard-row\">" +
        "<button class=\"key-letter dummy-letter\">A</button>" +
        "<button class=\"key-letter target-letter" + (isDone ? " pressed" : "") + pulseClass + "\" " + action("gameAction", ["type-letter"]) + ">" +
          (isDone ? sym("check") : "E") +
        "</button>" +
        "<button class=\"key-letter dummy-letter\">O</button>" +
      "</div>" +
    "</div>";
  }

  if (actionType === "key-backspace") {
    return "<div class=\"sim-stage backspace-sim-stage\">" +
      "<div class=\"sim-app-badge\"><img class=\"sim-app-logo\" src=\"assets/images/context/word-logo.png\" alt=\"Word\"> <span>Microsoft Word</span></div>" +
      "<div class=\"doc-typed-box\">" +
        "<span>Texto na tela: </span>" +
        "<strong class=\"typed-word\">" + (isDone ? "BYTE" : "BYTE<span class=\"err-letter\">X</span>") + "</strong>" +
      "</div>" +
      "<button class=\"backspace-key-btn" + (isDone ? " active" : "") + pulseClass + "\" " + action("gameAction", ["key-backspace"]) + ">" +
        sym("backspace") + " <span>" + (isDone ? "Letra Apagada!" : "Apagar letra a mais (Backspace)") + "</span>" +
      "</button>" +
    "</div>";
  }

  if (actionType === "toggle-bold") {
    return "<div class=\"sim-stage bold-sim-stage\">" +
      "<div class=\"sim-app-badge\"><img class=\"sim-app-logo\" src=\"assets/images/context/word-logo.png\" alt=\"Word\"> <span>Microsoft Word</span></div>" +
      "<div class=\"bold-preview-text" + (isDone ? " text-is-bold" : "") + "\">" +
        "<b>B Y T E</b>" +
      "</div>" +
      "<button class=\"bold-toggle-btn" + (isDone ? " active" : "") + pulseClass + "\" " + action("gameAction", ["toggle-bold"]) + ">" +
        "<b>B</b> <span>" + (isDone ? "Negrito Ativado!" : "Ativar Negrito") + "</span>" +
      "</button>" +
    "</div>";
  }

  if (actionType === "color-word") {
    return "<div class=\"sim-stage color-word-stage\">" +
      "<div class=\"sim-app-badge\"><img class=\"sim-app-logo\" src=\"assets/images/context/word-logo.png\" alt=\"Word\"> <span>Microsoft Word</span></div>" +
      "<div class=\"color-preview-text" + (isDone ? " word-colored" : "") + "\">" +
        "<b>B Y T E</b>" +
      "</div>" +
      "<div class=\"color-chips-row\">" +
        "<button class=\"color-chip-btn chip-red" + pulseClass + "\" " + action("gameAction", ["color-word", "red"]) + ">" + sym("palette") + " Vermelho</button>" +
        "<button class=\"color-chip-btn chip-blue" + pulseClass + "\" " + action("gameAction", ["color-word", "blue"]) + ">" + sym("palette") + " Azul</button>" +
        "<button class=\"color-chip-btn chip-green" + pulseClass + "\" " + action("gameAction", ["color-word", "green"]) + ">" + sym("palette") + " Verde</button>" +
      "</div>" +
    "</div>";
  }

  if (actionType === "grow-font") {
    return "<div class=\"sim-stage font-size-stage\">" +
      "<div class=\"sim-app-badge\"><img class=\"sim-app-logo\" src=\"assets/images/context/word-logo.png\" alt=\"Word\"> <span>Microsoft Word</span></div>" +
      "<div class=\"font-preview-text" + (isDone ? " text-huge" : " text-small") + "\">" +
        "<b>BYTE</b>" +
      "</div>" +
      "<button class=\"grow-font-btn" + (isDone ? " active" : "") + pulseClass + "\" " + action("gameAction", ["grow-font"]) + ">" +
        sym("format_size") + " <span>" + (isDone ? "Tamanho Aumentado!" : "Aumentar Tamanho (A+)") + "</span>" +
      "</button>" +
    "</div>";
  }

  if (actionType === "save-doc" || actionType === "save-file") {
    return "<div class=\"sim-stage save-doc-stage\">" +
      "<div class=\"sim-app-badge\"><img class=\"sim-app-logo\" src=\"assets/images/context/word-logo.png\" alt=\"Word\"> <span>Microsoft Word</span></div>" +
      (isDone ?
        "<div class=\"save-success-box\"><img class=\"save-star-img\" src=\"assets/images/context/star-trophy.svg\" alt=\"\"> <b>Documento Salvo com Sucesso!</b><small>Guardado em segurança no computador.</small></div>" :
        "<button class=\"save-floppy-btn" + pulseClass + "\" " + action("gameAction", ["save-doc"]) + ">" +
          sym("save", "floppy-icon") + " <b>Salvar Documento</b><small>Toque no disquete azul para guardar</small>" +
        "</button>") +
    "</div>";
  }

  if (actionType === "add-slide-title") {
    return "<div class=\"sim-stage slide-title-stage\">" +
      "<div class=\"sim-app-badge\"><img class=\"sim-app-logo\" src=\"assets/images/context/powerpoint-logo.png\" alt=\"PowerPoint\"> <span>PowerPoint</span></div>" +
      "<div class=\"slide-canvas-sim\">" +
        "<div class=\"slide-title-slot" + (isDone ? " title-filled" : "") + pulseClass + "\" " + (isDone ? "" : action("gameAction", ["add-slide-title"])) + ">" +
          (isDone ? "<h1>MINHA AVENTURA COM O BYTE</h1>" : "<span>" + sym("edit") + " Toque aqui para adicionar o Título</span>") +
        "</div>" +
        "<div class=\"slide-body-mock\"><p>Texto e fotos do slide abaixo.</p></div>" +
      "</div>" +
    "</div>";
  }

  if (actionType === "new-slide-btn") {
    return "<div class=\"sim-stage new-slide-stage\">" +
      "<div class=\"sim-app-badge\"><img class=\"sim-app-logo\" src=\"assets/images/context/powerpoint-logo.png\" alt=\"PowerPoint\"> <span>PowerPoint</span></div>" +
      "<div class=\"slides-deck-sim\">" +
        "<div class=\"slide-mini\"><b>Slide 1</b></div>" +
        (isDone ? "<div class=\"slide-mini slide-added\"><b>Slide 2 ★</b></div>" : "") +
      "</div>" +
      "<button class=\"new-slide-add-btn" + (isDone ? " active" : "") + pulseClass + "\" " + action("gameAction", ["new-slide-btn"]) + ">" +
        sym("add_box") + " <span>" + (isDone ? "Novo Slide Criado!" : "Criar Novo Slide (+)") + "</span>" +
      "</button>" +
    "</div>";
  }

  if (actionType === "pick-slide-theme") {
    return "<div class=\"sim-stage theme-sim-stage\">" +
      "<div class=\"sim-app-badge\"><img class=\"sim-app-logo\" src=\"assets/images/context/powerpoint-logo.png\" alt=\"PowerPoint\"> <span>PowerPoint</span></div>" +
      "<div class=\"slide-theme-preview" + (isDone ? " theme-applied" : "") + "\">" +
        "<b>" + (isDone ? "Tema Aplicado!" : "Escolha o tema da apresentação:") + "</b>" +
      "</div>" +
      "<div class=\"theme-chips-row\">" +
        "<button class=\"theme-chip-btn theme-sunrise" + pulseClass + "\" " + action("gameAction", ["pick-slide-theme", "sunrise"]) + ">" + sym("palette") + " Amanhecer</button>" +
        "<button class=\"theme-chip-btn theme-ocean" + pulseClass + "\" " + action("gameAction", ["pick-slide-theme", "ocean"]) + ">" + sym("palette") + " Oceano</button>" +
      "</div>" +
    "</div>";
  }

  if (actionType === "pass-slide-forward") {
    return "<div class=\"sim-stage pass-slide-stage\">" +
      "<div class=\"sim-app-badge\"><img class=\"sim-app-logo\" src=\"assets/images/context/powerpoint-logo.png\" alt=\"PowerPoint\"> <span>PowerPoint</span></div>" +
      "<div class=\"slide-display-box\">" +
        "<b>" + (isDone ? "Slide 2: A Grande Descoberta! ⭐" : "Slide 1: Início") + "</b>" +
      "</div>" +
      "<button class=\"pass-forward-btn" + (isDone ? " active" : "") + pulseClass + "\" " + action("gameAction", ["pass-slide-forward"]) + ">" +
        "<span>" + (isDone ? "Slide Avançado!" : "Próximo Slide") + "</span> " + sym("arrow_forward") +
      "</button>" +
    "</div>";
  }

  if (actionType === "start-presentation") {
    return "<div class=\"sim-stage fullscreen-sim-stage\">" +
      "<div class=\"sim-app-badge\"><img class=\"sim-app-logo\" src=\"assets/images/context/powerpoint-logo.png\" alt=\"PowerPoint\"> <span>PowerPoint</span></div>" +
      (isDone ?
        "<div class=\"fullscreen-mode-box\"><img class=\"cinema-trophy-img\" src=\"assets/images/context/star-trophy.svg\" alt=\"\"> <b>Apresentação em Tela Cheia Ativada!</b><small>Como no cinema!</small></div>" :
        "<button class=\"start-present-btn" + pulseClass + "\" " + action("gameAction", ["start-presentation"]) + ">" +
          sym("play_circle", "play-present-icon") + " <b>Apresentar em Tela Cheia</b><small>Toque para iniciar o show de slides</small>" +
        "</button>") +
    "</div>";
  }

  if (actionType === "select-star-cell" || actionType === "click-green-cell") {
    return "<div class=\"sim-stage sheet-cell-stage\">" +
      "<div class=\"sim-app-badge\"><img class=\"sim-app-logo\" src=\"assets/images/context/excel-logo.png\" alt=\"Excel\"> <span>Microsoft Excel</span></div>" +
      "<div class=\"mini-sheet-grid\">" +
        "<div class=\"sheet-header-cell\">A</div><div class=\"sheet-header-cell\">B</div>" +
        "<div class=\"sheet-grid-cell normal\">10</div>" +
        "<button class=\"sheet-grid-cell star-target-cell" + (isDone ? " cell-selected" : "") + pulseClass + "\" " + action("gameAction", [actionType]) + " aria-label=\"Célula com estrela\">" +
          (isDone ? sym("check_circle", "cell-done-icon") : sym("star", "cell-star-icon")) +
        "</button>" +
      "</div>" +
    "</div>";
  }

  if (actionType === "pick-count-3") {
    return "<div class=\"sim-stage count-sim-stage\">" +
      "<div class=\"sim-app-badge\"><img class=\"sim-app-logo\" src=\"assets/images/context/excel-logo.png\" alt=\"Excel\"> <span>Microsoft Excel</span></div>" +
      "<div class=\"count-stars-box\">" +
        sym("star", "star-gold") + sym("star", "star-gold") + sym("star", "star-gold") +
      "</div>" +
      "<div class=\"number-buttons-row\">" +
        "<button class=\"num-btn dummy-num\" " + action("gameChoose", [0]) + ">1</button>" +
        "<button class=\"num-btn dummy-num\" " + action("gameChoose", [1]) + ">2</button>" +
        "<button class=\"num-btn target-num" + (isDone ? " num-correct" : "") + pulseClass + "\" " + action("gameAction", ["pick-count-3"]) + ">3</button>" +
      "</div>" +
    "</div>";
  }

  if (actionType === "sum-result-4") {
    return "<div class=\"sim-stage sum-sim-stage\">" +
      "<div class=\"sim-app-badge\"><img class=\"sim-app-logo\" src=\"assets/images/context/excel-logo.png\" alt=\"Excel\"> <span>Microsoft Excel</span></div>" +
      "<div class=\"sum-formula-box\">" +
        "<span>🍎🍎 (2) + 🍎🍎 (2) = </span>" +
        "<strong class=\"sum-result-box\">" + (isDone ? "4" : "?") + "</strong>" +
      "</div>" +
      "<div class=\"number-buttons-row\">" +
        "<button class=\"num-btn dummy-num\" " + action("gameChoose", [0]) + ">3</button>" +
        "<button class=\"num-btn target-num" + (isDone ? " num-correct" : "") + pulseClass + "\" " + action("gameAction", ["sum-result-4"]) + ">= 4</button>" +
        "<button class=\"num-btn dummy-num\" " + action("gameChoose", [2]) + ">5</button>" +
      "</div>" +
    "</div>";
  }

  return "<div class=\"sim-stage generic-sim-stage\"><button class=\"primary full" + pulseClass + "\" " + action("gameAction", ["generic"]) + ">" + sym("touch_app") + " <span>Toque para concluir o desafio</span></button></div>";
}

function renderSlotPuzzleStage(def, isDone) {
  const choices = def.choices || [];
  const hasTouchSelected = state.touchSelectedCard !== null && Boolean(choices[state.touchSelectedCard]);
  const targetHoverClass = state.gameDropOver ? "target-hover" : (hasTouchSelected ? "waiting-touch-drop" : "");
  const targetClass = isDone ? "target-done" : targetHoverClass;
  const pulseClass = state.gameHintActive ? " hint-target-pulse" : "";
  const selectedCard = hasTouchSelected ? choices[state.touchSelectedCard] : null;

  return "<div class=\"slot-puzzle-stage\" onpointermove=\"moveGameDrag(event)\" onpointerup=\"finishGameDrag(event)\" onpointercancel=\"cancelGameDrag()\">" +
    "<div class=\"game-drop-zone " + targetClass + "\" onclick=\"confirmTouchDrop()\" aria-label=\"" + esc(def.targetLabel) + "\">" +
      (isDone ?
        "<div class=\"drop-done-banner\"><img class=\"drop-celebration-star\" src=\"assets/images/context/star-trophy.svg\" alt=\"\"> <b>" + esc(def.targetLabel) + "</b><small>Encaixado com sucesso! Muito bem!</small></div>" :
        (hasTouchSelected ?
          "<div class=\"drop-waiting-banner\"><span class=\"drop-touch-pointer\">👆</span> <b>" + esc(def.targetLabel) + "</b><small class=\"drop-touch-callout\">Toque aqui para encaixar \"" + esc(selectedCard ? selectedCard.name : "o cartão") + "\"!</small></div>" :
          "<div class=\"drop-prompt-banner\"><img class=\"drop-pecs-icon\" src=\"assets/images/pecs/pecs-drag.svg\" alt=\"\" onerror=\"this.onerror=null;this.src='assets/images/topics/desktop.svg'\"> <b>" + esc(def.targetLabel) + "</b><small>Solte aqui ou toque no cartão certo</small></div>")) +
    "</div>" +
    "<div class=\"game-cards drag-cards\" role=\"group\" aria-label=\"Opções para encaixar\">" +
      choices.map(function (choice, index) {
        const letter = String.fromCharCode(65 + index);
        const iconHtml = choice.icon ? "<img class=\"choice-icon\" src=\"" + choice.icon + "\" alt=\"\" onerror=\"this.onerror=null;this.src='assets/images/photos/default-topic.jpg'\">" : (choice.symIcon ? sym(choice.symIcon, "choice-sym-icon") : "");
        const isTarget = Boolean(choice.correct);
        const cardPulse = (isTarget && state.gameHintActive) ? pulseClass : "";
        const draggingClass = (state.gameDragging && state.gameDragging.index === index) ? " game-dragging" : "";
        const isSelected = state.touchSelectedCard === index;
        const touchSelectedClass = isSelected ? " touch-selected-card" : "";
        const doneClass = (isDone && isTarget) ? " choice-done" : "";

        return "<button class=\"game-choice" + cardPulse + draggingClass + touchSelectedClass + doneClass + "\" data-game-index=\"" + index + "\" " +
          action("handleGameCardTap", [index]) +
          " onpointerdown=\"startGameDrag(event," + index + ")\" onpointerup=\"finishGameDrag(event)\" aria-label=\"Cartão " + letter + ": " + esc(choice.name) + "\">" +
          "<span class=\"answer-letter\">" + letter + "</span>" +
          iconHtml +
          "<b>" + esc(choice.name) + "</b>" +
          (isSelected ? "<span class=\"card-selected-badge\">" + sym("check", "card-badge-icon") + "</span>" : "") +
        "</button>";
      }).join("") +
    "</div>" +
  "</div>";
}

function renderSpotFinderStage(def, isDone) {
  const zones = def.zones || [];
  const pulseClass = state.gameHintActive ? " hint-target-pulse" : "";

  return "<div class=\"spot-stage\">" +
    "<div class=\"spot-canvas-frame\">" +
      "<div class=\"spot-zones-container\">" +
        zones.map(function (zone, index) {
          const letter = String.fromCharCode(65 + index);
          const isTarget = Boolean(zone.correct);
          const zonePulse = (isTarget && state.gameHintActive) ? pulseClass : "";
          const doneClass = (isDone && isTarget) ? " spot-done" : "";

          return "<button class=\"spot-zone-btn zone-" + zone.id + zonePulse + doneClass + "\" " + action("gameChoose", [index]) + " aria-label=\"Área " + letter + ": " + esc(zone.label) + "\">" +
            "<span class=\"answer-letter\">" + letter + "</span>" +
            (isDone && isTarget ? sym("check_circle", "spot-check") : sym("crop_free", "spot-target-icon")) +
            "<b>" + esc(zone.label) + "</b>" +
          "</button>";
        }).join("") +
      "</div>" +
    "</div>" +
  "</div>";
}

function renderStepSequenceStage(def, isDone) {
  const steps = def.steps || [];
  const pulseClass = state.gameHintActive ? " hint-target-pulse" : "";

  return "<div class=\"sequence-board\">" +
    "<div class=\"sequence-instruction-bar\">" +
      sym("touch_app", "sequence-bar-icon") +
      "<span>Toque no próximo passo da sequência na ordem certa:</span>" +
    "</div>" +
    "<div class=\"sequence-list\" role=\"group\" aria-label=\"Passos da sequência\">" +
      steps.map(function (step, index) {
        const isStepDone = index < state.gameStep || isDone;
        const isCurrent = index === state.gameStep && !isDone;
        const statusClass = (isStepDone ? "sequence-done " : "") + (isCurrent ? "sequence-current " : "");
        const stepPulse = (isCurrent && state.gameHintActive) ? pulseClass : "";
        const markerIcon = isStepDone ? sym("check_circle", "sequence-step-icon done") : "<span>" + (index + 1) + "</span>";

        return "<button class=\"sequence-choice " + statusClass + stepPulse + "\" " + action("gameChoose", [index]) + " aria-label=\"Passo " + (index + 1) + ": " + esc(step) + (isStepDone ? ", concluído" : isCurrent ? ", próximo passo" : "") + "\">" +
          markerIcon +
          "<b>" + esc(step) + "</b>" +
        "</button>";
      }).join("") +
    "</div>" +
  "</div>";
}

function game() {
  const module = currentModule();
  const category = currentCategory();
  const gameData = module.game;
  const def = gameData.data || {};
  const backTarget = "activity";
  const isDone = Boolean(state.gameSolved);

  let stageHtml = "";
  if (def.type === "sim-action") {
    stageHtml = renderSimActionStage(def, isDone);
  } else if (def.type === "slot-puzzle") {
    stageHtml = renderSlotPuzzleStage(def, isDone);
  } else if (def.type === "spot-finder") {
    stageHtml = renderSpotFinderStage(def, isDone);
  } else if (def.type === "step-sequence") {
    stageHtml = renderStepSequenceStage(def, isDone);
  } else {
    stageHtml = renderSimActionStage(def, isDone);
  }

  let gameIcon = "";
  if (state.lastMessageClass === "success") gameIcon = sym("thumb_up", "feedback-icon");
  else if (state.lastMessageClass === "hint") gameIcon = sym("lightbulb", "feedback-icon");
  else if (state.lastMessageClass === "gentle-error") gameIcon = sym("replay", "feedback-icon");

  const defaultMsg = "Faça sua escolha com calma. Você pode tentar quantas vezes quiser.";
  const displayMsg = isDone ? "Muito bem! Você completou o desafio do jogo!" : (state.lastMessage || defaultMsg);

  return layout(
    "<section class=\"section activity game-section\">" +
      "<div class=\"card activity-card game-card\">" +
        "<div class=\"question-nav-bar\">" +
          backButton("Perguntas", backTarget) +
          "<div class=\"question-badge-pill game-badge-pill\">" +
            sym("extension", "badge-pill-icon") +
            "<span>Desafio do Jogo</span>" +
          "</div>" +
        "</div>" +

        "<div class=\"question-header-banner game-header-banner\">" +
          "<img class=\"module-badge image-badge\" src=\"" + module.photo + "\" alt=\"Ícone de " + esc(module.topic.name) + "\">" +
          "<div class=\"question-header-text\">" +
            "<span class=\"eyebrow\">" + esc(category.label.toUpperCase()) + " · DESAFIO LÚDICO</span>" +
            "<h1>" + esc(gameData.title) + "</h1>" +
          "</div>" +
        "</div>" +

        "<div class=\"game-desktop-workspace\">" +
          "<aside class=\"game-guide-panel\" aria-label=\"Orientações do desafio\">" +
            "<div class=\"game-prompt-container\">" +
              mascotButton("game-mascot") +
              "<span class=\"game-guide-eyebrow\">" + sym("flag", "game-guide-icon") + " SUA MISSÃO</span>" +
              "<p class=\"instruction game-prompt-text\">" + esc(gameData.text) + "</p>" +
              ((!isDone && (state.voiceMode !== "off" || !state.gameHintActive)) ?
                "<div class=\"game-controls-bar\">" +
                  (state.voiceMode !== "off" ?
                    "<button class=\"help listen-button game-listen-btn\" " + action("speak", [gameData.audioText || gameData.text]) + " aria-label=\"Ouvir instrução do jogo\">" +
                      sym("hearing", "control-icon") + " <span>Ouvir instrução</span>" +
                    "</button>" : "") +
                  (!state.gameHintActive ?
                    "<button class=\"help hint-button game-hint-btn\" " + action("gameProvideHint", []) + " aria-label=\"Ver dica do Byte\">" +
                      sym("lightbulb", "control-icon") + " <span>Dica mágica</span>" +
                    "</button>" : "") +
                "</div>" : "") +
            "</div>" +
            "<div class=\"game-guide-steps\" aria-label=\"Como jogar\">" +
              "<div><span>1</span><b>Observe</b><small>Entenda o objetivo.</small></div>" +
              "<div><span>2</span><b>Interaja</b><small>Toque, clique ou arraste.</small></div>" +
              "<div><span>3</span><b>Continue</b><small>Tente de novo sem pressa.</small></div>" +
            "</div>" +
          "</aside>" +
          "<div class=\"game-stage-wrapper\">" +
            "<div class=\"game-arena-stage game-type-" + esc(def.type || "sim-action") + "\">" +
              stageHtml +
            "</div>" +
            "<div id=\"gameFeedback\" class=\"feedback " + (isDone ? "success" : state.lastMessageClass) + "\" aria-live=\"polite\">" +
              (isDone ? sym("thumb_up", "feedback-icon") : gameIcon) +
              "<span>" + esc(displayMsg) + "</span>" +
            "</div>" +
            (isDone ?
              "<div class=\"game-solved-actions\"><button class=\"primary next-button celebratory-button game-advance-button\" " + action("go", ["crossword"]) + ">" +
                sym("manage_search", "action-icon") + " <span>Ir para o Caça-Palavras</span> " + sym("arrow_forward", "action-icon") +
              "</button></div>" : "") +
          "</div>" +
        "</div>" +

      "</div>" +
    "</section>"
  );
}

function gameAction(actionType, value) {
  if (state.page !== "game" || !moduleAccess().game) return;
  if (state.speaking || state.gameSolved) return;
  state.gameSolved = true;
  state.gameHintActive = false;
  state.lastMessage = "Incrível! Você concluiu o desafio com sucesso.";
  state.lastMessageClass = "success";
  playSound("reward");
  go("game", { skipNarration: true });
  speakOnce("Muito bem! Você completou o desafio do jogo. Agora pode ir para o caça-palavras.", "game-solved-" + state.activeCategory + "-" + state.moduleIndex);
}

function gameProvideHint() {
  if (state.speaking) return;
  const gameData = currentModule().game;
  state.gameHintActive = true;
  state.lastMessage = gameData.hint || "Dica do Byte: observe a opção destacada com brilho.";
  state.lastMessageClass = "hint";
  playSound("select");
  go("game", { skipNarration: true });
  speakOnce(state.lastMessage, "game-hint-" + state.activeCategory + "-" + state.moduleIndex);
}

function gameChoose(index) {
  if (state.page !== "game" || !moduleAccess().game) return;
  const gameData = currentModule().game;
  const def = gameData.data || {};
  if (state.speaking || state.gameSolved || !Number.isInteger(index)) return;

  if (def.type === "step-sequence") {
    const steps = def.steps || [];
    if (index === state.gameStep) {
      state.gameStep += 1;
      if (state.gameStep >= steps.length) {
        state.gameSolved = true;
        state.gameHintActive = false;
        state.lastMessage = "Muito bem! Todos os passos foram concluídos.";
        state.lastMessageClass = "success";
        playSound("reward");
        go("game", { skipNarration: true });
        speakOnce("Muito bem! Todos os passos foram concluídos. Agora pode avançar para o caça-palavras.", "game-seq-done-" + state.activeCategory + "-" + state.moduleIndex);
      } else {
        state.lastMessage = "Certo! Agora toque no próximo passo.";
        state.lastMessageClass = "success";
        playSound("select");
        go("game", { skipNarration: true });
      }
    } else {
      state.lastMessage = "Tudo bem tentar de novo! Observe o próximo passo em destaque.";
      state.lastMessageClass = "gentle-error";
      playSound("select");
      go("game", { skipNarration: true });
    }
    return;
  }

  if (def.type === "slot-puzzle") {
    const choices = def.choices || [];
    if (!choices[index]) return;
    if (choices[index].correct) {
      state.gameSolved = true;
      state.gameHintActive = false;
      state.lastMessage = "Muito bem! Você encaixou o elemento certo.";
      state.lastMessageClass = "success";
      playSound("reward");
      go("game", { skipNarration: true });
      speakOnce("Perfeito! Você encaixou a peça certa. Agora pode ir para o caça-palavras.", "game-slot-done-" + state.activeCategory + "-" + state.moduleIndex);
    } else {
      state.lastMessage = "Boa tentativa! Veja a dica do Byte e tente outro cartão.";
      state.lastMessageClass = "gentle-error";
      playSound("select");
      go("game", { skipNarration: true });
    }
    return;
  }

  if (def.type === "spot-finder") {
    const zones = def.zones || [];
    if (!zones[index]) return;
    if (zones[index].correct) {
      state.gameSolved = true;
      state.gameHintActive = false;
      state.lastMessage = "Exatamente! Você encontrou o lugar certo na tela.";
      state.lastMessageClass = "success";
      playSound("reward");
      go("game", { skipNarration: true });
      speakOnce("Muito bem! Você encontrou o lugar certo. Agora pode ir para o caça-palavras.", "game-spot-done-" + state.activeCategory + "-" + state.moduleIndex);
    } else {
      state.lastMessage = "Boa tentativa! Olhe a dica do Byte e tente tocar na outra área.";
      state.lastMessageClass = "gentle-error";
      playSound("select");
      go("game", { skipNarration: true });
    }
    return;
  }

  // Fallback
  gameAction("choice-" + index);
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
          backButton("Jogo", "game") +
          "<div class=\"timer-box calm-timer\" aria-label=\"Tempo tranquilo decorrido\">" +
            sym("schedule", "timer-icon") +
            "<span>Tempo: <strong id=\"timer\">" + formatTime(elapsedTime()) + "</strong></span>" +
          "</div>" +
        "</div>" +
        "<div class=\"question-header-banner crossword-header-banner\">" +
          "<img class=\"module-badge image-badge\" src=\"" + module.photo + "\" alt=\"Ícone de " + esc(module.topic.name) + "\">" +
          "<div class=\"question-header-text\">" +
            "<span class=\"eyebrow\">" + esc(category.label.toUpperCase()) + " · MÓDULO " + String(state.moduleIndex + 1).padStart(2, "0") + "</span>" +
            "<h1>Caça-palavras Divertido</h1>" +
          "</div>" +
          mascotButton("crossword-mascot") +
        "</div>" +
        "<p class=\"instruction crossword-instruction\">Encontre as palavras na grade. Deslize ou toque nas letras em linha reta. Se precisar, use a dica mágica!</p>" +
        "<div class=\"crossword-desktop-layout\">" +
          "<div class=\"crossword-grid-col\">" +
            "<div id=\"crosswordTouchPreview\" class=\"crossword-touch-preview\" aria-live=\"polite\">" +
              "<span class=\"preview-hint-icon\">" + sym("touch_app", "preview-icon") + "</span>" +
              "<span class=\"preview-text\">Toque na 1ª letra e depois na última (ou deslize)</span>" +
            "</div>" +
            "<div class=\"word-grid\" aria-label=\"Grade do caça-palavras\">" +
              state.puzzle.grid.map(function (row, rowIndex) {
                return row.map(function (letter, colIndex) {
                  const key = rowIndex + "-" + colIndex;
                  const cellClass = (highlighted.has(key) ? "found-cell " : "") + (hintedCells.has(key) ? "hint-cell" : "");
                  return "<button class=\"puzzle-cell " + cellClass + "\" data-row=\"" + rowIndex + "\" data-col=\"" + colIndex + "\" onpointerdown=\"startSelection(event," + rowIndex + "," + colIndex + ")\" onpointerenter=\"moveSelection(" + rowIndex + "," + colIndex + ")\" onpointerup=\"finishSelection(event)\" aria-label=\"Letra " + letter + " linha " + (rowIndex + 1) + " coluna " + (colIndex + 1) + "\">" + letter + "</button>";
                }).join("");
              }).join("") +
            "</div>" +
          "</div>" +
          "<div class=\"crossword-panel-col\">" +
            "<div class=\"crossword-status-bar\">" +
              "<div class=\"words-counter-pill\">" +
                sym("check_circle", "words-pill-icon") +
                "<b>" + foundCount + " de " + totalWords + " palavras encontradas</b>" +
              "</div>" +
              (isFinished ? "<span class=\"crossword-all-found-badge\">" + sym("celebration") + " Todas encontradas!</span>" : "<span class=\"words-remaining-tag\">Faltam " + (totalWords - foundCount) + "</span>") +
            "</div>" +
            "<div class=\"word-bank-container\" role=\"group\" aria-label=\"Banco de palavras a encontrar\">" +
              "<div class=\"word-bank-header\">" + sym("search", "bank-icon") + " <span>Palavras para encontrar:</span></div>" +
              "<div class=\"word-list\">" +
                module.words.map(function (word) {
                  const isWordFound = found.includes(word);
                  return "<span class=\"word-chip " + (isWordFound ? "found" : "") + (word === hintedWord ? " hinted" : "") + "\">" +
                    (isWordFound ? sym("check_circle", "word-chip-check") : sym("search", "word-chip-search")) +
                    "<span>" + esc(crosswordLabels[word] || word.toLowerCase()) + "</span>" +
                  "</span>";
                }).join("") +
              "</div>" +
            "</div>" +
            "<div id=\"crosswordFeedback\" class=\"feedback " + esc(state.lastMessageClass) + "\" aria-live=\"polite\">" +
              cwIcon +
              "<span>" + esc(state.lastMessage || (isFinished ? "Incrível! Você encontrou todas as palavras!" : "Encontre as palavras na grade com calma.")) + "</span>" +
            "</div>" +
            "<div class=\"crossword-actions\">" +
              "<button class=\"help hint-btn\" " + action("crosswordHint", []) + ">" +
                sym("lightbulb", "control-icon") + "Dica mágica" +
              "</button>" +
              "<button class=\"secondary-button icon-button\" " + action("newRound", []) + ">" +
                sym("refresh", "button-icon") + "<span>Nova rodada</span>" +
              "</button>" +
              (isFinished ?
                "<button class=\"primary celebratory-button next-button\" " + action("finishModule", []) + ">" +
                  sym("emoji_events", "action-icon") + " <span>Concluir Missão e Comemorar!</span> " + sym("arrow_forward", "action-icon") +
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
    if (isStart) {
      cell.setAttribute("aria-pressed", "true");
    } else {
      cell.removeAttribute("aria-pressed");
    }
  });

  updateTouchPreview();
}

function startSelection(event, row, col) {
  if (state.speaking) return;
  event.preventDefault();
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
  if (!state.selection) return;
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
  const match = module.words.find(function (word) {
    const placement = state.puzzle.placements[word] || [];
    const forward = placement.length === cells.length && placement.every(function (cell, index) { return cellKey(cell) === cellKey(cells[index]); });
    const backward = placement.length === cells.length && placement.every(function (cell, index) { return cellKey(cell) === cellKey(cells[cells.length - index - 1]); });
    return forward || backward;
  });
  if (match && !state.foundWords.includes(match)) {
    state.foundWords.push(match);
    saveModuleProgress();
    state.crosswordHintWord = "";
    const wordLabel = crosswordLabels[match] || match.toLowerCase();
    const allWordsFound = state.foundWords.length === module.words.length;
    const foundText = allWordsFound ? "Muito bem! Você encontrou " + wordLabel + ". Todas as palavras foram encontradas. Clique em Concluir módulo." : "Muito bem! Você encontrou " + wordLabel + ".";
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
  if (!state.selection || state.speaking) return;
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
  if (state.page !== "crossword" || !moduleAccess().crossword || !currentModule().words.every(function (word) { return state.foundWords.includes(word); })) return;
  const seconds = elapsedTime();
  state.completed[state.activeCategory + "-" + state.moduleIndex] = true;
  saveProgress();
  state.finalTime = formatTime(seconds);
  stopTimer();
  go("complete");
}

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
              "<img class=\"completion-icon\" src=\"" + module.photo + "\" alt=\"Ícone de " + esc(module.topic.name) + "\">" +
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
        "<img src=\"assets/images/context/comfort-heart.svg\" alt=\"\" class=\"comfort-hero-icon\" onerror=\"this.onerror=null;this.src='assets/images/ui/settings.svg'\">" +
        "<div class=\"comfort-hero-text\">" +
          "<h3>Modo Super Tranquilo</h3>" +
          "<p>Configura o Byte com sons mínimos, voz pausada, movimento suave e mais espaço visual em um único clique.</p>" +
        "</div>" +
      "</div>" +
      "<button id=\"super-calm-btn\" class=\"primary comfort-preset-btn" + (isSuperCalm ? " is-active" : "") + "\" " + action("applySuperCalmMode", []) + " aria-label=\"" + (isSuperCalm ? "Desativar Modo Super Tranquilo" : "Ativar Modo Super Tranquilo") + "\">" +
        sym(isSuperCalm ? "check_circle" : "volunteer_activism", "action-icon") + " <span>" + (isSuperCalm ? "Modo Tranquilo: Ativo" : "Ativar Modo Tranquilo") + "</span>" +
      "</button>" +
    "</div>";

  const soundCard =
    "<div class=\"settings-section-card settings-card-sound\">" +
      "<div class=\"settings-section-header\">" +
        "<img src=\"assets/images/context/sound-wave.svg\" alt=\"\" class=\"settings-card-icon-img\" onerror=\"this.onerror=null;this.src='assets/images/ui/volume-on.svg'\">" +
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
            "<img src=\"assets/images/context/turtle-slow.svg\" alt=\"\" class=\"speed-card-img\">" +
            "<strong>Tartaruga</strong>" +
            "<small>Calmo · 0.85×</small>" +
          "</button>" +
          "<button type=\"button\" class=\"voice-speed-card" + (currentRate > 0.9 && currentRate <= 1.15 ? " active" : "") + "\" " + action("setVoiceRateDirect", [1.08]) + " aria-label=\"Ritmo Byte: Padrão Confortável\">" +
            mascotGraphic("speed-card-img") +
            "<strong>Byte Amigo</strong>" +
            "<small>Padrão · 1.08×</small>" +
          "</button>" +
          "<button type=\"button\" class=\"voice-speed-card" + (currentRate > 1.15 ? " active" : "") + "\" " + action("setVoiceRateDirect", [1.3]) + " aria-label=\"Ritmo Coelho: Ágil e Animado\">" +
            "<img src=\"assets/images/context/rabbit-fast.svg\" alt=\"\" class=\"speed-card-img\">" +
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
        "<img src=\"assets/images/context/comfort-heart.svg\" alt=\"\" class=\"settings-card-icon-img\" onerror=\"this.onerror=null;this.src='assets/images/ui/settings.svg'\">" +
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
          "<p>Escolha o que deixa a experiência mais confortável e acolhedora para você.</p>" +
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
    return "<button aria-pressed=\"" + selected + "\" class=\"progress-category-tab" + (selected ? " selected" : "") + "\" " + action("setProgressCategory", [category.key]) + ">" + (category.logo ? "<img src=\"" + category.logo + "\" alt=\"\">" : sym("category")) + "<span>" + esc(category.label) + "</span></button>";
  }).join("") + "</div>";
  const cards = "<div class=\"progress-page-grid\" role=\"group\" aria-label=\"Fases da área selecionada\">" + items.map(function (entry) {
    const done = Boolean(state.completed[active.key + "-" + entry.index]);
    const module = entry.module;
    return "<button class=\"progress-page-card" + (done ? " done" : "") + "\" " + action("openModule", [active.key, entry.index]) + ">" +
      "<img src=\"" + (module.photo || module.icon) + "\" alt=\"\" onerror=\"this.onerror=null;this.src='assets/images/photos/default-topic.jpg'\">" +
      "<span><small>Fase " + String(entry.index + 1).padStart(2, "0") + (done ? " · concluída" : " · a fazer") + "</small><b>" + esc(module.title) + "</b></span>" +
      sym(done ? "check_circle" : "arrow_forward") + "</button>";
  }).join("") + "</div>";
  return "<section class=\"progress-category-panel card\">" + tabs +
    "<div class=\"progress-category-summary\"><div><span class=\"eyebrow\">ÁREA SELECIONADA</span><h3>" + esc(active.title) + "</h3></div><strong>" + completedCount + "/" + active.modules.length + " · " + percent + "%</strong></div>" + cards +
    "<div class=\"desktop-pager progress-pager\" role=\"group\" aria-label=\"Páginas do progresso\"><button class=\"secondary-button\" " + action("setProgressPage", [state.progressPage - 1]) + (state.progressPage === 0 ? " disabled" : "") + ">" + sym("arrow_back") + "<span>Anterior</span></button><span class=\"pager-status\">Página " + (state.progressPage + 1) + " de " + pageCount + "</span><button class=\"secondary-button\" " + action("setProgressPage", [state.progressPage + 1]) + (state.progressPage >= pageCount - 1 ? " disabled" : "") + "><span>Próxima</span>" + sym("arrow_forward") + "</button></div>" +
  "</section>";
}

function setProgressCategory(key) {
  if (!categories.some(function (category) { return category.key === key; })) return;
  state.progressCategory = key;
  state.progressPage = 0;
  go("adult", { preserveScroll: true, skipNarration: true });
}

function setProgressPage(page) {
  const active = categories.find(function (category) { return category.key === state.progressCategory; }) || categories[0];
  const pageCount = Math.max(1, Math.ceil(active.modules.length / 6));
  state.progressPage = Math.max(0, Math.min(pageCount - 1, Number(page) || 0));
  go("adult", { preserveScroll: true, skipNarration: true });
}

function adult() {
  const completedCount = Object.keys(state.completed).length;
  const overallPct = Math.round((completedCount / totalModules) * 100);
  const wordsCount = completedCount * 3;

  let mascotMessage = "Olá! Toda grande jornada começa com um passo tranquilo. Explore no seu ritmo e divirta-se!";
  if (completedCount >= totalModules) {
    mascotMessage = "Sensacional! Você concluiu 100% de todas as " + totalModules + " aventuras do Byte! Você é um verdadeiro mestre da informática!";
  } else if (completedCount >= 30) {
    mascotMessage = "Espetacular! Você já domina muitos programas e recursos do computador. Continue brilhando no seu tempo!";
  } else if (completedCount >= 10) {
    mascotMessage = "Que incrível! Você já conhece várias ferramentas importantes e está aprendendo com autonomia e calma!";
  } else if (completedCount >= 1) {
    mascotMessage = "Muito bem! Você já completou suas primeiras missões e ganhou suas primeiras medalhas! Cada passo conta.";
  }

  const heroBannerHtml = "<div class=\"progress-hero-banner card\">" +
    "<div class=\"progress-hero-left\">" +
      "<h1>Seu Progresso e Medalhas</h1>" +
      "<p>Uma visão calma, clara e alegre de tudo o que você já conquistou na informática com o Byte!</p>" +
      "<div class=\"progress-speech-bubble\" id=\"mascotBubble\">" +
        "<b>" + esc(mascotMessage) + "</b>" +
        "<button class=\"mascot-listen-pill progress-listen-btn\" " + action("speak", [mascotMessage]) + " aria-label=\"Ouvir mensagem do Byte\">" +
          sym("hearing", "listen-icon") + " <span>Ouvir o Byte</span>" +
        "</button>" +
      "</div>" +
    "</div>" +
    "<div class=\"progress-hero-mascot\">" +
      mascotButton("progress-mascot-btn") +
    "</div>" +
  "</div>";

  const metricsGridHtml = "<div class=\"progress-metrics-grid\">" +
    "<div class=\"progress-metric-card metric-adventures\">" +
      "<div class=\"metric-icon-wrap m-blue\">" + sym("task_alt", "metric-icon") + "</div>" +
      "<div class=\"metric-info\">" +
        "<span>Aventuras Feitas</span>" +
        "<strong>" + completedCount + " de " + totalModules + "</strong>" +
        "<div class=\"metric-bar\"><i style=\"width:" + overallPct + "%\"></i></div>" +
        "<small>" + overallPct + "% da jornada percorrida</small>" +
      "</div>" +
    "</div>" +

    "<div class=\"progress-metric-card metric-trophies\">" +
      "<div class=\"metric-icon-wrap m-gold\">" + sym("emoji_events", "metric-icon") + "</div>" +
      "<div class=\"metric-info\">" +
        "<span>Troféus de Ouro</span>" +
        "<strong>" + completedCount + " " + (completedCount === 1 ? "Troféu" : "Troféus") + "</strong>" +
        "<small>Cada missão concluída dá 1 troféu!</small>" +
      "</div>" +
    "</div>" +

    "<div class=\"progress-metric-card metric-words\">" +
      "<div class=\"metric-icon-wrap m-teal\">" + sym("manage_search", "metric-icon") + "</div>" +
      "<div class=\"metric-info\">" +
        "<span>Palavras Descobertas</span>" +
        "<strong>" + wordsCount + " Palavras</strong>" +
        "<small>Termos fixados no caça-palavras</small>" +
      "</div>" +
    "</div>" +

    "<div class=\"progress-metric-card metric-peace\">" +
      "<div class=\"metric-icon-wrap m-rose\">" + sym("favorite", "metric-icon") + "</div>" +
      "<div class=\"metric-info\">" +
        "<span>Seu Ritmo Próprio</span>" +
        "<strong>100% Tranquilo</strong>" +
        "<small>Sem pressa e sem erros chatos</small>" +
      "</div>" +
    "</div>" +
  "</div>";

  const legacyCategoriesHtml = "<div class=\"progress-categories-section\">" +
    "<div class=\"progress-section-header\">" +
      "<div>" +
        "<h3>" + sym("category", "section-title-icon") + " Conquistas por Área de Aprendizado</h3>" +
        "<p>Veja as fases de cada tema. Toque em qualquer fase para jogar agora ou repetir com tranquilidade.</p>" +
      "</div>" +
    "</div>" +
    "<div class=\"progress-categories-grid\">" +
      categories.map(function (cat) {
        const catCompleted = cat.modules.filter(function (_, mIdx) {
          return state.completed[cat.key + "-" + mIdx];
        }).length;
        const catTotal = cat.modules.length;
        const catPct = Math.round((catCompleted / catTotal) * 100);
        const isDone = catCompleted === catTotal;

        const badgeHtml = isDone ?
          "<span class=\"progress-cat-done-badge\">" + sym("verified") + " 100% Completo <span class=\"sym\" aria-hidden=\"true\">star</span></span>" :
          "<span class=\"progress-cat-progress-badge\">" + catCompleted + " de " + catTotal + " (" + catPct + "%)</span>";

        const thumbsHtml = cat.modules.map(function (mod, mIdx) {
          const modDone = Boolean(state.completed[cat.key + "-" + mIdx]);
          const phaseStr = String(mIdx + 1).padStart(2, "0");
          const modPhoto = mod.photo || mod.icon;
          const statusClass = modDone ? "thumb-done" : "thumb-pending";
          const stageName = mod.stage || "Conhecer";
          const stageShort = stageName.slice(0, 3).toUpperCase();
          const sIdx = mod.stageIndex !== undefined ? mod.stageIndex : 0;

          return "<button class=\"progress-mod-thumb " + statusClass + "\" " + action("openModule", [cat.key, mIdx]) + " title=\"" + esc(mod.title) + "\">" +
            "<div class=\"thumb-img-box\">" +
              "<img src=\"" + modPhoto + "\" alt=\"\" onerror=\"this.onerror=null;this.src='assets/images/photos/default-topic.jpg'\">" +
              (modDone ? "<span class=\"thumb-check\">" + sym("check_circle") + "</span>" : "<span class=\"thumb-phase-num\">" + phaseStr + "</span>") +
              "<span class=\"thumb-stage-corner stage-" + sIdx + "\">" + stageShort + "</span>" +
            "</div>" +
            "<span class=\"thumb-label\"><small class=\"thumb-stage-micro\">" + stageName + "</small>" + esc(mod.topic.name) + "</span>" +
          "</button>";
        }).join("");

        return "<div class=\"progress-cat-card card\" style=\"--category:" + cat.color + "\">" +
          "<div class=\"progress-cat-top\">" +
            "<div class=\"progress-cat-left\">" +
              "<div class=\"progress-cat-logo-wrap\" style=\"background:" + cat.color + "18\">" +
                (cat.logo ? "<img class=\"progress-cat-logo\" src=\"" + cat.logo + "\" alt=\"\">" : "") +
              "</div>" +
              "<div>" +
                "<h4>" + esc(cat.title) + "</h4>" +
                "<small>" + esc(cat.intro) + "</small>" +
              "</div>" +
            "</div>" +
            badgeHtml +
          "</div>" +
          "<div class=\"progress-cat-bar-wrap\">" +
            "<div class=\"progress-cat-bar\"><i style=\"width:" + catPct + "%\"></i></div>" +
          "</div>" +
          "<div class=\"progress-mod-thumb-grid\">" + thumbsHtml + "</div>" +
        "</div>";
      }).join("") +
    "</div>" +
  "</div>";

  const powers = [
    { title: "Mestre do Mouse", desc: "Clicar com precisão e arrastar no computador", catKey: "computer", icon: "mouse" },
    { title: "Digitador Ágil", desc: "Localizar letras e digitar no teclado físico", catKey: "computer", icon: "keyboard" },
    { title: "Explorador Windows", desc: "Organizar janelas, pastas e menu Iniciar", catKey: "windows", icon: "window" },
    { title: "Escritor Digital", desc: "Criar textos, mudar cores e salvar no Word", catKey: "word", icon: "edit_note" },
    { title: "Apresentador Show", desc: "Criar slides bonitos com imagens no PowerPoint", catKey: "powerpoint", icon: "co_present" },
    { title: "Organizador de Dados", desc: "Entender células, tabelas e somas no Excel", catKey: "excel", icon: "table_chart" }
  ];

  const powersHtml = "<div class=\"progress-powers-section card\">" +
    "<div class=\"progress-section-header\">" +
      "<div>" +
        "<h3>" + sym("auto_awesome", "section-title-icon") + " Seus Superpoderes Digitais</h3>" +
        "<p>Habilidades práticas que você conquista a cada fase jogada.</p>" +
      "</div>" +
    "</div>" +
    "<div class=\"progress-powers-grid\">" +
      powers.map(function (p) {
        const catItem = categories.find(function (c) { return c.key === p.catKey; });
        const catDoneCount = catItem ? catItem.modules.filter(function (_, i) {
          return state.completed[p.catKey + "-" + i];
        }).length : 0;
        const isUnlocked = catDoneCount > 0;
        const isMaster = catDoneCount >= 8;

        return "<div class=\"power-card " + (isUnlocked ? "power-unlocked" : "power-locked") + "\">" +
          "<div class=\"power-icon-box\">" + sym(p.icon, "power-icon") + "</div>" +
          "<div class=\"power-text\">" +
            "<b>" + p.title + "</b>" +
            "<p>" + p.desc + "</p>" +
            "<span class=\"power-status-tag\">" +
              (isMaster ? sym("verified") + " Nível Mestre" : isUnlocked ? sym("star") + " Despertado" : sym("lock") + " Pronto para despertar") +
            "</span>" +
          "</div>" +
        "</div>";
      }).join("") +
    "</div>" +
  "</div>";

  const footerActionsHtml = "<div class=\"progress-footer-actions\">" +
    "<button class=\"primary progress-nav-btn\" " + action("go", ["modules"]) + ">" +
      sym("explore", "btn-icon") +
      "<span>Explorar Mapa de Aventuras</span>" +
      sym("arrow_forward", "btn-arrow") +
    "</button>" +
    "<button class=\"secondary-button icon-button progress-home-btn\" " + action("go", ["home"]) + ">" +
      sym("home", "btn-icon") +
      "<span>Voltar ao Início</span>" +
    "</button>" +
  "</div>";

  return layout(
    "<section class=\"section progress-dashboard-section\">" +
      "<div class=\"progress-dashboard\">" +
        heroBannerHtml +
        metricsGridHtml +
        "<div class=\"progress-desktop-body\">" +
          "<div class=\"progress-categories-col\">" + progressCategoryPanel() + "</div>" +
          "<div class=\"progress-powers-col\">" + powersHtml + "</div>" +
        "</div>" +
        footerActionsHtml +
      "</div>" +
    "</section>"
  );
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
  if (page === "game") return { id: "game-" + scope, text: "Jogo de encaixe: " + module.game.title + ". " + (module.game.audioText || module.game.text) + " Encaixe os cartões certos no quadro arrastando ou tocando." };
  if (page === "crossword") {
    return { id: "crossword-" + scope + "-" + state.round, text: "Caça-palavras do tema " + module.topic.name + ". Encontre " + module.words.length + " palavras escondidas. Clique e arraste em linha reta na horizontal ou vertical. As palavras aparecem na lista lateral para você acompanhar." };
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
  if (el.hasAttribute("data-game-index")) {
    return { type: "game-index", selector: '[data-game-index="' + el.getAttribute("data-game-index") + '"]' };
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
  if (page !== "game") state.touchSelectedCard = null;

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
  if (["lesson", "activity", "game", "crossword"].includes(page)) {
    state.activeModulePage = page;
  } else if (page === "complete") {
    state.activeModulePage = null;
    state.activeModule = null;
    try { localStorage.removeItem("byte-active-module"); } catch (_) {}
  }
  saveModuleProgress();

  currentVoiceVisit = state.page + "-" + navigationVersion;
  voiceController.setContext(state.page, currentVoiceVisit);
  const pages = { welcome: welcome, home: home, profile: profile, modules: modulesPage, lesson: lessonPage, activity: activity, game: game, crossword: crossword, complete: complete, settings: settings, adult: adult, tutorial: tutorial };
  document.getElementById("app").innerHTML = pages[page]();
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
  if (state.gameDragging) finishGameDrag(event);
  if (state.tutorialDragging) {
    tutorialDrop(event);
  }
});
document.addEventListener("pointercancel", function () {
  touchSwipeStart = null;
  if (state.selection) releaseSelectionPointer();
  state.selection = null;
  if (state.gameDragging) cancelGameDrag();
  tutorialCancelDrag();
  renderSelection();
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
