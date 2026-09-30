(function (root) {
  "use strict";
  const hardware = "assets/images/photos/hardware/";
  const software = "assets/images/photos/software/";
  const paths = {
    computer: hardware + "desktop-computer.webp", monitor: hardware + "monitor.webp",
    mouse: hardware + "mouse.webp", keyboard: hardware + "keyboard.webp",
    headphones: hardware + "headphones.webp", webcam: hardware + "webcam.webp",
    microphone: hardware + "microphone.webp", printer: hardware + "printer.webp",
    usb: hardware + "usb-drive.webp", handMouse: hardware + "hand-mouse.webp",
    windows: software + "windows-desktop.webp", word: software + "word-document.webp",
    windowsWindows: software + "windows-windows.webp", wordFormatting: software + "word-formatting.webp",
    wordTyping: software + "word-typing.webp", presentation: software + "presentation-laptop.webp",
    powerpoint: software + "powerpoint-slides.webp", excel: software + "excel-spreadsheet.webp"
  };
  const groups = {
    windows: ["desktop", "icone", "fundo", "tarefas", "iniciar", "programa", "janela", "pasta", "arquivo", "desligar"],
    word: ["word", "abrir", "pagina", "cursor", "negrito", "cor", "tamanho", "salvar"],
    powerpoint: ["powerpoint", "slides", "slide", "texto", "imagem", "novo", "tema", "layout", "passar", "tela"],
    excel: ["excel", "planilha", "celula", "linhas", "colunas", "dados", "numero", "tabela", "selecionar", "soma"],
    keyboard: ["teclado", "digitar", "apagar"], monitor: ["monitor"], mouse: ["mouse"],
    handMouse: ["clicar", "arrastar"], computer: ["ligar"], headphones: ["fones"],
    webcam: ["webcam"], microphone: ["microfone"], printer: ["impressora"], usb: ["usb"]
  };
  const topics = {};
  Object.keys(groups).forEach(function (key) {
    groups[key].forEach(function (term) { topics[term] = paths[key]; });
  });
  ["janela", "pasta", "arquivo", "programa"].forEach(function (term) { topics[term] = paths.windowsWindows; });
  ["negrito", "cor", "tamanho"].forEach(function (term) { topics[term] = paths.wordFormatting; });
  topics.digitar = paths.wordTyping;
  ["texto", "imagem", "layout", "tema", "novo"].forEach(function (term) { topics[term] = paths.presentation; });
  const descriptions = {};
  const labels = {
    computer: "Computador real com gabinete, monitor, teclado e mouse",
    monitor: "Fotografia de um monitor de computador com suporte",
    mouse: "Fotografia de um mouse com seus botões e cabo",
    keyboard: "Fotografia de um teclado completo com letras, números e teclas",
    headphones: "Fotografia de fones de ouvido",
    webcam: "Fotografia de uma webcam com lente frontal",
    microphone: "Fotografia de um microfone apoiado em suporte",
    printer: "Fotografia de uma impressora com bandeja de papel aberta",
    usb: "Fotografia de um pen-drive USB com conector visível",
    handMouse: "Fotografia de uma mão usando os botões de um mouse",
    windows: "Notebook real com a área de trabalho do Windows 11 na tela",
    windowsWindows: "Fotografia de janelas e do Explorador de Arquivos em um notebook",
    word: "Captura real de uma página de documento no Microsoft Word",
    wordFormatting: "Captura real de texto com negrito, sublinhado e cores no Word",
    wordTyping: "Fotografia de mãos digitando um documento em um notebook",
    powerpoint: "Fotografia de um slide do PowerPoint projetado em uma tela",
    presentation: "Fotografia de uma apresentação com título e texto em um notebook",
    excel: "Fotografia aproximada de uma planilha do Excel com linhas, colunas e células"
  };
  Object.keys(labels).forEach(function (key) { descriptions[paths[key]] = labels[key]; });
  root.BytePhotos = { paths: paths, topics: topics, descriptions: descriptions };
})(window);
