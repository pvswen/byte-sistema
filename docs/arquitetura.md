# Arquitetura do Byte (reconstrução)

Aplicação estática em HTML, CSS e JavaScript, sem framework, sem dependências em tempo de execução e sem etapa de build obrigatória. Abre por `file://` (duplo clique em `index.html`) e por `node tools/preview-server.js` (`http://127.0.0.1:4173`).

## Por que scripts IIFE e não ES modules

Navegadores bloqueiam `<script type="module">` e `fetch()` em `file://` (origem `null`). Por isso o código é organizado em scripts clássicos, cada um registrando-se em `window.Byte.*`. Cada arquivo de lógica pura também exporta via `module.exports` quando carregado pelo Node, o que permite testes unitários sem navegador.

Pelo mesmo motivo, os dados-fonte em JSON (`content/topics.json` e `content/templates.json`) têm um espelho gerado (`content/content.js`). O app carrega o espelho; o JSON é o arquivo que o educador edita. `npm run content` regenera o espelho e `npm test` falha se os dois estiverem diferentes.

## Camadas

```
index.html                 casca: <div id="app"> e scripts em ordem
content/
  topics.json              5 áreas, 51 tópicos, materiais externos (dados-fonte, literais)
  templates.json           todos os textos-modelo (lições por estágio, dicas, perguntas, respostas)
  content.js               espelho gerado para file:// (não editar)
src/
  core/byte.js             namespace, escape HTML, normalização de texto, utilidades puras
  content/photos.js        foto + texto alternativo por tópico (fotos reais e recortes)
  content/catalog.js       geradores: módulos, lições, perguntas, palavras (puro)
  games/wordsearch.js      caça-palavras puro: buildPuzzle, lineCells, pathMatches
  games/wordsearch-input.js grade interativa: markup role=grid, foco, pintura, arraste e teclado
  state/storage.js         acesso tolerante ao localStorage, com fallback em memória
  state/migrate.js         chaves antigas → byte-state-v2 (puro)
  state/store.js           store único, persistência versionada, assinatura de mudanças
  state/progress.js        seletores: acesso às etapas, resumo do módulo, recomendado
  voice/preferences.js     preferências da voz (normalização, migração)
  voice/segment.js         limpeza e segmentação em frases (≤ 240 caracteres)
  voice/engine.js          Web Speech API: espera de vozes e pontuação de voz
  voice/controller.js      fila com token de cancelamento, timeouts, modos, 1 leitura automática por visita
  audio/sfx.js             "select" e "reward" sintetizados + fallback MP3
  audio/music.js           música generativa calma (76 BPM, 4 seções, lookahead 120 ms)
  audio/haptics.js         vibração (tap, sucesso, erro)
  ui/icons.js              Material Icons Rounded locais (WebP com fallback PNG)
  ui/mascot.js             mascote v3 em SVG plano (cores dos tokens --byte-*), estados em data-state
  ui/components.js         botão, toggle, abas, paginação, cartão de módulo, jornada, balão
  router.js                go(page, options) com guardas de acesso
  screens/*.js             uma função render por tela (11 telas)
  app.js                   estado, módulos, navegação e render com foco e rolagem preservados
  app-voice.js             voz (say/readPage), estado do Byte e do painel de voz, conforto
  events.js                ações globais, delegação de eventos, trava de fala e início
styles/
  tokens.css               @layer tokens (paleta v3, fonte Atkinson Hyperlegible Next, espaços fluidos, modo calmo)
  base.css                 @layer base (reset, tipografia, foco, moldura)
  components.css           @layer components
  screens.css              @layer screens (mobile-first + um breakpoint desktop)
  utilities.css            @layer utilities + prefers-reduced-motion
tools/                     servidor estático, espelho de conteúdo, recortes de fotos, manifesto
tests/                     unitários (Node), navegador (Playwright) e matriz de layout
docs/                      esta proposta e as decisões
```

## Fluxo de dados

1. `content.js` → `catalog.build()` gera 131 módulos, uma vez, na inicialização.
2. `store` carrega `byte-state-v2` (ou migra as chaves antigas) e notifica mudanças.
3. `router.go(page)` aplica as guardas, atualiza `store.ui.page` e chama `app.render()`.
4. `app.render()` captura o elemento focado e a rolagem, troca o HTML de `#app`, devolve foco e rolagem.
5. Eventos chegam por delegação: `data-action="nome"` + `data-*` nos elementos; um único conjunto de listeners em `#app` despacha para `Byte.actions[nome]`.
6. Interações contínuas (arraste do tutorial, seleção do caça-palavras) atualizam o DOM pontualmente, sem re-render, para não perder a captura do ponteiro.

## Telas e moldura

`welcome` não tem moldura. As outras 10 usam `ui/components.js#frame`: link de pular, marca, navegação (lateral no desktop, inferior fixa no mobile, no cabeçalho para telas de módulo até 1100 px), botão "Menos estímulos", barra de contexto com voz e, dentro de um módulo, a jornada.

## Testes

- `npm test`: unitários (conteúdo, caça-palavras 393 grades × 3 perfis, voz, migração, store) + navegador (jornada, guardas, retomada, caça-palavras por toque/arraste/teclado, voz, modo calmo, abas, fonte 200%).
- `npm run test:layout`: 15 resoluções desktop × 11 telas e 7 cenários mobile × 11 telas.
