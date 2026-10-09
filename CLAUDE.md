# Byte — mapa rápido para sessões de IA

Aplicação estática e offline (pt-BR) que ensina informática para crianças e pessoas com TEA. Usa HTML/CSS/JS puros, sem dependências em tempo de execução, e abre por `file://` e por `npm start` (porta 4173).

## Comandos
- `npm test`: unitários + navegador (~35 s).
- `npm run test:quick`: matriz de layout com 5 extremos. Usar para iterar.
- `npm run test:layout`: matriz completa (352 combinações, ~4 min). Só no fim de uma fase.
- `npm run size`: orçamento de tamanho da UI (≤ 12 KB por arquivo; `npm test` falha se passar).
- `npm run content`: regenera `content/content.js` a partir dos JSON.

## Onde fica cada coisa
- `content/topics.json` e `content/templates.json`: fonte única do conteúdo. `content/content.js` é gerado e não se edita.
- `src/core/byte.js`: `html`, que escapa valores; `raw` para HTML confiável; utilitários.
- `src/content/catalog.js`: gera módulos, lições e perguntas.
- `src/games/wordsearch.js`: gerador determinístico do caça-palavras. `wordsearch-input.js`: grade interativa (markup, foco, arraste, teclado).
- `src/state/`: armazenamento seguro, migração da v1 e progresso (`LEVELS`, `overview`, `journey`).
- `src/voice/` e `src/audio/`: voz (Web Speech com controller e cancelamento), sons, música e vibração.
- `src/ui/`: `components.js`, `frame.js` (moldura), `mascot.js` e `icons.js`.
- `src/screens/<tela>.js`: `render(app)` e, opcionalmente, `after(app)`.
- `src/router.js`: guardas de etapa.
- `src/app.js`: estado, módulos, navegação e render. `src/app-voice.js`: voz, Byte e conforto. `src/events.js`: ações globais e eventos delegados (`data-action`, `data-input`, `data-change`, `data-submit`, `data-keydown`).
- `styles/`: camadas `tokens, base, components, screens, utilities`. Mobile primeiro. Desktop: `(min-width:1200px), (orientation:landscape) and (min-width:768px) and (min-height:500px)`.
- `docs/decisoes.md`: o porquê de cada escolha (v3 nas decisões 40–51). `docs/prancha.html`: sistema visual. Layout: primitivas `stack`, `row`, `grid`, `card`, `duo` (2 colunas de módulo) e `split` (lateral + principal).

## Contrato com os testes (não renomear sem atualizar `tests/`)
- Atributos: `data-action` (ex.: `lesson.next`, `activity.answer`, `crossword.finish`), `data-key`, `data-page`, `data-option`, `data-row`/`data-col`, papéis ARIA, `#byte-bubble`, `#selection-preview`, `#crossword-feedback`, `#timer`.
- Classes usadas como gancho:
  - Navegação e mascote: `mascot`, `byte-eye`, `bubble-text`, `mainnav`, `nav-item`, `comfort-toggle`, `skip-link`, `btn-primary`.
  - Lição e atividade: `option`, `option-listen`, `hint-card`, `part-count`, `lesson-list`, `lesson-photo`, `photo`, `next-button`.
  - Caça-palavras: `word-grid`, `cell` (`is-hint`, `is-found`), `word-chip`, `word-count`.
  - Mapa de módulos: `pager-status`, `results-count`, `empty-state`, `search-button`, `area-tabs`.
  - Início, tutorial e conclusão: `home-cta`, `area-card` (`is-locked`), `drag-star`, `drop-target`, `unlock-card`, `complete-actions`, `resume-shortcut`.
  - Voz: `voice-switch`, `listen-button`, `listen-question`, `listen-options`, `[data-voice-panel]`.

## Não ler inteiro (grandes ou gerados; use busca)
`content/content.js`, `assets/manifest.json`, `tests/helpers/*baseline*.json`, `tests/helpers/legacy-templates.json`, `credits.html`, `docs/especificacao.md`.

## Regras
- Nada de rede, analytics ou CDN durante o uso. Scripts são IIFEs registradas em `window.Byte`, com `module.exports` para os testes em Node.
- WCAG 2.2 AA: alvos ≥ 44 px, foco visível, contraste verificado por teste. Modo calmo, `prefers-reduced-motion` e aba oculta param todas as animações.
- Ambiguidade que afete pedagogia ou acessibilidade: perguntar ao responsável. O resto: escolher o mais simples e registrar em `docs/decisoes.md`.
