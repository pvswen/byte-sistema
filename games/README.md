# Motor Canvas — Blocos 1–4

`engine.js`: 15.000 bytes; `proof.js`: 640 bytes; `windows11.js`: 5.268 bytes; `windows-data.js`: 8.856 bytes; `word365.js`: 6.806 bytes; `word-data.js`: 8.341 bytes; `excel365.js`: 9.550 bytes; `excel-data.js`: 4.711 bytes, sem minificação. `.gitattributes` mantém LF nestes módulos. Sem biblioteca, bundler ou assets novos.

## Contrato

`createEngine({ canvas, controls, phases, calm, palette, saved, spriteUrl?, extension?, isInputBlocked, onEvent, onProgress, onComplete })` retorna `{ ready, start, pause, resume, togglePause, restart, skip, destroy, interact, getSnapshot }`.

- `ready` aguarda o sprite opcional. A instância começa parada; retomar também exige ação explícita.
- Fase: `id`, `title`, `instruction`, `width`, `height`, `start: {x,y}`, `goal: {x,y,w,h}`, `obstacles: [{x,y,w,h}]`, `mode: "free" | "platform"`, `speed`.
- Snapshot: `status`, `phaseIndex`, `phaseId`, `phaseTitle`, `instruction`, `attempts`, `canSkip`, `player`, `camera`, `checkpoint`, `activeLoop`, `listenerCount`.
- `onEvent` anuncia ações relevantes; `onProgress` fornece o estado. A aplicação atualiza controles por mudança de estado e salva no máximo uma vez por segundo durante movimento.
- Setas/WASD movem; Enter confirma; Espaço age/pula; P/Esc pausam. Botões com `data-game-input` equivalentes aceitam toque e teclado.
- Um RAF, passo fixo de 60Hz, DPR limitado a 2, câmera e colisão AABB. `destroy()` cancela o loop, remove listeners/observador e solta callbacks e sprite.
- Extensão: `reset(api, savedExtra?)`, `update(api)`, `render(ctx, api)`, `action(input, api)`, `snapshot()` e `destroy()`. API: getters `phase` (dados originais)/`player`, `getState`, `intersects`, `setCheckpoint`, `fail`, `completePhase`, `announce`, `setInteraction`. `action` retorna `true` ao consumir uma ação; física permanece no motor.
- Snapshot acrescenta `phaseCount`, `grounded`, `vy`, `interaction` e `extra`. `setInteraction` congela RAF e movimento durante a pergunta; `interact('answer:N')` responde, com pausa explícita e bloqueio de voz preservados.

## Integração

Importação dinâmica em `mountCanvasGame()` somente na tela Jogo, servida por HTTP. `go()` invalida a visita e descarta a instância; callbacks atrasados não alteram outra tela. `pagehide` salva e descarta; retorno do cache de navegação recria uma instância parada.

Storage `byte-canvas-games-v1`: versão, conteúdo (`windows-1`, `word-1`, `excel-1` ou `proof-1`), conclusão e snapshot por chave de módulo. A retomada de página usa `canvasStageVersion: 1`. Snapshot de prova não é reutilizado no jogo curricular; conclusões anteriores continuam preservadas. A conclusão permanece em `finishModule()`.

`window.byteGameDiagnostics()` confere instâncias e descarte. A prova continua nos aplicativos dos blocos pendentes. Windows usa `createWindowsGame(module, {palette})` e `createWindowsPhases(module)`, 30 módulos/90 fases, coleção preservada após erro, checkpoint e pergunta final. Limites: 15.000 bytes no motor e 25.000 por jogo.

Assets Windows reutilizados: Byte WebP (27.820 bytes, arte local MIT); ícones `desktop_windows`, `apps`, `window`, `category`, `description`, `power_settings_new` (Material Icons Rounded, Apache 2.0). Fontes e licenças já registradas em `assets/images/README.md`/manifesto; sem downloads, SVG ou imagens novas por IA.

Word: `createWordGame(module, {palette})` usa `createWordPhases(module)`, com `documentInitial`, `documentTarget`, `previewFields` e ferramentas `{correct, effect, requires?}`. Espaço coleta por AABB; efeitos são atribuições simples e requisitos preservam a ordem curricular. Passar ou coletar novamente não altera o documento. Cada acerto salva checkpoint; erro mantém as ferramentas corretas. Enter no portal exige três ferramentas e igualdade do estado ao alvo.

Snapshot Word em `extra`: `collected`, `document`, `supportCue`, `documentSummary`, `targetSummary`. A retomada recompõe o documento pelos IDs válidos e requisitos cumpridos, sem confiar no objeto salvo. Ouvir lê o significado/ação/cuidado curricular e os resumos; cursor estático distingue ausência (`-1`) e posições válidas (`0..N`). Sprites reutilizados: Byte MIT, ícones Material Rounded Apache 2.0 e logomarca Word já atribuída à Microsoft no manifesto existente.

Excel: `createExcelGame(module, {palette})` usa `createExcelPhases(module)`. A grade 6×4 contém células, paredes e blocos com valores. Setas/WASD movem uma célula e empurram um bloco; Espaço aplica a ação curricular e Enter verifica células, marcas ou valores do alvo. Somente o tema Soma exige calcular. `setInteraction({kind: 'grid'})` mantém o motor sem RAF contínuo, com Byte sincronizado à célula atual. Desfazer/Z restaura cada movimento e ação, sem limite, incluindo após retomada. Erros mantêm a grade e o histórico.

Snapshot Excel em `extra`: `cursor`, `crates`, `marks`, `opened`, `observed`, `history`, `canUndo`, `supportCue`, `gridSummary`, `targetSummary`. A restauração valida posições, IDs, valores e marcas. Os resumos visíveis, ARIA e Ouvir incluem o conteúdo sob Byte. Reutiliza Byte MIT e logomarca Excel atribuída à Microsoft; não baixa imagens.

## Validação

Com `node tools/preview-server.js` ativo, execute `node tests/games/browser.test.js`. Relatório em `validation/games-block1.json`; sem screenshots. A suíte verifica seis tamanhos, descarte, importação tardia, retomada, controles e conclusão. A pausa por aba oculta é testada com evento `visibilitychange` controlado, pois Edge não oferece override CDP de visibilidade.

`node tests/games/windows.test.js` registra `validation/games-windows-block2.json`: todos os 90 percursos com teclado e RAF controlado, erros/salto de fase, perguntas em seis layouts, toque, voz, retomada e cargas tardias. Esse scheduler acelera a física sem teletransportar o personagem; a integração também percorre três fases reais pelo DOM.

`node tests/games/word.test.js` registra `validation/games-word-block3.json`: 90 documentos-alvo, idempotência, requisitos/erros, retomada, cursor, contraste das cores de texto, seis layouts, toque e importação tardia.

`node tests/games/excel.test.js` registra `validation/games-excel-block4.json`: 90 soluções e replays por busca de movimentos reais, seleção de células/linhas/colunas, valores e somas, 400 undos consecutivos, erros/saltos, histórico retomado, seis layouts, voz e toque. A suíte compartilhada usa a prova do PowerPoint enquanto seu bloco aguarda implementação.
