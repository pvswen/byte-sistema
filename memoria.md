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
