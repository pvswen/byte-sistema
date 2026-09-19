# Plano de implementação — preenchimento e espaçamento do desktop

## 1. Objetivo

Reorganizar a interface desktop do Byte para que os painéis e seus conteúdos ocupem de forma clara toda a área disponível, alcancem os cantos úteis de cada região e não deixem grandes vazios acidentais. O resultado deve preservar a leitura tranquila, os alvos de interação e a arquitetura sem rolagem já existente.

O escopo é o layout desktop a partir de `992px` de largura e `600px` de altura. O fluxo mobile continuará independente e não deverá sofrer mudanças visuais ou funcionais.

## 2. Interpretação visual do pedido

“Preencher os espaços nos cantos” significa:

- fazer a superfície principal de cada tela ocupar integralmente o espaço útil entre a barra lateral, a barra de contexto e a borda da janela;
- esticar colunas, painéis, cartões, imagens, listas e áreas de ação até os limites de suas trilhas de grid/flex;
- ancorar conteúdo relevante no topo, base, esquerda e direita dos cartões, em vez de manter pequenos grupos isolados no centro;
- eliminar vazios gerados apenas por `space-between`, `space-evenly`, centralização vertical ou alturas fixas incompatíveis com o conteúdo;
- manter apenas respiros intencionais e constantes entre elementos, sem fazer texto, botões ou foco encostarem fisicamente na borda.

Não significa remover todo `padding`. Uma margem interna curta e uniforme é necessária para legibilidade, foco visível e conforto sensorial.

## 3. Diagnóstico do estado atual

A memória do projeto registra a arquitetura desktop atual como viewport travada em `100dvh`, sem rolagem nas resoluções suportadas e isolada em `desktop.css`. Essa base deve ser mantida. As capturas fornecidas mostram quatro sintomas prioritários:

1. **Início:** as duas colunas ocupam a tela, mas o conteúdo da coluna esquerda fica dividido entre o topo e a base, enquanto o cartão da missão mantém imagem e texto como uma pequena ilha central. As causas principais são `.home-left-col`, `.home-right-col` e `.mission-focus-card` usando distribuição por `space-between`.
2. **Pratique:** a grade geral já ocupa a área disponível, porém ainda depende de alinhamento central em `.activity-desktop-split`; o preenchimento da foto, das alternativas e das ações deve ser determinado pelas trilhas, não por centralização ou alturas mínimas.
3. **Ajustes:** `.settings-comfort-hero` centraliza um bloco curto em um painel alto, e `.settings-section-card` usa `space-evenly`. Isso cria grandes regiões sem função entre o conteúdo e as ações.
4. **Progresso:** os cartões de fase e de superpoder preenchem a grade externamente, mas seu conteúdo fica pequeno e centralizado ou preso ao topo. Foto, título, estado e ação não usam os quatro cantos internos do cartão.

O mesmo padrão aparece em outras rotas: contêineres altos já ocupam a viewport, mas seus filhos não usam toda a geometria que receberam. A correção deve priorizar `stretch` e trilhas explícitas, evitando apenas aumentar componentes ou tipografia.

## 4. Regras de layout que orientarão a implementação

### 4.1. Tokens únicos de geometria

Concentrar no bloco desktop de `desktop.css` os valores recorrentes:

- margem externa da aplicação: `8px` a `10px`;
- distância entre barra lateral, toolbar, conteúdo e jornada: `8px`;
- distância entre painéis irmãos: `8px` a `12px`;
- preenchimento interno de painéis: `10px` a `16px` conforme densidade;
- altura mínima de controles: `44px`, mantendo os alvos acessíveis;
- raio dos painéis: escala curta e consistente, sem alterar o posicionamento dos limites.

Os tokens devem substituir medidas avulsas apenas no desktop. O espaçamento não deve crescer proporcionalmente em monitores largos: o espaço adicional será absorvido pelos componentes, não pelos gutters.

### 4.2. Preenchimento por grid e flex

- Contêineres de página e colunas expansíveis usarão `align-items: stretch` e `justify-content: stretch`.
- Regiões verticais serão descritas com linhas explícitas, por exemplo `auto minmax(0, 1fr) auto`, para que cabeçalho, corpo e ação encostem nos limites úteis sem depender de distribuição implícita.
- Filhos que ocupam uma trilha flexível receberão `min-width: 0`, `min-height: 0`, `width: 100%` e/ou `height: 100%` conforme o eixo.
- `space-between`, `space-evenly` e centralização vertical ficarão restritos a componentes pequenos nos quais essa distribuição seja intencional, nunca a uma coluna ou painel de página inteira.
- Imagens contextuais continuarão usando `object-fit: cover` ou `contain` conforme sua função, mas o frame deve preencher a célula recebida.

### 4.3. Vazios permitidos e proibidos

São permitidos:

- gaps definidos pelos tokens;
- padding necessário para foco, leitura e separação sensorial;
- espaço livre dentro de ilustrações ou fotos que faça parte do próprio arquivo;
- fallback com rolagem para janelas abaixo de `600px` de altura.

São proibidos:

- faixas vazias entre um painel e o limite da trilha que o contém;
- cartões altos com todo o conteúdo agrupado no centro sem função;
- conteúdo preso apenas no topo quando existe uma ação que pode ser ancorada na base;
- margens duplicadas entre pai e filho;
- alturas mínimas que criem vazios maiores ao invés de permitir que a trilha flexível os distribua.

## 5. Etapas de implementação

### Etapa 1 — criar uma linha de base geométrica

Arquivos: `tests/desktop/browser.test.js` e `validation/`.

1. Adicionar à matriz o viewport `1920x960`, igual às capturas do pedido, mantendo `1024x768`, `1280x720`, `1366x768`, `1440x900` e `1920x1080`.
2. Registrar para cada rota os limites de `main`, da seção raiz, do cartão principal e das colunas expansíveis.
3. Criar auxiliares de teste para comparar as bordas do filho com a área útil do pai e validar o gap esperado com tolerância de `2px`.
4. Gerar capturas de linha de base para Início, Pratique, Ajustes e Progresso em `1920x960` antes das alterações.
5. Manter as verificações atuais de overflow, controles fora do viewport, encobrimento, imagens quebradas e scrollers internos.

### Etapa 2 — normalizar o canvas e as margens globais

Arquivo principal: `desktop.css`.

1. Extrair os tokens de margem, gap e padding no `:root` do media query desktop.
2. Aplicar esses tokens em `.shell`, `.topbar`, `.desktop-toolbar`, `main#main-content.page`, `.module-journey.slim-journey` e nos cartões raiz.
3. Garantir que `main > .section`, `main > .hero-station-section` e o primeiro painel visual ocupem `100%` da largura e altura úteis.
4. Remover combinações de margem do filho com gap do pai que gerem espaçamento dobrado.
5. Preservar a barra lateral em altura total e o atalho de conforto na base, sem aumentar artificialmente os botões de navegação para ocupar o vazio central.

### Etapa 3 — corrigir Início, Boas-vindas, Perfil e Conclusão

Arquivos: `desktop.css`; `app.js` somente se um agrupamento semântico adicional for indispensável.

1. Trocar `.home-left-col` e `.home-right-col` por grids de linhas explícitas e esticadas.
2. Fazer `.hero-station-top` usar toda a linha disponível: apresentação no topo e área do mascote expandida abaixo, sem ilha central.
3. Fazer `.principles-bar` ocupar toda a largura e alinhar os três cartões aos limites da coluna.
4. Reestruturar `.mission-focus-card` como `auto minmax(0, 1fr) auto`: badge no canto superior, corpo usando toda a região central e botão ocupando a base completa.
5. No corpo da missão, usar foto panorâmica acima das informações em desktops largos e composição lado a lado no breakpoint compacto, mantendo título, descrição e modalidades agrupados.
6. Esticar os dois atalhos de `.home-support-grid` até as bordas da coluna direita.
7. Em `.welcome-desktop-grid`, `.profile-desktop-grid` e `.complete-desktop-grid`, substituir alinhamento vertical central por painéis de altura total; usar cabeçalho/corpo/ações para ocupar topo, centro e base.

### Etapa 4 — corrigir Tutorial, Mapa de Aventuras e Veja

Arquivo principal: `desktop.css`.

1. Fazer as colunas de `.tutorial-desktop-grid` esticarem até o topo e a base do cartão.
2. Estruturar a coluna do mentor e a bancada como linhas `auto minmax(0, 1fr) auto`, mantendo feedback e avanço junto à base.
3. Em `.map-desktop-grid`, garantir que o resumo lateral e a trilha usem toda a altura, com a paginação presa à última linha e a grade `3x2` preenchendo o centro.
4. Nos `.trail-node`, distribuir foto no canto superior/esquerdo, título e etapa no corpo, e estado/ação no canto inferior/direito, sem centralização vertical do conjunto.
5. Em `.lesson-desktop-split`, esticar as duas colunas; a foto preencherá a região visual e texto, dica e ações usarão linhas explícitas até a base.

### Etapa 5 — corrigir Pratique, Jogo e Caça-palavras

Arquivos: `desktop.css` e, apenas quando necessário para agrupamento, `app.js`.

1. Alterar `.activity-desktop-split` para alinhamento `stretch` e manter ambas as colunas com `height: 100%`.
2. Manter pergunta no topo, foto em `minmax(0, 1fr)` e ações de apoio na base da coluna esquerda.
3. Manter as quatro alternativas como quatro linhas iguais; no desktop, remover os quatro áudios laterais redundantes e oferecer uma única ação “Ouvir alternativas”, preservando os áudios individuais no mobile.
4. Reservar uma linha própria para feedback e avanço somente quando eles existirem, sem deixar espaço fantasma no estado inicial.
5. Aplicar o mesmo padrão cabeçalho/corpo/ação ao jogo, fazendo cenário e controles ocuparem toda a área da divisão.
6. No caça-palavras, esticar o painel da grade e o painel de palavras/estado; apresentar as cinco palavras como checklist retangular em duas colunas, remover instruções de toque redundantes no desktop e ancorar as ações na base.
7. Ocultar a trilha duplicada de 16 pontos no desktop, pois o cabeçalho e a jornada inferior já comunicam a etapa atual.
8. Confirmar os estados dinâmicos de dica, tentativa incorreta, resposta correta, voz ligada e voz desligada.

### Etapa 6 — corrigir Ajustes

Arquivos: `desktop.css`; a estrutura atual de `app.js` deve ser preservada se o grid puder resolver o problema.

1. Manter cabeçalho, abas, painel ativo e barra de ações nas quatro linhas principais da tela.
2. Em Visual e conforto, transformar `.settings-comfort-hero` em `auto minmax(0, 1fr) auto`: ícone/título no topo, explicação preenchendo a área de conteúdo e botão com largura útil total na base.
3. Transformar `.settings-section-card` em grid de linhas iguais ou proporcionais, removendo `space-evenly`; cada `.setting-row` deve preencher sua linha e alinhar descrição à esquerda e estado à direita.
4. Fazer divisores alcançarem as bordas internas do painel, evitando linhas curtas soltas.
5. Aplicar o mesmo princípio aos painéis Som e vibração e Voz e leitura, inclusive cards de velocidade, teste de voz, seletores e volume.
6. Manter as três ações inferiores com a mesma altura e largura, encostadas aos limites úteis de suas colunas.

### Etapa 7 — corrigir Progresso

Arquivos: `desktop.css`; `app.js` apenas se forem necessárias classes de posição mais específicas.

1. Preservar as quatro faixas do dashboard: banner, métricas, corpo e ações.
2. Esticar as quatro métricas na largura total e alinhar ícone, rótulo e valor aos limites internos.
3. Manter `.progress-category-panel` como cabeçalho, resumo, grade e paginação; a grade `3x2` deve ocupar toda a área flexível.
4. Reorganizar cada `.progress-page-card` para que foto ocupe a lateral inteira do cartão, fase/título iniciem no topo e seta/estado fiquem ancorados no canto oposto. Isso elimina o pequeno conjunto centralizado mostrado na captura.
5. Reorganizar `.power-card` com ícone no canto superior esquerdo, nome no topo e estado na base, usando toda a altura de cada célula.
6. Manter as seis habilidades em `2x3` nos desktops largos e em `1x6` apenas no breakpoint compacto já previsto.
7. Fazer os dois botões do rodapé preencherem suas colunas de ponta a ponta.

### Etapa 8 — consolidar os breakpoints

Arquivo: `desktop.css`.

1. Revisar o bloco `992px–1100px` e o bloco `max-height: 740px` depois do layout principal, evitando sobrescritas que reintroduzam centralização ou alturas fixas.
2. Manter o fallback abaixo de `600px` de altura com rolagem vertical acessível.
3. Usar `clamp()` apenas para dimensões de conteúdo que realmente precisam variar; gaps e margens permanecerão curtos e previsíveis.
4. Confirmar que larguras ultrawide aumentem painéis, fotos e áreas de conteúdo, não as distâncias entre eles.

## 6. Critérios de aceite automatizados

A implementação só estará concluída quando:

- todas as 12 rotas passarem em todos os 6 viewports desktop, totalizando 72 combinações básicas;
- não houver rolagem da página nem rolagem interna em largura `>= 992px` e altura `>= 600px`;
- nenhum controle estiver fora do viewport ou encoberto;
- seção raiz e painel principal coincidirem com a área útil de `main`, respeitando apenas o gap documentado;
- colunas e painéis expansíveis chegarem ao topo e à base de suas trilhas com diferença máxima de `2px`;
- nenhum gap estrutural exceder o token previsto sem estar explicitamente marcado como respiro intencional;
- os estados dinâmicos de Ajustes, Mapa, Progresso, Pratique, Veja, Jogo e Caça-palavras continuarem válidos;
- `node --check app.js`, testes de voz, teste desktop e teste mobile passarem sem regressão;
- `mobile.css` permanecer sem alterações, salvo se uma regressão comprovada exigir correção isolada.

## 7. Validação visual final

Além dos testes geométricos:

1. Comparar capturas antes/depois em `1920x960` para Início, Pratique, Caça-palavras, Ajustes e Progresso.
2. Conferir também `1024x768`, `1280x720` e `1920x1080` para detectar cortes nos extremos suportados.
3. Verificar visualmente alinhamento dos quatro cantos, consistência de gutters, foco do teclado, textos longos, voz ligada/desligada e Modo Super Tranquilo.
4. Atualizar `validation/desktop-report.json` e as imagens de evidência somente após toda a matriz passar.
5. Registrar em `memoria.md` as regras finais, seletores alterados, resultados dos testes e qualquer limite deliberado.

## 8. Ordem de commits da futura implementação

1. `test(desktop): medir preenchimento e gaps dos layouts`
2. `refactor(desktop): normalizar canvas margens e trilhas`
3. `fix(desktop): preencher paineis das rotas principais`
4. `test(desktop): validar matriz visual e responsiva`
5. `docs(memory): registrar refinamento de espacamento desktop`

Cada commit deve manter a suíte existente verde. Alterações estruturais em `app.js` devem ser pequenas e justificadas; a maior parte da correção pertence a `desktop.css`.

## 9. Extensão executada — reconstrução do questionário e dos jogos

### Questionário desktop

1. Unificar retorno, identificação do módulo, progresso e mascote em uma faixa superior previsível.
2. Dividir o corpo em dois painéis permanentes: **Observe com calma** e **Escolha uma resposta**.
3. Manter foto, enunciado e apoios juntos; manter as quatro alternativas em uma única sequência vertical.
4. Exibir progresso em barra curta, evitando a antiga repetição de 16 marcadores.
5. Reservar espaço para dica, erro e avanço apenas quando o estado existir.

### Jogos desktop

1. Separar a missão e os apoios em um painel-guia fixo à esquerda.
2. Destinar a maior região à arena interativa e manter o feedback imediatamente abaixo dela.
3. Usar o roteiro estável **Observe → Interaja → Continue** em todos os módulos.
4. Adaptar a arena aos quatro arquétipos existentes: ação direta, encaixe, localização e sequência.
5. Ocultar controles de voz quando a voz estiver desligada e remover a ação de dica depois que ela for ativada.

### Aceite específico

- validar estado inicial, dica ou tentativa, e conclusão dos quatro arquétipos;
- validar as duas colunas do questionário e do jogo em todos os seis viewports desktop;
- preservar integralmente a disposição mobile;
- gerar evidências próprias para questionário, questionário com dica e os quatro tipos de jogo.
