# Motor Canvas — Bloco 1

`engine.js`: 14.972 bytes; `proof.js`: 640 bytes, sem minificação. `.gitattributes` mantém LF nestes módulos para preservar os tamanhos no Windows. Sem biblioteca, bundler ou assets novos. Byte usa o WebP existente; fontes e licenças continuam no manifesto de imagens.

## Contrato

`createEngine({ canvas, controls, phases, calm, palette, saved, spriteUrl?, isInputBlocked, onEvent, onProgress, onComplete })` retorna `{ ready, start, pause, resume, togglePause, restart, skip, destroy, getSnapshot }`.

- `ready` aguarda o sprite opcional. A instância começa parada; retomar também exige ação explícita.
- Fase: `id`, `title`, `instruction`, `width`, `height`, `start: {x,y}`, `goal: {x,y,w,h}`, `obstacles: [{x,y,w,h}]`, `mode: "free" | "platform"`, `speed`.
- Snapshot: `status`, `phaseIndex`, `phaseId`, `phaseTitle`, `instruction`, `attempts`, `canSkip`, `player`, `camera`, `checkpoint`, `activeLoop`, `listenerCount`.
- `onEvent` anuncia ações relevantes; `onProgress` fornece o estado. A aplicação atualiza controles por mudança de estado e salva no máximo uma vez por segundo durante movimento.
- Setas/WASD movem; Enter confirma; Espaço age/pula; P/Esc pausam. Botões com `data-game-input` equivalentes aceitam toque e teclado.
- Um RAF, passo fixo de 60Hz, DPR limitado a 2, câmera e colisão AABB. `destroy()` cancela o loop, remove listeners/observador e solta callbacks e sprite.

## Integração

Importação dinâmica em `mountCanvasGame()` somente na tela Jogo, servida por HTTP. `go()` invalida a visita e descarta a instância; callbacks atrasados não alteram outra tela. `pagehide` salva e descarta; retorno do cache de navegação recria uma instância parada.

Storage `byte-canvas-games-v1`: versão, conteúdo `proof-1`, conclusão e snapshot por chave de módulo. A retomada de página usa `canvasStageVersion: 1` no progresso existente para distinguir jogos antigos. A conclusão continua em `finishModule()`.

`window.byteGameDiagnostics()` permite conferir contagem de instâncias e estado do último descarte. A prova usa somente um quadrado e um alvo; objetivos curriculares, três fases, coleta e sprites de personagem pertencem aos Blocos 2–5. Novos dados/módulos devem preservar os limites de 15KB do motor e 25KB por jogo.

## Validação

Com `node tools/preview-server.js` ativo, execute `node tests/games/browser.test.js`. Relatório em `validation/games-block1.json`; sem screenshots. A suíte verifica seis tamanhos, descarte, importação tardia, retomada, controles e conclusão. A pausa por aba oculta é testada com evento `visibilitychange` controlado, pois Edge não oferece override CDP de visibilidade.
