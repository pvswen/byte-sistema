# Byte

Aplicação web educacional, em português do Brasil, que ensina informática básica (computador e periféricos, Windows 11, Word, PowerPoint e Excel) para crianças e pessoas autistas (TEA), no ritmo de cada uma. Funciona offline: não há contas, chamadas de rede, IA, analytics ou CDNs. Todo o progresso fica no navegador.

## Usar

- **Duplo clique em `index.html`**, ou
- **servidor local**: `node tools/preview-server.js` (ou `npm start`) e abra <http://127.0.0.1:4173>.

Não há etapa de build e não há dependências em tempo de execução.

Na primeira visita, o Byte pergunta como a pessoa prefere usar o app (com voz ou em silêncio). Depois vêm um tutorial de três gestos e a escolha do ritmo de apoio. O primeiro módulo (Conhecer: Monitor) é obrigatório e libera as cinco áreas.

- **131 módulos**: 11 em Começando e 30 em cada área de aplicativo (Conhecer, Praticar e Revisar de 10 temas).
- Cada módulo segue sempre a mesma ordem: **Veja** (3 lições) → **Pratique** (16 perguntas) → **Caça-palavras** (5 palavras) → **Conclusão**.
- Nunca há contagem regressiva nem perda de progresso. Errar sempre permite tentar de novo.
- **Perfil de apoio**: muda o número de alternativas (4/3/2), quando a dica aparece, como a lição é dividida e as direções do caça-palavras.
- **Conforto**: "Menos estímulos" e "Modo Super Tranquilo". Sons, música e vibração começam desligados. A voz pode ficar automática, manual ou desligada, e Esc interrompe a fala.
- **Teclado**: abas com setas, Home e End. No caça-palavras, as setas movem, Enter ou Espaço marca o início e o fim, e Esc cancela. O arraste sempre tem alternativa por toque e por teclado.

## Verificar

```text
npm test              # unitários (Node) + navegador (Playwright/Chromium)
npm run test:layout   # 15 resoluções desktop + 7 cenários mobile × 16 estados de tela
```

As dependências de teste são Playwright e Sharp. Com `npm install` elas ficam em `node_modules`. Também é possível apontar para uma instalação existente com `BYTE_NODE_MODULES=<pasta node_modules>` e, para usar um navegador específico, `BYTE_BROWSER=<caminho do executável>`.

A matriz de layout aceita filtros: `BYTE_LAYOUT_SIZES=1366x768,390x844` e `BYTE_LAYOUT_ROUTES=home,activity-hint`. O relatório fica em `validation/layout-report.json`.

O que é verificado:

- **Conteúdo**:
  - 131 módulos, 393 lições e 2.096 perguntas com 4 alternativas únicas e a resposta presente;
  - 5 palavras por módulo;
  - variação por estágio e posições da resposta balanceadas;
  - toda imagem real existe e tem descrição;
  - o gerador reproduz exatamente o catálogo antigo no modo legado;
  - linha de base v2.
- **Caça-palavras**: 393 grades × 3 perfis válidas; grades idênticas às da versão anterior no perfil Autonomia; trajetos revalidados.
- **Voz**: preferências e migração, segmentação, escolha de voz, fila, cancelamento, timeouts, modos e uma leitura automática por visita.
- **Estado**: migração de todas as chaves antigas, armazenamento indisponível, guardas de etapa, recomendação e perfis.
- **Navegador**:
  - jornada completa do primeiro módulo (com tutorial, erro, 16 acertos e palavras por toque, arraste e teclado);
  - guardas de etapa e retomada após recarregar;
  - voz desligada, manual e automática, e bloqueio durante a fala;
  - modo calmo e abas pelo teclado;
  - busca e paginação, perfis e dica;
  - mascote, toque no celular e fallback de imagens;
  - migração no navegador;
  - zoom de 200%;
  - `file://` e servidor sem erros nem assets ausentes.
- **Layout**: sem rolagem horizontal, sem rolagem interna, sem controle cortado ou encoberto, sem texto recortado, fontes e alvos mínimos, mascote 1:1 ≥ 72 px, balão contido e no máximo uma ação primária. No desktop a partir de 1024 × 600, também sem rolagem da página (veja `docs/decisoes.md`).

## Estrutura

```text
index.html            casca e ordem dos scripts
credits.html          créditos das imagens (gerado)
content/              topics.json e templates.json (editáveis) + content.js (gerado)
src/core              namespace e utilidades (escape, normalização)
src/content           fotos por tema e gerador do catálogo
src/games             caça-palavras (lógica pura) e grade interativa
src/state             armazenamento, migração, store e seletores de progresso
src/voice             preferências, segmentação, engine e controlador da voz
src/audio             efeitos, música generativa e vibração
src/ui                ícones, mascote, componentes e moldura
src/screens           as 11 telas
src/router.js         go(page) e guardas de acesso
src/app.js            estado, navegação e render
src/app-voice.js      voz, mascote e conforto
src/events.js         ações globais, eventos e início
styles/               tokens, base, components, screens, utilities (@layer)
tools/                servidor, espelho do conteúdo, recortes, manifesto e capturas
tests/                unit, browser, layout e helpers
docs/                 arquitetura, decisões, plano da v3 e prancha visual
```

## Editar o conteúdo

1. Edite os temas em `content/topics.json` (nome, termo do caça-palavras, significado, ação, exemplo, cuidado e foto) ou os textos-modelo em `content/templates.json`.
2. Rode `npm run content` para atualizar `content/content.js`.
3. Rode `npm test`. Se a mudança for intencional, atualize a linha de base com `BYTE_UPDATE_BASELINE=1 npm test`.

## Imagens

Todas as imagens são locais, em WebP com fallback (JPEG para fotos, PNG para ícones e logos). As fontes são Wikimedia Commons, Unsplash e Pexels, com autor, licença e alterações em `assets/images/photos/*/sources.json` e em `credits.html` (acessível em Ajustes).

- `npm run photos` gera os recortes por tema a partir das fotos licenciadas.
- `npm run assets` gera `assets/manifest.json`, com dimensões, tamanho, fonte, licença e SHA-256 de cada arquivo, e `credits.html`.

Os ícones são Material Icons Rounded (Apache 2.0). As logomarcas da Microsoft só identificam as áreas, sem patrocínio. A fonte é Atkinson Hyperlegible Next (SIL OFL 1.1), embutida em `assets/fonts` (origem e SHA-256 em `assets/fonts/sources.json`).

## Licença

MIT. Fotos, ícones, marcas e sons mantêm as licenças indicadas em `credits.html` e `assets/manifest.json`.
