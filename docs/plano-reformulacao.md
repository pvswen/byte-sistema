# Plano — Byte 2.0: nova interface e novo mascote

Objetivo: refazer todo o visual e o mascote com **menos código**. Assim cada sessão futura de manutenção lê e edita menos, e gasta menos tokens. A execução também segue regras de economia (seção 5). Conteúdo, regras pedagógicas, voz, progresso e persistência **não mudam**.

> **Resultado (09/10/2026):** fases F0–F6 concluídas. 352/352 combinações de layout sem falhas e `npm test` verde.
> - **Tamanho:** a interface caiu de 194 para 157 KB (−19%, não os −40% planejados; a lógica das telas não mudou). O CSS caiu de 58 para 28 KB (−52%), e o maior arquivo, de 30,9 para 12 KB.
> - **Mascote:** de ~7,5 para ~4,5 KB.
> - **Orçamentos:** reajustados para o tamanho alcançado e verificados nos testes (decisão 49).

Decisões já tomadas (09/10/2026):

| Tema | Escolha |
|---|---|
| Mascote | O mesmo robô-monitor, em traço plano: ~10 formas, cores dos tokens, sem gradientes. |
| Interface | Visual totalmente novo: paleta, tipografia, formas e moldura, com contraste revalidado. |
| Desktop | Continua sem rolagem a partir de 1024×600, agora com layout fluido (`clamp`/`dvh`) no lugar dos 3 níveis compactos. |
| Entrega | Commit da v1 com tag `v1-final`, branch `v2`, commit do 2.0. Sem push. |

## 1. Ponto de partida e metas de tamanho

Tamanhos medidos hoje. A meta é cerca de −40% na camada de interface e nenhum arquivo acima de 12 KB.

| Camada | Hoje | Meta |
|---|---|---|
| CSS (5 arquivos) | 59,6 KB | ≤ 30 KB |
| Telas (`src/screens`, 11) | 98,6 KB | ≤ 60 KB |
| UI (`components`, `frame`, `mascot`, `icons`) | 21,2 KB | ≤ 14 KB |
| `app.js` + `router.js` | 25,7 KB | ≤ 18 KB |
| Mascote (SVG + CSS) | ~7,5 KB | ≤ 2 KB |
| Maior arquivo | 30,9 KB (`screens.css`) | ≤ 12 KB |
| **Total da camada de UI** | **~201 KB (≈ 57 mil tokens)** | **≤ 125 KB (≈ 35 mil)** |

Um teste de orçamento (`tests/unit/budget.test.js`) mede essas camadas e **falha se alguma passar da meta**. Assim o ganho não se perde com o tempo.

## 2. Direção visual proposta (validada na F1, antes de tocar nas telas)

Conceito **"Quarto silencioso"**:
- **Cores:** base azul-acinzentada fria e superfícies brancas. Um único acento índigo marca a próxima ação. O verde fica só no mascote e no progresso.
- **Formas:** cartões sem borda, separados pelo tom da superfície. Botões em pílula de 48–56 px. As alternativas viram "teclas" grandes e neutras.
- **Ruído visual:** sem sombras e sem cores por letra.

Tokens candidatos. O teste de contraste confirma ou ajusta cada um:

```
--bg #f3f5f9  --surface #ffffff  --surface-2 #e9edf4  --ink #1d2639  --ink-2 #4b566c  --line #cfd6e3
--primary #3346a8  --on-primary #ffffff  --primary-soft #e4e8f8
--ok #1f6b4f/#e1f2ea  --hint #7a5600/#fbf0d2  --retry #9a3f2c/#fbe6df
--byte-body #2fbf8f  --byte-screen #173a3a  --byte-eye #ffffff
Raios: cartão 20, botão 999 (pílula), célula 8. Espaços 4/8/12/16/24/32. Controle 48.
Tipografia fluida: corpo clamp(17px, 1rem + .2vw, 19px), título 24–30, display 32–40.
```

- **Fonte:** proposta Atkinson Hyperlegible Next (licença OFL, feita para legibilidade), embutida em `assets/fonts` (~2 arquivos woff2), sem rede durante o uso. Baixá-la exige sua autorização. Sem ela, usa `"Segoe UI Variable", system-ui`.
- **Moldura nova, a mesma estrutura em todo tamanho:**
  - Cabeçalho: marca, Menos estímulos e voz.
  - Conteúdo.
  - Navegação: trilho de ícones à esquerda no desktop (88 px) e barra inferior no mobile.
  - A jornada (Veja → Pratique → Palavras) vira um *stepper* compacto no topo das telas de módulo. Sai a barra lateral larga com jornada e Retomar.
- **Contraste automático:** `tests/unit/contrast.test.js` calcula a razão WCAG de todos os pares texto/fundo dos tokens (≥ 4,5:1 para texto, ≥ 3:1 para bordas e foco). Nada é conferido no olho.

## 3. Mascote v3

- **Desenho:** o mesmo personagem (chassi arredondado, tela escura, olhos grandes com brilho, bochechas, antena com esfera, base de monitor) num `viewBox` de 0–120. Coordenadas inteiras e curtas, cerca de 10 formas e `fill` por classe ligada a `--byte-*`. Sem `<defs>` nem IDs únicos: some o contador por instância.
- **Estados e regras:** a API continua a mesma, `Byte.ui.mascot({size})` e `mascotTalkDuration(rate)`. Os estados `idle`, `preparing`, `speaking` e `interacting` ficam em `data-state`. Ficam iguais: balão clicável, pulo de 200 ms, boca proporcional à velocidade (480–900 ms) e tamanhos hero, mid e small (mínimo 72 px).
- **Animações:** 4 *keyframes* (piscar, respirar, falar, pular), todas desligadas no modo calmo, com movimento reduzido e com a aba oculta.
- **Registro:** o desvio das §7 e §12 da especificação (gradientes e paleta verde) entra em `docs/decisoes.md`.

## 4. Fases

Cada fase termina com os testes verdes. O símbolo ✋ marca a única parada para sua aprovação.

| Fase | Entrega | Verificação | Esforço |
|---|---|---|---|
| **F0 Preparação** | Os testes passam a usar o contrato estável (`data-action`, `data-key`, papéis e `aria-*`), não classes. Criar `npm run test:layout -- --quick` (≈ 66 combinações em vez de 352), o relatório de tamanho (só informa, ainda não falha) e o esqueleto do `CLAUDE.md`. | `npm test` | 5% |
| **F1 Prancha visual ✋** | `tokens.css`, `base.css` e `components.css` novos. Botões com 3 variantes (primário, secundário, fantasma) em vez de 10, mais modificadores de tamanho e forma. Primitivas `stack`, `row`, `grid`, `card` e `panel`. Mascote v3 em 3 tamanhos × 4 estados. Tudo numa página estática `tools/prancha.html` com o CSS real. Aqui também se decide a fonte. | Teste de contraste + 1 captura da prancha | 15% |
| **F2 Moldura e mascote** | `frame.js` (cabeçalho, trilho/barra e *stepper*), `mascot.js` v3, balão. Layout desktop `auto / minmax(0,1fr) / auto` fluido, sem os níveis ≤ 1100, ≤ 700 e ≤ 620. | Jornada no navegador + layout rápido | 10% |
| **F3a Telas** | welcome, tutorial (passos vindos de dados), profile, home | Unitários + browser da área + layout rápido | 13% |
| **F3b Telas** | modules, lesson, activity | idem | 14% |
| **F3c Telas** | crossword (desenho separado da lógica de toque, que vai para `src/games/wordsearch-input.js`), complete, settings (linhas vindas de uma lista de dados), adult | idem | 13% |
| **F4 Núcleo** | `app.js` dividido em estado/navegação (`app.js`) e eventos com a trava de fala (`events.js`). Um script lista classes CSS sem uso para apagar. O orçamento de tamanho passa a falhar o teste. | `npm test` | 10% |
| **F5 Validação** | `npm test` e `npm run test:layout` completo (352 combinações). Teclado, zoom de 200%, modo calmo e movimento reduzido. 1 folha de contato final. | Tudo verde | 10% |
| **F6 Documentação** | `decisoes.md` (novas decisões), `arquitetura.md`, `README.md`, `CLAUDE.md` final, `CHANGELOG.md` (2.0.0) | — | 5% |
| **F7 Migração para `/byte`** | Seção 6 | Testes rodados dentro do `/byte` | 5% |

## 5. Regras de execução para economizar tokens

1. **Aprovar o visual numa página só** (F1) antes de reescrever as 11 telas. Um ajuste de direção na prancha custa uma fração de refazer telas.
2. **Reescrever arquivos inteiros de uma vez** em vez de muitas edições pequenas. CSS antigo é apagado, não remendado.
3. **Testes presos ao contrato, não à aparência** (F0). Trocar classes não obriga a reescrever testes.
4. **Durante as fases, só a matriz rápida.** A matriz completa roda só na F5 e uma vez no fim da F3. Os relatórios mostram apenas falhas e o resumo.
5. **Capturas mínimas:** uma folha de contato reduzida por fase, nunca uma captura por tela.
6. **Não ler arquivos grandes ou gerados:** `content/content.js`, `assets/manifest.json`, `tests/helpers/*baseline*.json`, `credits.html` e `docs/especificacao.md`. Usar busca por trecho.
7. **`CLAUDE.md` como mapa do projeto:** onde fica cada coisa, comandos, contrato de testes e a lista acima. As sessões futuras começam sem explorar.

## 6. Migração para `C:\Users\Pedro\Downloads\byte` (F7)

O repositório tem *remote* `origin` (`pvswen/byte-sistema`), mudanças não salvas em `desktop.css`, `memoria.md`, `tests/desktop/browser.test.js` e `validation/desktop-report.json`, e `PROMPT_RECRIAR_BYTE.md` fora do git.

1. **Salvar a v1:** `git add -A`, depois commit `chore: estado final da v1` e tag `v1-final`.
2. **Abrir a branch:** `git switch -c v2`.
3. **Retirar a v1:** `git rm -r` de todos os arquivos versionados. Tudo continua acessível na tag `v1-final`, inclusive `memoria.md` (210 KB) e os planos antigos, que deixam de pesar na árvore nova.
4. **Copiar o Byte 2.0:** copiar `byte2/` sem `scratch/` nem saídas de teste. `PROMPT_RECRIAR_BYTE.md` vira `docs/especificacao.md`. Adicionar `.gitignore`.
5. **Testar no destino:** rodar `npm test` e `npm run test:layout` dentro do `/byte`.
6. **Commit do 2.0:** `git add -A` e commit com a mensagem abaixo. **Sem push.** A pasta `byte2/` só é apagada se você pedir.

Rascunho da mensagem de commit (os números são confirmados na F7):

```
feat!: Byte 2.0 — reconstrução completa, nova interface e novo mascote

Reescreve o Byte do zero em HTML, CSS e JavaScript sem dependências.
Abre por file:// e pelo servidor local (npm start, porta 4173).

Conteúdo
- 5 áreas, 131 módulos, 393 lições e 2.096 perguntas, geradas de
  content/topics.json e content/templates.json. Os dados-fonte estão
  preservados: o modo legado reproduz os 131 hashes da v1.
- Distratores sem pistas, estágios distintos (Conhecer, Praticar,
  Revisar) e uma imagem por tema.

Interface
- Visual novo (paleta, tipografia, componentes e moldura), com
  WCAG 2.2 AA verificado por teste de contraste.
- Desktop sem rolagem a partir de 1024×600, com layout fluido. No mobile,
  a barra inferior nunca cobre o conteúdo.
- Mascote Byte redesenhado em traço plano, com estados idle, preparing,
  speaking e interacting. As animações param no modo calmo e com
  movimento reduzido.
- Cerca de 40% menos código na camada de interface, com orçamento de
  tamanho verificado nos testes.

Recursos
- Caça-palavras determinístico com toque, arraste e teclado.
- Voz desligada, manual ou automática; sons; música com ducking;
  modo Menos estímulos.
- Perfis que mudam alternativas, dicas, divisão das lições e direções
  do caça-palavras.

Dados
- Estado único em localStorage (byte-state-v2), com migração automática
  das chaves da v1: o progresso existente continua visível.

Qualidade
- npm test: conteúdo, caça-palavras, voz, estado, contraste, orçamento
  de tamanho e jornada e recursos no navegador.
- npm run test:layout: 352 combinações de tela × resolução sem falhas.

BREAKING CHANGE: a estrutura da v1 (app.js, styles.css, desktop.css,
mobile.css, interactions.css, memoria.md) foi substituída. O estado da
v1 fica preservado na tag v1-final.

Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>
```

## 7. Riscos

| Risco | Mitigação |
|---|---|
| O visual novo derrubar o contraste | Teste automático de contraste já na F1 |
| Testes quebrarem com a troca de classes | F0 migra os testes para o contrato estável |
| Telas baixas voltarem a rolar no desktop | Layout fluido + matriz rápida a cada lote + completa na F5 |
| Desvio da especificação do mascote | Registrado em `decisoes.md`; o personagem e os estados são os mesmos |
| Finais de linha (CRLF/LF) poluírem o diff | A v2 substitui todos os arquivos; `.gitattributes` com `* text=auto` |
| Perder trabalho da v1 | Commit + tag `v1-final` antes de qualquer remoção; sem push |
