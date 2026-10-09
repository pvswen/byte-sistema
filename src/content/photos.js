/* Fotografias reais por tópico. Recortes ("crop") são gerados por tools/make-topic-photos.js
   a partir das fotos licenciadas em assets/images/photos/{hardware,software}. */
(function (root) {
  "use strict";

  var Byte = root.Byte = root.Byte || {};
  var H = "assets/images/photos/hardware/";
  var S = "assets/images/photos/software/";
  var T = "assets/images/photos/topics/";

  function crop(id, from, rect, alt, brightness) {
    var area = { from: from, left: rect[0], top: rect[1], width: rect[2], height: rect[3] };
    if (brightness) area.brightness = brightness;
    return { src: T + id + ".webp", alt: alt, crop: area };
  }

  var photos = {
    /* Fotografias inteiras */
    "computer": { src: H + "desktop-computer.webp", alt: "Computador de mesa com gabinete, monitor, teclado e mouse" },
    "monitor": { src: H + "monitor.webp", alt: "Fotografia de um monitor de computador com suporte" },
    "mouse": { src: H + "mouse.webp", alt: "Fotografia de um mouse com dois botões e uma rodinha" },
    "keyboard": { src: H + "keyboard.webp", alt: "Fotografia de um teclado completo com letras, números e teclas" },
    "hand-mouse": { src: H + "hand-mouse.webp", alt: "Mão segurando um mouse sobre a mesa para levá-lo a outro lugar" },
    "headphones": { src: H + "headphones.webp", alt: "Fones de ouvido com duas conchas ligadas por uma faixa" },
    "webcam": { src: H + "webcam.webp", alt: "Webcam com a lente na frente, presa em um suporte" },
    "microphone": { src: H + "microphone.webp", alt: "Microfone apoiado em um suporte" },
    "printer": { src: H + "printer.webp", alt: "Impressora com a bandeja de papel aberta" },
    "usb-drive": { src: H + "usb-drive.webp", alt: "Pen-drive com o conector USB à mostra" },
    "windows-desktop": { src: S + "windows-desktop.webp", alt: "Notebook com a Área de trabalho do Windows 11 na tela" },
    "windows-programs": { src: S + "windows-windows.webp", alt: "Notebook com programas abertos em janelas, entre eles o Explorador de Arquivos" },
    "folders-documents": { src: S + "folders-documents.webp", alt: "Pastas cheias de documentos, organizadas em pilhas" },
    "saved-documents": { src: S + "folders-documents.webp", alt: "Documentos guardados em pastas para serem encontrados depois" },
    "word-document": { src: S + "word-document.webp", alt: "Página de documento aberta no Word, com título e parágrafos" },
    "word-typing": { src: S + "word-typing.webp", alt: "Mãos digitando um texto no teclado de um notebook" },
    "presentation-laptop": { src: S + "presentation-laptop.webp", alt: "Notebook com o PowerPoint mostrando uma sequência de slides azuis" },
    "powerpoint-slides": { src: S + "powerpoint-slides.webp", alt: "Slide projetado em tela cheia para as pessoas assistirem" },
    "excel-spreadsheet": { src: S + "excel-spreadsheet.webp", alt: "Planilha do Excel em um monitor, com linhas, colunas e células" },

    /* Recortes das fotografias acima, um por tema */
    "click-finger": crop("click-finger", "hardware/hand-mouse.jpg", [230, 250, 420, 350], "Dedo pressionando o botão de um mouse"),
    "power-button": crop("power-button", "hardware/desktop-computer.jpg", [18, 150, 255, 330], "Botão de energia redondo na frente do gabinete do computador"),
    "desktop-icons": crop("desktop-icons", "software/windows-laptop.jpg", [150, 62, 290, 185], "Ícones na Área de trabalho, cada um com o nome embaixo"),
    "wallpaper": crop("wallpaper", "software/windows-desktop.jpg", [360, 120, 560, 380], "Papel de parede azul do Windows 11 no fundo da tela"),
    "taskbar": crop("taskbar", "software/windows-desktop.jpg", [320, 450, 660, 250], "Barra de tarefas do Windows 11 na parte de baixo da tela"),
    "start-button": crop("start-button", "software/windows-desktop.jpg", [300, 560, 380, 150], "Botão Iniciar, com o símbolo do Windows, no canto da barra de tarefas"),
    "shutdown-start": crop("start-button", "software/windows-desktop.jpg", [300, 560, 380, 150], "Botão Iniciar do Windows 11: é por ele que se chega à opção Desligar"),
    "window-buttons": crop("window-buttons", "software/windows-windows.jpg", [890, 270, 370, 330], "Janela aberta com os botões de minimizar, maximizar e fechar no alto"),
    "file-list": crop("file-list", "software/windows-windows.jpg", [895, 500, 350, 260], "Lista de arquivos com nome e tipo no Explorador de Arquivos"),
    "word-open": crop("word-open", "software/word-document.jpg", [0, 0, 677, 200], "Word aberto na tela, com a régua e o título do documento"),
    "word-page": crop("word-page", "software/word-document.jpg", [50, 30, 580, 300], "Página branca do Word com parágrafos de texto"),
    "word-cursor": crop("word-cursor", "software/word-document.jpg", [120, 95, 430, 110], "Começo do texto em uma página do Word, onde a próxima letra aparece"),
    "backspace-key": crop("backspace-key", "software/word-typing.jpg", [940, 470, 215, 140], "Tecla Backspace no canto de cima, à direita, do teclado"),
    "word-bold": crop("word-bold", "software/word-formatting.jpg", [40, 125, 315, 70], "Palavras em negrito, com letras mais fortes e grossas"),
    "word-color": crop("word-color", "software/word-formatting.jpg", [385, 190, 285, 75], "Palavras escritas na cor vermelha"),
    "word-size": crop("word-size", "software/word-formatting.jpg", [40, 50, 680, 150], "Letras grandes ao lado de letras pequenas"),
    "pp-two-slides": crop("pp-two-slides", "software/presentation-laptop.jpg", [60, 0, 800, 600], "Dois slides azuis de uma mesma apresentação, lado a lado"),
    "pp-left-slide": crop("pp-left-slide", "software/presentation-laptop.jpg", [70, 30, 420, 540], "Slide com um título em cima e uma lista de tópicos abaixo"),
    "pp-text": crop("pp-text", "software/presentation-laptop.jpg", [200, 170, 280, 240], "Frases de texto dentro de um slide"),
    "pp-right-slide": crop("pp-right-slide", "software/presentation-laptop.jpg", [430, 0, 430, 520], "Slide novo, ainda com pouco conteúdo: só um título"),
    "pp-image-slide": crop("pp-image-slide", "software/powerpoint-slides.jpg", [120, 10, 470, 465], "Slide com a imagem de uma cortina vermelha ao fundo"),
    "arrow-keys": crop("arrow-keys", "hardware/keyboard.jpg", [610, 478, 180, 100], "Teclas de seta do teclado, usadas para passar os slides", 1.8),
    "excel-laptop": crop("excel-laptop", "software/excel-laptop.jpg", [700, 2050, 1830, 1450], "Notebook com o Excel aberto, mostrando uma tabela e um gráfico"),
    "excel-cells": crop("excel-cells", "software/excel-spreadsheet.jpg", [270, 200, 200, 150], "Células da planilha, cada quadradinho com um dado"),
    "excel-rows": crop("excel-rows", "software/excel-spreadsheet.jpg", [160, 300, 300, 300], "Linhas numeradas da planilha: fileiras deitadas"),
    "excel-columns": crop("excel-columns", "software/excel-spreadsheet.jpg", [150, 150, 330, 120], "Títulos das colunas A, B, C e D no alto da planilha"),
    "excel-data": crop("excel-data", "software/excel-laptop.jpg", [880, 2360, 460, 340], "Dados de vendas organizados nas células"),
    "excel-numbers": crop("excel-numbers", "software/excel-spreadsheet.jpg", [270, 220, 130, 230], "Coluna com números digitados: 2, 20, 20, 4 e 81"),
    "excel-table": crop("excel-table", "software/excel-laptop.jpg", [800, 2110, 1650, 840], "Tabela do Excel com linhas e colunas organizadas"),
    "excel-select": crop("excel-select", "software/excel-spreadsheet.jpg", [150, 135, 230, 320], "Caixa de nome mostrando a célula escolhida e a linha 13 destacada"),
    "excel-sum": crop("excel-sum", "software/excel-spreadsheet.jpg", [290, 580, 200, 240], "Linha TOTAL com a soma dos valores da coluna")
  };

  var logos = {
    computer: { src: H + "desktop-computer.webp", alt: "Computador de mesa com gabinete, monitor, teclado e mouse" },
    windows: { src: "assets/images/logos/windows-11.webp", alt: "Logomarca do Windows 11" },
    word: { src: "assets/images/logos/word-365.webp", alt: "Logomarca do Word" },
    powerpoint: { src: "assets/images/logos/powerpoint-365.webp", alt: "Logomarca do PowerPoint" },
    excel: { src: "assets/images/logos/excel-365.webp", alt: "Logomarca do Excel" }
  };

  /* WebP com fallback: JPEG para fotografias, PNG para ícones, logos e mascote. */
  function fallbackFor(src) {
    if (!/\.webp$/.test(src)) return "";
    return src.replace(/\.webp$/, src.indexOf("assets/images/photos/") === 0 ? ".jpg" : ".png");
  }

  Byte.photos = { photos: photos, logos: logos, fallbackFor: fallbackFor };
  if (typeof module === "object" && module.exports) module.exports = Byte.photos;
})(typeof window !== "undefined" ? window : globalThis);
