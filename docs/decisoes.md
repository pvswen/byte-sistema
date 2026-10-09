# Decisões da reconstrução

Registro das escolhas feitas ao reconstruir o Byte, com prioridade para os pontos que a especificação marcou como "a corrigir" ou "avaliar". Itens em **Para avaliar** dependem de uma conversa com educadores ou de testes com usuários.

## Arquitetura

1. **Scripts clássicos com `window.Byte.*`, não ES modules.** Navegadores bloqueiam `type="module"` e `fetch()` em `file://`. Cada arquivo é uma IIFE que se registra no namespace; os módulos puros também exportam via `module.exports`, então os testes unitários rodam no Node sem navegador.
2. **JSON editável e um espelho gerado.** O educador edita `content/topics.json` e `content/templates.json`. Como o navegador não lê JSON por `file://`, `npm run content` gera `content/content.js`. O teste de conteúdo falha se o espelho estiver desatualizado. Não há etapa de build para *usar* o app; ela só existe para *editar* o conteúdo.
3. **Renderização por template literal com escape central** (`Byte.util.html`). Interpolações são escapadas por padrão; HTML confiável usa `raw()`. Booleanos viram `"true"`/`"false"` (úteis em `aria-*`).
4. **Eventos por delegação**: `data-action` (clique), `data-input`, `data-change`, `data-submit` e `data-keydown` em um único conjunto de listeners em `#app`. Interações contínuas (arraste do tutorial e do caça-palavras) atualizam o DOM pontualmente, sem re-render, para não perder a captura do ponteiro.
5. **Foco e rolagem preservados**: todo controle tem `data-key` estável. Ao re-renderizar, o app devolve o foco ao controle equivalente e mantém a rolagem; ao navegar para outra tela, foca o `<main>` e volta ao topo.
6. **Mascote em SVG inline (exceção registrada à regra "sem SVG").** A boca precisa alternar entre aberta e fechada (visemas) e os olhos precisam piscar; isso exige partes separadas. Cada instância recebe IDs de gradiente próprios. Não há nenhum outro SVG em arquivos ou no DOM.
7. **CSS em camadas** (`@layer tokens, base, components, screens, utilities`), mobile primeiro, um breakpoint desktop (`min-width: 1200px` ou paisagem ≥ 768 × 500) e *container queries* nas grades do Mapa, do Progresso e de Ajustes. `!important` só aparece dentro de `prefers-reduced-motion`, que encurta as animações e desliga as transições com `transition: none`. Não se usa a duração de 0,01 ms porque, com `transition-property: all` (o padrão), ela animaria qualquer propriedade, inclusive a reserva de espaço da barra inferior.

## Estado e persistência

8. **Uma chave versionada, `byte-state-v2`.** Na primeira carga, se ela não existir e houver chaves antigas, `src/state/migrate.js` lê todas (`byte-intro-done`, `byte-tutorial-done`, `byte-level`, `byte-settings`, `byte-voice-settings`, `byte-comfort-before`, `byte-completed`, `byte-module-progress`, `byte-active-module`, `byte-browse`) e grava o estado novo. A etapa antiga `game` vira `crossword`; campos de jogos removidos são descartados.
9. **As chaves antigas não são apagadas.** Isso permite voltar à versão anterior sem perder nada. Quando `byte-state-v2` existe, ele tem prioridade.
10. **Armazenamento indisponível** (modo privado, cota cheia, bloqueio) cai para memória sem lançar erro; a sessão continua normal.
11. **Tempo final do caça-palavras** fica salvo por módulo (`finalTimes`), para a tela de conclusão sobreviver a um recarregamento.

## Correções de conteúdo (seção 4.7)

12. **Distratores que revelavam a resposta.** O sufixo "Essa explicação ajuda a identificar {tema}" foi retirado. Os outros sufixos ("Faça uma etapa por vez…", "Use esse exemplo…", "Esse é o nome…", "Assim, você pode revisar…") também saíram: eram iguais nas quatro alternativas, não ajudavam a escolher e quadruplicavam a leitura (princípio 4, "nada de informação duplicada"). Se um educador quiser recolocá-los, basta editar `content/templates.json`.
13. **Distratores com estrutura e tamanho parecidos.** Em vez das "três primeiras outras respostas", o gerador escolhe, entre as respostas do mesmo tipo na mesma área, as de comprimento mais próximo (desempate pelo tema vizinho). A posição da resposta certa é balanceada: em cada módulo ela ocupa A, B, C e D quatro vezes.
14. **Lições repetidas por estágio.** Conhecer mantém os textos originais (reconhecimento). Praticar foca na sequência de ações ("Primeiro… Depois… Por fim…"). Revisar compara o tema com o tema anterior da área.
15. **Perguntas repetidas por estágio.** Na versão anterior, Conhecer, Praticar e Revisar do mesmo tema tinham as mesmas 16 perguntas. Agora:
    - Conhecer usa a fórmula original `(i × 5 + q) mod total`;
    - Praticar começa pelas 5 perguntas do próprio tema (ação primeiro) e segue com os três temas anteriores, todos já vistos em Conhecer;
    - Revisar faz 4 perguntas do tema e 2 de cada um dos seis temas anteriores.
16. **Imagens desconectadas.** Nenhuma imagem nova foi baixada. Foram gerados 30 recortes das fotografias já licenciadas (`tools/make-topic-photos.js`), um por tema, com origem, retângulo e licença herdada em `assets/images/photos/topics/sources.json` e na página de créditos. Aproximações, a substituir quando houver capturas reais do Windows 11:
    - **Desligar** e **Menu Iniciar** mostram o botão Iniciar da barra de tarefas (é por ele que se chega ao Desligar);
    - **Cursor** mostra o começo do texto em uma página do Word; a foto não mostra a linha piscando;
    - **Pastas** e **Salvar** usam pastas de papel, como analogia.
    
    Fotos compartilhadas com relação direta: Slide/Layout, Apresentação/Tema e Menu Iniciar/Desligar. O teste de conteúdo garante no máximo dois temas por foto em cada área.
17. **Gramática dos modelos.** A versão anterior colocava frases inteiras em minúsculas ("usar o comando do windows", "abrir o word"). Agora só a primeira letra muda, e nomes próprios no início são preservados. Também foram corrigidos "Pense em a opção…" (→ "Um exemplo: …") e "Vamos observar desligar…" (→ "Vamos conhecer o tema Desligar…"). A dica "ligar o desenho à ideia" virou "ligar a imagem à ideia", porque as imagens são fotos.
18. **Prova de que nada se perdeu.** Com os modelos antigos (`tests/helpers/legacy-templates.json`) e `{ legacy: true }`, o gerador reproduz byte a byte os 131 hashes de `tests/helpers/legacy-catalog-baseline.json`. Isso prova que os dados-fonte em `topics.json` são literalmente os mesmos. O conteúdo novo tem sua própria linha de base, `catalog-baseline-v2.json`.
19. A fala do mascote em Pratique passou de "Compare as quatro opções" para "Compare as opções", porque o perfil pode mostrar 2 ou 3.

## Perfil de apoio (agora muda a experiência)

| | Mais autonomia | Mais apoio | Uma ação por vez |
|---|---|---|---|
| Alternativas visíveis | 4 | 3 | 2 |
| Dica mágica | quando pedir | abre sozinha depois de um erro | visível desde o início |
| Lição | parágrafo | frases numeradas | uma frase por vez ("Continuar lendo") |
| Caça-palavras | 8 direções | linhas, colunas e diagonais no sentido da leitura | só linhas e colunas no sentido da leitura |
| Movimento | — | — | reduzido |

20. **A grade continua 10×10 nos três perfis.** A especificação cita "tamanho da grade" como exemplo, mas uma grade menor não comporta POWERPOINT, IMPRESSORA e SELECIONAR (10 letras), e mudaria as 5 palavras por módulo. A dificuldade varia pelas **direções**, o que mantém a mesma lista de palavras e o layout estável. O perfil Autonomia gera exatamente as mesmas grades da versão anterior (há teste para isso), então trajetos salvos continuam válidos.
21. As alternativas visíveis são a resposta e os distratores mais parecidos, na ordem original (sem embaralhar de novo).

## Voz

22. **Modo manual não fala retornos sozinho.** A versão anterior falava "Muito bem!" e "Tente de novo" também no modo manual. A especificação diz que o manual "só lê sob demanda", então os retornos com `force` só soam no modo automático. O mascote, "Ouvir", "Repetir" e os botões de ouvir continuam funcionando no manual.
23. **Ritmo da fala: um único controle.** As preferências arredondam o ritmo para 0,85, 1,08 ou 1,30, então um controle deslizante de 0,7 a 1,5 "pularia" para esses valores e duplicaria os cartões Tartaruga / Byte Amigo / Coelho. Ficaram só os três cartões.
24. **Prévia nas boas-vindas.** Antes da escolha, a voz está desligada. "Ouvir o Byte falar" e o clique no mascote fazem uma prévia explícita (`preview: true`), só nessa tela.
25. **Bloqueio durante a fala** é uma opção em Ajustes ("Esperar o fim da fala"), ligada por padrão como na versão anterior. Continuam ativos: controles de voz, alternativas, dicas, o mascote, "Menos estímulos" e "Modo Super Tranquilo". Os dois últimos foram incluídos porque reduzem estímulos e também silenciam a fala. Esc sempre interrompe.
26. "Ouvir dica mágica" saiu do cartão da dica: a dica já é falada (modo automático) e "Repetir" a repete. Isso economiza uma linha nas telas baixas.

## Interface

27. **Boas-vindas com uma ação primária.** Os cartões "Quero ouvir o Byte" e "Prefiro em silêncio" agora *selecionam* (`aria-pressed`), e "Começar Minha Aventura!" avança. Na versão anterior, os cartões avançavam direto, o que gerava duas ações concorrentes.
28. **Dica mágica no lugar do botão.** O cartão da dica aparece no painel 1, onde estava "Ver dica mágica", e não abaixo das alternativas. A pessoa vê a dica onde clicou, e as alternativas não se movem. Com a dica aberta, a foto pode encolher até 140 px. *Substituída pela decisão 46.*
29. **"Ouvir pergunta" e "Ouvir alternativas"** ficam no título de cada painel, com o rótulo visível "Ouvir" e nome acessível completo. No mobile, cada alternativa tem seu botão de áudio, como pede a especificação.
30. **Atalho "Retomar missão"** aparece em Mapa, Ajustes e Progresso. No Início, a ação principal já é "Continuar de onde parei", e repeti-la seria duplicação.
31. **Cartão de módulo**: a palavra da ação (Começar / Continuar / Revisar) saiu do visual, porque o status já a indica, mas continua no nome acessível. Para módulos não iniciados, o detalhe passou a seguir o mesmo formato dos demais: "Veja · 0/3 etapas".
32. **Caça-palavras**: a instrução fixa repetia a linha de prévia; ficou só a prévia, que mostra a instrução quando nada está selecionado. O "Tempo tranquilo" fica embaixo da grade, longe das ações. *Substituída pela decisão 47.*
33. **Ícones decorativos** usam `alt=""` e `aria-hidden`, porque o nome está no texto ou no `aria-label` do controle. Fotos e logomarcas têm descrição.
34. Rever o tutorial pelos Ajustes ou pelo Início devolve ao Início no final, não ao Mapa.
35. A jornada também aparece na tela de conclusão (100%), para manter o mesmo lugar em todas as telas do módulo.

## Layout

36. **Sem rolagem da página em desktop a partir de 1024 × 600.** As 13 resoluções desktop da matriz com largura ≥ 1024 passam sem rolagem. Em 800 × 600 e 800 × 500, a rolagem vertical é o fallback acessível previsto na especificação: com textos de 18 px, alvos de 48 px, o mascote obrigatório e a barra de navegação, não cabe uma tela de módulo inteira em 800 px de largura. Nessas resoluções a matriz continua exigindo nenhuma rolagem horizontal, nenhuma rolagem interna, nenhum controle encoberto e nenhum texto cortado.
37. **Alturas compactas** (≤ 700 e ≤ 620 px) reduzem espaçamentos e mantêm os tamanhos de texto. Abaixo de 700 px, os alvos podem ter 44 px, como na especificação. *Substituída pela decisão 44.*
38. **Telas de módulo até 1100 px**: a navegação sobe para o cabeçalho, e "Você está em", o estado da voz e os rótulos de Ouvir / Repetir / Parar ficam só para leitores de tela (a jornada destaca a etapa atual). Abaixo de 1440 px, os botões de leitura mostram só o ícone, para a barra de contexto caber em uma linha. *Substituída pela decisão 42.*
39. **Navegação inferior no mobile**: o espaço reservado é medido em tempo de execução (a altura muda quando os rótulos quebram em duas linhas). O Chromium não reavaliava `var()` + `env()` ao trocar de tela, então a reserva é aplicada diretamente no `.shell`.

## Reformulação visual v3 (09/10/2026)

Plano em [plano-reformulacao.md](plano-reformulacao.md). Direção aprovada pelo responsável na prancha [prancha.html](prancha.html).

40. **Visual "Quarto silencioso".** Base fria, superfícies brancas e um único acento índigo para a próxima ação. O verde fica só no Byte e no progresso. Botões em pílula, cartões sem borda e alternativas como teclas neutras. A fonte é Atkinson Hyperlegible Next (OFL), embutida em `assets/fonts`, sem rede. É um desvio da §12, aprovado pelo responsável. `tests/unit/contrast.test.js` verifica 21 pares de cor (texto ≥ 4,5:1; bordas, foco e partes do Byte ≥ 3:1), também no modo calmo.
41. **Mascote em traço plano.** O personagem e os estados não mudam (idle, preparing, speaking, interacting; boca de 480 a 900 ms; pulo de 200 ms). Ficam cerca de 20 formas, sem gradientes nem IDs. As cores padrão ficam no próprio SVG (o Byte nunca sai preto, mesmo sem CSS), e os tokens `--byte-*` as sobrepõem. É um desvio da §7, aprovado. O tamanho "mid" acompanha a altura da tela (96 a 120 px).
42. **Moldura única.** O cabeçalho reúne marca, título (tela ou módulo e área), voz e Menos estímulos. A navegação fica num trilho de 108 px no desktop e numa barra inferior no mobile. Saem a barra de contexto e o "Você está em". Voz: o interruptor fica sempre visível; com a voz ligada aparecem Ouvir, Repetir e Parar (estes dois só com ícone e nome acessível). O estado da leitura fica só para leitores de tela, porque o Byte anima enquanto fala.
43. **Etapas do módulo no topo.** "Aventuras" (voltar), Veja → Pratique → Palavras e o percentual ficam numa linha desenhada pela moldura em todas as telas de módulo. Saem os botões de voltar de cada tela e a trilha de 16 pontos do Pratique, porque a etapa já mostra n/16 e há a barra de perguntas respondidas.
44. **Layout fluido.** Há um só nível desktop, com `clamp`/`vh`, no lugar dos níveis compactos de 700 e 620 px. Abaixo de 1024 px de largura no desktop, as telas de duas colunas viram uma coluna, com a rolagem vertical como fallback. Abaixo de 700 px de altura, os alvos continuam podendo ter 44 px.
45. **Botões com 3 variantes** (primário, secundário e fantasma), mais os modificadores `lg` e quadrado. Escolhas grandes (`btn-choice`) só no welcome e no perfil.
46. **Pratique.** A pergunta fica no cartão das alternativas. O cartão da imagem tem foto, dica e Byte. Com a dica aberta, a foto mantém pelo menos 120 px.
47. **Caça-palavras.** A prévia da seleção e os retornos ficam no cartão lateral, e a grade não muda de tamanho durante o arraste (antes as células se deslocavam sob o dedo). A grade interativa (markup, foco, pintura, arraste e teclado) fica em `src/games/wordsearch-input.js`. Os textos de início, novo início, teclado e leitura foram para `content/templates.json`.
48. **Ajustes.** Os interruptores são descritos por uma tabela, com uma única ação (`settings.flip`). Voz e leitura usam botões alternáveis, com a descrição da opção escolhida embaixo. Saiu "Ouvir o Byte falar agora", que duplicava "Testar voz". No mobile, os atalhos (e o "Pronto") ficam no fim da página.
49. **Orçamento de tamanho** (`npm run size`, verificado em `npm test`). Nenhum arquivo de UI passa de 12 KB. As metas por camada são o tamanho alcançado mais uma folga pequena: CSS 30 KB, Telas 86 KB, UI 19 KB, Núcleo 27 KB. A meta inicial de −40% não foi atingida; ficou em −19% (194 → 157 KB). A lógica das telas (ações e textos de voz) não mudou. A economia veio do CSS (−52%) e da divisão em arquivos pequenos, que barateia cada leitura.
50. **`app.js` dividido** em `app.js` (estado, módulos, navegação, render), `app-voice.js` (voz, mascote, conforto) e `events.js` (ações globais, delegação, início).
51. **Contrato com os testes.** Os testes usam `data-action`, `data-key`, papéis ARIA e uma lista curta de classes-gancho, registrada em `CLAUDE.md`. As demais classes podem mudar sem tocar nos testes.

## Para avaliar

- **Trilha de 16 pontos removida do Pratique** (decisão 43): observar se a contagem n/16 e a barra bastam para a previsibilidade.
- **Perguntas sobre temas ainda não ensinados**: no estágio Conhecer, a fórmula original faz o módulo do tema N perguntar sobre N+1, N+2 e N+3. Foi mantida porque é a regra especificada, e a dica mágica sempre explica a resposta. Fica a sugestão de os educadores decidirem se preferem só temas já vistos, o que exigiria menos de 16 perguntas nos primeiros módulos.
- **Bloqueio durante a fala**: está ligado por padrão; vale observar com usuários se ajuda ou frustra.
- **Capturas reais do Windows 11** para Desligar, Menu Iniciar e Cursor.
- **Retirada dos sufixos genéricos das alternativas** (decisão 12): confirmar com educadores.
