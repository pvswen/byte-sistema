# Plano dos jogos educativos do Byte — JavaScript e Canvas

02/10/2026. Pedido vigente: jogos em JavaScript puro, ES modules e Canvas 2D, sem dependências ou bundler. Este plano substitui a proposta anterior, removida a pedido de Pedro.

**Estado:** Blocos 0–4 concluídos; próximo: Bloco 5 — PowerPoint 365, já solicitado junto ao Bloco 4 nesta retomada. Branch: `codex/jogos-educativos-canvas`. Cada bloco mantém validação, registro e commit separados. Não pedir confirmação para começar os blocos já solicitados.

## Escopo e conteúdo

Fluxo pretendido para os 120 módulos de Windows 11, Word 365, Excel 365 e PowerPoint 365: **Veja → Pratique → Caça-palavras → Jogo → Conclusão**. Cada módulo recebe três fases curtas, estimadas em 1–2 minutos por fase, sem cronometrar o participante. Os 11 módulos de computador/periféricos mantêm o fluxo atual.

Cada fase deve ensinar o tema real do módulo, usando `module.topic`, `stageIndex`, lições, perguntas e palavras atuais. Os dez temas de cada aplicativo aparecem em três passagens; variar o apoio e o exemplo em dados, preservando os IDs. Não introduzir alinhamento, referências ou outras ferramentas como conteúdo obrigatório se elas não forem ensinadas no módulo específico.

| Área | Gênero obrigatório | Missão e cobertura |
|---|---|---|
| Windows 11 | Plataforma 2D com deslocamento lateral | Byte percorre a área de trabalho, coleta elementos relacionados ao tema e responde a um checkpoint. Cobrir área de trabalho, ícones, fundo, barra de tarefas, Iniciar, programas, janelas, pastas, arquivos e desligar. |
| Word 365 | Arcade de coleta e montagem, sem pressão | Mover Byte horizontalmente e coletar recursos para transformar um documento-alvo. Cobrir Word, abrir, página, cursor, digitar, apagar, negrito, cor, tamanho e salvar. |
| Excel 365 | Puzzle em grade, labirinto/Sokoban | Andar por células e resolver um objetivo determinístico, com desfazer ilimitado. Cobrir Excel, planilha, célula, linhas, colunas, dados, números, tabela, seleção e soma. |
| PowerPoint 365 | Plataforma curta com sequência | Percorrer slides e organizar ações na ordem correta. Cobrir aplicativo, apresentação, slide, texto, imagem, novo slide, tema, layout, navegação e apresentar. |

## Regras comuns

- Público: crianças e pessoas autistas. Sem timer, game over, vidas ou pontuação competitiva. Erro: mensagem gentil e retorno ao último checkpoint, sem punição.
- Instruções previsíveis, em uma ou duas frases. Setas/WASD movem; Espaço pula ou age; Enter confirma; P/Esc pausam. Botões equivalentes na tela, ≥48px, foco de 3px, 16px entre ações e apenas um botão primário por estado.
- Após três tentativas incorretas na mesma fase, oferecer **Pular esta fase** como ação terciária. Contar resultados incorretos, nunca frames; conclusão ou salto de todas as fases encaminha à mesma conclusão de módulo.
- Pausa explícita e automática quando a aba fica oculta. Retomada preserva checkpoint. Saída sempre disponível.
- Acerto com cor suave, ícone e texto. Sem flashes, tremores, confetes ou animação decorativa contínua.
- Super Tranquilo e `prefers-reduced-motion`: velocidade reduzida, sem parallax, partículas, bobbing ou movimentos não essenciais.
- Canvas com `role="img"` e `aria-label` descritivo. Região `aria-live="polite"` apenas para eventos relevantes; nenhuma narração por frame. Teclado deve resolver todas as fases.
- Usar as cores de `tokens.css`: fundo neutro, cor de ação, sucesso verde suave; vermelho apenas para erro real. Contraste mínimo 4,5:1 nos textos.
- Byte é personagem/guia com os rasters atuais. Botão **Ouvir** usa o controlador de voz existente, sem reescrever seu motor.
- Sem SVG ou imagens por IA. Reutilizar PNG/WebP existentes e formas/textos do Canvas. Para assets externos livres, verificar fonte e licença individualmente e registrar; Kenney CC0 é uma opção, não uma dependência obrigatória.

## Motor e distribuição

- Um Canvas, um loop `requestAnimationFrame`, simulação a passo fixo de 60Hz separada do render, DPR ≤2.
- Motor genérico: entrada unificada, pausa, câmera simples, colisão AABB, checkpoints, fases em dados e descarte.
- `import()` dinâmico por jogo somente ao abrir sua tela; carregar assets sob demanda. Não iniciar motor ou baixar jogos nas outras telas.
- Ao sair: cancelar RAF, remover listeners, zerar timers/referências, invalidar carregamentos e callbacks atrasados. Reentrada não reutiliza uma instância descartada.
- Orçamentos sem minificação: `games/engine.js` ≤15KB; cada jogo ≤25KB de JavaScript. Dados em módulos separados, sprites WebP otimizados, tamanhos registrados.
- Novas regras de layout ficam em `desktop.css`, específicas da tela de jogo. Desktop principal a partir de 992px; tratar o formato compacto 854×480 na própria tela, sem alterar globalmente o shell atual de 1200px ou quebrar mobile.
- Em 1280×720, 1024×768 e 854×480: zero rolagem de página ou painel interno, Canvas e todos os controles visíveis. Demais tamanhos mantêm acessibilidade e mobile funcional.

## Blocos de execução

| Bloco | Entrega | Validação e commit |
|---|---|---|
| 0 — Reconhecimento | Ler memória, verificar status, criar branch, localizar fluxo/conclusão/dados/voz/testes, estabelecer linha de base. A limpeza da proposta anterior foi solicitada separadamente por Pedro. | Sintaxe, desktop e mobile sem screenshots; cinco linhas de achados em `memoria.md`. `bloco 0: reconhecimento dos jogos Canvas` |
| 1 — Motor e integração — concluído | `games/engine.js` (14.972 bytes); casca com Byte, Canvas e ações Pausar/Ouvir/Pular; fase mínima (640 bytes) após caça-palavras nos quatro aplicativos. | Jogos: 9 grupos/6 layouts, entrada, pausa, retomada, conclusão, descarte e cargas tardias. Desktop 66/mobile 77 layouts, voz unit/browser, jornada e caça-palavras OK. `bloco 1: motor de jogos + integração` |
| 2 — Windows 11 — concluído | `games/windows11.js` (5.268 bytes), `windows-data.js` (8.856 bytes), três fases para os 30 módulos; sprites locais. Motor compartilhado (15.000 bytes) com física, extensões e perguntas. | 90 percursos físicos e 270 respostas incorretas, seis layouts de pergunta, checkpoints/retomada/voz/descarte/importação tardia; regressões de jogos, desktop/mobile, voz, jornada e caça-palavras OK. `bloco 2: jogo Windows 11` |
| 3 — Word 365 — concluído | `games/word365.js` (6.806 bytes), `word-data.js` (8.341 bytes), três fases nos 30 módulos, documento-alvo e ferramentas com requisitos do tema; motor preservado em 15.000 bytes. | 90 documentos-alvo, 270 erros, 90 saltos de fase, seleção antes de formatação, coletas/checkpoint/documento/tempo retomados, seis layouts e voz/toque/descarte. Regressões compartilhadas, Windows, desktop/mobile e voz OK. `bloco 3: jogo Word 365` |
| 4 — Excel 365 — concluído | `games/excel365.js` (9.550 bytes), `excel-data.js` (4.711 bytes), 30 módulos/90 fases. Grade com movimento discreto, respostas verificáveis e desfazer ilimitado; motor preservado em 15.000 bytes. | 90 soluções/replays, células/linhas/colunas/somas reais, 400 undos consecutivos, retomada, 270 erros/90 saltos, voz/toque e seis layouts. Regressões compartilhadas/Windows/Word/desktop/mobile/voz OK. `bloco 4: jogo Excel 365` |
| 5 — PowerPoint 365 | `games/powerpoint365.js` e dados. Plataforma com montagem em sequência, reutilizando física do motor. | Testes de ordem, ferramentas do tema, fases e ausência de física duplicada. `bloco 5: jogo PowerPoint 365` |
| 6 — Fechamento | Remover apenas código/CSS/dados/testes antigos órfãos; consolidar regras; conferir todos os IDs, limites de JS e licenças. | Tamanhos exigidos, conforto, voz desligada/manual/automática, contraste, navegação rápida sem jogo/áudio fantasma. Sintaxe, diff, desktop/mobile/games/voz unit/browser. Commit final. |

## Reconhecimento do Bloco 0

- `app.js`: `moduleStages` tem lesson/activity/crossword; `go("game")` redireciona hoje ao caça-palavras. Não há tela Game ativa, dados `gameType` ou suíte `tests/games/`. Existe CSS antigo `.game-*` em styles/interactions/desktop/mobile, para limpeza após integração.
- `finishModule()` é a conclusão atual: só aceita caça-palavras desbloqueado e completo, marca `state.completed[category-index]`, chama `saveProgress()`, encerra timer e abre Complete. A integração deverá preservar essa função central e acrescentar a validação do jogo nos quatro aplicativos; computador continua concluindo no caça-palavras.
- `makeModules()` produz IDs, tema, passagem, três lições, 16 perguntas e cinco palavras. `moduleAccess()`, armazenamento e retomada protegem a progressão. Preservar módulos já concluídos, tutorial, primeiro módulo obrigatório, IDs e seletores existentes.
- Voz: `voiceController.getSnapshot()/subscribe/read/stop`, `readVoiceContent()` e `readCurrentVoice()`. `go()` cancela a fala e renova contexto/visita. O jogo usa essa fronteira e descarta respostas da navegação anterior.
- Testes usam Playwright/Edge, `openModule()`, `go(prepareModuleStage(...))`, `.macro-step-pill`, `.answer-option`, `.puzzle-cell`, `.word-chip` e seletores de layout. O preload existente `tmp-no-shots.js` foi copiado ao temporário Windows para executar sem capturas.

## Economia de tokens e retomada

Leia o final da memória, `git diff --stat` e apenas trechos relevantes com `rg`/leituras parciais. Não releia o código já inspecionado; arquivos novos podem ser escritos inteiros e arquivos existentes recebem patches locais. No máximo duas linhas de status por bloco. Filtre testes para erros; se passaram, reporte OK. Sem screenshots, exceto para diagnosticar uma falha concreta.

Finalize cada bloco validado com `git add -A` e seu commit; registre data, bloco, próximo e pendências em `memoria.md`. Limitar o histórico desta sequência a dez linhas datadas no total, contando as cinco de reconhecimento; no fechamento, consolidar os achados iniciais sem perder informação para caber o último registro. Pare ao concluir cada bloco; entrega de até cinco linhas com resultado, testes, assets/fontes/licenças e limitações. O próximo bloco já está solicitado, mas deve ocorrer em outra retomada por essa regra de execução.
