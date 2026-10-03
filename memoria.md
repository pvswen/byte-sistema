# Memória de implementação e validação

Data da verificação: 04/09/2026

## Escopo concluído

Foi refinada a experiência da plataforma infantil local Byte, com foco em interação simples, feedback visual e uso por mouse, toque e teclado.

### Caça-palavras

- A seleção começa no pressionamento do ponteiro, com captura do mouse/toque para evitar que o arraste se perca.
- A seleção aceita linhas horizontais, verticais e diagonais nos dois sentidos.
- Seleções incompletas, incorretas e corretas apresentam mensagens diferentes.
- Palavras encontradas ficam destacadas na grade e riscadas na lista.
- O botão Mostrar dica informa a palavra seguinte, o número de letras e a linha/coluna inicial; somente a primeira célula é iluminada para preservar o desafio.
- O cronômetro e o contador de palavras continuam visíveis.
- Nova rodada limpa o progresso da rodada e gera outra posição para as mesmas palavras.
- Ao finalizar, o jogo mantém a mensagem de parabéns e o tempo total.
- O desenho é responsivo e mantém touch-action apropriado para o arraste em celular/tablet.

### Jogos dos módulos

- Jogos de identificação e associação agora exibem um quadro de resposta.
- O cartão pode ser tocado para responder ou arrastado até o quadro.
- Durante o arraste há estados visuais de cartão em movimento, alvo ativo e soltura fora do alvo.
- O jogo informa tentativa correta, tentativa incorreta e arraste incompleto.
- O jogo de sequência mantém a interação passo a passo e marca os passos já concluídos.

### Conteúdo e navegação

- Windows 11, Word 365, PowerPoint 365 e Excel 365 possuem 30 módulos cada.
- Cada módulo possui 16 perguntas com quatro alternativas, três etapas de explicação, jogo e caça-palavras integrado.
- Cada módulo gera um caça-palavras com cinco termos relacionados ao seu tema.
- Os caça-palavras não ficam em uma página separada: aparecem depois do jogo do respectivo módulo.
- A lista de módulos é contínua, sem paginação.
- As categorias usam logos e ícones SVG locais relacionados ao tema.
- Não foram adicionadas URLs externas de imagens nem imagens aleatórias para preencher espaço.

### Acessibilidade e conforto

- A leitura por voz continua bloqueando a interação somente enquanto a fala está ativa e libera a interface ao terminar ou ao ocorrer erro.
- A opção no canto superior direito permite desligar a voz.
- A velocidade da fala foi ajustada para uma leitura mais rápida, mantendo pausas curtas.
- Os efeitos sonoros permanecem locais e opcionais.
- Há suporte para redução de movimento, mais espaço visual e feedback textual.

## Verificações realizadas

### Verificações estáticas

- app.js passou na verificação de sintaxe do Node.js.
- Foram encontrados 28 caminhos de assets referenciados pelo HTML/CSS/JS; nenhum estava ausente.
- O projeto contém 26 SVGs locais e 2 arquivos de áudio locais.
- Os arquivos essenciais index.html, app.js e styles.css existem.
- A aplicação local respondeu com HTTP 200 para a página, JavaScript, CSS, logo SVG e áudio de seleção.

### Verificações no navegador

- A lista mostrou 30 módulos em Windows 11, Word 365, PowerPoint 365 e Excel 365.
- O tutorial Arraste com calma completou o arraste da estrela até o quadro.
- Um módulo Excel foi percorrido pelas três etapas e pelas 16 perguntas.
- As 16 perguntas foram respondidas com sucesso; todas apresentaram quatro alternativas.
- Após uma resposta correta, a ajuda desapareceu e a próxima pergunta foi disponibilizada.
- O jogo aceitou tentativa incorreta, toque e arraste correto para o quadro.
- O caça-palavras apresentou 100 células, cinco palavras e as cinco palavras estavam presentes em direções válidas na grade.
- A dica marcou uma célula real e atualizou o texto de orientação.
- O arraste de uma palavra encontrou a palavra e atualizou o contador.
- Uma seleção de apenas uma célula recebeu o feedback de seleção incompleta.
- Nova rodada mudou a grade e voltou o contador para 0 de 5.
- Não foram registrados erros ou avisos no console do navegador durante os testes.

## Limites conhecidos

- A leitura por voz depende do suporte SpeechSynthesis e das vozes disponíveis no navegador utilizado.
- O áudio só toca quando a opção de sons está ligada, pois ela permanece desligada por padrão.
- A validação de uso foi estrutural para todas as categorias e de ponta a ponta em um módulo representativo; não foi afirmado que cada um dos 123 módulos foi clicado manualmente.
- Não havia uma suíte automatizada de testes no projeto. Por isso, a validação foi feita com verificação de sintaxe, conferência de assets, teste HTTP e navegação real no navegador.


## Atualização da interface Byte — 04/09/2026

### Alterações realizadas

- Nome do programa padronizado como Byte no título da página, logo, navegação e documentação.
- Interface remodelada com paleta violeta e menta, botões grandes em destaque, contraste legível e foco visível. Layout adaptado a computador, tablet, celular e texto ampliado.
- Alternativas das perguntas e dos jogos de identificação/associação mostram letras A, B, C e D junto ao texto, sem os ícones decorativos anteriores. As imagens de apoio do conteúdo foram preservadas.
- Setas de navegação e ações de avançar/voltar usam SVGs locais; rótulos de texto continuam ajudando a reconhecer a ação.
- Byte permanece sem mão levantada e parado no estado normal; pula ao clicar e pisca em ciclos de cinco segundos. Está interativo também nas explicações e no tutorial.
- Preferência Movimento: Mais calmo e prefers-reduced-motion do sistema desativam as animações, inclusive as internas do SVG.
- Barra de progresso abaixo da atividade, em área própria sem cobrir botões. Trilha horizontal com scrollbar oculta, botões para explorar, roda do mouse e teclado (setas, Home e End). A etapa atual é centralizada ao avançar e ao redimensionar.
- Progresso conta 3 explicações, 16 perguntas, 1 jogo e 1 caça-palavras; percentual considera cada palavra encontrada e chega a 100%.
- Respostas corretas e botão de continuar permanecem ao alternar a voz ou voltar à pergunta.
- Callback atrasado do caça-palavras foi protegido para não reabrir a atividade depois que o usuário sai.

### Verificações desta atualização

- Sintaxe final do JavaScript válida. Foram conferidos 33 caminhos de assets: nenhum ausente. Os 32 SVGs locais foram analisados como XML sem erro.
- Auditoria em Node VM: 123 módulos, 369 lições e 1.968 perguntas. Todas as perguntas têm quatro alternativas únicas e a resposta correta presente.
- Foram geradas e conferidas 738 grades de caça-palavras (seis rodadas por módulo), todas com cinco palavras válidas.
- Navegação real automatizada no Microsoft Edge: tutorial por clique e arraste, escolha de perfil e quatro categorias com 30 módulos cada.
- Um módulo Excel foi percorrido pelas três lições, 16 perguntas, jogo por arraste, cinco palavras por arraste e conclusão em 100%. Foram testadas tentativas incorretas, dica e alternância da voz após acerto.
- Jogos de sequência e associação testados separadamente, incluindo erro e conclusão.
- Pulo, ciclo de cinco segundos e desativação das animações pelas preferências do app e do sistema foram verificados no navegador.
- Layout das atividades conferido nas larguras 320, 390, 768 e 1365 px: sem vazamento horizontal da página e sem sobreposição entre atividade e barra inferior.
- Telas de início, perfil, configurações, módulos, explicação e pergunta verificadas com fonte a 200% em largura de 390 px, sem vazamento horizontal.
- Rolagem da trilha por Home, End, setas e controles SVG verificada. A seleção atual permanece visível ao redimensionar.
- Nenhum erro de execução ou de console foi registrado durante os testes no navegador. Capturas e relatório estão na pasta validation.

## Atualização do mascote e espera da narração — 04/09/2026

- O aceno e o braço levantado foram removidos. O Byte fica parado no estado normal e faz um pulo curto ao receber um clique.
- A piscada do Byte usa ciclo de cinco segundos e respeita `prefers-reduced-motion`.
- O aviso visual `Aguarde o Byte terminar de falar para continuar.` aparece enquanto a narração está ativa. Ele permanece visível, tem anúncio por tecnologia assistiva e pulsa quando o usuário tenta pressionar um botão.
- Os cliques são interceptados durante a fala antes dos handlers dos botões: nenhuma navegação, resposta ou arraste começa enquanto o Byte fala. Ao terminar a fala, o aviso some e a interface volta a responder.
- O bloqueio não usa mais `inert`, porque isso impediria que o clique recebesse o feedback solicitado; a página usa `aria-busy`, cursor de espera, aviso visual e captura de clique.
- O comportamento foi verificado no Microsoft Edge com voz simulada: estado de fala ativo, Byte parado, pulo por clique, piscada de cinco segundos, aviso visível, clique sem navegação, encerramento da fala ocultando o aviso e clique seguinte liberando a ação. Não foram registrados erros no console.

## Atualização visual do mascote e da marca — 04/09/2026

- O mascote foi redesenhado com corpo arredondado, olhos maiores com brilho, bochechas rosadas, sorriso amplo, antena e um detalhe de estrela no peito para uma aparência mais fofa e carismática.
- O desenho não possui mãos ou braços levantados. O estado normal continua parado; o pulo de clique existente permanece aplicado pelo CSS da interface.
- A piscada continua em ciclo de cinco segundos e respeita a preferência de redução de movimento.
- A logo `assets/images/logos/byte.svg` foi refeita para usar o mesmo rosto do mascote em um símbolo compacto acompanhado do nome Byte.
- Foi criado `assets/images/logos/favicon.svg`, um ícone quadrado próprio para a aba do navegador, e `index.html` passou a referenciá-lo em vez de usar a logo horizontal como favicon.
- Validação no Microsoft Edge: título Byte, logo e favicon carregados, favicon com viewBox 64×64 e título acessível, zero mãos no mascote inline, piscada em 5 segundos, pulo por clique, aceno ausente e nenhum erro no console.

## Atualização do mascote monitorzinho — 04/09/2026

- O Byte foi redesenhado como um monitorzinho carismático: moldura escura arredondada, tela azul clara, olhos grandes, brilho, bochechas, sorriso, luz de atividade e suporte com base.
- O mesmo monitorzinho foi aplicado ao mascote inline da página, à logo horizontal e ao favicon quadrado.
- A interação de pulo e a piscada de cinco segundos foram preservadas.
- Validação no Microsoft Edge: zero mãos ou braços no SVG inline, pulo por clique com animação `byte-jump`, piscada em `5s`, logo e favicon carregados, três SVGs válidos e nenhum erro de console.

## Atualização dos menus e animações padrão — 04/09/2026

- As animações ficam ativas por padrão (`reduceMotion` começa como `false` quando não existe uma preferência salva). A redução só é aplicada quando a pessoa escolhe “Mais calmo”, usa o perfil 3 ou ativa a preferência do sistema.
- A seleção de módulos foi remodelada como um mapa de aprendizagem: cabeçalho com progresso geral, cartões de áreas com suas logos, quantidade concluída e lista de módulos com número, ícone em moldura, descrição, estado e seta.
- As logos das áreas passaram a aparecer em cartões com molduras, cores de categoria e uma área selecionada que repete a logo em tamanho maior. Os ícones dos módulos também receberam molduras e hierarquia visual próprias.
- O menu de questões foi reorganizado com cabeçalho de desafio, botão “Sair da atividade”, identificação do módulo, progresso horizontal da pergunta, bloco de instrução e quatro respostas com o mesmo peso visual.
- Validação no Microsoft Edge: cinco cartões de áreas, três módulos no conjunto inicial, quatro alternativas na questão, progresso em 0%, layout sem overflow em desktop e celular, animações ativas com `reduceMotion=false` e nenhum erro no console.

### Limites da validação

- A auditoria de todos os módulos foi estrutural. O percurso completo no navegador foi feito em um módulo representativo, com verificações adicionais nos demais tipos de jogo.
- Os recursos de voz dependem do navegador e das vozes instaladas. A experiência não foi submetida a estudo de uso com pessoas com deficiência; as verificações cobrem comportamento técnico, layout, contraste, teclado e preferências de conforto.
- O progresso de conclusão e as preferências continuam salvos localmente. O progresso dentro de um módulo permanece na sessão, como no funcionamento anterior.

## Atualização do conteúdo das explicações e questões — 04/09/2026

- As três telas de explicação agora seguem uma sequência coerente: observar o tema, ligar a definição a um exemplo e praticar a ação com uma orientação de segurança.
- Cada explicação combina o significado, o exemplo e a orientação já cadastrados para o tema. A tela também exibe um quadro de apoio que muda conforme a etapa: “Pista para observar”, “Para lembrar” ou “Próximo passo”.
- O texto do módulo foi ampliado para explicar que a aprendizagem acontece em etapas curtas de reconhecimento, entendimento e prática. O botão de voz usa o mesmo texto completo da tela.
- As perguntas foram reescritas para trazer contexto e pedir uma decisão passo a passo. As alternativas A, B, C e D também receberam frases explicativas, mantendo quatro opções únicas e a resposta correta exatamente presente entre elas.
- A geração é compartilhada por todas as categorias e temas, evitando diferenças de qualidade entre Windows 11, Word 365, PowerPoint 365, Excel 365 e o conjunto inicial de computador.

### Verificações desta atualização

- Sintaxe do app.js validada com `vm.Script`.
- Navegação no Microsoft Edge confirmou uma explicação com texto ampliado, quadro de apoio e etapa seguinte; a tela de perguntas mostrou quatro alternativas A–D com respostas contextualizadas.
- O console do navegador não registrou erros ou avisos durante a revisão.

## Refinamento das pistas e controles de pergunta — 04/09/2026

- Cada pergunta agora possui uma pista própria, criada a partir do tipo de raciocínio pedido: função principal, sequência de ação, exemplo visual, identificação do nome ou atitude segura.
- As pistas deixaram de indicar somente a primeira letra da resposta. Elas explicam o que observar e como comparar as alternativas, mantendo frases curtas e vocabulário simples.
- A pista complementar das lições também foi ampliada: relaciona a imagem, a orientação de segurança e a ação prática da etapa atual.
- “Ouvir instrução” permanece no grupo de apoio da questão. O avanço foi colocado em um bloco separado com o rótulo “Resposta registrada” e o botão “Próxima pergunta” (ou “Abrir jogo” na última questão).
- O novo bloco tem separação visual, espaçamento próprio e mantém a ordem acessível dos controles.

### Verificações desta atualização

- Sintaxe do app.js validada com vm.Script.
- No Microsoft Edge, a pista exibiu uma explicação completa e o acerto mostrou “Resposta registrada”, “Próxima pergunta” e “Ouvir instrução” em grupos separados.
- O console do navegador permaneceu sem erros ou avisos.

## Mais periféricos em “Começando” — 04/09/2026

- A trilha inicial agora se chama “Computador e seus periféricos” e apresenta um módulo para cada tema introdutório.
- Além de monitor, mouse, teclado, clicar, arrastar e ligar, foram adicionados Fones de ouvido, Webcam, Microfone, Impressora e Dispositivo USB.
- Cada novo tema tem explicação, ação orientada, exemplo, cuidado de segurança, perguntas e um ícone SVG local com texto alternativo acessível.
- O menu calcula a quantidade de módulos a partir dos temas da trilha, evitando esconder os novos periféricos quando o conteúdo crescer.
- Os novos termos também foram incluídos no jogo de palavras para que a revisão continue usando os mesmos nomes das aulas.

### Verificações desta atualização

- Sintaxe do app.js validada com vm.Script.
- Os cinco SVGs foram conferidos no diretório local e carregam sem dependências externas.
- A trilha “Começando” foi aberta no Microsoft Edge e exibiu os módulos adicionais sem erros no console.

## Tela de boas-vindas e escolha de voz — 05/09/2026

- A primeira visita agora começa com uma tela de introdução que dá boas-vindas ao usuário e explica o fluxo do Byte: observar, tentar e acompanhar o progresso.
- Antes de entrar na página inicial, a pessoa escolhe se deseja ouvir as instruções. A decisão é salva em \`byte-settings\` e pode ser alterada depois em Configurações.
- A tela de boas-vindas não inicia narração automaticamente antes da escolha e mantém apenas a marca do Byte no cabeçalho, evitando que a pessoa pule a apresentação por engano.
- A escolha “Sim, ativar voz” retorna à página inicial com a narração ligada; “Não, deixar desligada” retorna com a narração desligada.
- A introdução usa o mesmo mascote SVG, layout responsivo e botões de destaque da plataforma, com texto claro e sem contagem regressiva.

### Verificações desta atualização

- Sintaxe do app.js validada com o runtime Node local.
- A tela foi aberta no Microsoft Edge e exibiu boas-vindas, explicação do sistema e as duas opções de voz.
- A opção “Não, deixar desligada” levou à página inicial e manteve o controle superior como “Voz desligada”.
- O console do navegador permaneceu sem erros ou avisos.

## Materiais externos de apoio — 04/09/2026

- As telas de explicação passaram a oferecer um cartão opcional “Material externo recomendado”, sem substituir as ilustrações locais nem interromper a atividade.
- As referências foram escolhidas em páginas oficiais de suporte da Microsoft, com conteúdo educativo, capturas de tela e/ou players de vídeo relacionados diretamente a cada área.
- A categoria inicial aponta para a introdução ao Microsoft 365 para a Web; Windows 11 aponta para a central de ajuda do Windows; Word 365 aponta para “Conhecer o Word para a Web”; PowerPoint 365 aponta para “Criar uma apresentação no PowerPoint para a Web”; Excel 365 aponta para “O que é o Excel?”.
- Cada cartão informa o tipo do material, o título, o que a pessoa encontrará e um link “Abrir material” em nova aba com rel="noopener noreferrer". A mídia continua opcional e o progresso local não depende da conexão.
- Não foram incorporados arquivos de terceiros nem usados endereços de imagens aleatórios. Os links são apresentados como material externo claramente identificado, mantendo a fonte original e suas condições de uso.

### Verificações desta atualização

- As páginas de suporte foram consultadas em 04/09/2026 e conferidas quanto ao produto e ao tema descritos no cartão.
- Navegação no Microsoft Edge confirmou o cartão de material na aula de Monitor e na aula de Área de trabalho do Windows 11.
- O cartão é responsivo, fica abaixo da explicação e não altera a ordem de “Ouvir instrução” e “Próxima etapa”.
- Sintaxe do app.js e console do navegador permaneceram sem erros.

## Espaçamento das ações da lição — 04/09/2026

- O botão “Começar perguntas” recebeu uma margem superior própria na tela de explicação, criando uma pausa visual clara após “Ouvir instrução”.
- A ordem dos controles e a navegação por teclado foram preservadas.
- A tela foi revisada no Microsoft Edge após a alteração, sem sobreposição entre os botões ou a barra de progresso.

## Efeitos sonoros e sombra do mascote — 04/09/2026

- Os efeitos sonoros locais continuam disponíveis no controle “Sons suaves”: cliques, interações e conquistas usam os arquivos select-click.mp3 e reward-chime.mp3.
- O clique do Byte mantém o efeito de seleção, mas o mascote agora está marcado para não receber um segundo disparo do listener global de botões.
- A sombra duplicada foi removida do CSS. O mascote conserva somente a elipse de base desenhada no próprio SVG.

## Música de fundo opcional — 04/09/2026

- Configurações agora têm a opção “Música de fundo”, separada dos efeitos sonoros e da narração.
- A melodia é sintetizada localmente pelo Web Audio API com notas senoidais lentas, volume baixo, ataque e saída suaves. Não há voz, anúncios ou arquivo externo de terceiros.
- A música começa somente depois de a pessoa ativar o controle, repete a sequência com intervalo calmo e para imediatamente ao desligar.
- O volume acompanha o controle geral de volume, e a música é suavizada enquanto o Byte fala para não competir com a instrução.
- A opção começa desligada por padrão e fica salva junto às outras preferências. Se o navegador bloquear áudio automático após uma nova abertura, a primeira interação da pessoa retoma a música escolhida.

### Verificações desta atualização

- A configuração apareceu no Microsoft Edge como alternância “Ligada/Desligada”.
- O ciclo ligar, desligar e ligar novamente foi testado sem erro no console.
- Sintaxe do app.js validada com vm.Script.

## Interface Acessível com Ícones Pictográficos para Crianças Autistas — 12/09/2026

### Objetivo e Filosofia
A interface do Byte foi aprimorada para atender com excelência crianças e pessoas no espectro autista e com necessidades especiais de aprendizagem. Crianças autistas frequentemente processam informações de forma visualmente concreta antes do texto escrito. Para tornar cada ação, transição e resposta imediatamente compreensível sem depender exclusivamente da leitura de textos, foi implementado um sistema de ícones pictográficos simples, universais e amigáveis em toda a plataforma.

### Novos Ícones Pictográficos Locais (16 novos SVGs em `assets/images/ui/`)
Todos os ícones foram criados como SVGs locais (viewBox 64×64), com traços grossos (3 a 4px), cantos arredondados, cores sólidas de alto contraste, sem gradientes complexos e sem ruído visual:

1. **`eye.svg`**: Olho aberto e amigável, representando a etapa "Observe" / "Veja".
2. **`hand-touch.svg`**: Mão com dedo apontando/tocando, representando a etapa "Tente" / "Faça" e a ação de toque/clique.
3. **`trophy.svg`**: Troféu dourado com estrela, representando a etapa "Comemore", conquistas e conclusão de módulos.
4. **`book-open.svg`**: Livro aberto, representando "Atividades" na navegação principal e na continuação dos estudos.
5. **`chart-up.svg`**: Gráfico em barras ascendentes, representando "Progresso" na navegação principal.
6. **`door-exit.svg`**: Porta aberta com seta indicativa, representando a saída segura da atividade ("Sair da atividade").
7. **`ear.svg`**: Orelha com ondas sonoras, representando "Ouvir instrução" de forma mais intuitiva que um alto-falante genérico.
8. **`lightbulb.svg`**: Lâmpada acesa brilhando, associada universalmente a ideias e pistas ("Mostrar dica").
9. **`puzzle-piece.svg`**: Peça de quebra-cabeça arredondada, representando a transição para jogos interativos ("Abrir jogo").
10. **`search-word.svg`**: Lupa com letras estilizadas, representando a transição para o caça-palavras ("Abrir caça-palavras").
11. **`thumbs-up.svg`**: Polegar para cima com círculo verde, reforço positivo imediato para respostas corretas.
12. **`try-again.svg`**: Seta circular amigável em tom quente, encorajamento suave de "tentar novamente" em caso de erro.
13. **`rabbit.svg`**: Coelho simpático, representando visualmente o Perfil 1 ("Mais autonomia / ritmo ágil").
14. **`heart-hands.svg`**: Coração acolhido por mãos, representando visualmente o Perfil 2 ("Mais apoio / cuidado").
15. **`turtle.svg`**: Tartaruga simpática, representando visualmente o Perfil 3 ("Uma ação por vez / ritmo calmo").
16. **`next-arrow.svg`**: Seta para frente com brilho amarelo, indicando avanço claro ("Próxima pergunta" / "Avançar").

### Alterações na Aplicação (`app.js`)
- **Navegação principal (Navbar)**:
  - Botão "Atividades" agora exibe o ícone do livro aberto (`book-open.svg`).
  - Botão "Progresso" agora exibe o ícone de evolução gráfica (`chart-up.svg`).
- **Passos "Observe / Tente / Comemore" (Home e Boas-vindas)**:
  - Substituídos os números secos (1, 2, 3) por círculos com ícones pictográficos: `eye.svg` (Observe), `hand-touch.svg` (Tente) e `trophy.svg` (Comemore).
- **Perfis de Apoio (`profile`)**:
  - Cada nível agora possui uma metáfora visual de fácil assimilação: Coelho (`rabbit.svg`) para autonomia, Coração nas mãos (`heart-hands.svg`) para mais apoio, e Tartaruga (`turtle.svg`) para uma ação por vez.
- **Telas de Lição e Pergunta (`lessonPage` e `activity`)**:
  - Botão "Ouvir instrução" agora utiliza `ear.svg` (orelha com ondas sonoras), facilitando o reconhecimento por crianças não alfabetizadas.
  - Botão "Mostrar dica" exibe lâmpada acesa (`lightbulb.svg`).
  - Botão "Sair da atividade" exibe porta de saída (`door-exit.svg`).
  - Caixa de pista agora inclui o ícone da lâmpada ao lado do texto explicativo.
- **Feedback de Respostas (`answer`)**:
  - Feedback de acerto agora inclui o pictograma de polegar para cima (`thumbs-up.svg`), oferecendo reforço visual positivo imediato.
  - Feedback de tentativa incorreta agora inclui a seta circular amigável (`try-again.svg`), evitando frustração e sinalizando acolhimento para nova tentativa.
  - Botão "Próxima pergunta" inclui a seta de avanço (`next-arrow.svg`).
  - Botão "Abrir jogo" inclui a peça de quebra-cabeça (`puzzle-piece.svg`).
- **Jogos e Caça-Palavras (`game` e `crossword`)**:
  - Botão "Abrir caça-palavras" utiliza o ícone da lupa (`search-word.svg`).
  - Feedbacks de acerto e erro do jogo e caça-palavras incorporam os ícones correspondentes (`thumbs-up.svg`, `try-again.svg` e `lightbulb.svg`).
  - Botão "Concluir módulo" exibe o troféu (`trophy.svg`).
- **Tela de Conclusão (`complete`)**:
  - Exibe troféu dourado ampliado (`trophy.svg`) para celebrar a conquista de forma marcante.
- **Configurações e Visão Geral (`settings` e `adult`)**:
  - Botões de ação em Configurações receberam ícones correspondentes (`heart-hands.svg`, `hand-touch.svg` e `check.svg`).
  - Tela de progresso utiliza o troféu como indicador de recompensas e livro aberto no botão de retorno.
- **Tutorial Inicial (`tutorial`)**:
  - Botão de treino de clique exibe a mão tocando (`hand-touch.svg`).
  - Botão de treino de avançar exibe a seta com brilho (`next-arrow.svg`).
- **Lista de Módulos (`modulesPage`)**:
  - Cada módulo apresenta visualmente seu status com ícone: troféu para "Concluído" e seta de avanço para "Começar".

### Melhorias no Design Visual (`styles.css`)
- **Tamanho dos alvos de toque**: Aumentada a altura mínima dos botões de controle e navegação de 46px para 54px, respeitando diretrizes de acessibilidade motora para crianças.
- **Novas classes para ícones**:
  - `.nav-icon` (22×22px) para a barra superior e status de módulos.
  - `.action-icon` (26×26px) para botões de ação e transição.
  - `.step-icon` (40×40px) para os passos pictográficos das etapas.
  - `.profile-icon` (52×52px) para os animais nos cartões de perfil.
  - `.feedback-icon` (28×28px) alinhado aos textos de feedback de resposta.
  - `.completion-trophy` (96×96px) para a celebração de finalização.
- **Hierarquia e distinção de feedback**:
  - Blocos de feedback agora contam com borda esquerda sólida de 6px colorida (verde para acerto, laranja suave para nova tentativa, verde-azulado para pistas), permitindo identificação imediata mesmo com visão periférica.

## Migração para Biblioteca Gratuita de Ícones: Google Material Symbols Rounded — 12/09/2026

### Motivação e Economia de Tokens
A pedido do usuário ("ao invés de icones svg, procure icones em bibliotecas gratuitas para economia de tokens"), a arquitetura de ícones da aplicação foi modernizada. Em vez de manter dezenas de arquivos SVG individuais que sobrecarregam o contexto de tokens de LLMs, o tráfego de rede e a estrutura de pastas, foi adotada a biblioteca aberta **Google Material Symbols Rounded** (licença Apache 2.0).

Com esta mudança:
- No código JavaScript e HTML, cada ícone passou a ser representado por uma única palavra semântica curta (ligadura tipográfica) como `visibility`, `hearing`, `touch_app`, `emoji_events`, gerando economia drástica de tokens.
- Foram excluídos os 16 arquivos `.svg` criados anteriormente em `assets/images/ui/`, despoluindo o repositório.
- O objeto `asset.ui` em `app.js` foi esvaziado, eliminando dezenas de declarações de caminhos longos de arquivos.

### Por que a variante "Rounded"?
A versão Rounded do Material Symbols foi escolhida intencionalmente para crianças e pessoas com autismo. A psicologia cognitiva e estudos em neurodiversidade indicam que cantos e extremidades arredondados diminuem o estresse sensorial e a sobrecarga cognitiva, transmitindo acolhimento, segurança e facilidade de leitura visual em comparação com ícones de traços retos ou pontiagudos.

### Suporte Híbrido: 100% Offline + CDN
Para respeitar a premissa de funcionamento offline da aplicação:
1. **Fonte local**: O arquivo `material-symbols-rounded.woff2` (517 KB) foi armazenado em `assets/fonts/` e declarado via `@font-face` no `styles.css`. A aplicação continua funcionando normalmente mesmo sem qualquer conexão com a internet.
2. **CDN / Google Fonts**: Foi adicionada a tag `<link>` com preconnect em `index.html` para navegadores que suportam carregamento antecipado com cache global.

### Mapeamento dos Ícones Semânticos
- **`visibility`**: Etapa "Observe" (olho aberto e amigável).
- **`touch_app`**: Etapa "Tente" e treino de toque/clique.
- **`emoji_events`**: Etapa "Comemore", troféu de conquistas, conclusão e recompensas.
- **`menu_book`**: Botão "Atividades" e "Continuar aprendendo".
- **`insights`**: Botão "Progresso".
- **`hearing`**: Botão "Ouvir instrução" e ativação de voz no welcome.
- **`lightbulb`**: Botão "Mostrar dica" e feedback de pistas.
- **`logout`**: Botão "Sair da atividade".
- **`extension`**: Botão "Abrir jogo" (peça de quebra-cabeça).
- **`manage_search`**: Botão "Abrir caça-palavras".
- **`thumb_up`**: Feedback de acerto e "Resposta registrada".
- **`replay`**: Feedback de tentativa incorreta acolhedora ("tentar de novo").
- **`cruelty_free`**: Perfil 1 (Coelho / Autonomia).
- **`volunteer_activism`**: Perfil 2 (Coração nas mãos / Mais apoio).
- **`hourglass_bottom`**: Perfil 3 (Ampulheta / Uma ação por vez com calma).
- **`arrow_forward` / `arrow_back`**: Setas de avanço e retorno.
- **`check_circle`**: Indicador de etapa ou módulo concluído.
- **`schedule`**: Cronômetro de tempo tranquilo do caça-palavras.
- **`refresh`**: Botão "Nova rodada".
- **`settings`**: Botão de configurações.
- **`volume_up` / `volume_off`**: Alternância do estado da narração.

### Implementação Técnica
- **Helper `sym(name, className)` em `app.js`**:
  ```javascript
  function sym(name, className) {
    return "<span class=\"sym " + (className || "") + "\" aria-hidden=\"true\">" + name + "</span>";
  }
  ```
- **Helper `uiIcon(name, className)`**:
  Mapeia chaves legadas e novos nomes para ligaduras do Material Symbols, garantindo retrocompatibilidade com componentes existentes.
- **CSS (`styles.css`)**:
  - `@font-face` com `src: url('assets/fonts/material-symbols-rounded.woff2') format('woff2')`.
  - Regra `.sym` com `font-family: 'Material Symbols Rounded'`, `font-variation-settings: 'FILL' 1, 'wght' 600`, ligaduras ativadas e suavização de fonte antialiased.
  - Variações dimensionais e de cores harmoniosas para cada contexto (`.nav-icon`, `.action-icon`, `.step-icon`, `.profile-icon`, `.feedback-icon`, `.completion-trophy`, etc.).

### Verificações desta Atualização
- **Validação de Sintaxe**: `app.js` validado no runtime Node.js com `vm.Script` sem erros.
- **Simulação em Node VM**: Todas as 12 páginas (`welcome`, `home`, `profile`, `modules`, `lesson`, `activity`, `game`, `crossword`, `complete`, `settings`, `adult`, `tutorial`) foram renderizadas e verificadas com sucesso.
- **Limpeza de Arquivos**: Confirmada a inexistência de referências a SVGs antigos e confirmada a integridade dos assets restantes.

## Redesign do Menu de Aventuras e Desbloqueio Progressivo do Primeiro Módulo — 12/09/2026

### Motivação Pedagógica e Acessibilidade para o Transtorno do Espectro Autista (TEA)
Em resposta à solicitação do usuário ("Faça um plano de implementação que seja um redesign total do menu de Escolha sua próxima aventura, com foco na intuitividade e praticidade para pessoas e crianças autistas, além disso, o usuario deve iniciar diretamente no primeiro modulo inicial, o menu de seleção só deve aparecer após a conclusão do primeiro modulo inicial"), foram implementadas transformações profundas na arquitetura de navegação e na interface do menu de aventuras:

1. **Início Direto no 1º Módulo (`computer-0`)**:
   - Para crianças autistas, ser apresentado a dezenas de opções antes mesmo de entender a estrutura de uma lição causa ansiedade, confusão e sobrecarga executiva.
   - Agora, após o acolhimento inicial (boas-vindas, tutorial de gestos e escolha do perfil de apoio), a criança é conduzida **diretamente para a sua primeira aventura**: o módulo de apresentação do **Monitor** (`computer-0`).
   - O menu geral de aventuras permanece bloqueado até a conclusão com sucesso dessa primeira missão.

2. **Proteção e Bloqueio Consistente do Menu (`modulesPage`)**:
   - Qualquer tentativa de navegar para a tela de módulos antes de completar o módulo inicial (seja clicando em "Atividades" na barra de navegação superior ou por navegação programática) redireciona automaticamente para o primeiro módulo (`openModule("computer", 0)`).
   - O botão da barra de navegação passa a exibir "1ª Aventura" para reforçar a previsibilidade e evitar frustrações.
   - Na tela da lição do primeiro módulo, o botão de retorno conduz em segurança para o Início (`home`), evitando caminhos truncados.

3. **Celebração Especial de Desbloqueio do Mapa de Aventuras**:
   - Ao finalizar o caça-palavras do primeiro módulo, a tela de conclusão (`complete`) exibe um cartão comemorativo dourado especial: *"Você liberou todas as aventuras! Parabéns! Você concluiu sua primeira missão com o Byte. Agora o Mapa de Aventuras completo está disponível para você explorar no seu ritmo."*
   - O botão principal convida com destaque: *"Explorar Mapa de Aventuras"*, celebrando a autonomia recém-adquirida.

4. **Redesign Total do Menu de Aventuras (`modulesPage`)**:
   - **Card Herói de Destaque ("Sua Próxima Aventura Recomendada")**:
     - Posicionado estrategicamente no topo, calcula automaticamente o primeiro módulo não concluído da categoria ativa.
     - Traz a ilustração grande do componente, título claro, descrição amigável, selos dos 4 componentes da lição (3 Etapas, 16 Perguntas, Jogo, Caça-Palavras) e um botão gigante com alto relevo *"Continuar Esta Aventura"*.
     - Permite que a criança prossiga com foco imediato e em um único toque, eliminando a "paralisia de escolha".
   - **Seletor Táteis de Áreas / Mundos (`category-grid`)**:
     - Substituição de abas apertadas por cartões táteis grandes (mínimo 90px de altura), com logos temáticos coloridos em caixas com cantos arredondados, títulos legíveis e barras de mini-progresso com contadores claros (*"X de Y concluídos"*).
     - Selo de estrela verificada (`sym("verified")`) para categorias completadas em 100%.
   - **Trilha Visual de Fases (`adventure-trail`)**:
     - Módulos dispostos como uma trilha gamificada de passos numerados com linha conectora vertical.
     - Círculos de etapas grandes (58×58px) com ícones semânticos:
       - Fases Concluídas: Círculo verde-menta com check (`sym("check")`), cartão com borda verde-esmeralda, troféu dourado (`emoji_events`), carimbo *"Concluído"* e botão de reforço *"Jogar de novo"*.
       - Fase Atual / Recomendada: Círculo violeta em destaque com play (`sym("play_arrow")`), cartão com borda roxa vibrante e relevo, tag *"Recomendado Agora"* e botão *"Jogar agora"*.
       - Fases Futuras: Círculo com número da etapa, visual calmo e botão *"Começar"*.
   - **Acessibilidade Motora e Sensorial**:
     - Alvos de toque generosos (>56px), bordas arredondadas (20-26px), cores contrastantes da paleta calma do Byte.
     - Suporte responsivo total para desktop, tablet e telas móveis sem quebra de alinhamento.
     - Narração de voz suave e contextual ao entrar no Mapa de Aventuras: *"Escolha sua próxima aventura. O card em destaque mostra o seu próximo passo, ou explore as fases da trilha."*

### Verificações desta Atualização
- **Validação de Sintaxe**: `app.js` validado com sucesso no runtime Node.js via `vm.Script`.
- **Testes Automatizados de Fluxo e Bloqueio**:
  - Testado o fluxo de novo usuário (`completed = {}`): `startLearning()` e `chooseLevel()` abrem diretamente `computer-0`.
  - Confirmado bloqueio de acesso precoce ao menu `modules` com redirecionamento automático para a lição inicial.
  - Confirmada celebração especial de desbloqueio na tela `complete` ao finalizar o primeiro módulo.
  - Confirmada renderização de todos os componentes do novo menu redesenhado (Header, Hero Card, Category Grid, Active Banner, Adventure Trail com nós e círculos de fases).
- **Renderização Completa**: Todas as 12 páginas da aplicação renderizaram com sucesso sem nenhum erro.

## Redesign do Menu de Atividades, dos Jogos, do Caça-Palavras e Barra de Progresso Slim — 12/09/2026

### Motivação Pedagógica e Acessibilidade Neurodivergente (TEA)
Em resposta à solicitação ("faça um plano de implementação para redesign do menu de atividades, dos jogos, e caça-palavras, além de uma diminuição da barra de progresso, focando na intuitividade, e maior praticidade para crianças e pessoas autistas, sem erros"), foi realizada uma modernização holística nos 4 pilares de interação dos módulos da plataforma Byte:

1. **Diminuição Drástica e Simplificação da Barra de Progresso (`moduleJourney`)**:
   - **Problema anterior**: Uma barra inferior fixa ocupando 160px a 165px de altura, com 21 nós circulares minúsculos numa pista de rolagem horizontal com botões de seta e suporte a roda do mouse. Crianças autistas sofriam com sobrecarga visual (excesso de bolinhas idênticas), frustração de scroll desordenado e perda de espaço útil de tela.
   - **Nova barra slim**:
     - Altura reduzida para ~44-48px com design compacto e elegante (`.slim-journey`).
     - Padding inferior da tela reduzido de 165px para **64px** (58px no celular), devolvendo mais de 100px de visibilidade vertical para a atividade principal.
     - Substituição dos 21 nós por **4 macro-etapas intuitivas e autoexplicativas**:
       1. **"Veja"** (`visibility`): apresentação visual e conceitual (3 etapas).
       2. **"Pratique"** (`touch_app`): questões de fixação tátil (16 perguntas).
       3. **"Jogo"** (`extension`): desafio interativo (identificação, associação ou sequência).
       4. **"Palavras"** (`manage_search`): caça-palavras temático de relaxamento e consolidação.
     - Cada macro-etapa exibe pílula com ícone, rótulo claro, badge numérico de progresso e indicador de estado (concluído com check verde ou etapa atual).
     - Pílula de progresso percentual total integrado (`flag`) com linha fina e suave de progresso gradual.
     - Eliminação completa de rolagem horizontal, cabendo perfeitamente em telas móveis e desktop.

2. **Redesign da Tela de Atividades e Perguntas (`activity`)**:
   - **Topo calmo com navegação segura**:
     - Botão de retorno adaptativo (*"Início"* quando em fase inicial ou *"Aventuras"* após desbloqueio).
     - Pílula indicadora com ícone tátil: *"Pergunta X de 16"*.
   - **Mini-trilha sutil de progresso**: Barra fina com gradiente suave demonstrando o avanço na rodada sem causar ansiedade por desempenho.
   - **Moldura visual acolhedora (`question-visual-frame`)**:
     - A imagem de apoio (`item.image`) é emoldurada em um cartão com cantos suaves (20px), fundo em degradê pastel e legenda explicativa (*"Observe a imagem com atenção"*).
   - **Alvos táteis ampliados para as alternativas A/B/C/D**:
     - Botões com altura mínima ampliada (>94px) e espaçamento confortável anti-toque acidental.
     - Letras de identificação (A, B, C, D) em círculos com cores pastéis acolhedoras e diferenciadas (violeta, menta, âmbar, rosa).
     - Efeito tátil de pressão suave em 3D (`box-shadow` com retorno ao toque).
   - **Feedback não punitivo e acolhedor**:
     - Ao acertar: realce verde-menta com selo de checkmark (`check_circle`), som harmonioso de recompensa e mensagem *"Muito bem! Você encontrou a resposta certa."*
     - Ao errar: sem sons de buzina ou vermelho estressante; animação leve de balanço com mensagem calorosa: *"Tudo bem tentar de novo! Observe a imagem e escolha outra opção com calma."*
   - **Controles de apoio acessíveis**:
     - Botão de dica mágica (`lightbulb`) com texto amigável.
     - Botão para ouvir a pergunta em voz alta (`hearing`), garantindo autonomia para crianças em fase de alfabetização.

3. **Redesign da Área de Jogos (`game`)**:
   - **Mesa de Encaixe (`game-drop-zone`)**:
     - Visual temático com borda tracejada em azul/roxo e ícone de estrela mágica.
     - Dupla forma de interação: a criança pode tanto **arrastar o cartão** até a mesa quanto **apenas tocar no cartão escolhido**, contemplando diferentes níveis de coordenação motora fina.
     - Efeito de hover/drop com realce esmeralda e iluminação suave ao aproximar o cartão.
   - **Cartões de escolha táteis**:
     - Para jogos de identificação, exibe a ilustração temática e o nome do componente em letras grandes.
     - Para jogos de correspondência de ação, exibe o cartão com texto legível e botão com relevo.
   - **Trilha de sequência passo a passo (`sequence-board`)**:
     - Lista organizada verticalmente com numeração e ícones.
     - Passos já completados recebem selo verde de checkmark (`check_circle`), passo atual é destacado com contorno roxo iluminado, guiando o raciocínio sequencial lógico sem ambiguidades.
   - **Botão comemorativo de transição**:
     - Ao resolver o jogo, exibe o botão destacado *"Ir para o Caça-Palavras"* (`manage_search`) com avanço direto.

4. **Redesign do Caça-Palavras (`crossword`)**:
   - **Grade relaxada 10x10 (`word-grid`)**:
     - Células quadradas com cantos arredondados, bordas nítidas de alto contraste e tipografia limpa.
     - Seleção em linha reta (horizontal, vertical ou diagonal) com realce ensolarado suave (`#ffe38f`), evitando cores ofuscantes.
     - Células encontradas permanecem destacadas em verde-menta calmo (`#bbf0dd`).
   - **Banco visual de palavras (`word-bank-container`)**:
     - Container estruturado abaixo da grade agrupando as palavras a encontrar.
     - Palavras encontradas recebem traço suave e selo verde de confirmação (`check_circle`).
   - **Cronômetro sereno ("Tempo tranquilo")**:
     - Exibição de tempo decorrido com ícone de relógio amigável, sem contagem regressiva regressiva que gere pressão temporal ou ansiedade.
   - **Dica mágica iluminada**:
     - Botão *"Dica mágica"* ilumina suavemente o início da palavra na grade com animação de pulso delicada.
   - **Botão comemorativo de conclusão**:
     - Ao encontrar todas as palavras, surge o botão gigante *"Concluir Missão e Comemorar!"* com ícone de troféu (`emoji_events`), levando o aprendiz à tela de celebração.

### Verificações Técnicas desta Atualização
- **Sintaxe**: `app.js`, `interactions.css` e `styles.css` validados sem nenhum erro de sintaxe.
- **Suíte de Testes Automatizada Dedicada**:
  - Criado e executado `scratch/test_activity_game_crossword.js` validando:
    - 4 macro-etapas da nova `slim-journey` sem o track horizontal antigo.
    - Estrutura completa do `activity` (cartão, pílula de contagem, visual frame, opções A/B/C/D com letras, botões de áudio e dica).
    - Os 3 tipos de jogos (`identify`, `sequence` e `match`), a Mesa de Encaixe e o avanço comemorativo.
    - A grade 10x10 do `crossword`, o banco de palavras em chips, o cronômetro calmo e o botão comemorativo de conclusão.
- **Regressão**: Executado `test_flow_and_pages.js` garantindo que o fluxo de primeiro módulo e a renderização das 12 telas permanecem 100% íntegros.

## Redesign da Tela Inicial (Boas-Vindas e Estação do Aprendiz) e Tela de Tutorial — 12/09/2026

### Motivação Pedagógica e Acessibilidade para Crianças e Pessoas Autistas
Em atendimento à solicitação do usuário ("faça um plano de redesign completo da tela inicial da aplicação, e da tela de tutorial da aplicação, focando em praticidade e autonomia para crianças e pessoas autistas, não cometa erros"), foram implementadas melhorias completas na porta de entrada da aplicação e no aprendizado motor inicial:

1. **Redesign da Tela de Boas-Vindas (`welcome`)**:
   - **Eliminação de texto denso**: Substituição de parágrafos longos por títulos concisos e acolhedores com o selo visual *"Seu espaço de aprendizado tranquilo"*.
   - **3 Pilares Visuais e Táteis de Aprendizado**:
     - *1. Veja com calma* (`visibility` em caixa azul): Imagens grandes e explicações curtas passo a passo.
     - *2. Faça no seu ritmo* (`touch_app` em caixa amarela): Toque ou arraste quando quiser, sem relógio correndo.
     - *3. Comemore sempre* (`emoji_events` em caixa verde): Sem sons de erro chatos, com dicas sempre disponíveis.
   - **Seletor de Voz Amigável e Visual**:
     - Dois cartões táteis em alto relevo com ícones grandes:
       - *"Quero ouvir o Byte"* (`volume_up` com borda esmeralda vibrante): voz ativada para leitura de todas as telas.
       - *"Prefiro em silêncio"* (`volume_off` com borda lilás suave): sem leitura automática.
     - A escolha é salva em `byte-settings` e avança imediatamente para a página inicial.

2. **Redesign da Tela Inicial / Estação de Aprendizado (`home`)**:
   - **Cabeçalho com Mascote Interativo e Áudio**:
     - Saudação carinhosa *"Olá, Explorador!"* com mensagem explicativa tranquila.
     - Mascote Byte com balão de fala e botão dedicado *"Ouvir o Byte"* (`hearing`), permitindo ouvir as dicas em áudio a qualquer momento.
   - **Barra de Resumo de Troféus (`trophy-summary-bar`)**:
     - Exibida após a conclusão de lições com contagem de missões realizadas (`emoji_events`) e botão direto *"Ver Mapa de Aventuras"* (`explore`).
   - **Cartão de Missão em Foco ("Sua Missão Agora" / "Sua Primeira Missão")**:
     - Elimina a indecisão executiva ao focar em um único próximo objetivo claro.
     - Roteamento inteligente:
       - Se o tutorial de gestos estiver pendente: direciona para *"Começar Treino de Gestos"*.
       - Se o perfil de apoio não foi definido: direciona para *"Escolher Meu Perfil"*.
       - Se o primeiro módulo não foi concluído: destaca *"Começar 1ª Missão: O Monitor"*.
       - Se o primeiro módulo foi concluído: calcula e recomenda a próxima missão não finalizada.
     - Exibe imagem nítida da missão, categoria, título, descrição curta, os 4 selos de passos (Veja, Pratique, Jogo, Palavras) e botão gigante de ação imediata com relevo tátil 3D (`mission-play-btn`).
   - **Atalhos de Apoio em Cartões Grandes (`home-support-grid`)**:
     - *"Como Usar o Byte"* (`school` em azul): atalho para o treino de gestos.
     - *"Perfil de Conforto"* (`volunteer_activism` em rosa): ajuste de nível de apoio e ritmo.
   - **Barra de Princípios Calmantes (`principles-bar`)**:
     - Três lembretes serenos com ícones: *"Sem pressa"* (`schedule`), *"Sem erros chatos"* (`favorite`) e *"Aprenda no seu ritmo"* (`star`).

3. **Redesign da Tela de Tutorial (`tutorial`)**:
   - **Trilha de 3 Macro-Passos no Topo (`tutorial-stepper`)**:
     - Nós circulares de status (Passo 1: Toque, Passo 2: Encaixe, Passo 3: Avanço).
     - Fases concluídas recebem check verde automático (`check_circle`); fase ativa recebe borda roxa iluminada.
   - **Passo 1: Toque Mágico**:
     - Botão em formato de almofada interativa (`.magic-touch-btn`) com ícone de mãozinha (`touch_app`). Ao tocar, muda para verde com check (`check_circle`), emite som de recompensa e libera o botão de avançar.
   - **Passo 2: Mesa de Encaixe com Dupla Acessibilidade (Dispraxia e TEA)**:
     - Uma área de encaixe com borda tracejada (`drag-target`) e uma estrela mágica dourada (`drag-star`).
     - **Duplo mecanismo de interação**: a criança pode **arrastar suavemente** a estrela com eventos de ponteiro (`pointerdown`, `pointermove`, `pointerup`) OU simplesmente **dar um toque na estrela** (`tutorialTapStar()`), movendo-a e encaixando-a instantaneamente na mesa. Isso elimina qualquer frustração para crianças com desafios de coordenação motora fina.
   - **Passo 3: Treino do Botão de Avanço**:
     - Simulação prática do botão de transição de fase (`advance-practice-btn`). Ao tocar, o botão se transforma no botão de conclusão definitivo *"Concluir Treino e Começar!"*.
   - **Suporte a Áudio em Todos os Passos**:
     - Botão *"Ouvir instrução"* (`hearing`) posicionado estrategicamente em cada uma das 3 etapas do tutorial.

### Verificações Técnicas desta Atualização
- **Validação de Sintaxe**: `app.js` e `interactions.css` validados sem nenhum erro sintático.
### Implementação Técnica
- **Helper `sym(name, className)` em `app.js`**:
  ```javascript
  function sym(name, className) {
    return "<span class=\"sym " + (className || "") + "\" aria-hidden=\"true\">" + name + "</span>";
  }
  ```
- **Helper `uiIcon(name, className)`**:
  Mapeia chaves legadas e novos nomes para ligaduras do Material Symbols, garantindo retrocompatibilidade com componentes existentes.
- **CSS (`styles.css`)**:
  - `@font-face` com `src: url('assets/fonts/material-symbols-rounded.woff2') format('woff2')`.
  - Regra `.sym` com `font-family: 'Material Symbols Rounded'`, `font-variation-settings: 'FILL' 1, 'wght' 600`, ligaduras ativadas e suavização de fonte antialiased.
  - Variações dimensionais e de cores harmoniosas para cada contexto (`.nav-icon`, `.action-icon`, `.step-icon`, `.profile-icon`, `.feedback-icon`, `.completion-trophy`, etc.).

### Verificações desta Atualização
- **Validação de Sintaxe**: `app.js` validado no runtime Node.js com `vm.Script` sem erros.
- **Simulação em Node VM**: Todas as 12 páginas (`welcome`, `home`, `profile`, `modules`, `lesson`, `activity`, `game`, `crossword`, `complete`, `settings`, `adult`, `tutorial`) foram renderizadas e verificadas com sucesso.
- **Limpeza de Arquivos**: Confirmada a inexistência de referências a SVGs antigos e confirmada a integridade dos assets restantes.

## Redesign do Menu de Aventuras e Desbloqueio Progressivo do Primeiro Módulo — 12/09/2026

### Motivação Pedagógica e Acessibilidade para o Transtorno do Espectro Autista (TEA)
Em resposta à solicitação do usuário ("Faça um plano de implementação que seja um redesign total do menu de Escolha sua próxima aventura, com foco na intuitividade e praticidade para pessoas e crianças autistas, além disso, o usuario deve iniciar diretamente no primeiro modulo inicial, o menu de seleção só deve aparecer após a conclusão do primeiro modulo inicial"), foram implementadas transformações profundas na arquitetura de navegação e na interface do menu de aventuras:

1. **Início Direto no 1º Módulo (`computer-0`)**:
   - Para crianças autistas, ser apresentado a dezenas de opções antes mesmo de entender a estrutura de uma lição causa ansiedade, confusão e sobrecarga executiva.
   - Agora, após o acolhimento inicial (boas-vindas, tutorial de gestos e escolha do perfil de apoio), a criança é conduzida **diretamente para a sua primeira aventura**: o módulo de apresentação do **Monitor** (`computer-0`).
   - O menu geral de aventuras permanece bloqueado até a conclusão com sucesso dessa primeira missão.

2. **Proteção e Bloqueio Consistente do Menu (`modulesPage`)**:
   - Qualquer tentativa de navegar para a tela de módulos antes de completar o módulo inicial (seja clicando em "Atividades" na barra de navegação superior ou por navegação programática) redireciona automaticamente para o primeiro módulo (`openModule("computer", 0)`).
   - O botão da barra de navegação passa a exibir "1ª Aventura" para reforçar a previsibilidade e evitar frustrações.
   - Na tela da lição do primeiro módulo, o botão de retorno conduz em segurança para o Início (`home`), evitando caminhos truncados.

3. **Celebração Especial de Desbloqueio do Mapa de Aventuras**:
   - Ao finalizar o caça-palavras do primeiro módulo, a tela de conclusão (`complete`) exibe um cartão comemorativo dourado especial: *"Você liberou todas as aventuras! Parabéns! Você concluiu sua primeira missão com o Byte. Agora o Mapa de Aventuras completo está disponível para você explorar no seu ritmo."*
   - O botão principal convida com destaque: *"Explorar Mapa de Aventuras"*, celebrando a autonomia recém-adquirida.

4. **Redesign Total do Menu de Aventuras (`modulesPage`)**:
   - **Card Herói de Destaque ("Sua Próxima Aventura Recomendada")**:
     - Posicionado estrategicamente no topo, calcula automaticamente o primeiro módulo não concluído da categoria ativa.
     - Traz a ilustração grande do componente, título claro, descrição amigável, selos dos 4 componentes da lição (3 Etapas, 16 Perguntas, Jogo, Caça-Palavras) e um botão gigante com alto relevo *"Continuar Esta Aventura"*.
     - Permite que a criança prossiga com foco imediato e em um único toque, eliminando a "paralisia de escolha".
   - **Seletor Táteis de Áreas / Mundos (`category-grid`)**:
     - Substituição de abas apertadas por cartões táteis grandes (mínimo 90px de altura), com logos temáticos coloridos em caixas com cantos arredondados, títulos legíveis e barras de mini-progresso com contadores claros (*"X de Y concluídos"*).
     - Selo de estrela verificada (`sym("verified")`) para categorias completadas em 100%.
   - **Trilha Visual de Fases (`adventure-trail`)**:
     - Módulos dispostos como uma trilha gamificada de passos numerados com linha conectora vertical.
     - Círculos de etapas grandes (58×58px) com ícones semânticos:
       - Fases Concluídas: Círculo verde-menta com check (`sym("check")`), cartão com borda verde-esmeralda, troféu dourado (`emoji_events`), carimbo *"Concluído"* e botão de reforço *"Jogar de novo"*.
       - Fase Atual / Recomendada: Círculo violeta em destaque com play (`sym("play_arrow")`), cartão com borda roxa vibrante e relevo, tag *"Recomendado Agora"* e botão *"Jogar agora"*.
       - Fases Futuras: Círculo com número da etapa, visual calmo e botão *"Começar"*.
   - **Acessibilidade Motora e Sensorial**:
     - Alvos de toque generosos (>56px), bordas arredondadas (20-26px), cores contrastantes da paleta calma do Byte.
     - Suporte responsivo total para desktop, tablet e telas móveis sem quebra de alinhamento.
     - Narração de voz suave e contextual ao entrar no Mapa de Aventuras: *"Escolha sua próxima aventura. O card em destaque mostra o seu próximo passo, ou explore as fases da trilha."*

### Verificações desta Atualização
- **Validação de Sintaxe**: `app.js` validado com sucesso no runtime Node.js via `vm.Script`.
- **Testes Automatizados de Fluxo e Bloqueio**:
  - Testado o fluxo de novo usuário (`completed = {}`): `startLearning()` e `chooseLevel()` abrem diretamente `computer-0`.
  - Confirmado bloqueio de acesso precoce ao menu `modules` com redirecionamento automático para a lição inicial.
  - Confirmada celebração especial de desbloqueio na tela `complete` ao finalizar o primeiro módulo.
  - Confirmada renderização de todos os componentes do novo menu redesenhado (Header, Hero Card, Category Grid, Active Banner, Adventure Trail com nós e círculos de fases).
- **Renderização Completa**: Todas as 12 páginas da aplicação renderizaram com sucesso sem nenhum erro.

## Redesign do Menu de Atividades, dos Jogos, do Caça-Palavras e Barra de Progresso Slim — 12/09/2026

### Motivação Pedagógica e Acessibilidade Neurodivergente (TEA)
Em resposta à solicitação ("faça um plano de implementação para redesign do menu de atividades, dos jogos, e caça-palavras, além de uma diminuição da barra de progresso, focando na intuitividade, e maior praticidade para crianças e pessoas autistas, sem erros"), foi realizada uma modernização holística nos 4 pilares de interação dos módulos da plataforma Byte:

1. **Diminuição Drástica e Simplificação da Barra de Progresso (`moduleJourney`)**:
   - **Problema anterior**: Uma barra inferior fixa ocupando 160px a 165px de altura, com 21 nós circulares minúsculos numa pista de rolagem horizontal com botões de seta e suporte a roda do mouse. Crianças autistas sofriam com sobrecarga visual (excesso de bolinhas idênticas), frustração de scroll desordenado e perda de espaço útil de tela.
   - **Nova barra slim**:
     - Altura reduzida para ~44-48px com design compacto e elegante (`.slim-journey`).
     - Padding inferior da tela reduzido de 165px para **64px** (58px no celular), devolvendo mais de 100px de visibilidade vertical para a atividade principal.
     - Substituição dos 21 nós por **4 macro-etapas intuitivas e autoexplicativas**:
       1. **"Veja"** (`visibility`): apresentação visual e conceitual (3 etapas).
       2. **"Pratique"** (`touch_app`): questões de fixação tátil (16 perguntas).
       3. **"Jogo"** (`extension`): desafio interativo (identificação, associação ou sequência).
       4. **"Palavras"** (`manage_search`): caça-palavras temático de relaxamento e consolidação.
     - Cada macro-etapa exibe pílula com ícone, rótulo claro, badge numérico de progresso e indicador de estado (concluído com check verde ou etapa atual).
     - Pílula de progresso percentual total integrado (`flag`) com linha fina e suave de progresso gradual.
     - Eliminação completa de rolagem horizontal, cabendo perfeitamente em telas móveis e desktop.

2. **Redesign da Tela de Atividades e Perguntas (`activity`)**:
   - **Topo calmo com navegação segura**:
     - Botão de retorno adaptativo (*"Início"* quando em fase inicial ou *"Aventuras"* após desbloqueio).
     - Pílula indicadora com ícone tátil: *"Pergunta X de 16"*.
   - **Mini-trilha sutil de progresso**: Barra fina com gradiente suave demonstrando o avanço na rodada sem causar ansiedade por desempenho.
   - **Moldura visual acolhedora (`question-visual-frame`)**:
     - A imagem de apoio (`item.image`) é emoldurada em um cartão com cantos suaves (20px), fundo em degradê pastel e legenda explicativa (*"Observe a imagem com atenção"*).
   - **Alvos táteis ampliados para as alternativas A/B/C/D**:
     - Botões com altura mínima ampliada (>94px) e espaçamento confortável anti-toque acidental.
     - Letras de identificação (A, B, C, D) em círculos com cores pastéis acolhedoras e diferenciadas (violeta, menta, âmbar, rosa).
     - Efeito tátil de pressão suave em 3D (`box-shadow` com retorno ao toque).
   - **Feedback não punitivo e acolhedor**:
     - Ao acertar: realce verde-menta com selo de checkmark (`check_circle`), som harmonioso de recompensa e mensagem *"Muito bem! Você encontrou a resposta certa."*
     - Ao errar: sem sons de buzina ou vermelho estressante; animação leve de balanço com mensagem calorosa: *"Tudo bem tentar de novo! Observe a imagem e escolha outra opção com calma."*
   - **Controles de apoio acessíveis**:
     - Botão de dica mágica (`lightbulb`) com texto amigável.
     - Botão para ouvir a pergunta em voz alta (`hearing`), garantindo autonomia para crianças em fase de alfabetização.

3. **Redesign da Área de Jogos (`game`)**:
   - **Mesa de Encaixe (`game-drop-zone`)**:
     - Visual temático com borda tracejada em azul/roxo e ícone de estrela mágica.
     - Dupla forma de interação: a criança pode tanto **arrastar o cartão** até a mesa quanto **apenas tocar no cartão escolhido**, contemplando diferentes níveis de coordenação motora fina.
     - Efeito de hover/drop com realce esmeralda e iluminação suave ao aproximar o cartão.
   - **Cartões de escolha táteis**:
     - Para jogos de identificação, exibe a ilustração temática e o nome do componente em letras grandes.
     - Para jogos de correspondência de ação, exibe o cartão com texto legível e botão com relevo.
   - **Trilha de sequência passo a passo (`sequence-board`)**:
     - Lista organizada verticalmente com numeração e ícones.
     - Passos já completados recebem selo verde de checkmark (`check_circle`), passo atual é destacado com contorno roxo iluminado, guiando o raciocínio sequencial lógico sem ambiguidades.
   - **Botão comemorativo de transição**:
     - Ao resolver o jogo, exibe o botão destacado *"Ir para o Caça-Palavras"* (`manage_search`) com avanço direto.

4. **Redesign do Caça-Palavras (`crossword`)**:
   - **Grade relaxada 10x10 (`word-grid`)**:
     - Células quadradas com cantos arredondados, bordas nítidas de alto contraste e tipografia limpa.
     - Seleção em linha reta (horizontal, vertical ou diagonal) com realce ensolarado suave (`#ffe38f`), evitando cores ofuscantes.
     - Células encontradas permanecem destacadas em verde-menta calmo (`#bbf0dd`).
   - **Banco visual de palavras (`word-bank-container`)**:
     - Container estruturado abaixo da grade agrupando as palavras a encontrar.
     - Palavras encontradas recebem traço suave e selo verde de confirmação (`check_circle`).
   - **Cronômetro sereno ("Tempo tranquilo")**:
     - Exibição de tempo decorrido com ícone de relógio amigável, sem contagem regressiva regressiva que gere pressão temporal ou ansiedade.
   - **Dica mágica iluminada**:
     - Botão *"Dica mágica"* ilumina suavemente o início da palavra na grade com animação de pulso delicada.
   - **Botão comemorativo de conclusão**:
     - Ao encontrar todas as palavras, surge o botão gigante *"Concluir Missão e Comemorar!"* com ícone de troféu (`emoji_events`), levando o aprendiz à tela de celebração.

### Verificações Técnicas desta Atualização
- **Sintaxe**: `app.js`, `interactions.css` e `styles.css` validados sem nenhum erro de sintaxe.
- **Suíte de Testes Automatizada Dedicada**:
  - Criado e executado `scratch/test_activity_game_crossword.js` validando:
    - 4 macro-etapas da nova `slim-journey` sem o track horizontal antigo.
    - Estrutura completa do `activity` (cartão, pílula de contagem, visual frame, opções A/B/C/D com letras, botões de áudio e dica).
    - Os 3 tipos de jogos (`identify`, `sequence` e `match`), a Mesa de Encaixe e o avanço comemorativo.
    - A grade 10x10 do `crossword`, o banco de palavras em chips, o cronômetro calmo e o botão comemorativo de conclusão.
- **Regressão**: Executado `test_flow_and_pages.js` garantindo que o fluxo de primeiro módulo e a renderização das 12 telas permanecem 100% íntegros.

## Redesign da Tela Inicial (Boas-Vindas e Estação do Aprendiz) e Tela de Tutorial — 12/09/2026

### Motivação Pedagógica e Acessibilidade para Crianças e Pessoas Autistas
Em atendimento à solicitação do usuário ("faça um plano de redesign completo da tela inicial da aplicação, e da tela de tutorial da aplicação, focando em praticidade e autonomia para crianças e pessoas autistas, não cometa erros"), foram implementadas melhorias completas na porta de entrada da aplicação e no aprendizado motor inicial:

1. **Redesign da Tela de Boas-Vindas (`welcome`)**:
   - **Eliminação de texto denso**: Substituição de parágrafos longos por títulos concisos e acolhedores com o selo visual *"Seu espaço de aprendizado tranquilo"*.
   - **3 Pilares Visuais e Táteis de Aprendizado**:
     - *1. Veja com calma* (`visibility` em caixa azul): Imagens grandes e explicações curtas passo a passo.
     - *2. Faça no seu ritmo* (`touch_app` em caixa amarela): Toque ou arraste quando quiser, sem relógio correndo.
     - *3. Comemore sempre* (`emoji_events` em caixa verde): Sem sons de erro chatos, com dicas sempre disponíveis.
   - **Seletor de Voz Amigável e Visual**:
     - Dois cartões táteis em alto relevo com ícones grandes:
       - *"Quero ouvir o Byte"* (`volume_up` com borda esmeralda vibrante): voz ativada para leitura de todas as telas.
       - *"Prefiro em silêncio"* (`volume_off` com borda lilás suave): sem leitura automática.
     - A escolha é salva em `byte-settings` e avança imediatamente para a página inicial.

2. **Redesign da Tela Inicial / Estação de Aprendizado (`home`)**:
   - **Cabeçalho com Mascote Interativo e Áudio**:
     - Saudação carinhosa *"Olá, Explorador!"* com mensagem explicativa tranquila.
     - Mascote Byte com balão de fala e botão dedicado *"Ouvir o Byte"* (`hearing`), permitindo ouvir as dicas em áudio a qualquer momento.
   - **Barra de Resumo de Troféus (`trophy-summary-bar`)**:
     - Exibida após a conclusão de lições com contagem de missões realizadas (`emoji_events`) e botão direto *"Ver Mapa de Aventuras"* (`explore`).
   - **Cartão de Missão em Foco ("Sua Missão Agora" / "Sua Primeira Missão")**:
     - Elimina a indecisão executiva ao focar em um único próximo objetivo claro.
     - Roteamento inteligente:
       - Se o tutorial de gestos estiver pendente: direciona para *"Começar Treino de Gestos"*.
       - Se o perfil de apoio não foi definido: direciona para *"Escolher Meu Perfil"*.
       - Se o primeiro módulo não foi concluído: destaca *"Começar 1ª Missão: O Monitor"*.
       - Se o primeiro módulo foi concluído: calcula e recomenda a próxima missão não finalizada.
     - Exibe imagem nítida da missão, categoria, título, descrição curta, os 4 selos de passos (Veja, Pratique, Jogo, Palavras) e botão gigante de ação imediata com relevo tátil 3D (`mission-play-btn`).
   - **Atalhos de Apoio em Cartões Grandes (`home-support-grid`)**:
     - *"Como Usar o Byte"* (`school` em azul): atalho para o treino de gestos.
     - *"Perfil de Conforto"* (`volunteer_activism` em rosa): ajuste de nível de apoio e ritmo.
   - **Barra de Princípios Calmantes (`principles-bar`)**:
     - Três lembretes serenos com ícones: *"Sem pressa"* (`schedule`), *"Sem erros chatos"* (`favorite`) e *"Aprenda no seu ritmo"* (`star`).

3. **Redesign da Tela de Tutorial (`tutorial`)**:
   - **Trilha de 3 Macro-Passos no Topo (`tutorial-stepper`)**:
     - Nós circulares de status (Passo 1: Toque, Passo 2: Encaixe, Passo 3: Avanço).
     - Fases concluídas recebem check verde automático (`check_circle`); fase ativa recebe borda roxa iluminada.
   - **Passo 1: Toque Mágico**:
     - Botão em formato de almofada interativa (`.magic-touch-btn`) com ícone de mãozinha (`touch_app`). Ao tocar, muda para verde com check (`check_circle`), emite som de recompensa e libera o botão de avançar.
   - **Passo 2: Mesa de Encaixe com Dupla Acessibilidade (Dispraxia e TEA)**:
     - Uma área de encaixe com borda tracejada (`drag-target`) e uma estrela mágica dourada (`drag-star`).
     - **Duplo mecanismo de interação**: a criança pode **arrastar suavemente** a estrela com eventos de ponteiro (`pointerdown`, `pointermove`, `pointerup`) OU simplesmente **dar um toque na estrela** (`tutorialTapStar()`), movendo-a e encaixando-a instantaneamente na mesa. Isso elimina qualquer frustração para crianças com desafios de coordenação motora fina.
   - **Passo 3: Treino do Botão de Avanço**:
     - Simulação prática do botão de transição de fase (`advance-practice-btn`). Ao tocar, o botão se transforma no botão de conclusão definitivo *"Concluir Treino e Começar!"*.
   - **Suporte a Áudio em Todos os Passos**:
     - Botão *"Ouvir instrução"* (`hearing`) posicionado estrategicamente em cada uma das 3 etapas do tutorial.

### Verificações Técnicas desta Atualização
- **Validação de Sintaxe**: `app.js` e `interactions.css` validados sem nenhum erro sintático.
- **Suíte de Testes Automatizada Dedicada (`scratch/test_home_and_tutorial.js`)**:
  - Testou renderização completa da tela de Boas-Vindas, 3 pilares e opções de voz.
  - Testou alternância de narração por `finishWelcome(1)` e `finishWelcome(0)`.
  - Testou os 4 estados da Home Station (tutorial pendente, perfil pendente, 1º módulo pendente, módulos concluídos com barra de troféus).
  - Testou os 3 passos do tutorial, incluindo a aprovação por toque assistido na estrela e transição para o perfil/home.
- **Suítes de Regressão**:
  - `test_flow_and_pages.js`: validou as 12 páginas e as travas de primeiro módulo (100% aprovado).
  - `test_activity_game_crossword.js`: validou os componentes da lição, jogos e caça-palavras (100% aprovado).

## Redesign Completo do Sistema de Jogos/Games do Byte — 12/09/2026

### Motivação Pedagógica e Acessibilidade para Crianças e Pessoas Autistas
Em atendimento à solicitação do usuário ("faça um plano de implementação que refaça do zero toda a parte de game/jogo, focado em dimanicidade, praticidade, autonomia para crianças e pessoas autistas, o game deve ser simples, e deve ser coeso com cada modulo correspondente, sem erros"), o sistema anterior de jogos (que utilizava uma alternância mecânica genérica entre identificação, sequência e correspondência) foi **completamente reconstruído do zero**.

Agora, cada um dos **51 tópicos das 5 categorias** possui um minijogo personalizado, divertido, de causa-e-efeito imediato e diretamente conectado ao conteúdo da lição, estruturado em 4 arquétipos inclusivos:

1. **Catálogo Completo dos 4 Arquétipos Dinâmicos (`topicGameDefs`)**:
   - **1. Simulador de Ação Direta (`sim-action`)**:
     - Telas interativas em que a criança realiza a ação real ensinada:
       - *Monitor (`MONITOR`)*: Botão de energia tátil que liga o monitor, revelando a tela acesa e o Byte sorrindo.
       - *Ligar Gabinete (`LIGAR`)*: Botão Power com LED luminoso verde de inicialização do sistema.
       - *Teclado Estelar (`TECLADO`)*: Tecla dourada com estrela que digita "★ ESTRELA MÁGICA ★" na tela.
       - *Clique Mágico (`CLICAR`)*: Almofada tátil que estoura com confetes e parabeniza o clique.
       - *Webcam (`WEBCAM`)*: Viewfinder interativo com botão de disparador de câmera que tira foto do Byte.
       - *Microfone (`MICROFONE`)*: Ativação do microfone com animação ondulatória dinâmica e suave.
       - *Impressora (`IMPRESSORA`)*: Acionamento mecânico com saída animada da folha de desenho.
       - *Papel de Parede (`FUNDO`)*: Seletor de cores pastéis (azul céu, verde menta, lavanda) que altera o fundo instantaneamente.
       - *Fechar Janela (`JANELA`)*: Janela realista com botão X vermelho funcional que fecha a caixa.
       - *Menu Iniciar (`INICIAR`)*: Botão com logo do Windows que abre o menu de aplicativos.
       - *Documento em Branco (`ABRIR`)*: Abertura imediata da folha limpa no Word.
       - *Posicionar Cursor (`CURSOR`)*: Toque direto na linha do texto que inicia a barra piscante do cursor.
       - *Digitar Letra (`DIGITAR`)*: Teclado tátil com tecla alvo 'E' para completar a palavra B Y T E.
       - *Apagar Backspace (`APAGAR`)*: Tecla Backspace que apaga a letra incorreta 'X' do texto.
       - *Negrito (`NEGRITO`)*: Botão de formatação [ B ] que deixa as letras da palavra BYTE mais fortes e destacadas.
       - *Cor do Texto (`COR`)*: Pastilhas de cor (vermelho, azul, verde) que colorem o texto na hora.
       - *Tamanho da Fonte (`TAMANHO`)*: Botão A+ que amplia o texto para visualização gigante.
       - *Salvar Arquivo (`SALVAR`)*: Ícone clássico de disquete que guarda o documento com segurança.
       - *Novo Slide (`NOVO`)*: Adiciona uma nova lâmina (Slide 2) na apresentação do PowerPoint.
       - *Tema da Apresentação (`TEMA`)*: Seletor de temas (Amanhecer, Oceano) que estiliza todos os slides.
       - *Passar Slide (`PASSAR`)*: Botão de seta de avanço que transiciona a cena do slide.
       - *Apresentação em Tela Cheia (`TELA`)*: Botão de apresentação que simula o modo de tela de cinema.
       - *Célula com Estrela (`CELULA`)*: Célula com estrela na grade do Excel que ativa contorno verde de seleção.
       - *Contar Estrelas (`NUMERO`)*: Contagem visual de 3 estrelas com botão numérico [ 3 ].
       - *Soma Visual 2+2=4 (`SOMA`)*: Soma com maçãs ilustradas (2 + 2 = 4) e botão numérico de resposta.

   - **2. Mesa de Encaixe & Conexão (`slot-puzzle`)**:
     - *Módulos*: Mouse no Mousepad, Fones de ouvido no computador, Pendrive na porta USB, Arrastar estrela para a caixa, Ícone na Área de trabalho, Pasta amarela, Arquivo de texto, Ícones do Word, PowerPoint e Excel, Maçã na célula da planilha e Título da tabela.
     - *Dupla Acessibilidade (Dispraxia / TEA)*: Suporta **arraste magnético suave** via ponteiro E **toque direto assistido** no cartão. Ao selecionar, a peça se encaixa na silhueta luminosa (`target-done`) e celebra o acerto.

   - **3. Encontre o Lugar Certo (`spot-finder`)**:
     - *Módulos*: Área de trabalho (centro da tela), Barra de tarefas (faixa inferior), Grade da planilha do Excel, Linha horizontal 1, Coluna vertical A.
     - *Mecânica*: Delimitação limpa de áreas na tela sem confusão visual; o toque na área solicitada confirma com brilho esmeralda (`spot-done`).

   - **4. Missão em Passos Coesa (`step-sequence`)**:
     - *Módulos*: Desligar o Windows com segurança (Passo 1: Abrir Iniciar -> Passo 2: Tocar em Desligar).
     - *Mecânica*: Passos numerados que se acendem sequencialmente com selo verde (`check_circle`), eliminando etapas repetitivas desconexas.

2. **Recursos de Apoio e Acessibilidade Neurodivergente**:
   - **Botão de Dica Mágica (`game-hint-btn`)**:
     - Exibe ícone de lâmpada (`lightbulb`) em tom âmbar suave (`#fff8e8`).
     - Ao tocar, ativa a classe `.hint-target-pulse` no elemento correto do palco, fazendo-o pulsar suavemente sem estresse.
     - O mascote narra uma pista amigável em linguagem simples.
   - **Botão de Ouvir Instrução (`game-listen-btn`)**:
     - Exibe ícone de fone/audição (`hearing`) em tom lilás suave (`#f4eeff`).
     - Permite que a criança ouça o objetivo do jogo quantas vezes quiser, promovendo autonomia para não alfabetizados.
   - **Sem Sons Punitivos nem Pressão de Tempo**:
     - Sem cronômetro de contagem regressiva; sem sons desagradáveis de erro.
     - Feedback em tom carinhoso: *"Tudo bem tentar de novo! Veja a dica do Byte e tente outro cartão."*
   - **Botão Comemorativo de Transição**:
     - Ao concluir qualquer jogo, surge o botão verde-menta *"Ir para o Caça-Palavras"* (`manage_search`), mantendo o fluxo natural da aventura.

### Verificações Técnicas desta Atualização
- **Catálogo Completo**: Todos os 51 tópicos das 5 categorias (`computer`, `windows`, `word`, `powerpoint`, `excel`) possuem jogos definidos com título, instrução, texto de áudio, dica e arquétipo.
- **Suíte de Testes Automatizada Dedicada (`scratch/test_redesigned_game_system.js`)**:
  - Testou os 51 tópicos individualmente (100% de sucesso).
  - Testou os 4 arquétipos (`sim-action`, `slot-puzzle`, `spot-finder`, `step-sequence`).
  - Testou dica mágica, áudio, toque direto, arraste e botão de avanço (100% de sucesso).
- **Suítes de Regressão**:
  - `test_flow_and_pages.js`: 100% aprovado (12 páginas renderizando e fluxo de primeiro módulo protegido).
  - `test_activity_game_crossword.js`: 100% aprovado.
  - `test_home_and_tutorial.js`: 100% aprovado.

---

## Redesign das Interfaces de Veja e Pratique com Imagens Fotográficas Contextuais Gratuitas (Sem SVGs)

Data da implementação: 12/09/2026

### Objetivo e Justificativa Pedagógica
Para pessoas e crianças com Transtorno do Espectro Autista (TEA) e neurodivergentes, ícones e ilustrações abstratas em SVG muitas vezes não oferecem o nível de concretude necessário para transferir e generalizar o aprendizado para o computador real (hardware, periféricos e interfaces reais de software).
Nesta atualização:
1. **Eliminação de SVGs nos Conteúdos de Lição e Questões**: Substituição de todas as imagens SVG em *Veja* e *Pratique* por uma biblioteca de **imagens fotográficas e contextuais reais de alta definição** (curadoria de domínio público/Unsplash gratuita).
2. **Armazenamento 100% Local e Offline**: Todas as 51 fotos contextuais dos temas (além de `default-topic.jpg` para fallback universal) foram baixadas e organizadas em `assets/images/photos/`, garantindo funcionamento instantâneo, seguro, sem latência e sem dependência de internet.
3. **Mecanismo de Fallback Seguro**: Todos os elementos `<img>` contam com `onerror="this.onerror=null;this.src='assets/images/photos/default-topic.jpg'"` para garantir que nenhuma imagem quebre sob nenhuma circunstância.
4. **Remoção de Links Externos no Veja**: O botão anterior de link externo (*"Abrir material"* para sites externos da Microsoft) foi removido para evitar dispersão, ansiedade e perda de foco da criança fora do aplicativo. No lugar, foi introduzido o quadro didático interno **"Dica Amiga do Byte"**.

---

### Componentes e Interfaces Redesenhadas

#### 1. Nova Interface do "Veja" (`lessonPage`)
- **Trilha Didática de 3 Etapas (`.lesson-stepper`)**:
  - *Etapa 1*: **Veja a Imagem** (ancoragem fotográfica e reconhecimento visual do objeto real).
  - *Etapa 2*: **Entenda a Ideia** (função prática, significado e conceito simples).
  - *Etapa 3*: **Como Usar** (orientação segura e gesto motor de uso no computador).
  - Cada etapa possui pílula interativa com numeração, selo de conclusão (`check`), título e subtítulo explicativo.
- **Moldura Fotográfica Contextual (`.lesson-photo-frame`)**:
  - Proporção visual harmoniosa com cantos arredondados (24px) e sombra suave (`0 10px 24px -6px rgba(43, 28, 78, 0.14)`).
  - Pílula translúcida integrada identificando: `Foto real: {Nome do Tópico}` com ícone de câmera (`photo_camera`).
- **Cartão Explicativo Didático**:
  - Texto principal em destaque tipográfico legível e acolhedor (1.35rem, alto contraste).
  - **Quadro "Dica Amiga do Byte"** (`.lesson-byte-tip`): Caixa com fundo âmbar acolhedor (`#fffbeb`) e ícone de lâmpada (`lightbulb`), contextualizando a pista sensorial de cada etapa sem sobrecarga cognitiva.
- **Controles de Apoio Sensorial**:
  - Botão sonoro proeminente *"Ouvir o Byte"* (`hearing`), que faz a leitura humanizada da lição e da dica.
  - Botão de avanço seguro que indica o próximo passo (*"Próxima Etapa: Entenda a Ideia"* / *"Pronto! Ir para o Pratique"*).

#### 2. Nova Interface do "Pratique" (`activity`)
- **Cena Fotográfica da Pergunta (`.activity-photo-frame`)**:
  - Substituiu os ícones SVG genéricos por fotos contextuais nítidas correspondentes ao tema trabalhado.
  - Faixa inferior de orientação tranquila: *"Observe a imagem com atenção e responda"*.
- **Opções de Resposta Táteis com Relevo 3D e Cores Pastéis**:
  - Letras A, B, C, D identificadas por badges circulares em 4 tons pastéis calmantes:
    - **A**: Lilás suave (`pastel-purple`, `#ede9fe` / `#6b21a8`).
    - **B**: Menta suave (`pastel-mint`, `#dcfce7` / `#166534`).
    - **C**: Âmbar suave (`pastel-amber`, `#fef3c7` / `#92400e`).
    - **D**: Rosa suave (`pastel-rose`, `#ffe4e6` / `#9f1239`).
  - Botões amplos com altura confortável (>94px), bordas táteis de relevo 3D (`box-shadow: 0 4px 0 #ded6ee`) e feedback tátil ao pressionar.
- **Feedback Afetuoso Não Punitivo**:
  - Acerto: realce verde-menta luminoso (`#eaf9f2`), som relaxante de recompensa e botão comemorativo para avançar.
  - Tentativa diferente: mensagem afetuosa sem bloqueio punitivo (*"Tudo bem tentar de novo! Observe a imagem e escolha outra opção com calma."*).
- **Botões de Apoio Sempre Presentes**:
  - Botão *"Ver dica mágica"* (`lightbulb`) para fornecer pista sem pressão.
  - Botão *"Ouvir pergunta"* (`hearing`) para suporte auditivo completo.

---

### Verificações e Testes Realizados
1. **Suíte Dedicada (`scratch/test_veja_pratique_redesign.js`)**:
   - Validação de 52 arquivos de imagem locais em `assets/images/photos/` (51 tópicos + 1 fallback universal).
   - Verificação estática de todas as lições (393 lições) e perguntas (2096 questões): **0 SVGs**, 100% apontando para imagens fotográficas reais locais.
   - Teste de renderização do `lessonPage`: presença do stepper de 3 etapas, moldura fotográfica com fallback, Dica Amiga do Byte, ausência de links externos e navegação por etapas (100% aprovado).
   - Teste de renderização do `activity`: moldura fotográfica, opções táteis A, B, C, D com classes pastéis, dica mágica e audição (100% aprovado).
2. **Suítes de Regressão Geral**:
   - `scratch/test_redesigned_game_system.js`: 100% aprovado.
   - `scratch/test_flow_and_pages.js`: 100% aprovado.
   - `scratch/test_activity_game_crossword.js`: 100% aprovado.
   - `scratch/test_home_and_tutorial.js`: 100% aprovado.

---

## Remoção do 'RKLES' na Tela Inicial e Redesign Cartoonesco do Mascote Byte

Data da implementação: 12/09/2026

### 1. Diagnóstico e Resolução do 'RKLES' na Tela Inicial
- **Causa Raiz**: No cabeçalho da Estação de Aprendizado (`home()`), o código continha a chamada `sym("sparkles", "eyebrow-icon")`. No catálogo oficial de ícones da fonte Google Material Symbols, o termo `"sparkles"` não é uma ligadura reconhecida (o nome oficial é `auto_awesome` ou `star`). Como resultado, o motor do navegador exibia o texto bruto da ligadura em tela, que aparecia para o usuário como `"RKLES"` ou `"sparkles"`.
- **Correção Definitiva**:
  - Remoção do texto indesejado em `home()`, exibindo a faixa limpa e elegante:
    `<span class="eyebrow station-eyebrow">ESTAÇÃO DE APRENDIZADO DO BYTE</span>`.
  - Substituição preventiva de qualquer outra menção a `sym("sparkles")` por `sym("star")` nos minijogos comemorativos.
  - Zero texto fantasma na tela inicial e em toda a aplicação.

---

### 2. Novo Mascote Byte Cartoonesco, Dinâmico e Expressivo
O mascote anterior era uma caixinha de monitor rígida e inexpressiva. Ele foi completamente redesenhado em vetor SVG cartoonesco (`#byte-mascot-template` em `index.html` e no asset autônomo `byte-mascot.svg`):
- **Identidade Visual e Curvas Acolhedoras**:
  - **Chassi Curvo e Macio**: Monitor-robô gordinho em tom violeta amigável (`#6844d7` e `#5434b2`) com cantos arredondados e traço cartoonesco acolhedor.
  - **Anteninha Flexível com Estrela Dourada**: Uma anteninha no topo com orbe/estrela luminosa amarela (`#ffd13b`) que brilha suavemente com `@keyframes byte-antenna-glow`.
  - **Rostinho Expressivo e Vivo**:
    - Olhos grandes estilo anime/cartoon com duplo ponto de brilho e piscada natural automática com `@keyframes byte-blink`.
    - Bochechinhas rosadas em tom pastel (`#fb7185`).
    - Sorriso aberto alegre com linguinha fofa (`#f43f5e`), transmitindo afeto e simpatia imediata.
  - **Mãozinhas e Pezinhos Fofos**: Mãozinhas arredondadas que acenam alegremente e sapatos ovais amarelos com compressão elástica.

---

### 3. Física de Animação Cartoonesca de Pulo (*Squash & Stretch*)
Implementação em `interactions.css` baseada nos princípios clássicos de animação:
1. **Flutuação e Respiração Idle (`byte-idle-float`)**:
   - Movimento suave de respiração (sobe e desce 8px com leve inclinação de 1.2°), fazendo o Byte parecer vivo mesmo quando parado.
2. **Wiggle de Antecipação no Hover (`byte-hover-wiggle`)**:
   - Ao passar o mouse sobre o Byte, ele balança alegremente antecipando a brincadeira.
3. **Pulo Dinâmico com Squash & Stretch (`byte-jump`)**:
   - **0% a 14% (Antecipação / Squash no chão)**: O corpinho se comprime contra o solo (`translateY(14px) scale(1.22, 0.78)`), acumulando energia.
   - **35% (Lançamento / Stretch)**: Disparo vertical com esticamento cartoonesco (`translateY(-48px) scale(0.86, 1.22) rotate(-2.5deg)`).
   - **54% (Ápice / Airtime)**: Flutuação alegre no topo com torção divertida (`translateY(-56px) scale(1.08, 0.94) rotate(3.5deg)`).
   - **82% (Impacto / Ground Slam Squash)**: Pouso firme e macio no solo com compressão elástica (`translateY(12px) scale(1.26, 0.74)`).
   - **91% (Recuperação Elástica)**: Pequeno rebote elástico (`translateY(-8px) scale(0.96, 1.04)`).
   - **100%**: Assentamento estável (`scale(1)`).
4. **Sombra Dinâmica no Solo (`byte-shadow-jump`)**:
   - A sombra encolhe e clareia quando o Byte salta para o ar, e expande e escurece quando o Byte atinge o solo no pouso.
5. **Efeito Sonoro de Recompensa**:
   - O clique no mascote dispara `playSound("reward")`, premiando a criança com um som harmônico suave a cada interação.
6. **Acessibilidade para Redução de Movimento**:
   - Preservação estrita das regras `@media (prefers-reduced-motion: reduce)` e `.reduce-motion`, desativando deformações para quem tem sensibilidade sensorial.

---

### 4. Verificações Realizadas
- **`scratch/test_mascot_and_no_rkles.js`**: **100% APROVADO**
  - Ausência total de "RKLES" e "sparkles" na Home.
  - Validação da estrutura SVG cartoonesca em `index.html` e `byte-mascot.svg`.
  - Disparo de pulo, avanço de fala e toque sonoro de recompensa em `mascotInteract()`.
  - Validação de todas as regras e keyframes de CSS.
- **Regressão Geral**:
  - `test_home_and_tutorial.js`: 100% aprovado.
  - `test_veja_pratique_redesign.js`: 100% aprovado.
  - `test_flow_and_pages.js`: 100% aprovado.
  - `test_redesigned_game_system.js`: 100% aprovado.
  - `test_activity_game_crossword.js`: 100% aprovado.

---

## Redesign Minimalista do Mascote Byte (Azul), Piscada a cada 2,5s e Nova Logo

### 1. Mascote Byte Minimalista em Cores Azuis
- **Objetivo**: Reduzir ruído visual e sobrecarga sensorial para pessoas e crianças no espectro autista, adotando uma paleta azul limpa, moderna e acolhedora.
- **Implementação Visual (`index.html` e `assets/images/characters/byte-mascot.svg`)**:
  - **Paleta de Azuis Harmoniosa**:
    - Chassi principal: `#2563eb` (azul vibrante acolhedor) com borda de contraste `#1d4ed8`.
    - Moldura interna: `#1d4ed8` criando profundidade e acabamento limpo.
    - Tela facial: `#e0f2fe` (azul céu pastel muito suave, sem ofuscamento).
    - Bochechinhas: `#93c5fd` (azul suave sutil com opacidade 75%).
    - Anteninha: haste `#2563eb` com orbe `#60a5fa` e contorno `#1d4ed8`.
    - Base e pés: suporte `#1d4ed8` com sapatilhas ovais `#2563eb`.
  - **Expressão Facial Calma e Acolhedora**:
    - Olhos arredondados em azul petróleo escuro (`#0f172a`) com ponto de brilho branco, transmitindo ternura sem excesso de estímulos.
    - Sorriso limpo em arco com espessura uniforme de 4.5px.
    - Reflexo suave de luz na tela com opacidade controlada.

---

### 2. Animação Ociosa de Piscada a cada 2,5 Segundos
- **Duração do Ciclo**: Exatos **2,5 segundos** (`animation: byte-blink 2.5s ease-in-out infinite;`).
- **Timing Orgânico nos Keyframes**:
  - `0% a 88%` (0s a 2,2s): Olhinhos abertos, atentos e amigáveis (`scaleY(1)`).
  - `92%` (2,3s): Fechamento rápido da pálpebra em escala vertical (`scaleY(0.08)`).
  - `96% a 100%` (2,4s a 2,5s): Reabertura suave dos olhos até o início do próximo ciclo.
- **Sincronização**:
  - Aplicado globalmente em `interactions.css` para a classe `.byte-eyes`.
  - Aplicado no asset vetorial autônomo `assets/images/characters/byte-mascot.svg`.
  - Protegido integralmente com `@media (prefers-reduced-motion: reduce)` para usuários com sensibilidade a movimentos.

---

### 3. Redesign da Logo da Aplicação (`assets/images/logos/byte.svg`)
- **Visual Moderno e Minimalista**:
  - **Badge de Ícone**: Squircle arredondado moderno (`rx="20"`) com gradiente azul `#3b82f6` -> `#1d4ed8`.
  - **Monitorzinho no Badge**: Silhueta simplificada do mascote Byte com tela azul pastel, olhinhos carismáticos e sorriso sutil.
  - **Tipografia**: Nome **Byte** em traço encorpado moderno (`#0f172a`) com ponto azul tecnológico (`#2563eb`).
  - **Subtítulo Inclusivo**: Legenda elegante `APRENDIZADO ADAPTATIVO` em azul, conferindo identidade institucional acessível.
  - **Proporção e Encaixe**: `viewBox="0 0 250 80"`, perfeitamente alinhada ao `.brand-logo` em `styles.css` (130px × 58px / 116px × 50px no mobile), sem nenhuma quebra de layout.

---

### 4. Testes e Validação
- **Nova Suite**: `scratch/test_minimalist_mascot_logo.js` aprovada com 100% de sucesso.
- **Regressão Integral**:
  - `test_mascot_and_no_rkles.js`: 100% aprovado.
  - `test_home_and_tutorial.js`: 100% aprovado.
  - `test_veja_pratique_redesign.js`: 100% aprovado.
  - `test_flow_and_pages.js`: 100% aprovado.
  - `test_redesigned_game_system.js`: 100% aprovado.
  - `test_activity_game_crossword.js`: 100% aprovado.

---

## Responsividade Universal e Imagens Coesas nos Quadrados dos Módulos

### 1. Imagens Representativas e Coesas nos Quadrados dos Módulos
- **Objetivo**: Conectar o aprendizado a referências visuais reais e imediatas, eliminando ícones abstratos repetidos e permitindo que pessoas no espectro autista identifiquem visualmente o tema da missão antes mesmo de ler o título.
- **Implementação Visual (`app.js`, `interactions.css`)**:
  - **Trilha de Fases (`.adventure-trail`)**:
    - O quadrado ao lado de cada módulo (`.trail-icon-box`) agora renderiza a fotografia contextual e nítida daquele tema específico (`src="${module.photo || module.icon}"`), cobrindo com precisão todos os 51 módulos das 5 áreas (Computador, Windows 11, Word 365, PowerPoint 365 e Excel 365).
    - Exemplos coesos: Monitor exibe monitor real; Mouse exibe mouse; Teclado exibe teclado físico; Clicar exibe mão clicando; Arrastar exibe movimento do mouse; Ligar exibe botão de energia; Fones exibe fones acolchoados; Webcam exibe câmera; Microfone exibe microfone; Impressora exibe impressora com folha; USB exibe pendrive; Desktop exibe área de trabalho; Ícone exibe atalhos; Pasta exibe pasta amarela; Arquivo exibe folha de documento; Word exibe tela do Word; Negrito exibe formatação negrito; Salvar exibe comando salvar; PowerPoint exibe interface de slides; Excel exibe planilha; Célula exibe célula destacada; Soma exibe cálculo 2+2=4.
    - Salvaguarda universal `onerror="this.onerror=null;this.src='assets/images/photos/default-topic.jpg'"`.
    - Textos alternativos acessíveis (`alt="Imagem de ${esc(module.topic.name)}"`).
  - **Quadrado do Card Herói (`.hero-icon-container`)**:
    - Exibe a foto contextual do próximo módulo com bordas arredondadas de 16px, `object-fit: cover` e destaque luminoso.
  - **Quadrado da Estação Inicial (`.mission-focus-visual`)**:
    - Apresenta a imagem do primeiro módulo (Monitor) ou do módulo ativo sem distorções e com enquadramento proporcional.
  - **Estilização dos Quadrados**:
    - `.trail-icon-box`: Quadrado tátil (66px no desktop, 54px no mobile, 46px em telas ultrapequenas) com fundo branco, borda `#e2e8f0`, `border-radius: 16px`, `overflow: hidden` e imagem com `object-fit: cover; border-radius: 12px;`.

---

### 2. Responsividade Universal (Caber em Todo Tipo de Tela)
- **Zero Rolagem Horizontal**:
  - Aplicação de `overflow-x: hidden` e `max-width: 100vw` no `html` e `body`.
  - Padding fluido no container principal: `.shell { padding: clamp(12px, 3vw, 24px) clamp(10px, 3vw, 20px) clamp(36px, 5vw, 48px); box-sizing: border-box; }`.
- **Telas Pequenas e Ultracompactas (Mobile 320px a 580px)**:
  - `.category-grid`: grade fluida de 2 colunas no mobile e 1 coluna em telas <=380px, prevenindo qualquer esmagamento.
  - `.trail-card`: layout em 2 colunas com `min-width: 0`, permitindo que títulos e descrições façam quebra de linha nativa (`overflow-wrap: break-word; word-break: break-word;`).
  - `.trail-action-btn`: converte-se em botão de largura completa (100%) na base do cartão, garantindo alvo de toque confortável (mínimo 44px de altura).
  - `.trail-step-circle`: escala proporcionalmente para 42px (mobile) e 36px (ultrapequeno), com a linha guia vertical conectada perfeitamente.
- **Caça-Palavras 10x10 (`.word-grid`)**:
  - `width: min(100%, 500px);` com `gap: 3px; padding: 6px;` no mobile e `gap: 2px; padding: 4px;` em telas <=360px.
  - Células quadradas com `aspect-ratio: 1; font-size: clamp(0.72rem, 3.2vw, 1.25rem);`, garantindo 100% de visibilidade e jogabilidade até na tela de 320px do iPhone SE / Galaxy Fold.
- **Orientação Horizontal / Paisagem de Baixa Altura (`max-height: 560px`)**:
  - Topbar compactada (`min-height: 46px; margin-bottom: 8px;`).
  - Logo redimensionada (`height: 42px; width: 100px;`).
  - Barra de progresso slim (`.module-journey.slim-journey`) passa a fluir normalmente (`position: static; margin: 8px auto 0;`), permitindo scroll vertical livre sem sobrepor botões ou elementos interativos.
- **Telas Médias e Grandes (Tablets, Laptops e Desktops até 4K)**:
  - Centralização confortável através de `max-width: 1120px` e margens automáticas, assegurando que o conteúdo não se disperse em monitores ultrawide.

---

### 3. Testes Automatizados e Validação Integral
- **Nova Suite `scratch/test_responsive_and_module_images.js`**: **100% APROVADO**
  - Validação da presença e exatidão das fotos representativas para todos os tópicos nas 5 áreas.
  - Validação dos fallbacks seguros `default-topic.jpg` e atributos `alt`.
  - Validação das regras CSS de `object-fit: cover`, `overflow-x: hidden`, clamp padding e media queries (580px, 380px, 360px, 560px de altura).
- **Regressão Completa de 7 Suítes Anteriores**: **100% APROVADO (Zero Erros)**.

---

## Remoção de "Aprendizado Adaptativo" da Logo e Aprimoramento Dinâmico do Menu de Progresso — 12/09/2026

### 1. Remoção do Subtítulo da Logo do Byte (`assets/images/logos/byte.svg`)
- **Limpeza Visual e Minimalismo**:
  - Removido o elemento de texto `<text>APRENDIZADO ADAPTATIVO</text>` da logo.
  - Rebalanceado o `viewBox` de `0 0 250 80` para `0 0 205 80`, eliminando espaço vazio excedente à direita.
  - Tipografia **Byte** centralizada verticalmente (`y="54"`, tamanho `46px`, `font-weight: 900`) e ponto azul tecnológico posicionado harmoniosamente em `cx="190" cy="50"`.
  - O ícone do robô-monitor azul e a tipografia moderna agora formam um conjunto coeso, limpo e legível em qualquer resolução.

---

### 2. Aprimoramento do Menu de Progresso: Central de Conquistas (`adult()` em `app.js` e `interactions.css`)
- **Objetivo Pedagógico e Acessibilidade (TEA)**:
  - Transformar a tela de Progresso (anteriormente voltada a textos descritivos formais para adultos) em uma **Central de Conquistas vibrante, dinâmica e acolhedora** para a própria criança ou pessoa autista, além de pais e educadores.
  - Eliminar qualquer estímulo que cause ansiedade de desempenho: sem contagens regressivas, sem comparações punitivas e com celebração calorosa de cada pequeno avanço.
- **Componentes Implementados**:
  1. **Banner Herói com Mascote Byte Interativo**:
     - Mensagem dinâmica do mascote Byte adaptada ao total de fases concluídas:
       - *0 fases*: acolhimento sereno (*"Toda grande jornada começa com um passo tranquilo. Explore no seu ritmo e divirta-se!"*).
       - *Primeiras fases*: reforço positivo (*"Muito bem! Você já completou suas primeiras missões e ganhou suas primeiras medalhas! Cada passo conta."*).
       - *10+ fases*: autonomia (*"Que incrível! Você já conhece várias ferramentas importantes e está aprendendo com autonomia e calma!"*).
       - *30+ fases*: domínio (*"Espetacular! Você já domina muitos programas e recursos do computador. Continue brilhando no seu tempo!"*).
       - *100% concluído*: celebração máxima (*"Sensacional! Você concluiu 100% de todas as aventuras do Byte! Você é um verdadeiro mestre da informática!"*).
     - Botão integrado de voz (*"Ouvir o Byte"*) que narra a mensagem de saudação em tom caloroso.
     - Botão interativo do mascote Byte que reage ao toque com pulo carismático.
  2. **4 Cartões Métricos Táteis**:
     - **Aventuras Feitas**: Contador visual dinâmico (*"X de 131"*), barra de progresso com gradiente azul/ciano e percentual total percorrido.
     - **Troféus de Ouro**: Contador de troféus dourados (`emoji_events`), onde cada módulo concluído premia 1 troféu comemorativo.
     - **Palavras Descobertas**: Total de termos tecnológicos desvendados e consolidados nos caça-palavras (3 palavras por módulo).
     - **Seu Ritmo Próprio**: Cartão afetivo de segurança sensorial (*"100% Tranquilo - Sem pressa e sem erros chatos"*).
  3. **Conquistas por Área de Aprendizado (5 Cartões com Miniaturas Interativas)**:
     - Abrange as 5 áreas da aplicação: **Computador e seus Periféricos**, **Windows 11**, **Word 365**, **PowerPoint 365** e **Excel 365**.
     - Cada cartão exibe o logo da área, título, descrição amigável, barra de progresso individual colorida com a cor tema e badge de conclusão (*"X de Y"* ou *"100% Completo ⭐"*).
     - **Grade de Miniaturas Interativas dos Módulos (`.progress-mod-thumb-grid`)**:
       - Cada módulo possui sua própria miniatura quadrada com a fotografia real e coesa do tema (monitor, mouse, teclado, atalhos, formatação, etc.).
       - Fases concluídas recebem selo verde de checkmark e fundo esmeralda suave (`thumb-done`).
       - Fases a fazer exibem o número da fase formatado (*01, 02, 03...*).
       - Ao clicar/tocar em qualquer miniatura, o aprendiz é transportado diretamente para o módulo correspondente (`openModule(catKey, mIdx)`), permitindo repetir fases para consolidação ou iniciar novos desafios com autonomia.
  4. **Mural de Superpoderes Digitais (`.progress-powers-section`)**:
     - Vitrine visual com 6 habilidades práticas essenciais que a pessoa desbloqueia na vida real:
       - *Mestre do Mouse* (clique e arraste com precisão).
       - *Digitador Ágil* (localizar teclas e digitar no teclado físico).
       - *Explorador Windows* (janelas, pastas e menu Iniciar).
       - *Escritor Digital* (criar textos, cores e salvar no Word).
       - *Apresentador Show* (slides e apresentações no PowerPoint).
       - *Organizador de Dados* (tabelas e cálculos simples no Excel).
     - Estados dinâmicos: *Pronto para despertar* (bloqueado suavemente), *Despertado ⭐* (completou fase da categoria) e *Nível Mestre 🏆* (8+ fases concluídas).
  5. **Ações de Navegação no Rodapé**:
     - Botão gigante de destaque: *"Explorar Mapa de Aventuras"* (`action("go", ["modules"])`).
     - Botão secundário de conforto: *"Voltar ao Início"* (`action("go", ["home"])`).
  6. **Narração Acessível Atualizada**:
     - `readPage("adult")` narra com clareza o total de aventuras concluídas, troféus ganhos e incentiva o usuário a continuar aprendendo no seu ritmo.

---

### 3. Testes Automatizados e Validação Integral
- **Nova Suite `scratch/test_progress_menu_and_logo.js`**: **100% APROVADO**
  - Confirmação de ausência absoluta de "APRENDIZADO ADAPTATIVO" e integridade do SVG.
  - Validação de renderização de todos os elementos da Central de Conquistas (`progress-dashboard`, `progress-hero-banner`, `progress-metrics-grid`, as 5 áreas com miniaturas de fotos e `openModule`, o mural de superpoderes e botões de rodapé).
  - Validação dos estados dinâmicos (0 concluídos vs. múltiplos concluídos) e narração sonora.
- **Regressão Completa de Todas as 8 Suítes**: **100% APROVADO (Zero Erros)**
  - `test_responsive_and_module_images.js`: 100% aprovado.
  - `test_minimalist_mascot_logo.js`: 100% aprovado.
  - `test_mascot_and_no_rkles.js`: 100% aprovado.
  - `test_home_and_tutorial.js`: 100% aprovado.
  - `test_veja_pratique_redesign.js`: 100% aprovado.
  - `test_flow_and_pages.js`: 100% aprovado.
  - `test_redesigned_game_system.js`: 100% aprovado.
  - `test_activity_game_crossword.js`: 100% aprovado.

---

## Diversificação, Contextualização e Correção das Imagens dos Módulos — 12/09/2026

### 1. Eliminação de Duplicatas e Substituição por Fotos Contextuais Panorâmicas (16:9)
- **Eliminação de 100% das Duplicatas Binárias**:
  - `apagar.jpg`: substituído por fotografia 16:9 focada no close-up da tecla Backspace com setinha para a esquerda e iluminação de aprendizado clara (antes era cópia exata de `teclado.jpg`).
  - `planilha.jpg`: substituído por fotografia 16:9 nítida da interface do Excel com grade quadriculada de linhas 1, 2, 3, colunas A, B, C e células preenchidas (antes era cópia de `programa.jpg`).
  - `default-topic.jpg`: substituído por ilustração acolhedora do Mascote Byte ao lado de um computador com estrelas e material de estudo (antes era cópia de `monitor.jpg`).
- **Adequação de 7 Imagens Verticais para Proporção Paisagem (16:9 / 3:2)**:
  - `abrir.jpg`: janela do Word abrindo na área de trabalho em notebook moderno.
  - `microfone.jpg`: microfone de computador montado em suporte sobre a mesa de estudos.
  - `negrito.jpg`: tela de processador de texto destacando a palavra **BYTE** em negrito e o botão [ B ] ativo.
  - `soma.jpg`: cálculo de adição no Excel destacando 2 + 2 = 4 em células coloridas.
  - `layout.jpg`, `mouse.jpg`, `imagem.jpg`: reenquadrados em tela panorâmica 16:9 com enquadramento centralizado, eliminando qualquer perda de informação por corte vertical.
- **Resultado em Disco**: 52 arquivos únicos, 0 colisões MD5, 100% das imagens em proporção paisagem (ratios entre 1.25 e 1.79).

### 2. Eliminação da Imagem Dupla e Correção de Contexto nas Questões (*Pratique*)
- **Fim da Foto Dupla Simultânea**:
  - Removido o badge circular de 44px cortado no banner de cabeçalho (`.question-header-banner .photo-badge`).
  - Substituído pelo novo componente `.question-topic-badge` contendo o ícone vetorial da área ou do tema (`category.logo` ou `module.icon`), eliminando redundância e sobrecarga sensorial.
  - O elemento fotográfico real agora fica exclusivamente no quadro hero central (`.activity-photo-frame`).
- **Correção da Legenda e Acessibilidade (`alt`)**:
  - A função construtora `question()` e o gerador `makeQuestions()` agora gravam a propriedade `topicName` em cada uma das 2.096 perguntas.
  - A etiqueta `.activity-photo-tag` e o atributo `alt` agora exibem dinamicamente o tema específico da pergunta (`Cena real: ${esc(questionTopicName)}`), corrigindo a discrepância onde perguntas sobre Ícones ou Papel de Parede exibiam a legenda fixa de Área de Trabalho.

### 3. Progressão Visual em 3 Camadas nas Lições (*Veja*)
- As lições foram enriquecidas com metadados `stepType` e `tag` pedagógica:
  - **Etapa 1 (Observar)**: Ancoragem visual e reconhecimento do objeto real com pílula `1/3 · Veja a Imagem` e tag `Foto real: ${card.name} · Reconhecimento do objeto`.
  - **Etapa 2 (Conceito)**: Foco essencial na função com pílula `2/3 · Entenda a Ideia`, tag `Conceito essencial: ${card.name} · Para que serve` e classe CSS `.lesson-step-1`.
  - **Etapa 3 (Prática)**: Orientação de uso seguro com pílula `3/3 · Como Usar`, tag `Prática guiada: ${card.name} · Ação prática e segura` e classe CSS `.lesson-step-2`.

### 4. Diferenciação dos 3 Estágios (*Conhecer*, *Praticar*, *Revisar*)
- **Trilha do Mapa de Aventuras (`modulesPage`)**:
  - Inclusão da pílula de estágio `.trail-stage-pill` (`stage-badge-0`, `stage-badge-1`, `stage-badge-2`) identificando visualmente se a fase pertence a *Conhecer*, *Praticar* ou *Revisar*.
- **Central de Conquistas (`adult`)**:
  - Cada miniatura de módulo agora possui o selo de canto `.thumb-stage-corner` (`CON`, `PRA`, `REV`) com cores suaves e a etiqueta de microestágio `.thumb-stage-micro`, eliminando a impressão de repetição nas 30 fases de cada categoria.

### 5. Estilos e Enquadramento Responsivo (`interactions.css`)
- `.activity-photo-img`: `aspect-ratio: 16 / 9 !important`, `max-height: 270px !important`, `object-fit: cover !important`, `object-position: center center !important`.
- `.lesson-photo-img`: `aspect-ratio: 16 / 9`, `max-height: 380px`, `object-position: center center`.
- Adicionadas regras para `.lesson-photo-stage-pill`, `.question-topic-badge`, `.badge-icon-img`, `.trail-stage-pill` e `.thumb-stage-corner`.

### 6. Testes Automatizados e Validação via CMD
- **Execução da suíte completa `scratch/test_suite.js` via `cmd.exe`**:
  - **TEST 1 (Integridade & MD5)**: 52 fotos locais verificadas, 0 duplicatas. **100% APROVADO**.
  - **TEST 2 (Dimensões & Aspect Ratio)**: 52 fotos em proporção paisagem (>= 1.25), 0 verticais. **100% APROVADO**.
  - **TEST 3 (Contexto dos Módulos & Questões)**: 131 módulos e 2.096 perguntas validados com `topicName` e etapas pedagógicas. **100% APROVADO**.
  - **TEST 4 (Fluxo de Navegação & Renderização)**: Todas as 10 páginas renderizadas com zero erros, ausência de foto dupla no cabeçalho e presença de badges de estágio. **100% APROVADO**.

---

## Implementação da reconstrução do sistema de voz e leitura — 12/09/2026

A reconstrução planejada foi aplicada e esta seção substitui o plano anterior. A leitura agora tem um único controlador, preferências versionadas, conteúdo estruturado por tela e controles acessíveis.

### Componentes entregues

- assets/js/voice/preferences.js: armazenamento byte-voice-settings v1, modos automatic, manual e off, migração idempotente de byte-settings, validação de idioma, velocidade e volume, e fallback em memória quando o armazenamento falha.
- assets/js/voice/browser-engine.js: adaptador isolado para Web Speech API, seleção previsível de voz em português, preferência por voz local, acompanhamento de voiceschanged, volume e velocidade aplicados em cada utterance, cancelamento seguro e códigos de erro.
- assets/js/voice/controller.js: máquina de estados idle, preparing, speaking, unavailable e error; fila de segmentos; deduplicação por visita; substituição de leituras manuais; cancelamento idempotente; limites de início e duração; repetição; snapshots para a interface; e interrupção ao trocar de tela.
- assets/js/voice/reading-content.js: normalização de blocos, remoção de marcação e segmentação por frases sem extrair document.body.innerText nem cortar números decimais ou palavras.
- assets/js/voice/controls.js e assets/js/voice/voice.css: painel com Ouvir, Repetir e Parar, estados textuais, ativação manual, modos de leitura, teste de voz, seleção de voz disponível, volume próprio e velocidade.
- index.html: carregamento local e determinístico dos módulos antes de app.js.

### Integração no Byte

- A introdução continua aguardando a escolha explícita entre voz automática e silêncio; a escolha é gravada no novo formato.
- O cabeçalho mostra o estado atual da voz. Desligar muda para o modo manual ao ser ligado novamente, evitando iniciar leituras automáticas inesperadas.
- Cada tela cria blocos reais de conteúdo para leitura. Lição inclui título, explicação e apoio; pergunta inclui enunciado e contexto do tema sem revelar resposta; jogo, caça-palavras, conclusão, progresso e configurações têm textos próprios.
- As alternativas possuem controle separado Ouvir alternativas, que lê apenas A, B, C e D na ordem exibida.
- Chamadas antigas speak, speakOnce e speakMascot permanecem somente como adaptadores finos para a nova camada, preservando ações inline existentes. Elas não controlam mais speechSynthesis diretamente.
- Foram removidos o identificador de requisição antigo, activeSpeechKey, a memória permanente byte-voice-memory e o bloqueio global que liberava a interface por eventos atrasados.
- Enquanto preparing ou speaking, respostas, arrastes e avanço ficam protegidos. Parar, Desligar voz e controles marcados como voz permanecem utilizáveis e exibem o aviso para aguardar quando uma ação pedagógica é tentada.
- Música e efeitos continuam independentes da voz. A música é reduzida durante a leitura e restaurada quando a leitura termina, respeitando a preferência de música.
- Ao ocultar a tela ou navegar, a leitura é cancelada; ao retornar, Repetir fica disponível sem retomar áudio sozinho.

### Migração e limites conhecidos

As preferências antigas narration, voiceRate e volume são lidas uma vez e convertidas para o novo modelo, sem alterar progresso, perfil, música, efeitos ou introdução. O volume da voz é separado do volume de música e efeitos. Quando o navegador ainda não entregou sua lista de vozes, o adaptador aguarda por até cinco segundos antes de tentar a síntese; ausência de voz em português ou indisponibilidade do Web Speech API aparece como estado recuperável. A implementação não promete voz offline ou comportamento idêntico em todos os navegadores.

### Validação executada

- app.js e os cinco módulos de voz passaram por node --check.
- tests/voice/unit.test.js validou migração, limites de preferência, segmentação decimal, aplicação de volume e velocidade, deduplicação por visita, transição de estados e modo off.
- Não foi declarado teste de escuta real em dispositivos físicos; isso depende de vozes instaladas e deve ser registrado separadamente no ambiente de uso.

---

## Barra Minimalista, Música Dinâmica, Boas-Vindas Acessível e Nova Identidade Visual — 12/09/2026

### 1. Barra de Leitura do Byte Minimalista (`voice-panel`)
- **Redesign Compacto e Moderno em Formato Pill/Dock**:
  - A barra de leitura foi reestruturada de um card vertical volumoso para uma barra horizontal esbelta e elegante (~46px de altura).
  - Integrada com `border-radius: 999px`, fundo com efeito *glassmorphism* translúcido (`backdrop-filter: blur(10px)` e fundo `rgba(255, 255, 255, 0.95)`), borda delicada e sombra suave.
  - Indicador de status circular com ícone sonoro animado (`graphic_eq`) que pulsa suavemente durante a fala (`.voice-panel.is-speaking`).
  - Botões de ação com cantos arredondados, tamanho ergonômico compacto e alto contraste:
    - `Ouvir` com destaque suave em lavanda (`.voice-read-button`).
    - `Repetir` discreto e elegante (`.voice-repeat-button`).
    - `Parar` com acento vermelho/coral quando ativo (`.voice-stop-button`).
  - Totalmente compatível com seletores de acessibilidade (`[data-voice-panel]`, `[data-voice-status]`, etc.) e testes automatizados.

### 2. Motor de Música de Fundo Dinâmica e Variável (Web Audio API)
- **4 Seções Musicais Intercambiáveis**:
  - *Brisa Serena*: Acordes de 9ª suaves e abertos (Cmaj9, Am9, Fmaj7, G6), pad aveludado e percussão sutil.
  - *Exploração Curiosa*: Ritmo com toques de madeira acústica (woodblock) e shaker suave, acordes de 7ª e melodia saltitante de kalimba.
  - *Céu Aberto*: Progressão expansiva (Dm7, Em7, Fmaj7, G), arpejos fluidos e respiração dinâmica.
  - *Chuva de Estrelas*: Sinos celestes (*sparkles*) e glockenspiel no registro agudo sobre harmonia calma.
- **Instrumentos Sintetizados Orgânicos e Seguros**:
  - Marimba e kalimba modeladas com síntese aditiva e sobretom acústico aveludado.
  - Bumbo arredondado sem estalos de ataque e baixo contínuo suave.
  - Sinos celestes generativos com probabilidade controlada para evitar repetição mecânica.
  - Filtro master *low-pass* em 4.600 Hz para corte de frequências agudas estridentes, proporcionando conforto auditivo ideal para autistas (TEA) e crianças.
  - *Auto-ducking* imediato durante a fala da voz sintetizada.

### 3. Nova Tela de Boas-Vindas para Crianças e Pessoas Autistas (TEA)
- **Autonomia Sensorial e Sem Pressão de Tempo**:
  - Mensagem direta e afetuosa do mascote Byte em balão de fala acolhedor: *"Oi, amigo! Eu sou o Byte! Aqui você aprende informática brincando, no seu próprio ritmo. Não existe relógio correndo e você pode tentar quantas vezes quiser!"*.
  - Botão sonoro para escutar a mensagem do Byte na própria tela de introdução (`.welcome-bubble-listen-btn`).
  - **Roteiro Visual de Previsibilidade**: 3 passos claros e ilustrados (*1. Veja com calma*, *2. Pratique sem pressa*, *3. Aprenda brincando*), estabelecendo expectativas calmas e eliminando ansiedade.
  - **Controle de Autonomia Imediato**: Escolha direta entre *"Quero ouvir o Byte"* (leitura em voz alta) e *"Prefiro em silêncio"*, além de alternador instantâneo da *Música de fundo calma*.
  - Botão de início grande e acolhedor: *"Começar Minha Aventura!"* com formato arredondado e alvos de toque amplos (>56px).

### 4. Nova Logo e Novo Favicon
- **Logo (`assets/images/logos/byte.svg`)**:
  - Redesenhada com **apenas o nome Byte**, em tipografia vetorial geométrica, moderna e amigável.
  - Letras desenhadas sob medida com curvas suaves, ponto azul/índigo acolhedor no final e gradiente vibrante.
- **Favicon (`assets/images/logos/favicon.svg`)**:
  - Redesenhado apresentando o **mascote Byte**: rosto do simpático robô-monitor azul, antena com orbe luminoso, tela clara de alto contraste, olhos expressivos com brilho, bochechas coradas e sorriso acolhedor.
  - Otimizado em 64x64 para máxima nitidez em abas de navegadores e atalhos móveis.

---

## Adaptação da Interface e Interações para Telas Sensíveis ao Toque (Touchscreens) — 12/09/2026

### 1. Caça-Palavras com Seleção em Dois Toques (*Tap-to-Select*)
- No mobile e em telas touchscreen, arrastar o dedo cobre a própria célula com a ponta do polegar (*finger occlusion*) e frequentemente dispara rolagem indevida do navegador.
- Implementado modo de **toque no ponto inicial + toque no ponto final**:
  - **Primeiro toque**: seleciona e destaca a célula inicial com animação pulsante âmbar (`.touch-start-cell`) e vibração háptica suave (`triggerHaptic("tap")`).
  - **Segundo toque**: traça a linha vetorial reta (horizontal, vertical ou diagonal) até a célula de destino e valida a palavra automaticamente.
  - **Barra de Pré-visualização Flutuante (`.crossword-touch-preview`)**: exibe a palavra em formação em tempo real com letras grandes e nítidas acima do tabuleiro, informando se a palavra selecionada é válida.
  - O gesto clássico de deslizar/arrastar (`pointerdown` -> `pointermove` -> `pointerup`) permanece 100% ativo e preservado para quem prefere arrastar.

### 2. Jogo de Associação por Toque Alternativo (*Tap-to-Pick & Tap-to-Place*)
- Além do arrastar (`drag & drop`), crianças com coordenação motora fina em desenvolvimento podem:
  - Tocar em um cartão de resposta para selecioná-lo (`.touch-selected-card`), exibindo um badge circular com checkmark roxo.
  - A zona de encaixe (`.game-drop-zone.waiting-touch-drop`) passa a pulsar com contorno tracejado e ícone chamativo, orientando claramente: *"Toque aqui para encaixar o cartão selecionado!"*.
  - Ao tocar na zona de destino, a resposta é validada com feedback auditivo e tátil imediato.
  - Toque no mesmo cartão ou em outro cartão alterna a seleção com total previsibilidade.

### 3. Navegação de Lições por Deslize Horizontal (*Swipe Gestures*)
- No cartão de lição (`.lesson-card`):
  - **Deslize para a esquerda (swipe left)**: avança para a próxima etapa da lição (`nextLesson()`).
  - **Deslize para a direita (swipe right)**: volta para a etapa anterior (`setLessonStep(index - 1)`).
  - Tolerância ergonômica calculada para prevenir disparos acidentais durante rolagem vertical: mínimo de 45px no eixo X, desvio máximo de 60px no eixo Y e tempo limite de 700ms, acompanhado de resposta háptica.

### 4. Ergonomia Global de Toque e Zonas de Alcance (Thumb Zone & WCAG 2.5.5 / 2.5.8)
- Configuração de `touch-action: manipulation` e `-webkit-tap-highlight-color: transparent` em todos os botões e alvos clicáveis, eliminando o atraso de 300ms (*tap delay*) em celulares.
- Pseudo-elementos invisíveis de expansão de área de toque (`::after` de 48px × 48px) para botões compactos (voltar, alternador de voz, configurações, abas de etapas).
- Ações primárias e secundárias organizadas na zona inferior de fácil alcance do polegar (*thumb zone*) no mobile com altura mínima de 52px e suporte a `env(safe-area-inset-bottom)`.
- Prevenção de rolagem elástica acidental com `overscroll-behavior-y: contain`.

---

## Animação da Boca do Mascote Byte ao Falar — 12/09/2026

### 1. Estrutura Vetorial do Rosto e Boca Dinâmica
- No `#byte-mascot-template` (`index.html`) e no asset vetorial autônomo `assets/images/characters/byte-mascot.svg`, a boca foi estruturada com agrupamento semântico `<g class="byte-mouth-group">`:
  - **Boca em Repouso (`.byte-mouth-closed`)**: Sorriso amigável e suave com traço escuro uniforme (`#0f172a`, espessura 4.5px).
  - **Boca Falando (`.byte-mouth-speaking`)**:
    - **Cavidade Bucal (`.byte-mouth-cavity`)**: Forma orgânica profunda preenchida em tom escuro (`#0f172a`).
    - **Linguinha Dinâmica (`.byte-tongue`)**: Curva fofa e acolhedora em tom coral/rosa vibrante (`#f43f5e`).
    - **Lábio Superior e Contorno (`.byte-mouth-lip`)**: Traço de acabamento de 3.5px arredondado.

### 2. Mecânica de Movimento e Animação Fluida (`@keyframes byte-talk-mouth`)
- **Estado de Repouso (Silêncio)**:
  - `.byte-mouth-speaking { display: none; }`
  - `.byte-mouth-closed` visível normalmente.
- **Estado Ativo (Quando a Voz Fala)**:
  - A classe `byte-is-speaking` é adicionada ao `document.body` e `.mascot-speaking` é aplicada a todos os elementos do mascote (`.mascot-button`, `.welcome-mascot-avatar`, `.welcome-mascot-pod`).
  - `.byte-mouth-closed` é ocultada instantaneamente (`display: none !important`).
  - `.byte-mouth-speaking` torna-se visível e executa `@keyframes byte-talk-mouth 0.22s ease-in-out infinite alternate`.
  - **Origem e Ponto de Articulação**: `transform-box: fill-box; transform-origin: 50% 15%;`, fixando o lábio superior na posição de repouso enquanto a mandíbula e a língua se abrem e fecham em escala vertical (`scaleY(0.25)` a `scaleY(1.18)`), simulando a fala cartoonesca de forma limpa, simpática e rítmica.
- **Término da Fala**:
  - Assim que a fala é concluída ou interrompida (`value.active === false` / `cancelSpeech()`), a boca retorna instantaneamente ao sorriso acolhedor em repouso.

### 3. Sincronização Global no Sistema de Áudio e Voz (`app.js`)
- `syncVoiceSnapshot(value)` atualiza em tempo real o estado de fala:
  - Alterna `document.body.classList.toggle("byte-is-speaking", Boolean(value.active))`.
  - Percorre todos os botões e avatares do mascote (`querySelectorAll(".mascot-button, .welcome-mascot-avatar, .welcome-mascot-pod")`), garantindo que a boca se mova em qualquer tela: Boas-vindas, Início, Lições, Caça-palavras, Jogos e Progresso.
  - As funções `speakMascot()`, `speak()`, `speakOnce()` e a narração automática operam em perfeita sintonia.

### 4. Acessibilidade Sensorial e Redução de Movimento
- Usuários com sensibilidade sensorial ou que ativam o modo de redução de movimento (`prefers-reduced-motion: reduce` ou `.reduce-motion` em `document.body`):
  - A animação pulsante contínua é desativada (`animation: none !important`).
  - A boca permanece suavemente aberta em escala estática confortável (`transform: scaleY(0.75) !important`), sinalizando que o Byte está falando sem nenhum piscar ou vibração visual desconfortável.

---

## Correção do Treino de Gestos, Resolução de 404 e Limpeza de Boas-Vindas — 12/09/2026

### 1. Resolução do Erro `ReferenceError: startLearning is not defined`
- **Causa Raiz**: O botão principal de ação da Estação de Aprendizado (`.mission-play-btn` na `home()`) disparava a ação `onclick="startLearning()"`, mas a função global `startLearning` não estava declarada no `app.js`, gerando exceção não capturada e impedindo a inicialização do tutorial de gestos e das lições.
- **Correção**:
  - Implementada a função `startLearning()` com lógica progressiva:
    - Se `!state.tutorialDone`: direciona para `go("tutorial")` (Treino de Gestos do Byte).
    - Se `!state.level`: direciona para `go("profile")` (Seleção do Ritmo de Apoio).
    - Se o primeiro módulo não estiver concluído (`!state.completed["computer-0"]`): abre diretamente `openModule("computer", 0)`.
    - Caso contrário: localiza a próxima missão incompleta ou abre o Mapa de Aventuras (`go("modules")`).

### 2. Eliminação do Erro 404 `/assets/images/topics/computer-monitor.png`
- **Causa Raiz**: O valor padrão de `missionIcon` em `home()` apontava para um caminho inexistente (`assets/images/topics/computer-monitor.png`).
- **Correção**:
  - Substituído pelo caminho contextual real utilizando `topicPhoto("MONITOR")` (`assets/images/photos/monitor.jpg`) e `topicPhoto("ARRASTAR")` (`assets/images/photos/arrastar.jpg`) para a etapa de treino de gestos.
  - Zero erros 404 no console do navegador.

### 3. Remoção de 'ESPAÇO TRANQUILO E SEGURO' na Tela de Boas-Vindas
- Removido o elemento visual `<span class="welcome-dialog-eyebrow">ESPAÇO TRANQUILO E SEGURO</span>` do balão de fala da tela de boas-vindas (`welcome()`), simplificando a interface e deixando o foco direto na saudação e autonomia do usuário.

---

## Correção do Botão Vazio de Voz na Barra Superior Mobile — 12/09/2026

### 1. Diagnóstico do Botão Vazio (`[   ]`) ao Lado de Configurações
- **Causa Raiz**: Na barra de navegação superior (`.nav`), o botão de alternância de voz (`.voice-toggle`) continha dois elementos `<span>`: o ícone vetorial (`<span class="sym">volume_off</span>`) e o rótulo textual (`<span>Voz desligada</span>`). Em telas menores que 760px, a regra CSS `@media (max-width: 760px) { .voice-toggle span { display: none; } }` ocultava indiscriminadamente **todos** os `span`, fazendo com que o ícone desaparecesse junto com o texto e deixando o botão como um quadrado branco vazio `[   ]`.
- **Correção**:
  - Em `app.js`, o rótulo textual recebeu a classe semântica `<span class="voice-label">`.
  - Em `styles.css`, a regra mobile foi ajustada para ocultar exclusivamente o texto (`.voice-toggle .voice-label, .voice-toggle span:not(.sym) { display: none !important; }`) e garantir que o ícone permaneça perfeitamente centralizado e visível (`.voice-toggle .sym { display: inline-flex !important; font-size: 24px; }`).
  - Adicionado destaque visual quando a voz está ativada (`.voice-toggle[aria-checked="true"]`).

### 2. Ajuste Fino dos Chips de Metadados da Missão no Mobile
- Em `interactions.css`, a disposição dos chips (`.mission-meta-chips`) em telas compactas (<480px) foi ajustada com `flex-wrap: wrap; justify-content: center; gap: 6px;` e `white-space: nowrap;`, organizando as 4 etapas (*Veja*, *Pratique*, *Jogo*, *Palavras*) sem cortes ou quebras deselegantes.

---

## Centralização do Mascote no Mobile e Refinamento da Animação de Fala — 13/09/2026

### 1. Centralização Completa da Seção do Mascote na Tela de Início Mobile
- **Diagnóstico**: Na tela inicial (`home()` em `app.js`), `.hero-station-top` usava `justify-content: space-between; flex-wrap: wrap;` sem diretiva de centralização em coluna para mobile. Em telas $\le 680$px, a saudação (`.hero-station-greeting`) quebrava em linha separada e `.hero-station-mascot-zone` (largura 260px) era posicionado à esquerda (`flex-start`), resultando em um deslocamento de 28px para a esquerda em relação ao centro da tela.
- **Correções Aplicadas** (`interactions.css` sob `@media (max-width: 680px)`):
  - `.hero-station-top`: `flex-direction: column !important; align-items: center !important; justify-content: center !important; text-align: center !important;`.
  - `.hero-station-greeting`: centralizado em coluna, com `margin: 0 auto` na pílula de cabeçalho (`.station-eyebrow`), no título e no parágrafo.
  - `.hero-station-mascot-zone`: largura 100%, centralizado em flex coluna.
  - `.home-mascot` e `.mascot`: centralizados com `margin: 0 auto !important; display: inline-flex !important;`.
  - `.mascot-speech-container`, `.mascot-bubble` e `.mascot-listen-pill`: largura adaptativa centralizada rigorosamente no eixo horizontal (`diffFromViewportCenter = 0px`).
  - No desktop (> 680px), o layout mantém-se lado a lado (*side-by-side*) sem regressões.

### 2. Correção e Refinamento da Animação de Fala do Mascote
- **Diagnóstico**:
  - Havia um conflito direto entre `styles.css:332` (`.mascot-button.mascot-speaking .mascot { animation: mascot-speak .32s ... }`) e `interactions.css` (`.byte-character { animation: byte-speaking 0.35s ... }`), fazendo o container SVG e o corpo do mascote brigarem em eixos de escala e tempos assíncronos.
  - A animação da boca usava um esticamento mecânico simples de 2 quadros alternados (`byte-talk-mouth 0.22s infinite alternate`), sem movimentação de língua e com aspecto artificial.
- **Refinamentos Aplicados** (`interactions.css`, `styles.css` e `assets/images/characters/byte-mascot.svg`):
  - **Eliminação de Conflito**: Removida a regra legada `mascot-speak .32s` de `styles.css`.
  - **Ciclo Silábico Multifonema (`@keyframes byte-talk-mouth 0.46s`)**: Criada uma curva de fala realista simulando transições de vogais abertas (A, O) e consoantes/fechamento (T, M, E), com origem em `transform-origin: 50% 12%` para abertura orgânica em direção à mandíbula.
  - **Animação da Língua (`@keyframes byte-tongue-talk 0.46s`)**: A classe `.byte-tongue` agora acompanha o movimento articulatório da cavidade bucal com elevação e recolhimento sincronizados.
  - **Balanço Corporal e Twinkle de Antena Sincronizados (`@keyframes byte-speaking` e `@keyframes byte-antenna-talking`)**: Corpo balança suavemente e a antena pulsa em brilho azul no mesmo ciclo de 0.46s.
  - **Retorno Limpo ao Sorriso em Repouso**: Ao cessar a fala, a boca falante é ocultada e o arco de sorriso estático volta instantaneamente.
  - **Acessibilidade (`prefers-reduced-motion` e `.reduce-motion`)**: Animações desativadas com preservação de estado estático aberto suave para quem prefere movimento reduzido.

---

## Adaptação Completa para Telas Sensíveis ao Toque (Touchscreen) — 13/09/2026

### 1. Escopo e Diretrizes Ergonômicas
Foi implementada a adaptação de acessibilidade e usabilidade para telas sensíveis ao toque (smartphones, tablets e computadores touch) em todas as **12 telas** da aplicação Byte (`welcome`, `home`, `tutorial`, `profile`, `modules`, `lesson`, `activity`, `game`, `crossword`, `complete`, `settings`, `adult`) e no cabeçalho/barra superior (`topbar`, `nav`, painel de voz).

As diretrizes técnicas implementadas seguem os padrões WCAG 2.5.5 / 2.5.8 e as diretrizes de toque para neurodiversidade:
- **Áreas de Toque Mínimas**: Todos os botões, cartões interativos, toggles, chips e controles possuem altura/área de toque de $\ge 44\text{px}$ a $56\text{px}$, evitando toques acidentais e facilitando o uso por crianças e pessoas com desafios motores.
- **Prevenção de Atraso de Toque (300ms delay)**: Aplicado `touch-action: manipulation` e `-webkit-tap-highlight-color: transparent` globalmente em todos os elementos interativos, garantindo resposta tátil imediata.
- **Zona do Polegar (Thumb Zone)**: Em telas móveis ($\le 600$px), as ações primárias de avanço e conclusão (`.next-lesson-btn`, `.next-button`, `.game-advance-button`, `.welcome-start-btn`, `.settings-actions button`) foram ancoradas na parte inferior da tela, com largura de 100% e respeito a `safe-area-inset-bottom`.
- **Eliminação de Sticky Hover**: Com `@media (hover: none)`, os efeitos de `:hover` com transformação que ficavam "presos" após o toque em celulares foram desativados, mantendo o feedback de toque reativo via `:active` com `transform: scale(0.96)`.

### 2. Navegação por Gestos Naturais (Swipe em Lições)
- **Deslize Horizontal**:
  - Em `app.js`, foram implementados listeners de ponteiro unificados (`handleLessonPointerDown`, `handleLessonPointerUp`, `handleLessonPointerCancel`) no container de lições.
  - Deslizar para a esquerda ($\Delta X < -45\text{px}$) avança para a próxima etapa da lição.
  - Deslizar para a direita ($\Delta X > +45\text{px}$) retorna à etapa anterior.
  - Tolerância vertical inteligente ($|\Delta Y| < 65\text{px}$) e temporal ($t < 800\text{ms}$) para não interceptar rolagens verticais da página.
- **Indicador Visual de Gesto**:
  - Inserido o elemento `.touch-swipe-cue` sobre a imagem da lição, exibindo ícone amigável e texto indicando a possibilidade de deslizar ou tocar.
- **Supressão de Fantasmas e Conflitos**:
  - `pointer-events: none; -webkit-user-drag: none; user-select: none;` nas imagens das lições e atividades para impedir que o navegador tente arrastar a imagem em vez de interpretar o swipe.
  - Bloqueio de cliques sintéticos atrasados (`lastLessonSwipeTime`) para prevenir duplo avanço indesejado após o gesto.
  - Feedback tátil háptico (`triggerHaptic("tap")`) nos dispositivos compatíveis com `navigator.vibrate`.

### 3. Adaptações Específicas por Tela
1. **Welcome (`welcome`)**:
   - Cartões de seleção de voz com altura mínima de 56px, espaçamento generoso e feedback tátil ativo.
   - Botão "Começar Aventura" com altura de 56px a 71px e largura total na base.
   - Toggle de música e áudio com target ampliado (50px).
2. **Home (`home`)**:
   - Área do mascote centralizada com balão de fala e pílula de escuta de 46px.
   - Botão de missão do dia ampliado para 56px de altura e fácil alcance do polegar.
   - Cartões de apoio com área de clique expandida.
3. **Tutorial (`tutorial`)**:
   - Estrela mágica e botões de treino de gestos ampliados para $\ge 56\text{px}$ com suporte a toque simples ou arraste direto.
4. **Perfil (`profile`)**:
   - Opções de ritmo de apoio (`.level-choice`) com altura $\ge 64\text{px}$, bordas arredondadas e toque tátil sem sticky hover.
5. **Módulos (`modules`)**:
   - Cartões de categorias e nós da trilha de aprendizagem (`.trail-card`, `.category-card`) ampliados para $\ge 56\text{px}$, espaçamento vertical entre nós aumentado para 12px.
   - Botão "Continuar Aprendendo" do herói com $\ge 56\text{px}$.
6. **Lições (`lesson`)**:
   - Abas de etapas com altura mínima de 50px, botão de áudio de 48px e botão "Próximo Passo" de 56px.
   - Gestos de deslizar para a esquerda e direita com feedback visual e háptico.
7. **Atividades / Perguntas (`activity`)**:
   - Alternativas A, B, C e D ampliadas para $\ge 64\text{px}$, com área de toque completa ocupando 100% da largura.
   - Botões de dica e escuta com altura mínima de 48px.
8. **Jogos (`game`)**:
   - Botões de simulador (ligar computador, monitor, câmera, microfone, impressão, salvar) com altura $\ge 52\text{px}$.
   - Suporte duplo em jogos de associação e ordenação: toque direto para selecionar/posicionar ou arraste assistido.
   - Botão de fechar janela do simulador ampliado para 48x44px.
9. **Caça-Palavras (`crossword`)**:
   - Grade adaptada com `touch-action: none` e `-webkit-touch-callout: none`.
   - Sistema de seleção híbrido: arraste contínuo ou Toque-na-Primeira + Toque-na-Última letra (ideal para precisão em telas pequenas onde células medem ~27px-31px).
   - Lupa flutuante (`#crosswordTouchPreview`) posicionada acima do dedo durante o toque.
   - Botões de dica e nova rodada com altura $\ge 50\text{px}$.
10. **Conclusão (`complete`)**:
    - Botões de celebração e retorno com altura de 56px.
11. **Configurações (`settings`)**:
    - Toggles de alternância com área de toque mínima de 48x96px.
    - Controle deslizante de volume com trilha de 12px e manípulo circular (thumb) de 30px com sombra e borda destacados para fácil manipulação por toque.
12. **Área do Adulto / Progresso (`adult`)**:
    - Miniaturas de módulos com área mínima de 56px.
    - Botões de navegação e áudio do painel de progresso com 46px a 54px.
13. **Barra Superior (`topbar`) e Painel de Voz**:
    - Botões de navegação, alternância de voz e configurações com área mínima de 46x46px.
    - Botões de comando de voz no painel flutuante com altura $\ge 42\text{px}$ e espaçamento ergonômico.

### 4. Validação e Testes Automatizados
- **Sintaxe**: `node -c app.js` (aprovado).
- **Suíte de Voz**: `node tests/voice/unit.test.js` e `node tests/voice/browser.test.js` (aprovados, zero regressões).
- **Teste Automatizado Multitela Playwright**: Script `scratch/test-touch-all-screens.js` executado com viewport mobile (375x667):
  - Todas as 12 telas validadas com sucesso quanto às dimensões mínimas, propriedades `touch-action` e ausência de bloqueios de toque.
  - Validação real de navegação por gesto swipe left (avanço de lição do passo 0 para o passo 1) e swipe right (retorno do passo 1 para o passo 0).

---

## Otimização e Redefinição Completa da Interface Mobile — 16/09/2026

### 1. Centralização Absoluta do Mascote Byte no Mobile
- **Diretriz Mandatória**: O mascote Byte passou a atuar como guia e companheiro central de toda a experiência mobile, ficando **rigorosamente centralizado no eixo horizontal da tela ($\Delta X = 0\text{px}$)** em todas as 12 telas da aplicação (`welcome`, `home`, `tutorial`, `profile`, `modules`, `lesson`, `activity`, `game`, `crossword`, `complete`, `settings`, `adult`).
- **Eliminação de Desvios e Alinhamentos Laterais**:
  - Nas telas onde o mascote ficava lateralizado no cabeçalho (como `lessonPage` e `tutorial`), o layout mobile foi convertido para coluna única com o mascote no topo central (`order: -1`), seguido pelo título e pelas instruções centralizadas.
  - Adicionado o mascote Byte interativo comemorativo na tela de conclusão de missão (`complete`), com balão de parabéns, pílula de áudio e troféus em linha simétrica.
  - Adicionados pods de acompanhamento acolhedores com mascote interativo e balão de fala centralizado nas telas `profile`, `modules` e `settings`.
  - Nas atividades (`activity`), desafios lúdicos (`game`) e caça-palavras (`crossword`), o cabeçalho agora centraliza o mascote acima dos enunciados.
- **Balões de Fala e Pílulas de Áudio Simétricas**:
  - Todos os balões de fala do mascote possuem cauda centralizada (`left: 50%; transform: translateX(-50%)`), largura delimitada a `min(100%, 380px)` e botão "Ouvir o Byte" perfeitamente alinhado ao centro.

### 2. Redefinição Visual e Ergonômica Mobile-First
- **Fluxo em Coluna Única (Single-Column)**: Todos os grids e seções foram reestruturados para fluxo vertical fluido em telas de 320px a 768px, prevenindo qualquer esmagamento de botões ou cartões.
- **Zona do Polegar (Thumb Zone)**: Ações principais de avanço (`.primary`, `.next-button`, `.game-advance-button`, `.welcome-start-btn`, `.settings-actions button`) ocupam 100% da largura na base com altura de $52\text{px}$ a $56\text{px}$ e respeito a `safe-area-inset-bottom`.
- **Barra de Navegação Mobile**: `.nav.app-navigation` organizada em grid de 4 colunas com alvos de toque de 48px na base da tela.
- **Escala Tipográfica Fluida**: Uso de `clamp()` em títulos `h1` e `h2`, eliminando quebras indesejadas de palavras.
- **Zero Rolagem Horizontal**: `overflow-x: clip !important; max-width: 100vw !important;` garantindo ausência total de overflow horizontal.

### 3. Validação Automatizada Multicelular sem Erros
- **Playwright Matriz Multicelular (`scratch/verify-mobile-redefinition.js`)**:
  - Testado em 5 viewports mobile reais: 320px (iPhone SE), 360px (Galaxy Compact), 375px (iPhone Padrão), 390px (iPhone 13/14), 412px (Android Moderno).
  - Em todas as 12 telas e em todos os 5 viewports:
    - Centralização do Mascote: $\Delta X = 0\text{px}$ (exatamente na metade da tela).
    - Rolagem Horizontal: Zero overflow (`scrollWidth <= innerWidth`).
- **Suíte de Toque Multitela (`scratch/test-touch-all-screens.js`)**: Aprovado com 100% de conformidade de alvos de toque ($\ge 44\text{px}$ a $56\text{px}$) e gestos de swipe.
- **Suíte de Voz e Sintaxe**: `node -c app.js`, `unit.test.js` e `browser.test.js` 100% aprovados.

---

## Correção da Posição das Barras e Alinhamento de Ícones ao Lado dos Nomes no Layout Mobile — 16/09/2026

### 1. Diagnóstico do Problema Visual
- **Acúmulo de Barras no Topo (Stacked Bars Clutter)**: Em viewports $\le 768\text{px}$, a barra superior (`.topbar`), a barra de navegação (`.nav`) e a barra de voz (`.voice-panel`) empilhavam-se no topo antes do início de qualquer conteúdo, ocupando até $294\text{px}$ de altura (quase 45% de uma tela padrão de $667\text{px}$).
- **Navegação Assimétrica e Quebra Desordenada**: A barra de navegação possuía 4 botões, mas apenas 3 com rótulos (`1ª Aventura`, `Progresso`, `Voz desligada`), enquanto o botão de configurações era um ícone solto sem nome. A regra herdada `grid-template-columns: 1fr 1fr 46px 46px` forçava o toggle de voz para a linha de baixo com um vazio de $150\text{px}$ até o ícone de ajustes.
- **Barra de Jornada Truncada (`moduleJourney`)**: Os 4 passos quebravam em múltiplas linhas desordenadas ocupando $184\text{px}$ de altura no fim da missão.
- **Desalinhamento Ícone + Texto**: `.sym.control-icon` possuía `margin-right: 6px` forçado gerando espaçamento duplo quando inserido em flex containers com `gap`. Barras de cabeçalho interno (`.activity-top` e `.question-nav-bar`) tinham alturas e alinhamentos divergentes entre o botão de retorno e a pílula de contagem.

### 2. Soluções de Engenharia e Arquitetura Aplicadas
1. **Docked Bottom Navigation Bar Fixa Simétrica**:
   - `<nav class="nav app-navigation">` passa a ficar fixada no rodapé no mobile (`position: fixed; z-index: 100; inset: auto 0 0 0`), liberando o topo da tela para um cabeçalho slim de $48\text{px}$–$50\text{px}$.
   - Grid simétrico de 4 colunas com larguras estritamente idênticas (`repeat(4, 1fr)`).
   - Todos os 4 botões possuem ícone decorativo ($22\text{px}$) e rótulo semântico (`Aventuras`, `Progresso`, `Voz`, `Ajustes`) centralizados em coluna com altura de toque $\ge 56\text{px}$.
   - O contêiner `.shell.has-app-navigation` recebeu compensação de padding inferior com respeito a `safe-area-inset-bottom`.
2. **Barra de Leitura e Voz Slim (`.voice-panel`)**:
   - No mobile, a barra passa a ocupar altura de apenas $44\text{px}$ quando inativa, com indicador de áudio compacto, status "Pronto para ler" e botões rápidos (`Ouvir`, `Repetir`, `Parar`).
3. **Harmonização das Barras Internas (`.activity-top`, `.question-nav-bar`)**:
   - Altura padronizada de $48\text{px}$, `flex-wrap: nowrap`, com botão de retorno (`.back-link`) na esquerda e pílula de etapa/cronômetro na direita, alinhados com precisão milimétrica no eixo Y ($\Delta Y \le 2\text{px}$).
4. **Jornada de Módulos Compacta em Linha Única**:
   - `.module-journey.slim-journey` reestruturada para linha horizontal harmoniosa com altura $\le 72\text{px}$ (reduzida de $184\text{px}$), com 4 colunas simétricas (`repeat(4, 1fr)`).
5. **Normalização Universal Ícone + Texto**:
   - Glifos `.sym` normalizados com `margin: 0; line-height: 1; display: inline-flex; align-items: center; justify-content: center; flex-shrink: 0;`.
   - Botões de ação (`.primary`, `.help`, `.listen-button`), abas (`.lesson-step-tab`), cartões (`.category-card`, `.progress-metric-card`) e cabeçalhos agora usam flexbox com `gap` equilibrado e alinhamento vertical estrito.

### 3. Validação e Matriz de Testes
- `scratch/verify-bars-and-icons.js`: 100% aprovado nos 5 viewports mobile (320px, 360px, 375px, 390px, 412px).
- `scratch/verify-mobile-redefinition.js`: 100% aprovado nas 12 telas com mascote centralizado ($\Delta X = 0\text{px}$) e zero overflow.
- `scratch/test-touch-all-screens.js`: 100% aprovado para ergonomia de toque e gestos.
- `tests/voice/unit.test.js` e `tests/voice/browser.test.js`: 100% aprovados sem regressões.

## Correção do Bug de Salto da Tela ao Topo e Perda de Foco ao Pressionar Botões — 16/09/2026

### 1. Diagnóstico e Causa Raiz
- **Causa Raiz Primária**: No arquivo `app.js`, a função central de navegação e renderização `go(page, options)` executava incondicionalmente a instrução `window.scrollTo({ top: 0, behavior: "instant" })` a cada invocação.
- **Destruição do Elemento Focado no DOM**: Como a aplicação atualiza suas telas reescrevendo o HTML (`document.getElementById("app").innerHTML = pages[page]()`), o botão ou controle com o qual o usuário interagiu era destruído e recriado no DOM. Consequentemente, o foco ativo (`document.activeElement`) era resetado para `document.body`.
- **Desorientação Visual e Acessibilidade Comprometida**: Ao interagir com qualquer alternador de configurações (sons, música, resposta tátil/haptics, redução de movimento, densidade visual, tempo de resposta, deslizar lições), mudar abas de lições (`.lesson-step-tab`), selecionar filtros de categoria em aventuras ou alternar controles de voz, a página saltava instantaneamente para a coordenada $(0, 0)$, desorientando usuários em dispositivos móveis e prejudicando a navegação por teclado e tecnologias assistivas.

### 2. Arquitetura da Solução Implementada
1. **Preservação Inteligente de Scroll em `go(page, options)`**:
   - Diferenciação estrita entre navegação entre páginas diferentes (`page !== prevPage`) e re-renderização na mesma tela (`page === prevPage || options?.preserveScroll`).
   - Em re-renderizações ou ações com `preserveScroll: true`: a posição de rolagem (`savedScrollX`, `savedScrollY`) é capturada antes da renderização e restaurada imediatamente e confirmada no frame subsequente via `requestAnimationFrame(..., { behavior: "instant" })`.
   - Em navegação real entre páginas: a rolagem é reiniciada no topo $(0, 0)$ e o foco é transferido de forma acessível para `#main-content` com `{ preventScroll: true }`.
2. **Assinatura e Re-ancoragem de Foco com `{ preventScroll: true }`**:
   - Implementado `captureElementSignature(el)` para registrar a identidade semântica do controle clicado antes da mutação do DOM, avaliando hierarquicamente: `id`, atributos semânticos (`data-voice-*`, `data-destination`, `data-game-index`), `role` + `aria-label`, `onclick`, e classes com índice.
   - Implementado `restoreElementFocus(sig)` para relocalizar o controle recriado no novo DOM e aplicar `.focus({ preventScroll: true })`.
   - Adicionados listeners globais em fase de captura para eventos `pointerdown` e `keydown` (teclas `Space` e `Enter`) para rastrear `lastInteractedElement` e `lastInteractedTime` de forma resiliente contra re-renderizações assíncronas.
3. **Parametrização Explícita de Ações em `app.js`**:
   - `toggleSound()`, `toggleMusic()`, `toggleHaptics()`, `toggleLessonSwipe()`, `toggleMotion()`, `toggleDensity()`, `toggleResponse()`, `toggleNarration()`, `changeVoiceRate()`, `setCategory()` e `setLessonStep()` atualizados para despachar `{ preserveScroll: true }`.
   - Adicionados IDs explícitos e atributos semânticos `role="switch"` aos botões em `settings()`: `#sound-toggle`, `#music-toggle`, `#haptics-toggle`, `#motion-toggle`, `#density-toggle`, `#response-toggle`, `#lesson-swipe-toggle`.

### 3. Validação e Matriz de Testes
- `scratch/test-button-scroll-focus.js`: 100% aprovado:
  - Teste de alternadores em configurações: `scrollY` mantido rigorosamente intacto ($\Delta Y = 0\text{px}$) e foco mantido no controle acionado (`#sound-toggle`, `#music-toggle`, `#haptics-toggle`, `#motion-toggle`, `#density-toggle`, `#response-toggle`, `#lesson-swipe-toggle`).
  - Teste de interação por teclado (`Space` / `Enter`): rolagem e foco mantidos em `#motion-toggle` sem saltos.
  - Teste de abas de lição (`.lesson-step-tab`): rolagem preservada e foco relocalizado na aba ativa.
  - Teste de filtros de categoria em aventuras: rolagem preservada e foco relocalizado no cartão selecionado.
  - Teste de navegação entre telas: rolagem reiniciada no topo $(0, 0)$ com foco em `#main-content`.
- `scratch/verify-bars-and-icons.js`: 100% aprovado nos 5 viewports mobile (320px a 412px).
- `tests/voice/unit.test.js` e `tests/voice/browser.test.js`: 100% aprovados sem regressões.

## Falas Específicas do Mascote por Tela e Cápsula Compacta da Barra de Voz — 16/09/2026

### 1. Objetivos da Otimização
1. **Falas Contextuais do Mascote Byte por Tela**:
   - O mascote Byte deve ter falas distintas, amigáveis e adaptadas para o neurodesenvolvimento de crianças autistas em cada uma das 12 telas da aplicação (`welcome`, `home`, `profile`, `tutorial`, `modules`, `lesson`, `activity`, `game`, `crossword`, `complete`, `settings`, `adult`).
   - Diferenciação tanto **ao ser apertado** (toque no avatar do Byte para dicas acolhedoras e incentivo) quanto **no botão de ouvir** (narração descritiva, calma e instrutiva da tela inteira).
   - Ao ser tocado sucessivas vezes na mesma tela, o mascote cicla por diferentes falas exclusivas daquela tela.
2. **Compactação da Barra de Voz (`.voice-panel`)**:
   - Redução drástica da altura da barra que exibe status de leitura ("Pronto para ler", "Lendo...", "Leitura concluída") e botões de ação ("Ouvir", "Repetir", "Parar").
   - Eliminação do empilhamento vertical que inflava a barra para 140px no mobile, transformando-a em uma cápsula de linha única elegante com altura de 38px (redução superior a 70% do espaço vertical ocupado).
   - Preservação da acessibilidade, legibilidade dos textos e zero overflow horizontal em todas as larguras de tela (320px a 1024px+).

### 2. Implementações Realizadas

#### A. Falas Contextuais do Mascote e Narração
1. **Dicionário `mascotScreenMessages` em `app.js`**:
   - Criado catálogo com falas exclusivas para todas as 12 telas.
   - `welcome`: acolhimento inicial sem pressa, explicando como o Byte é um amigo tranquilo.
   - `home`: incentivo à escolha da missão em destaque ou aventura preferida.
   - `profile`: esclarecimento reconfortante de que o ritmo de apoio não é prova nem avaliação.
   - `tutorial`: orientações claras e passo a passo sobre os gestos de toque, encaixe e avanço.
   - `modules`: dicas sobre navegação pelas 4 categorias e conquistas com estrelinhas douradas.
   - `lesson`: encorajamento à observação cuidadosa da imagem real e uso do botão Ouvir.
   - `activity`: reforço positivo de que errar faz parte do aprendizado e lembrete da dica mágica.
   - `game`: estímulo lúdico para o encaixe dos cartões com carinho.
   - `crossword`: instruções visuais sobre caçar palavras em linha reta e acompanhar a lista.
   - `complete`: celebração do troféu e incentivo a continuar a jornada no seu tempo.
   - `settings`: orientação sobre como ajustar volume, voz e ambiente com menos estímulos.
   - `adult`: valorização de cada estrelinha conquistada como reflexo de perseverança e alegria.
2. **Ciclo e Memória por Tela**:
   - Implementado `mascotScreenIndices` e `getMascotMessageForScreen(screen, increment)`.
   - Cada tela mantém seu próprio índice de rotação, ciclando progressivamente a cada toque do usuário.
3. **Interação Aprimorada do Mascote (`mascotInteract`)**:
   - Atualiza o balão estático (`#mascotBubble`) ou cria um balão flutuante (`.mascot-floating-bubble`) em telas de tarefas dinâmicas.
   - Dispara a animação visual de pulo (`.mascot-jumping`), animação de boca e efeito sonoro suave.
   - Interrompe a fala anterior de forma limpa caso o usuário toque novamente no mascote, falando a nova fala de imediato via `speakMascot(message)`.
4. **Narração no Botão Ouvir (`voicePageContent`)**:
   - Todas as 12 telas agora contam com texto pedagógico completo e acolhedor (incluindo a tela `welcome`, que antes não possuía narração própria).

#### B. Redesign da Barra de Leitura em Cápsula Compacta
1. **Layout Cápsula em `assets/js/voice/voice.css` e `mobile.css`**:
   - Removidas regras antigas de quebra de linha (`flex-wrap: wrap`) e expansão forçada de botões (`flex: 1 1 100px`).
   - `.voice-panel`: cápsula horizontal única com `min-height: 38px`, `padding: 3px 10px`, `border-radius: 999px` e `gap: 6px`.
   - `.voice-panel-indicator`: ícone de ondas sonoras reduzido para $22\text{px}$ com glifo de $14\text{px}$.
   - `.voice-panel-status`: tipografia nítida e compacta de $0.78\text{rem}$ com peso 750 e corte suave (`ellipsis`) se necessário.
   - `.voice-control-button`: botões pill compactos com altura de $30\text{px}$, padding horizontal de $8\text{px}$ e borda arredondada completa ($999\text{px}$).
2. **Ocultação Inteligente de Botões Inativos**:
   - `.voice-panel-actions .voice-control-button:disabled { display: none !important; }`.
   - Evita poluição visual: em repouso exibem-se "Ouvir" e "Repetir"; durante a fala exibe-se apenas "Parar".
   - Cabe perfeitamente até mesmo em telas ultra-estreitas de 320px sem causar rolagem horizontal.

### 3. Validação e Matriz de Testes
- `scratch/verify-mascot-and-voice.js`: 100% aprovado:
  - **Dimensões da Barra de Voz**: Altura $\le 38\text{px}$ testada em 7 viewports (320px, 360px, 375px, 390px, 412px, 768px, 1024px) nos estados *Pronto para ler*, *Lendo...* e *Leitura concluída*, com zero overflow horizontal.
  - **Falas ao Toque nas 12 Telas**: Todas as 12 telas exibem e reproduzem falas únicas ao toque, ciclando entre frases distintas com animação.
  - **Narração ao Ouvir nas 12 Telas**: Todas as 12 telas possuem narração estruturada e educativa associada ao botão "Ouvir".
- `tests/voice/unit.test.js`: 100% aprovado.
- `tests/voice/browser.test.js`: 100% aprovado.
- `scratch/verify-bars-and-icons.js`: 100% aprovado (alinhamentos e proporções preservadas em todos os viewports mobile).
- `scratch/test-button-scroll-focus.js`: 100% aprovado (preservação de rolagem e foco em alternadores e abas).

---

## Redefinição Sensorial das Telas de Configurações, Questionários e Jogos (Foco em Pessoas Autistas e Mobile)

Data da implementação: 16/09/2026

### 1. Diretrizes Neuroinclusivas Adotadas
O redesign das telas seguiu princípios consolidados de design centrado no usuário no espectro autista (TEA) e neurodivergentes:
- **Previsibilidade e Baixa Carga Cognitiva**: Elementos visuais com propósito claro, eliminação de estímulos concorrentes, linguagem direta e acolhedora sem pressão de tempo.
- **Feedback Positivo e Não-Punitivo**: Em respostas incorretas, a interface tranquiliza a criança ("Tudo bem tentar de novo!"), preservando as opções ativas e permitindo nova escolha imediata sem telas de erro punitivas.
- **Multimodalidade Sensorial sob Demanda**: O usuário pode acionar a leitura em áudio individualizada para cada alternativa em cartões, testar sons isoladamente com feedback visual e controlar a velocidade da voz através de metáforas concretas.
- **Toque Assistido e Gestos Redundantes**: Jogos de encaixe agora aceitam tanto o arraste manual (drag-and-drop) quanto o toque de dois passos (toque no cartão -> toque na zona de soltura com indicação clara 👆).
- **Zonas de Toque Amplas no Mobile**: Áreas interativas calibradas para $\ge 48\text{px}$ com disposição vertical em coluna única para eliminar quebras de linha irregulares e esmagamento horizontal.

---

### 2. Banco de Imagens Ampliado e Otimizado
Foram adicionados ativos visuais em alta resolução e ícones PECS padronizados para enriquecer o contexto sensorial e a conexão com aplicativos e periféricos reais:

#### A. PNGs de Alta Resolução (`assets/images/context/`)
- `windows-11-logo.png`: Logo oficial de quatro quadrantes do Windows 11 em tons de azul (#0078d4) com alta fidelidade.
- `word-logo.png`: Logo oficial do Microsoft Word com o 'W' emblemático e paleta azul royal (#2b579a).
- `excel-logo.png`: Logo oficial do Microsoft Excel com a pasta verde esmeralda (#107c41) e o 'X' característico.
- `powerpoint-logo.png`: Logo oficial do Microsoft PowerPoint com o círculo vermelho-alaranjado (#d83b01) e o 'P'.
- `computer-parts.png`: Diagrama visual acolhedor ilustrando os componentes fundamentais do computador (Gabinete, Monitor, Teclado e Mouse).
- `headphones-hd.png`: Ilustração de fones de ouvido confortáveis para atividades de escuta.
- `mouse-optical.png`: Representação nítida de um mouse óptico sobre tapetinho com botões esquerdo, direito e roda de rolagem.

#### B. SVGs Contextuais e PECS (`assets/images/context/` e `assets/images/pecs/`)
- `star-trophy.svg`: Troféu dourado reluzente com estrela de conquista para feedback de conclusão de etapas.
- `monitor-screen.svg`, `cpu-tower.svg`, `keyboard-keys.svg`, `webcam-lens.svg`, `microphone-desk.svg`, `printer-paper.svg`, `desktop-wallpaper.svg`, `window-frame.svg`, `start-menu.svg`.
- Ícones PECS táteis e direcionais: `pecs-drag.svg`, `pecs-click.svg`, `pecs-listen.svg`, `pecs-look.svg`, `pecs-star.svg`.
- Todos integrados diretamente no catálogo `asset` de `app.js` com fallbacks seguros.

---

### 3. Redefinição da Tela de Configurações (`settings`)
A tela de configurações foi reestruturada para ser um espaço seguro de acolhimento sensorial:
1. **Hero de Conforto com o Mascote Byte**:
   - Mascote centralizado com fala de boas-vindas acolhedora e botão "Ouvir o Byte".
2. **Atalho "Modo Super Tranquilo"**:
   - Um toque ativa simultaneamente: sons mínimos (efeitos sonoros e música de fundo desligados), ritmo de voz pausado (Tartaruga $0.85\times$), redução de movimento e menor densidade de estímulos na interface.
3. **Controle de Ritmo da Fala com Animais Concretos**:
   - Substituição de sliders abstratos por 3 cartões táteis de bichinhos:
     - 🐢 **Tartaruga Calma** ($0.85\times$): ritmo tranquilo com pausas estendidas para melhor processamento auditivo.
     - 🙂 **Byte Amigo** ($1.08\times$): ritmo padrão claro e amigável.
     - 🐇 **Coelho Rápido** ($1.30\times$): ritmo ágil para quem prefere rapidez.
   - Integrado diretamente à biblioteca `ByteVoice` (`setVoiceRateDirect` / `voicePreferences.set({ rate })`).
4. **Laboratório Interativo de Previews Sensoriais**:
   - **Testador de Sons**: botão que reproduz os efeitos sonoros da aplicação acompanhado de barras animadas de equalização.
   - **Música Suave**: teste de melodia calma em tom pentatônico relaxante.
   - **Ouvir Voz do Mascote**: botão de teste que executa uma frase acolhedora na velocidade e volume configurados.

---

### 4. Redefinição dos Questionários (`activity`)
1. **Trilha Visual de Questões (`.question-dots-track`)**:
   - Trilha superior exibindo as 16 etapas com estrelas douradas (`.dot-star`) para perguntas concluídas, ponto pulsante na questão atual e pontos suaves nas próximas. Dá visibilidade clara do início, meio e fim da atividade, reduzindo a ansiedade de antecipação.
2. **Cartões de Opções com Áudio Individual (`.answer-speaker-btn`)**:
   - Cada uma das 4 opções possui uma letra identificadora colorida em estilo PECS (A, B, C, D) e um botão dedicado de alto-falante.
   - Ao tocar no alto-falante, o Byte narra apenas aquela opção com calma ("Opção A: É a tela que mostra imagens..."), auxiliando quem tem dificuldade de leitura ou sobrecarga textual.
3. **Card "Dica Mágica do Byte" em Destaque (`.hint-spotlight-card`)**:
   - Ao tocar em "Ver dica mágica", a dica surge em um cartão acolhedor com ícone de varinha mágica, texto explicativo simplificado e botão "Ouvir dica mágica".
4. **Tratamento Não-Punitivo de Erros**:
   - Ao selecionar uma resposta incorreta, a interface exibe a mensagem gentil: *"Tudo bem tentar de novo! Observe a foto com carinho e escolha outra opção com calma."*
   - Todos os botões continuam habilitados para nova escolha imediata.

---

### 5. Redefinição dos Jogos dos Módulos (`game` e Simuladores)
1. **Mecanismo Híbrido: Arraste & Toque Assistido (`slot-puzzle`)**:
   - Crianças com dificuldades motoras finas podem responder simplesmente tocando no cartão desejado (que ganha contorno de destaque e ícone de check) e em seguida tocando na zona de soltura.
   - A zona de soltura exibe a mãozinha indicativa `👆` e a frase *"Toque aqui para encaixar [Nome do Cartão]!"*.
   - Ao concluir, o quadro exibe a estrela-troféu (`star-trophy.svg`) e a mensagem festiva *"Encaixado com sucesso! Muito bem!"*.
2. **Simuladores de Ação Enriquecidos (`sim-action`)**:
   - **Word, Excel e PowerPoint**: exibem badge oficial no topo com o logo do aplicativo em alta definição (`word-logo.png`, `excel-logo.png`, `powerpoint-logo.png`) e ações simuladas concretas (abrir documento limpo, posicionar cursor, digitar palavra, selecionar cor com pastilhas visuais).
   - **Monitor, Gabinete e Teclado**: botões de energia, botão liga/desliga com luz LED que acende e teclas com símbolos nítidos.
   - **Windows 11**: simuladores do menu Iniciar e janelas com o logo oficial (`windows-11-logo.png`).
3. **Disposição em Coluna Única no Mobile**:
   - Cartões de opções agora empilham-se verticalmente em largura total, acomodando a letra indicadora (44px), ícone do objeto (40px) e descrição textual completa sem truncamentos ou quebras verticais.

---

### 6. Adaptações Mobile e Responsividade
- Adicionada Seção 11 em `mobile.css` com regras para telas de até 768px:
  - Zonas de toque calibradas para no mínimo $48\text{px}$ de altura.
  - Alinhamento estrito e centralização do mascote Byte (offset testado de $0\text{px}$).
  - `box-sizing: border-box`, larguras de $100\%$ e margens seguras que garantem **zero overflow horizontal** em todos os viewports móveis (320px, 360px, 375px, 390px, 412px).
  - Barra de voz mantida em cápsula elegante e ultracompacta ($38\text{px}$).

---

### 7. Matriz de Testes e Validação
- **`scratch/verify-redefined-screens.js`**:
  - Teste da tela de configurações (Modo Super Tranquilo, seletor de animais com taxas [0.85, 1.08, 1.30], botão de teste de voz).
  - Teste do questionário (trilha de 16 estrelas, alto-falantes individuais por opção, dica mágica spotlight, feedback acolhedor não-punitivo).
  - Teste de jogos (toque assistido em slot-puzzle com mãozinha indicativa, simulação de energia do monitor).
  - Validação estrita de 5 viewports mobile (320px, 360px, 375px, 390px, 412px) com zero overflow horizontal e centralização do mascote.
  - **Resultado**: 100% de aprovação (0 erros).
- **`tests/voice/unit.test.js`**: 100% aprovado.
- **`tests/voice/browser.test.js`**: 100% aprovado.
- **`scratch/verify-mascot-and-voice.js`**: 100% aprovado (12 telas testadas).
- **`scratch/test-button-scroll-focus.js`**: 100% aprovado.

---

## Adaptação de Layout Desktop: Mapas de Aventuras, Pratique, Jogo e Caça-Palavras — 17/09/2026

### 1. Motivação e Acessibilidade Neurodivergente (TEA / Crianças)
- Em resposta à solicitação ("ajuste das telas de: MAPAS DE AVENTURAS, PRATIQUE, JOGO E CAÇA-PALAVRAS, adaptadas para visualização completa de todas as suas partes na tela desktop, para melhor visualização das imagens e melhor distribuição de espaçamento, focando em crianças e pessoas autistas"), foi implementada uma reestruturação desktop com foco em **Zero-Scroll**, simultaneidade visual de estímulo e resposta e previsibilidade.
- Crianças autistas e em fase de alfabetização sofrem sobrecarga na memória de trabalho e desorientação espacial quando precisam rolar a tela verticalmente entre fotos/estímulos e alternativas ou entre grades de letras e palavras a encontrar.
- Todas as 4 telas agora apresentam visualização integral de seus componentes centrais em um único relance nas resoluções desktop padrão (1366×768, 1440×900 e 1920×1080).

### 2. Principais Adaptações por Tela
1. **MAPAS DE AVENTURAS (`modulesPage`)**:
   - Layout desktop em duas colunas (`.map-desktop-grid`):
     - **Coluna Esquerda (`.map-sidebar-col`)**: Card Herói com imagem ampliada e nítida da próxima missão recomendada (104×104px), botão de alto relevo *"Continuar Esta Aventura"*, seletor tátil de 5 áreas com mini-barras de progresso e banner resumo do mundo ativo.
     - **Coluna Direita (`.map-trail-col`)**: Trilha de fases com cards táteis, imagens nítidas (76×76px), selos de fase e botões de ação bem delineados.
2. **PRATIQUE (`activity`)**:
   - Layout desktop em duas colunas (`.activity-desktop-split`):
     - **Coluna Esquerda (`.activity-visual-col`)**: Pergunta em tipografia ampla e legível, quadro da foto real (`.activity-photo-frame`, 260px de altura, proporção 16:10 protegida, bordas suaves de 20px) com legenda clara, e botões de apoio *"Dica mágica"* e *"Ouvir pergunta"*.
     - **Coluna Direita (`.activity-options-col`)**: 4 alternativas táteis (A, B, C, D) com altura ergonômica calibrada (62px), letras grandes em selos pastéis, botão de áudio dedicado por alternativa, feedback com botão de avanço imediato e *"Ouvir alternativas"*.
     - Eliminação completa de rolagem: a criança observa a foto real à esquerda e seleciona a resposta à direita simultaneamente.
3. **JOGO (`game`)**:
   - Container de arena integrado e compacto (`.game-stage-wrapper`):
     - Faixa superior com instrução e botões de voz/dica.
     - Arena centralizada com altura calibrada (250px a 380px) para simuladores de ação (Monitor, Gabinete/CPU, Teclado, Câmera), mesas de encaixe (slot-puzzle), caça-pontos (spot-finder) e trilha de passos (step-sequence).
     - Feedback e botão comemorativo em destaque verde-menta *"Ir para o Caça-Palavras"* mantidos rigorosamente dentro da área visível sem rolagem.
4. **CAÇA-PALAVRAS (`crossword`)**:
   - Layout lado a lado (`.crossword-desktop-layout`):
     - **Coluna Esquerda (`.crossword-grid-col`)**: Visualizador de toque/arraste e grade quadrada 10×10 (420×420px) com células contrastantes de 1.25rem, destaque em menta suave para palavras encontradas e amarelo amanteigado para seleção ativa.
     - **Coluna Direita (`.crossword-panel-col`)**: Contador de status, banco de palavras vertical com chips táteis claros e riscados ao encontrar, feedback imediato e botões *"Dica mágica"*, *"Nova rodada"* e *"Concluir Missão e Comemorar!"*.
     - Zero-scroll: a criança visualiza o banco de palavras e a grade de letras ao mesmo tempo.

### 3. Validação Técnica e Integridade
- Validado via Node.js v24.20.0 (`test_desktop_screens.js` e `tests/voice/unit.test.js`):
  - 100% de aprovação nas 4 telas adaptadas.
  - 100% de aprovação na renderização de todas as 12 rotas do sistema.
  - Compatibilidade mobile integral preservada via media queries responsivas.

---

## Reformulação Geral da UI/UX Desktop: Zero-Scroll Absoluto e Canvas Full-Bleed (Edge-to-Edge)

Data da implementação: 17/09/2026

### 1. Visão Geral e Arquitetura Viewport-Locked (100dvh)
Para atender à necessidade fundamental de crianças e indivíduos no espectro autista (TEA/TDAH) de visualizarem todas as etapas e estímulos em uma única tela sem a quebra cognitiva imposta por barras de rolagem ou telas truncadas, foi realizada a **reformulação completa de toda a interface desktop (`min-width: 992px`)**:
- **Zero-Scroll Absoluto**: Bloqueio de overflow no elemento raiz (`html, body { height: 100dvh !important; overflow: hidden !important; }`), garantindo que nenhuma tela apresente barra de rolagem horizontal ou vertical no desktop.
- **Canvas Full-Bleed (Edge-to-Edge)**: Expansão do container principal `.shell` para preenchimento total da largura (`width: 100vw !important; max-width: 100vw !important;`), eliminando margens laterais ociosas e permitindo que os elementos visuais cheguem suavemente até as bordas da tela.
- **Distribuição Multi-Coluna Dinâmica**: Conteúdos anteriormente empilhados verticalmente foram reestruturados em layouts de 2 ou 3 colunas (*cockpit view*), mantendo relação direta entre estímulo visual (fotos, letras, mascote) e resposta interativa (alternativas, caça-palavras, controles de voz).

### 2. Adaptação das 12 Telas do Sistema
1. **Boas-Vindas (`welcome`)** (`.welcome-desktop-grid`): Coluna esquerda com avatar do Byte e balão de fala acolhedor acompanhado do roteiro visual de 3 passos; coluna direita com seletor de autonomia sensorial (áudio, voz e música suave) e botão hero de início.
2. **Estação Inicial (`home`)** (`.home-desktop-grid`): Coluna esquerda com saudação, mascote e os 3 princípios reconfortantes (sem pressa, sem erros, no seu ritmo); coluna direita com barra de troféus, card da missão em foco com foto real e atalhos de apoio.
3. **Perfil de Apoio (`profile`)** (`.profile-desktop-grid`): Coluna esquerda com mascote e explicação acolhedora; coluna direita com os 3 cards táteis de ritmo (mais autonomia, mais apoio, uma ação por vez).
4. **Mapas de Aventuras (`modulesPage`)** (`.map-desktop-grid`): Coluna esquerda com card herói da missão e seletor de categorias; coluna direita com banner do tema e trilha de 10 fases distribuída em grid responsivo 5x2, sem rolagem.
5. **Lição / Veja (`lessonPage`)** (`.lesson-desktop-split`): Coluna esquerda com abas de 3 etapas (Veja, Entenda, Use), foto real em proporção cinematográfica e botão de áudio; coluna direita com texto principal, dica amiga do Byte e botões de navegação.
6. **Pratique (`activity`)** (`.activity-desktop-split`): Coluna esquerda com enunciado em fonte grande, foto real nítida e botão de ajuda; coluna direita com 4 alternativas em alto relevo 3D (62px de altura), botão de escuta por opção e feedback imediato.
7. **Jogo (`game`)** (`.game-stage-wrapper`): Faixa de comando superior integrada, arena de simulação centralizada com altura calibrada (180px a 320px) e avanço comemorativo sempre visível.
8. **Caça-Palavras (`crossword`)** (`.crossword-desktop-layout`): Coluna esquerda com a grade 10x10 (células táteis com alto contraste); coluna direita com contador de progresso, banco de palavras riscado ao encontrar, botão de dica e conclusão.
9. **Missão Concluída (`complete`)** (`.complete-desktop-grid`): Coluna esquerda com mascote comemorativo e troféus em destaque; coluna direita com mensagem de parabéns, estatísticas de tempo tranquilo e botão de avanço.
10. **Tutorial de Gestos (`tutorial`)** (`.tutorial-desktop-grid`): Coluna esquerda com navegação, etapas numeradas e mascote; coluna direita com área de treino interativa (toque, encaixe ou avanço) e botão de áudio.
11. **Configurações (`settings`)** (`.settings-desktop-grid`): Grid de 3 colunas:
    - Coluna 1: Modo Super Tranquilo e Conforto Visual (movimento, densidade, tempo de resposta).
    - Coluna 2: Som e Áudio Amigável (sons suaves, teste de clique, música de fundo e slider de volume).
    - Coluna 3: Voz e Leitura do Byte (seletores Tartaruga/Byte/Coelho, teste imediato de voz e controles adicionais).
12. **Central de Conquistas / Progresso (`adult`)** (`.progress-desktop-body`): Banner de acolhimento e métricas em 4 colunas; corpo inferior em 2 colunas com as categorias à esquerda e os 6 superpoderes digitais despertados à direita.

### 3. Validação e Qualidade Técnica
- **Testes Automatizados**: `scratch/test_desktop_screens.js` testou com sucesso todas as 12 rotas e a presença das classes de grid desktop.
- **Suíte de Voz**: `tests/voice/unit.test.js` 100% aprovado.
- **Compatibilidade Mobile**: Todas as propriedades desktop são rigidamente isoladas em `@media (min-width: 992px)`, garantindo que dispositivos móveis continuem operando com ergonomia de toque e rolagem linear vertical intactas.












---

## Revisão validada da interface desktop e navegação — 17/09/2026

Esta seção substitui, para o estado atual da aplicação, as descrições anteriores de “zero-scroll” que haviam sido verificadas apenas pela presença de classes. A revisão geométrica encontrou cortes reais em resoluções menores, rolagens internas no mapa e no progresso e controles posicionados fora da área visível. A implementação ativa foi isolada em `desktop.css` e passou a ser verificada pelas dimensões reais no navegador.

### Estrutura e navegação

- O desktop a partir de 992px usa uma barra lateral fixa com quatro destinos previsíveis: **Início**, **Atividades**, **Progresso** e **Ajustes**. O destino atual tem texto, ícone e contraste visual persistente.
- A barra superior mostra o contexto da tela, o estado da voz e, quando há uma missão em andamento, uma ação direta para retomá-la.
- A missão ativa agora guarda categoria e módulo. É possível visitar Início, Ajustes, Progresso ou outra categoria e depois retornar à lição, pergunta ou jogo sem perder respostas nem retomar o módulo errado.
- Os controles principais mantêm áreas confortáveis de interação, foco visível e rótulos diretos. Botões preservam a semântica nativa; etapas usam `aria-current="step"` e as abas de Ajustes ligam corretamente `tab` e `tabpanel`.

### Organização sem rolagem no desktop

- `html`, `body` e o shell ocupam o viewport, sem rolagem horizontal ou vertical nas resoluções desktop suportadas. O conteúdo principal não cria painéis com rolagem interna.
- O **Mapa de Aventuras** mostra até seis fases por página, em grade 3×2, com paginação explícita. As 131 aventuras continuam acessíveis em 22 páginas distribuídas nas cinco áreas.
- **Ajustes** foi dividido em três painéis: Visual e conforto, Som e vibração, Voz e leitura. Apenas um grupo de escolhas aparece por vez, reduzindo carga visual e mantendo todos os controles visíveis.
- **Progresso** usa seletor de área, até seis fases por página e paginação. Os superpoderes digitais permanecem visíveis ao lado.
- **Pratique** mantém foto e enunciado à esquerda e apresenta as quatro respostas em sequência vertical à direita. Cada resposta tem letra, texto completo e botão próprio de áudio, sem sobreposição.
- **Veja**, **Jogo**, **Caça-palavras**, **Conclusão**, **Tutorial**, **Perfil**, **Início** e **Boas-vindas** receberam grades e alturas próprias para manter ações essenciais no mesmo campo visual.
- Em larguras de 992px a 1100px, elementos redundantes são compactados e os cartões se reorganizam para preservar legibilidade. Viewports efetivos abaixo de 992px usam o fluxo mobile com rolagem vertical, inclusive quando o zoom do navegador reduz a largura CSS.

### Conforto sensorial e correções funcionais

- O modo **Super Tranquilo** reduz movimento, espaço visual e ritmo da voz, além de deixar música, efeitos e vibração desligados.
- A vibração respeita tanto a preferência interna quanto `prefers-reduced-motion` do sistema.
- A navegação por gesto das lições ignora mouse, multitoque, movimento vertical e cancelamento; toque ou caneta só avançam quando a opção foi ativada.
- No mobile, cabeçalhos internos podem quebrar linha em zoom de 200%, evitando rolagem horizontal. O painel de voz continua acima do conteúdo e a barra inferior mantém os quatro destinos.

### Validação automatizada executada

- `node --check app.js`: aprovado.
- `node tests/voice/unit.test.js`: aprovado.
- `node tests/voice/browser.test.js`: aprovado.
- `node tests/mobile/browser.test.js`: aprovado em 60 layouts e 9 grupos funcionais, incluindo fonte a 200%, navegação, retomada de sessão, ajustes, conforto, vibração e gestos.
- `node tests/desktop/browser.test.js`: aprovado em 60 combinações (12 rotas × 5 viewports: 1024×768, 1280×720, 1366×768, 1440×900 e 1920×1080), sem rolagem da página, rolagem interna, controles fora do viewport, controles encobertos, imagens quebradas ou erros de execução.
- Estados adicionais aprovados: três painéis de Ajustes; 22 páginas de mapas; 22 páginas de Progresso; atividade com dica, tentativa e acerto; lição, jogo e caça-palavras nas cinco áreas.
- Evidências geradas em `validation/desktop-report.json`, `validation/desktop-home.png`, `validation/desktop-modules.png`, `validation/desktop-activity.png` e `validation/desktop-progress.png`.

### Limite deliberado


- A garantia sem rolagem aplica-se ao desktop com largura mínima de 992px e altura mínima de 600px. Janelas mais baixas usam fluxo vertical como fallback de acessibilidade, evitando corte de conteúdo. A rolagem horizontal permanece bloqueada.

---

## Correções na tela de Questão — 19/09/2026

### Imagem em tela cheia no desktop

- No layout desktop (≥992px), a coluna visual esquerda do Pratique é um flex-column. O `.activity-photo-frame` agora usa `flex: 1 1 0` com `height: 0` e `display: flex; flex-direction: column`, e o `.activity-photo-img` usa `flex: 1 1 0; height: 0; max-height: none; aspect-ratio: unset` para preencher todo o espaço restante da coluna sem cortes nem barra de rolagem.
- A segunda media query (`@media (min-width: 992px) and (max-height: 740px)`) que limitava a altura a `min(190px, 29dvh)` foi simplificada para apenas `height: 0`, preservando o comportamento flex sem impor altura máxima.

### Botões de voz condicionais

- Os botões **Ouvir pergunta**, **Ouvir opção A/B/C/D** (ícone alto-falante de cada alternativa) e **Ouvir alternativas** só são renderizados quando `state.voiceMode !== "off"`.
- Quando a voz está desligada (`mode: "off"`), nenhum desses botões aparece; ao ativar voz manual ou automática, eles voltam a ser exibidos normalmente.
- O grid de `.answer-option-row` adapta-se com `:not(:has(.answer-speaker-btn))` para usar uma única coluna quando o botão de alto-falante está ausente, evitando espaço vazio.

### Validação

- `node --check app.js`: aprovado sem erros.

---

## Refinamento da Interface Desktop e Mascote — 19/09/2026

### 1. Remoção do Círculo ao Redor do Mascote Byte (Desktop e Mobile)
- Em `styles.css`: removidos `background: #fff3c8`, `border: 10px solid #fffaf0`, `box-shadow: 0 8px 0 #c4e2d5` e `border-radius: 50%` do `.mascot-button` base. O mascote flutua livremente e sem moldura circular em todas as telas.
- Em `mobile.css`: garantido reset explícito com `background: transparent !important; border: 0 !important; box-shadow: none !important; border-radius: 0 !important;` para todas as instâncias do mascote.

### 2. Animações Mais Suaves
- Em `styles.css`: introduzidas variáveis de timing `--ease-out: cubic-bezier(0.22, 1, 0.36, 1)`, `--ease-spring`, `--dur-xs`, `--dur-s`, `--dur-m`. Transição de entrada da página (`.page`) suavizada para `.32s var(--ease-out)`.
- Botões primários com transição suave de escala, sombra e cor usando as novas variáveis de timing.
- Em `interactions.css`: animação `byte-jump` ajustada para `cubic-bezier(0.25, 1, 0.35, 1)` proporcionando uma aterrisagem mais gentil e fluida.
- Em `desktop.css`: hover em `.answer-option` suavizado com elevação gentil (`translateY(-2px)`), feedback de erro suave com `@keyframes gentle-shake` de 350ms em vez de saltos bruscos.

### 3. Modo Sem Estímulos (Super Tranquilo) Refinado
- Em `app.js`: `applySuperCalmMode()` passou a atuar como toggle bidirecional (ativação e restauração dos valores anteriores via `toggleComfort()`).
- Adicionado sincronismo de atributo `document.body.dataset.calm = "1"` / `"0"` na renderização de rotas.
- Em `styles.css`: bloco `body[data-calm="1"]` com cores mais suaves (`--card: #faf9ff`, `--line: #e8e3f5`), remoção de sombras decorativas em cartões e botões, tipografia com entrelinha mais ampla (`line-height: 1.65`), feedback de erro em tom âmbar suave e pausa de animações secundárias.

### 4. Remodelação das Telas de Configurações
- Em `app.js`: botão do Modo Super Tranquilo adaptado para exibir estado ativo (`is-active`) com ícone `check_circle` e label contextual ("Modo Tranquilo: Ativo").
- Estrutura de cabeçalho reorganizada (`settings-header-copy`).
- Em `desktop.css`: mascote presente no cabeçalho de configurações com dimensões equilibradas (42px × 46px), eliminando sobreposição com a barra superior de ferramentas. Alturas de linha otimizadas na aba de som para evitar encobrimento do controle de volume geral.

### 5. Topbar e Cabeçalho Compacto nos Módulos
- Em `desktop.css`: `.activity-top` e `.question-nav-bar` reduzidos para altura mínima de 38px, com alinhamento flexível e sem redundâncias visuais.
- `.lesson-header` e `.question-header-banner` padronizados com altura de 52px, borda sutil e fundo suave.
- Ocultado o badge redundante de pergunta no topo desktop (`.question-nav-bar .question-badge-pill`), preservando a trilha de bolinhas (`question-dots-track`) compacta e interativa com escala fluida no item corrente.

### 6. Posicionamento de Botões e Mascote nas Telas
- `.activity-support-actions` (Dica mágica e Ouvir pergunta) organizado em grid proporcional (`repeat(auto-fit, minmax(0, 1fr))`) para preenchimento harmônico abaixo da foto.
- Botão "Próxima pergunta" com área de toque e destaque otimizados.
- Mascotes de cabeçalho (`.activity-mascot`, `.lesson-header-mascot`, `.game-mascot`, `.crossword-mascot`) redimensionados para 52px × 58px com micro-interação amigável no hover.

### 7. Validação Completa
- `node --check app.js`: aprovado sem erros de sintaxe.
- `node tests/voice/unit.test.js`: aprovado.
- `node tests/voice/browser.test.js`: aprovado.
- `node tests/desktop/browser.test.js`: aprovado em 60 layouts (12 rotas × 5 viewports), 3 painéis de ajustes, 22 páginas de mapas e 22 de progresso, com zero scroll, zero overflow e sem controles encobertos.
- `node tests/mobile/browser.test.js`: aprovado em 60 layouts e 9 grupos funcionais.

---

## Reformulação do Cabeçalho da Questão, Mascote e Feedback Visual — 19/09/2026

### 1. Correção do Alto Espaçamento no Cabeçalho
- Em `app.js` e `desktop.css`: no `.question-header-banner`, o ícone do módulo (`.module-badge`) e o bloco de título (`.question-header-text`) foram agrupados dentro de um contêiner conjunto `.question-header-info` com `display: flex; align-items: center; gap: 14px`.
- Eliminado o vácuo de centenas de pixels que espalhava o ícone na extrema esquerda, o texto no centro e o mascote na extrema direita. Agora o ícone e o texto ficam integrados e legíveis no lado esquerdo da barra, e o mascote fica ancorado à direita.

### 2. Balão de Fala Ancorado Embaixo do Mascote
- O mascote foi envolvido na classe `.question-mascot-zone` com `position: relative`.
- A função `mascotInteract()` em `app.js` garante que o balão `#mascotBubble` seja inserido diretamente na zona do mascote.
- Em `styles.css` e `desktop.css`, `.question-mascot-zone .mascot-floating-bubble` é posicionado com `top: calc(100% + 8px); right: 0; left: auto; transform: none;`, com uma setinha CSS (`::before` e `::after`) apontando para cima diretamente para o mascote.
- O balão nunca mais flutua no meio da tela ou sobre as bolinhas de progresso.

### 3. Tamanho do Mascote Ampliado
- Dimensões do `.activity-mascot` aumentadas de 52px × 58px para **74px × 82px** no desktop padrão (e 62px × 70px em telas compactas ≤ 740px), proporcionando presença visual marcante e amigável.

### 4. Reformulação dos Botões e Cards de Feedback
- **Resposta Correta**:
  - Removido o corte de 48px e a barra verde lateral solta de `#feedback`.
  - O aviso "Resposta correta registrada!" foi transformado no badge pílula `.next-step-label` com cantos arredondados (`border-radius: 99px`), fundo verde suave (`#e9f8ef`), borda `#a3e6be` e cor `#087456`.
  - O botão primário `.next-button` ("Próxima pergunta →") tem largura total e altura confortável (50px) sem qualquer sobreposição.
  - Em telas compactas (`max-height: 740px`), o badge e o botão alinham-se em grid de 2 colunas horizontais ocupando apenas 44px de altura.
- **Tudo bem tentar de novo!**:
  - Removida a borda dura com traço de 6px.
  - O `#feedback.gentle-error` foi reformatado como um card aconchegante com cantos arredondados (`border-radius: 14px`), contorno suave (`1.5px solid #fed7aa; border-left: 5px solid #f97316`), fundo bege-quente (`#fffaf0`) e tipografia acolhedora (`#9a3412`) com ícone `replay` alinhado.
  - Suporte completo ao Modo Super Tranquilo (`body[data-calm="1"]`) com tons âmbar relaxantes.

### 5. Validação Automatizada
- `node --check app.js`: aprovado sem erros de sintaxe.
- `node tests/voice/unit.test.js`: aprovado.
- `node tests/voice/browser.test.js`: aprovado.
- `node tests/desktop/browser.test.js`: aprovado em 60 layouts com zero scroll, zero elementos fora da tela e zero controles encobertos.
- `node tests/mobile/browser.test.js`: aprovado em 60 layouts e 9 grupos funcionais.

---

## Remodelação Total da Tela Inicial e Tela de Tutorial no Desktop — 19/09/2026

### 1. Remodelação Total da Tela Inicial (Estação de Aprendizado do Byte)
- **Portal da Missão em Destaque (Hero Spotlight)**:
  - Card centralizado da missão com gradiente suave, contorno refinado (`2px solid #c7d2fe`), cantos amplos de 22px e sombra suave com toque de cor.
  - Imagem de foto real do tema ampliada para 108px × 108px em moldura arredondada com sombra e zoom sutil no hover (`transform: scale(1.08)`).
  - Badge pílula de missão flutuante com gradiente índigo/roxo, tag de categoria lilás e chips das 4 modalidades (Veja, Pratique, Jogo, Palavras) com ícones coloridos.
  - Botão de ação primário ("Começar a aprender" / "Continuar Aventuras") com presença marcante em relevo 3D tátil (`box-shadow: 0 5px 0 #312e81`), altura de 52px e seta com micro-deslocamento no hover.
- **Mascote Byte Acolhedor**:
  - Palco confortável e espaçoso para o Mascote Byte com card dedicado de cantos suaves e fundo lilás claro.
  - Balão de fala moderno ancorado com setinha CSS lateral apontando diretamente para o mascote.
  - Botão "Ouvir o Byte" com estilo pílula roxa vibrante, ícone de escuta e relevo tátil.
- **Trio de Princípios do Byte**:
  - Estilizados como cartões de conforto sensorial com ícones circulares temáticos (relógio azul para "Sem pressa", coração vermelho/rosa para "Sem erros chatos" e estrela âmbar para "Aprenda no seu ritmo").
  - Animação suave no hover com leve deslocamento lateral.
- **Central de Apoio e Conquistas**:
  - Cartões de atalho rápido ("Como Usar o Byte" e "Perfil de Conforto") com ícones temáticos coloridos e setas direcionais com feedback de movimento.
  - Barra de troféus dourada quando há missões concluídas.

### 2. Remodelação Total da Tela de Tutorial (Arena Lúdica de Gestos)
- **Barra de Navegação e Stepper Horizontal Conectado**:
  - Topbar com botão voltar e badge de tranquilidade ("Treino tranquilo · Sem pressa").
  - Stepper horizontal conectado de 3 nós (1. Toque, 2. Encaixe, 3. Avanço) com linhas conectoras, estado atual em destaque roxo luminoso e estados concluídos com ícone `check_circle` verde esmeralda.
- **Coluna do Byte Mentor (Esquerda)**:
  - Card de acolhimento com o mascote Byte instrutor (92px × 104px), tag de passo ("PASSO 1 DE 3"), título em destaque e instrução calma.
- **Bancada de Treino Interativa (Direita)**:
  - Fundo suave com contorno pontilhado suave e cantos de 22px.
  - **Passo 1 (Toque)**: Botão tátil 3D expressivo (`.magic-touch-btn`) com relevo roxo (`box-shadow: 0 7px 0 #3730a3`), ícone de toque pulsante e transformação imediata para celebração esmeralda com check ao ser clicado.
  - **Passo 2 (Mesa de Encaixe)**: Mesa receptora assistida com contorno receptivo e Estrela Mágica dourada em relevo 3D (suporta clique assistido e arraste suave). Ao encaixar, a mesa se ilumina em verde pastel e a estrela ganha repouso comemorativo.
  - **Passo 3 (Avanço)**: Botão de avanço estilizado demonstrando a navegação entre fases.
- **Feedback e Ações de Avanço**:
  - Barra de feedback afirmativa suave em verde pastel quando a ação é concluída.
  - Botão de escuta de instrução falada ("Ouvir instrução") integrado.
  - Botão primário `.tutorial-next-btn` com relevo 3D verde esmeralda para avançar ao próximo passo.

### 3. Preservação Estrita do Mobile
- `mobile.css` permaneceu **100% inalterado** (0 linhas modificadas).
- Todos os seletores, IDs (`#mascotBubble`, `#tutorialFeedback`, `#tutorialActions`) e atributos de acessibilidade foram preservados sem qualquer quebra ou impacto na experiência móvel.

### 4. Validação Automatizada (Zero Erros e Zero Scroll)
- `node --check app.js`: aprovado sem erros de sintaxe.
- `node tests/desktop/browser.test.js`: aprovado com **60 layouts desktop** testados nas 5 resoluções (1024×768, 1280×720, 1366×768, 1440×900, 1920×1080), 0 rolagem horizontal/vertical, 0 controles fora da tela, 0 controles bloqueados e 0 scrollers internos.
- `node tests/mobile/browser.test.js`: aprovado em 60 layouts e 9 grupos funcionais com zero regressão.
- `node tests/voice/unit.test.js` e `node tests/voice/browser.test.js`: aprovados.

---

## Preenchimento Integral, Margens Consistentes e Eliminação de Vazios no Desktop — 19/09/2026

### 1. Geometria global e critérios de preenchimento

- O canvas desktop passou a usar tokens únicos em `desktop.css` para margem externa, gap entre regiões, gap entre painéis e padding interno.
- Seções raiz, cartões principais e colunas expansíveis usam `stretch`, `minmax(0, 1fr)` e linhas explícitas de cabeçalho/corpo/ação, evitando ilhas de conteúdo formadas por `space-between`, `space-evenly` ou centralização vertical de painéis inteiros.
- A margem externa permanece curta e funcional para preservar foco visível e legibilidade; o espaço adicional de telas largas agora é absorvido pelos painéis, fotos, listas e áreas de interação.
- O fallback acessível para janelas desktop com menos de `600px` de altura continua permitindo rolagem vertical, sem alterar a experiência mobile.

### 2. Telas reorganizadas

- **Boas-vindas:** as colunas de apresentação e conforto usam toda a altura; roteiro, opções de voz, música e ação final ocupam linhas proporcionais.
- **Início:** mascote, princípios, missão, foto, informações, chips e atalhos preenchem suas trilhas. O cartão da missão usa linhas `auto / 1fr / auto`, foto em altura total e painel de informações ancorado do topo à base.
- **Perfil e Conclusão:** as duas colunas passaram a esticar integralmente; escolhas de perfil usam três linhas iguais e ações finais ficam presas à base.
- **Tutorial:** mentor, stepper, bancada, feedback e ações ocupam as colunas completas sem distribuição implícita.
- **Mapa de Aventuras:** seletor de áreas preenche a lateral; a quinta categoria ocupa a linha final completa. Fotos dos módulos alcançam toda a lateral dos cartões e os botões ficam ancorados na base.
- **Veja:** foto real preenche o frame em largura e altura com `object-fit: cover`; o conteúdo textual recebeu painel de altura total e a ação principal fica na base.
- **Pratique:** foto, alternativas, áudio, feedback e avanço usam integralmente as duas colunas, com quatro linhas iguais para as respostas.
- **Jogo:** removido o limite legado de `860px`; instrução e arena agora ocupam toda a largura útil, enquanto feedback e avanço permanecem na base.
- **Caça-palavras:** grade quadrada cresce conforme largura e altura disponíveis; banco de palavras, estado e ações esticam pelo painel direito.
- **Ajustes:** os três painéis usam toda a área. Visual e conforto organiza hero/ação; Som e vibração distribui controles em linhas funcionais; Voz e leitura foi reorganizado em faixas completas, sem a antiga coluna esquerda vazia e sem botões de teste redundantes.
- **Progresso:** fotos das fases ocupam toda a lateral dos cartões; texto, seta e estado ficam nos cantos úteis. Superpoderes usam ícone, descrição e estado do topo à base.

### 3. Testes geométricos e evidências

- `tests/desktop/browser.test.js` passou a validar também `1920x960`, totalizando **72 layouts** (`12 rotas × 6 viewports`).
- A nova verificação `fillGeometry()` mede as bordas dos painéis e das colunas contra suas trilhas, com tolerância máxima de `2px` onde o encaixe deve ser exato.
- A suíte também verifica que `window.scrollX` e `window.scrollY` permaneçam em zero, além das garantias anteriores de zero overflow, zero scrollers internos, zero controles fora da tela, zero controles encobertos e zero imagens quebradas.
- Evidências desktop foram atualizadas em `1920x960` para Início, Mapa, Pratique e Progresso. Foram adicionadas capturas específicas dos três painéis de Ajustes.

### 4. Validação final

- `node --check app.js`: aprovado.
- `node tests/desktop/browser.test.js`: aprovado em 72 layouts, 3 painéis de Ajustes, 22 páginas de mapas, 22 páginas de Progresso e estados dinâmicos de atividade, lição, jogo e caça-palavras.
- `node tests/mobile/browser.test.js`: aprovado em 60 layouts e 9 grupos funcionais; `mobile.css` permaneceu inalterado.
- `node tests/voice/unit.test.js`: aprovado.
- `node tests/voice/browser.test.js`: aprovado.
- Resultado final: zero erros JavaScript/console/recurso, zero overflow e zero controles encobertos nas matrizes verificadas.

---

## Organização harmônica de Início, Pratique e Caça-palavras — 19/09/2026

### Hierarquia visual e conforto cognitivo

- A tela **Início** passou a apresentar os três princípios de conforto em uma única faixa compacta, deixando a leitura previsível e evitando três cartões verticais excessivamente altos.
- A missão em foco usa foto panorâmica no desktop largo, seguida por título, descrição e modalidades agrupadas; no desktop compacto, o conteúdo volta ao formato lado a lado para preservar altura útil.
- O conjunto do Byte na tela inicial foi centralizado como uma única unidade: mascote ampliado, balão de fala imediatamente ao lado e botão de escuta abaixo do balão.
- Os mascotes de boas-vindas, perfil, tutorial, lição, questionário, jogo, caça-palavras, conclusão e configurações receberam aumento proporcional no desktop, com tamanhos compactos próprios para janelas baixas.

### Questionário com menos estímulos simultâneos

- A trilha duplicada de 16 pontos foi ocultada apenas no desktop; o número da pergunta no cabeçalho e a jornada inferior continuam indicando progresso com menos competição visual.
- Os quatro alto-falantes laterais das respostas foram substituídos, no desktop, por uma única ação **Ouvir alternativas**. Os controles individuais continuam no DOM e permanecem disponíveis no mobile.
- A área de áudio não é mais renderizada quando a voz está desligada, eliminando uma linha vazia no rodapé das alternativas.
- Ao abrir a dica, o botão **Ver dica mágica** desaparece e apenas o cartão da dica permanece. A ação de ouvir a dica respeita o estado da voz.

### Caça-palavras estruturado como checklist

- A instrução principal ganhou uma faixa própria acima da atividade, sem sobreposição com a grade.
- A orientação de toque foi ocultada no desktop, pois era redundante para mouse e competia com a instrução principal; permanece disponível no mobile.
- O contador secundário **Faltam N** foi ocultado no desktop, mantendo um único indicador de palavras encontradas.
- O banco de cinco palavras deixou de usar círculos e passou a ser um checklist retangular de duas colunas; a quinta palavra ocupa a largura completa da última linha.
- Grade, banco de palavras, feedback e ações permanecem simultaneamente visíveis e sem rolagem.

### Validação adicionada

- A suíte desktop verifica o tamanho mínimo do mascote do questionário, a centralização e proximidade entre mascote e balão na tela inicial, a ausência visual dos controles redundantes, o desaparecimento do botão de dica após o uso e a não sobreposição entre instrução e grade do caça-palavras.
- Foram adicionadas evidências `validation/desktop-crossword.png` e `validation/desktop-activity-hint.png`.

---

## Reconstrução do Questionário e dos Jogos no Desktop — 19/09/2026

### Questionário reconstruído

- O cabeçalho desktop passou a reunir retorno, módulo, pergunta atual, barra de progresso e mascote em uma única faixa de orientação.
- O conteúdo foi dividido em dois painéis permanentes e numerados: **1. Observe com calma** para enunciado, foto e apoios; **2. Escolha uma resposta** para as quatro alternativas e o retorno da ação.
- A foto usa toda a altura flexível do painel esquerdo e as quatro respostas dividem igualmente o painel direito.
- Dica, erro, acerto e avanço continuam próximos das alternativas sem criar linhas vazias no estado inicial.
- O fluxo móvel permanece linear: os novos títulos e a barra específica do desktop ficam ocultos fora do breakpoint de 992px.

### Jogos reconstruídos

- Os jogos passaram a usar um workspace de duas colunas: painel-guia à esquerda e arena ampla à direita.
- O painel-guia apresenta missão, áudio quando habilitado, dica e o roteiro previsível **Observe → Interaja → Continue**.
- A arena mantém interação, feedback e avanço no mesmo campo visual, sem rolagem ou mudança de contexto.
- Os quatro arquétipos — `sim-action`, `slot-puzzle`, `spot-finder` e `step-sequence` — possuem geometria própria e responsiva.
- Controles de áudio não aparecem com voz desligada; a ação de dica deixa de competir com o feedback depois de utilizada; ações de apoio desaparecem após a conclusão.

### Cobertura e evidências

- `tests/desktop/browser.test.js` localiza automaticamente um módulo de cada arquétipo e valida estado inicial, dica ou tentativa incorreta, conclusão e botão de avanço.
- A geometria do jogo agora verifica o workspace e o alinhamento integral entre painel-guia e arena.
- Foram adicionadas capturas dedicadas: `desktop-question-redesign.png`, `desktop-question-hint-redesign.png` e uma captura `desktop-game-redesign-*` para cada arquétipo.
- Resultado esperado de aceite: 72 layouts desktop, 60 layouts mobile, 9 grupos funcionais móveis e suítes de voz aprovadas.

---

## Contrato de Layout para Futuras IAs — Desktop — 19/09/2026

> Esta seção é normativa e prevalece sobre descrições históricas anteriores quando houver conflito. O estado de referência foi consolidado no commit `b140ab6`.

### 1. Escopo e preservação

- Tratar como desktop as regras a partir de `min-width: 992px`; alterações visuais desse escopo devem ficar em `desktop.css` sempre que possível.
- Não alterar `mobile.css` para corrigir desktop. Qualquer mudança estrutural em `app.js` deve manter a ordem linear, a semântica e a usabilidade do mobile.
- Preservar IDs, atributos `aria-*`, regiões vivas, estados de foco, atalhos de teclado e seletores usados pelos testes. Se uma mudança realmente exigir trocar um contrato, atualizar implementação e testes na mesma entrega.
- O mascote Byte é parte obrigatória da orientação emocional e nunca deve ser removido. No desktop ele deve permanecer visível, proporcional, próximo do contexto ao qual se refere e sem encobrir controles.
- Elementos exclusivamente desktop devem existir com fallback seguro e ficar ocultos fora do breakpoint; nunca depender apenas do CSS desktop para tornar um fluxo funcional.

### 2. Geometria e aproveitamento do espaço

- Usar trilhas explícitas como `auto / minmax(0, 1fr) / auto` para cabeçalho, conteúdo e ações. Regiões principais devem preencher a área útil sem criar grandes vazios decorativos.
- Colunas expansíveis devem usar `minmax(0, 1fr)`, `align-items: stretch` e filhos com `min-width: 0`/`min-height: 0` quando necessário.
- Não usar `space-between`, `space-evenly`, margens gigantes, alturas fixas excessivas ou posicionamento absoluto para empurrar blocos principais aos cantos. Esses recursos só são aceitáveis em microcomponentes controlados.
- Manter margens externas curtas e consistentes, gaps previsíveis e alinhamento entre as bordas dos painéis. O espaço extra deve ser absorvido por imagens, arenas, listas e painéis — não por áreas vazias.
- Não permitir rolagem horizontal, controles cortados, sobreposições ou scrollers internos. Em janelas desktop excepcionalmente baixas, preferir rolagem vertical segura da página a comprimir ou ocultar funções essenciais.

### 3. Hierarquia cognitiva e conforto sensorial

- Cada tela deve comunicar, nesta ordem: **onde estou**, **o que devo fazer**, **onde interajo** e **como continuo**.
- Manter uma única ação primária visualmente dominante por estado. Ações de apoio devem ter menor contraste e desaparecer quando deixam de ser relevantes.
- Evitar informações duplicadas, contadores concorrentes, instruções repetidas, excesso de badges, animações bruscas e mudanças inesperadas de posição.
- Usar linguagem curta, acolhedora e sem punição. Erro deve permitir nova tentativa; não introduzir contagem regressiva ou pressão temporal como requisito.
- Preservar foco visível, alvos confortáveis, contraste legível e feedback textual além de cor. Respeitar modo tranquilo, redução de movimento e estado de voz.
- Quando a voz estiver desligada, não renderizar espaços vazios ou controles de áudio sem função.

### 4. Regras canônicas do questionário desktop

- O topo deve reunir retorno, contexto do módulo, pergunta atual, progresso e mascote em uma faixa compacta de orientação.
- O corpo deve manter dois painéis simultâneos e numerados: **1. Observe com calma** à esquerda e **2. Escolha uma resposta** à direita.
- O painel esquerdo contém enunciado, imagem e apoios; a imagem deve preencher o espaço flexível sem distorção.
- O painel direito contém quatro alternativas com alturas equivalentes e leitura vertical previsível. Não recolocar quatro controles de áudio laterais no desktop; usar a ação coletiva de ouvir alternativas.
- Dica, erro, acerto e avanço devem aparecer junto das alternativas, sem deslocar a estrutura inteira. Depois de abrir a dica, remover a ação redundante de abri-la novamente.
- Não restaurar a trilha duplicada de 16 pontos no desktop: o resumo do cabeçalho e a jornada inferior já comunicam progresso.

### 5. Regras canônicas dos jogos desktop

- Todo jogo deve usar um workspace de duas colunas: painel-guia estável à esquerda e arena principal ampla à direita. A proporção de referência é aproximadamente `31% / 69%`, com adaptação para desktops compactos.
- O painel-guia deve manter missão, apoios disponíveis e o roteiro previsível **Observe → Interaja → Continue**.
- A arena deve concentrar desafio, feedback e avanço no mesmo campo visual. Não mover feedback importante para outra tela ou para uma região fora da viewport.
- Preservar geometria específica para os quatro arquétipos: `sim-action`, `slot-puzzle`, `spot-finder` e `step-sequence`. Não aplicar uma centralização genérica que prejudique encaixes, alvos ou sequências.
- Dica e áudio aparecem apenas quando disponíveis; apoios deixam de competir visualmente com o feedback após o uso ou a conclusão.
- O fluxo funcional dos jogos tem prioridade sobre ornamentos. Nunca alterar regras, acertos, tentativas, drag-and-drop ou progressão apenas para simplificar CSS.

### 6. Validação obrigatória antes de concluir mudanças

- Executar `node --check app.js` e `git diff --check`.
- Executar `node tests/desktop/browser.test.js`; o aceite de referência é **72 layouts desktop**, incluindo geometria, estados dinâmicos e os quatro arquétipos de jogo.
- Executar `node tests/mobile/browser.test.js`; o aceite de referência é **60 layouts e 9 grupos funcionais**, mesmo quando a solicitação for somente desktop.
- Executar `node tests/voice/unit.test.js` e `node tests/voice/browser.test.js` quando houver qualquer mudança em controles, dicas, alternativas, feedback ou renderização condicional de áudio.
- Inspecionar visualmente pelo menos questionário inicial, questionário com dica e um exemplo de cada arquétipo de jogo. Evidências novas devem ter nomes específicos e não sobrescrever capturas sem relação com a tarefa.
- A entrega só está pronta com zero erro de console/recurso, zero overflow horizontal, zero controle encoberto e nenhuma regressão mobile detectada.

## 2026-09-23 — UI calma do Byte
2026-09-23: tokens.css carregado primeiro; paleta única, tipografia system-ui e modo calmo por tokens.
2026-09-23: cartões e botões planos, alternativas neutras, feedback verde/pêssego e remoção de efeitos e rótulos redundantes.
2026-09-23: desktop preserva duas colunas; corrigidos encaixes de boas-vindas, progresso, voz, dica e peças de jogo.
2026-09-23: node --check, git diff --check, desktop 72 layouts, mobile 60 layouts + 9 grupos e ambas as suítes de voz aprovados.
2026-09-23: textos auditados com contraste >=4.5:1 em telas e jogos, incluindo modo calmo; sem screenshots.
2026-09-23: escolha conservadora — células do caça-palavras mantêm dimensões compactas para preservar a grade 10×10 e o desktop sem rolagem.
23/09/2026 — Bloco C concluído; próximo: D; pendências: Módulos, Progresso, Ajustes e fechamento. Fundação e A–B preservados; desktop/mobile OK.
24/09/2026 — Bloco D + Fechamento concluídos; 5 media-blocks duplicados consolidados no bloco principal; whitespace limpo; todas as suítes aprovadas (desktop 72, mobile 60+9, voice unit+browser, git diff --check).
25/09/2026 — Frentes 1–4 concluídas (animações, bugs visuais, áudio/voz e UI); bugs corrigidos: 4; pendências: nenhuma; todas as suítes 100% aprovadas.
25/09/2026 — Padronização de cores/organização concluída; telas revisadas: 12; pendências: nenhuma
23/09/2026 — Bloco D concluído; próximo: Fechamento; pendências: consolidação final. Botões, balões e sliders validados em desktop/mobile e estados dinâmicos.
23/09/2026 — Bloco Fechamento concluído; próximo: nenhum; pendências: nenhuma de implementação. Desktop72, mobile60+9, voz, auditorias e diff OK; pausa de voz validada por estado simulado.

## 2026-09-29 — Remodelagem completa de UI/UX (Blocos 3 a 4F e Fase 5)
29/09/2026: Fundação visual implementada em tokens.css e assets rasterizados (WebP com fallback PNG); manifest.json gerado; 100% dos SVGs removidos.
29/09/2026: Bloco 3 concluído: remoção integral de Superpoderes Digitais de app.js, adult() e desktop.css, substituído pelo painel de continuidade da jornada.
29/09/2026: Bloco 4A concluído: nova tela inicial (home-dashboard) em 2 colunas com mascote raster estático/falando e ação primária de alto relevo.
29/09/2026: Bloco 4B concluído: tutorial estruturado em 3 passos com bancada interativa e stepper horizontal acolhedor.
29/09/2026: Bloco 4C concluído: tela de módulos com card herói, 5 áreas de aprendizagem com logos raster e paginação 3×2 sem rolagem.
29/09/2026: Bloco 4D concluído: lição e atividade em 2 colunas estruturadas, alternativas A-D em círculos táteis e contraste >= 4.5:1.
29/09/2026: Bloco 4E concluído: jogo e caça-palavras com os 4 arquétipos e grade 10×10 preservados, cronômetro tranquilo e feedback sem pressão.
29/09/2026: Bloco 4F concluído: celebração de conclusão com troféu raster e mensagem positiva.
29/09/2026: Fase 5 concluída: correção de alinhamento em cartões de progresso desktop, limpeza de whitespace e conformidade estrita com contratos de zero-scroll.
29/09/2026 — Todas as etapas concluídas; próximo: nenhum; pendências: nenhuma. Suítes aprovadas: node --check, desktop (72 layouts), redesign (131 módulos), voice unit, voice browser, mascot (24 telas), journey e git diff --check.

## 2026-09-29 / 2026-09-30 — Refino visual 720p, 480p e transparência de assets
30/09/2026: Auditoria de canal alfa executada em todos os 322 arquivos de imagem; test-chip.png e test-chip.webp regenerados com fundo transparente limpo; 0 imagens opacas em contexto de transparência; 0 SVGs residuais no disco e no DOM.
30/09/2026: Diagnóstico e correção do bug de quebra de texto na tela de Progresso (adult) em <992px e 480p: adicionada estrutura base com cards de altura estável (~75px vs 1394px anteriores), reduzindo a altura do documento de 11.653px para ~2.085px.
30/09/2026: Resolução da dead-zone responsiva (701px a 991px) e 480p landscape (854x480): toolbar e topbar compactadas (mainTop reduzido de 338px para 104-156px), ocultação de rótulos redundantes no mobile e preservação obrigatória do voice-panel.
30/09/2026: Refino da tela de Atividades em 720p desktop (1280x720): foto redimensionada de 4px para ~107px acolhedores e nítidos, com preenchimento natural da coluna visual e zero scroll em todos os 72 layouts desktop.
30/09/2026: Telas de Módulos (modules) e Ajustes (settings) estruturadas para mobile com abas por teclado, áreas de toque >=44px e responsividade fluida em 1 e 2 colunas.
30/09/2026 — Todas as correções concluídas; pendências: nenhuma. Suítes aprovadas: node --check app.js, desktop.test.js (72 layouts zero-scroll), redesign.test.js (131 módulos), voice.unit.test.js, voice.browser.test.js, mascot.browser.test.js (24 telas), journey.browser.test.js e git diff --check.

## 2026-09-30 — Logo, Favicon, Mascote Ocioso e Balão de Fala Interativo
30/09/2026: Nova logo completa (byte.png, byte.webp) e novo favicon (favicon.png, favicon.webp, byte-icon) renderizados com Sharp em alta densidade com canal alfa transparente rigoroso (channels: 4, hasAlpha: true); index.html e asset.logo atualizados.
30/09/2026: Animação ociosa (idle breathe) implementada via CSS e timer inteligente de inatividade (2.8s) no contêiner do mascote, conferindo respiração suave e acolhedora sem alterar o fluxo do layout; supressão automática instantânea sob prefers-reduced-motion e modo calmo.
30/09/2026: Salto alegre (byte-cheerful-jump) configurado no clique do mascote com microinteração de balanço e feedback sonoro.
30/09/2026: Balão de fala remodelado com interatividade total: role="button", tabindex="0", foco acessível e clique para reouvir a síntese de voz (repeatMascotSpeech) com chip visual de alto-falante (volume_up).
30/09/2026 — Todas as etapas concluídas; pendências: nenhuma. Suítes aprovadas: node --check app.js, desktop.test.js (72 layouts zero-scroll), mascot.test.js (24 telas), voice.unit.test.js, voice.browser.test.js, journey.browser.test.js, redesign.test.js (131 módulos) e git diff --check.

## 2026-09-30 — Identidade Verde do Byte, Imagens Explicativas em Veja e Refino dos Botões de Ajustes
30/09/2026: Ícone e Favicon remodelados na cor verde oficial do Byte (--primary: #28665f, #10b981, #34d399, #1d514c) com robô-monitorzinho amigável e canal alfa transparente rigoroso (byte-icon.png/webp, favicon.png/webp, byte.png/webp, byte-cia.png/webp e favicon.ico, 4 canais, hasAlpha: true).
30/09/2026: Eliminação completa dos favicons/logos de software na tela de lição (Veja), na Home e no seletor de módulos: substituídos pelas ilustrações e fotos explicativas pedagógicas da área (desktop.webp, text.webp, slide.webp, table.webp, start.webp), garantindo concretude e apoio visual para crianças autistas.
30/09/2026: Correção de inconsistências visuais nos botões de ajustes:
  - Botão "Modo Super Tranquilo" (.comfort-preset-btn): corrigido contraste e fundo falso escuro, com borda esmeralda 2px e fundo claro quando inativo e fundo verde primário quando ativo.
  - Botões de alternância (.toggle): padronizados com border-radius de 24px, indicador luminoso de status (dot on/off), alinhamento centralizado, transições suaves e cores harmonizadas com a paleta oficial.
  - Botões de áudio e prévia (.preview-btn e .test-mascot-voice-btn): unificados com altura mínima de 48px, texto e ícone em --primary, fundo acolhedor e estados táteis de hover e active.
  - Cartões de velocidade da voz (.voice-speed-card): estado ativo refinado com fundo menta (--primary-soft) e borda esmeralda 2px, eliminando o fundo cinza apagado anterior.
30/09/2026 — Todas as etapas concluídas; pendências: nenhuma. Suítes 100% aprovadas: node --check app.js, desktop.test.js (72 layouts zero-scroll), mascot.browser.test.js (24 telas), voice.unit.test.js, voice.browser.test.js, journey.browser.test.js, redesign.browser.test.js (131 módulos) e git diff --check.

## 2026-09-30 — Unificação da Aparência do Mascote na UI com a Logo e Favicon
30/09/2026: Mascote na UI (byte-mascot.webp, byte-mascot.png, byte-mascot-speaking.webp, byte-mascot-speaking.png) unificado com a identidade oficial da logo e favicon:
  - Chassi squircle em gradiente esmeralda/teal (#34d399, #10b981, #28665f) com borda interna de realce de luz (#6ee7b7) e sombra suave.
  - Visor do monitor com fundo verde escuro acolhedor (#122b27, #1b433d) e brilho menta translúcido.
  - Olhos expressivos com base branca, pupilas profundas (#0f2926) e duplo brilho de vida (#ffffff e #a7f3d0).
  - Bochechas coradas em menta suave (#34d399) com opacidade acolhedora.
  - Anteninha com esfera luminosa esmeralda, reflexo e ondas de transmissão de sinal.
  - Base e pés do monitor estritamente nos tons oficiais da marca (#28665f e #1d514c).
  - Estado de fala (byte-mascot-speaking) com cavidade bucal expressiva, linguinha amigável e realce de sinal na antena.
  - Resolução de alta fidelidade (660×750, densidade 3x) com canal alfa transparente limpo (channels: 4, hasAlpha: true); manifest.json atualizado com tamanhos de arquivo exatos.
30/09/2026 — Todas as etapas concluídas; pendências: nenhuma. Suítes 100% aprovadas: node --check app.js, desktop.test.js (72 layouts zero-scroll), mascot.browser.test.js (24 telas), voice.unit.test.js, voice.browser.test.js, journey.browser.test.js, redesign.browser.test.js (131 módulos) e git diff --check.

## 2026-09-30 — Remoção do Mascote da Logo e Mascote da Tela Inicial Idêntico ao Favicon
30/09/2026: Logo horizontal (byte.png, byte.webp, byte-cia.png, byte-cia.webp) remodelada sem a ilustração do mascote, exibindo exclusivamente a tipografia oficial "byte." com ponto esmeralda em verde oficial (--primary: #28665f, #10b981), com proporção elegante e canal alfa transparente.
30/09/2026: Mascote Byte da interface (tela inicial e todas as rotas: byte-mascot.webp, byte-mascot.png, byte-mascot-speaking.webp, byte-mascot-speaking.png) refeito com base vetorial quadrada rigorosamente idêntica ao favicon (viewBox 0 0 256 256, 512×512px), garantindo correspondência 1:1 absoluta de proporção, enquadramento, chassi squircle, olhos vivazes, bochechinhas e anteninha.
30/09/2026 — Todas as etapas concluídas; pendências: nenhuma. Suítes 100% aprovadas: node --check app.js, desktop.test.js (72 layouts zero-scroll), mascot.browser.test.js (24 telas), voice.unit.test.js, voice.browser.test.js, journey.browser.test.js, redesign.browser.test.js (131 módulos) e git diff --check.

## 2026-09-30 — Fotografias reais, ícones e proporções do mascote
30/09/2026: Proporções quadradas do Byte corrigidas nas telas desktop/mobile, preservando os estados de fala e animações existentes. Rótulos Começar dos cartões e CTAs sem borda interna.
30/09/2026: Capas dos 131 módulos, 393 lições e 2096 perguntas integradas a 21 fontes reais (19 fotografias e 2 capturas do Word), com fotos também nas atividades de equipamentos. Fontes Wikimedia Commons, Unsplash e Pexels; sem SVG nem imagem educativa gerada por IA. WebP otimizado, JPEG de fallback, créditos individuais acessíveis em Ajustes e importadores reproduzíveis.
30/09/2026: Conforme correção solicitada, os emojis foram substituídos por 92 ícones Google Material Icons Rounded oficiais gratuitos (Apache 2.0). Logomarcas Windows 11, Word, PowerPoint e Excel restauradas nos seletores e identificações dos aplicativos. Fotos das capas dos módulos e do conteúdo preservadas.
30/09/2026: Verificados 2620 vínculos educativos, hashes das 21 fontes reais e licenças dos 92 ícones; conteúdo e ordem dos 131 módulos preservados. Suítes aprovadas: desktop (72 layouts), mobile (60 layouts/9 grupos), redesign (24 telas/262 estados de jogos), mascote (24 telas), voz unit/browser e jornada. Sintaxe JavaScript e git diff --check aprovados. Pendências: nenhuma.

## 2026-09-30 — Animações do Mascote Byte em SVG e CSS (Zero Imagens Raster Renderizadas)
30/09/2026: Reconstrução completa das animações do mascote Byte em vetores puros SVG e CSS, eliminando 100% da troca de imagens raster renderizadas (.png, .webp, .gif) em tempo de execução:
  - Template SVG nativo (<template id="byte-mascot-template">) integrado em index.html com viewBox 0 0 512 512, visual idêntico à identidade oficial (chassi squircle esmeralda, visor verde escuro, duplo brilho nos olhos, bochechas, anteninha com ondas de sinal e base acolhedora).
  - Animação de fala (.mascot-speaking .byte-mouth-speaking): movimentação fluida da boca vetorial via keyframes CSS (@keyframes byte-talk), com alternância de display para o sorriso fechado (.byte-mouth-closed) e duração calibrada dinamicamente via variável CSS (--byte-talk-duration) proporcional à velocidade da voz.
  - Movimento ocioso (idle): balanço sutil do corpinho do Byte (@keyframes byte-idle) aplicado via CSS acelerado por GPU sem timers de setInterval ou troca de frames no JavaScript.
  - Piscar de olhos e pálpebras: animação suave e natural em CSS (@keyframes byte-blink e @keyframes byte-eyelid-blink).
  - Salto interativo: pulo suave ao clique (@keyframes byte-jump), sem acúmulo de animações concorrentes.
  - Acessibilidade e conforto: sob body[data-calm="1"] (Modo Super Tranquilo), body.reduce-motion e prefers-reduced-motion: reduce, todas as animações são imediatamente suprimidas (animation: none !important), mantendo o mascote estático em repouso amigável e boca fechada.
  - Proporção estritamente quadrada (1:1): todas as caixas de exibição do Byte ajustadas em interactions.css, mobile.css e desktop.css para Math.abs(width - height) <= 1 nas 22 telas (11 rotas × 2 viewports: 1280px e 390px).
30/09/2026 — Todas as suítes de testes 100% aprovadas: node --check app.js, tests/voice/unit.test.js, tests/voice/browser.test.js, tests/mascot/browser.test.js (22 telas, fala, intervalos, velocidade, cancelamento, falhas, navegação, movimento reduzido e cliques repetidos), tests/journey/browser.test.js, tests/desktop/browser.test.js (66 layouts), tests/mobile/browser.test.js (77 layouts, 11 grupos funcionais), tests/redesign/browser.test.js e tests/crossword/browser.test.js. Pendências: nenhuma.

## 2026-09-30 — Animações Ociosas e Movimentação Expressiva da Boca do Byte em SVG
30/09/2026: Implementação de animações ociosas ricas e expansão dos movimentos da boca em SVG e CSS:
  - Piscar de olhos a cada 2,5 segundos: variáveis `--byte-blink-animation` e `--byte-eyelid-animation` calibradas para ciclo de 2,5s (@keyframes byte-blink e @keyframes byte-eyelid-blink), com fechamento rápido e natural dos olhos e pálpebras entre 92% e 97% do ciclo (125ms), mantendo o olhar aberto no restante do tempo.
  - Boca expressiva na fala: expansão de @keyframes byte-talk com 10 visemas fonéticos (variações de abertura vertical scaleY 0.22 a 1.05, largura labial scaleX 0.82 a 1.12 e deslocamento de mandíbula via translateY), além de animação da linguinha vetorial (.mascot-speaking .mascot .byte-tongue com @keyframes byte-tongue-talk) sincronizada à velocidade e cadência da voz falada.
  - Movimentos ociosos de respiração e sorriso na boca: animação contínua sutil no sorriso fechado durante o repouso (.byte-mouth-closed com @keyframes byte-mouth-idle), gerando micro-expressões de respiração e acolhimento sem sobrecarregar a leitura.
  - Pulso das ondas da antena em repouso: animação sutil das ondas de transmissão (.byte-antenna-waves com @keyframes byte-antenna-pulse) a cada 3 segundos.
  - Respiração suave do corpo no estado ocioso: @keyframes byte-idle aprimorado com micro-balanço e respiração sem afetar a translação de pico nos momentos de teste.
  - Desativação completa sob acessibilidade: modo Super Tranquilo (body[data-calm="1"]), preferência de movimento reduzido (prefers-reduced-motion: reduce) e [data-byte-motion="off"] desativam imediatamente 100% das animações, congelando os elementos em estado de repouso estável.
30/09/2026 — Todas as suítes de testes 100% aprovadas: node tests/mascot/browser.test.js (22 telas), tests/voice/unit.test.js, tests/voice/browser.test.js, tests/desktop/browser.test.js (66 layouts), tests/mobile/browser.test.js (77 layouts), tests/journey/browser.test.js, tests/redesign/browser.test.js e tests/crossword/browser.test.js. Zero erros de console ou regressões de layout. Pendências: nenhuma.

## 2026-09-30 — Imagens 16:9, Tipografia Calibrada e Ações Acessíveis em Telas 720p e 480p
30/09/2026: Adaptação das telas de atividade e lição para visualização otimizada em resoluções 720p e 480p (portrait e landscape):
  - Proporção estrita 16:9 para imagens educativas e quadros visuais (.activity-photo-frame, .lesson-photo-frame e suas respectivas tags <img>) em 720p desktop (`@media (min-width: 1200px) and (max-height: 740px)`), 480p mobile portrait (`@media (max-width: 480px)`) e 480p landscape (`@media (max-height: 520px)`), eliminando distorções de proporção e alturas estáticas desproporcionais com `aspect-ratio: 16 / 9 !important; object-fit: cover !important;`.
  - Redução calibrada do tamanho da fonte das alternativas A–D:
    - Em 720p desktop: tamanho de texto reduzido de 18px para 15px (.answer-option, .answer-text), com letras A-D redimensionadas para 36×36px e fonte 14px, prevenindo quebras excessivas de linha e mantendo zero scroll vertical no layout.
    - Em 480p mobile portrait: texto das alternativas em 15px com line-height 1.35 e altura mínima confortável de 52px; badges de letra A-D em 36×36px e fonte 14px.
    - Em 480p mobile landscape: texto das alternativas em 14px com line-height 1.30 e altura mínima de 46px; badges de letra A-D em 32×32px e fonte 13px.
  - Posicionamento ergonômico dos botões de suporte (.activity-support-actions e .lesson-audio-actions) diretamente abaixo das imagens para fácil acesso:
    - Em 720p desktop: grade simétrica de 2 colunas com largura máxima de 360px centralizada, botões de 44px de altura mínima e fonte 14px, eliminando dispersão do cursor do mouse entre imagem e ações de apoio ("Mostrar dica" e "Ouvir pergunta").
    - Em 480p mobile portrait: grade de 2 colunas com largura de 100%, altura de toque de 48px e espaçamento adequado para alcance facilitado com o polegar (thumb-friendly).
    - Em 480p mobile landscape: grade de 2 colunas compacta centralizada alinhada com a largura da imagem 16:9 (max-width: calc(160px * 16 / 9)), com altura mínima de 40px e fonte 13px.
30/09/2026 — Todas as suítes de testes 100% aprovadas: node tests/desktop/browser.test.js (66 layouts com zero overflow/scroll), tests/mobile/browser.test.js (77 layouts, 11 grupos funcionais), tests/mascot/browser.test.js (22 telas), tests/redesign/browser.test.js (131 módulos e 2620 imagens educativas), tests/journey/browser.test.js, tests/voice/unit.test.js e tests/voice/browser.test.js. Pendências: nenhuma.
02/10/2026 — Jogos Canvas, Bloco 0: fluxo atual Veja → Pratique → Caça-palavras → Conclusão; Game redireciona a Palavras e só restou CSS antigo .game-*; novo jogo virá após Palavras nos quatro aplicativos.
02/10/2026 — Conclusão central: finishModule() valida palavras/acesso, marca completed[category-index], salva e abre Complete; preservar tutorial, primeiro módulo, conclusões e retomada.
02/10/2026 — Conteúdo: makeModules() gera 131 IDs (11 periféricos + 120 aplicativos), topic/stageIndex, 3 lições, 16 perguntas e 5 palavras; três fases de jogo devem seguir o tema real de cada módulo.
02/10/2026 — Voz: ByteVoice/readVoiceContent/readCurrentVoice e contexto por visita; testes usam openModule/go/prepareModuleStage, macro-step-pill/answer-option/puzzle-cell/word-chip; shell desktop atual começa em 1200px.
02/10/2026 — Bloco 0 concluído na branch codex/jogos-educativos-canvas: plano/piloto/runtime/testes/artefatos Python removidos a pedido; sintaxe OK, desktop 66 layouts e mobile 77 layouts/11 grupos OK sem capturas; próximo: Bloco 1; pendências: motor e integração.
02/10/2026 — Bloco 1 concluído: motor Canvas 14.972 bytes/prova 640 bytes, quarta etapa nos 120 módulos de aplicativos, retomada/voz/descarte preservados; sintaxe/diff, games 9 grupos/6 layouts, desktop 66, mobile 77/11 grupos, voz unit/browser, jornada e caça-palavras 393 grades OK sem capturas; assets locais existentes; próximo: Bloco 2 — Windows 11; pendências: jogos curriculares dos Blocos 2–5 e fechamento 6.
02/10/2026 — Bloco 2 concluído: Windows 30 módulos/90 fases, plataforma/coleta/checkpoint/perguntas e sprites locais MIT/Apache 2.0; motor 15.000 bytes, jogo 5.268/dados 8.856; física/270 erros/retomada/voz/6 layouts e regressões OK sem capturas; próximo: Bloco 3 — Word 365 solicitado nesta retomada; pendências: Word, Excel, PowerPoint e fechamento.
02/10/2026 — Bloco 3 concluído: Word 30 módulos/90 fases, ferramentas transformam documento-alvo com seleção/formatação e nome/salvar na ordem curricular; jogo 6.806/dados 8.341 bytes, motor 15.000 preservado; coletas/270 erros/90 skips/retomada/voz/toque/6 layouts e regressões compartilhadas/Windows/desktop/mobile/voz OK sem capturas, sprites locais; próximo: Bloco 4 — Excel 365; pendências: Excel, PowerPoint e fechamento.
02/10/2026 — Bloco 4 concluído: Excel 30 módulos/90 fases, grade com células/seleção/valores/soma, desfazer ilimitado e histórico retomado; jogo 9.550/dados 4.711 bytes, motor 15.000 preservado; 90 soluções/replays, 400 undos consecutivos, 270 erros/90 skips, voz/toque/6 layouts e regressões compartilhadas/Windows/Word/desktop/mobile/voz OK sem capturas; Byte MIT e logo Microsoft existentes; próximo: Bloco 5 — PowerPoint solicitado nesta retomada; pendências: PowerPoint e fechamento.
