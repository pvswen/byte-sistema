# Prompt — Recriar o Byte do zero

> Cole este texto inteiro em uma IA de programação (ou entregue a um desenvolvedor). Ele descreve tudo o que o Byte faz hoje, as regras que precisam ser mantidas e os pontos que devem ser redesenhados.

---

## 1. Papel e objetivo

Você é um engenheiro front-end sênior com experiência em acessibilidade e em design para pessoas neurodivergentes. Sua tarefa é **reconstruir do zero** o **Byte**, uma aplicação web educacional em **português do Brasil** que ensina informática básica (computador e periféricos, Windows 11, Word, PowerPoint e Excel) para **crianças e pessoas autistas (TEA)**, no próprio ritmo de cada uma.

A versão atual funciona, mas cresceu por camadas sucessivas de correções: um `app.js` de 4.100 linhas que monta HTML por concatenação de strings com `onclick` inline, e cerca de 17.000 linhas de CSS em cinco arquivos que se sobrescrevem (`styles.css`, `interactions.css`, `mobile.css`, `desktop.css`, `tokens.css`), com muitos `!important`. **Recrie a mesma experiência com uma arquitetura limpa**, preservando o conteúdo, os fluxos e os contratos de acessibilidade descritos abaixo.

## 2. Princípios do produto (inegociáveis)

1. **Acolhimento sem pressão.** Nunca há contagem regressiva, punição ou perda de progresso. Errar sempre permite nova tentativa, com linguagem gentil ("Tudo bem, tente de novo").
2. **Previsibilidade.** Toda tela comunica, nesta ordem: *onde estou*, *o que devo fazer*, *onde interajo* e *como continuo*. Os elementos não mudam de lugar de forma inesperada.
3. **Uma ação primária por estado.** As ações de apoio têm menos destaque e somem quando deixam de ser úteis.
4. **Poucos estímulos simultâneos.** Nada de informação duplicada, contadores concorrentes, excesso de badges ou animações contínuas chamativas.
5. **Controle sensorial pelo usuário.** Som, música, voz, vibração, movimento e densidade visual são configuráveis. Sons, música e vibração vêm **desligados por padrão**.
6. **Funciona offline e localmente.** Não há contas, chamadas de rede, IA, analytics ou CDNs durante o uso. Todo o progresso fica no navegador.
7. **Imagens reais e concretas.** O conteúdo educativo usa fotografias reais de equipamentos e capturas dos aplicativos, nunca ilustrações geradas por IA. Os ícones vêm do Material Icons Rounded (Apache 2.0). Não há emojis.
8. **O mascote Byte é obrigatório.** Ele aparece em todas as telas como guia emocional, sempre visível, proporcional e sem cobrir controles.

## 3. Restrições técnicas

- **Stack:** HTML, CSS e JavaScript sem framework e sem etapa de build obrigatória. O app deve abrir por `file://` (duplo clique no `index.html`) e por um servidor estático simples (`node tools/preview-server.js` em `127.0.0.1:4173`). Use ES modules apenas se continuar funcionando em `file://`; caso contrário, organize o código em scripts IIFE com namespaces (`window.Byte.*`).
- **Sem dependências em tempo de execução.** Playwright e Sharp podem ser usados apenas em testes e em scripts de assets.
- **Arquitetura sugerida:**
  - `src/content/` — dados dos tópicos e geradores (lições, perguntas, palavras, módulos);
  - `src/state/` — store único com persistência e migração versionada;
  - `src/router.js` — `go(page, options)` com guardas de acesso;
  - `src/screens/*.js` — uma função de render por tela, usando *template literals* com escape centralizado;
  - `src/ui/` — componentes reutilizáveis (botão, toggle, cartão de módulo, jornada, balão do mascote, abas);
  - `src/voice/` — motor de voz (ver seção 9);
  - `src/audio/` — efeitos e música generativa;
  - `src/games/wordsearch.js` — lógica pura do caça-palavras, testável sem DOM.
- **Eventos por delegação** (`data-action="..."` + um listener no `#app`), não `onclick` em strings.
- **CSS mobile-first em camadas** (`@layer tokens, base, components, screens, utilities`), com **um** breakpoint desktop principal e *container queries* onde fizer sentido. Zero `!important`, exceto em `prefers-reduced-motion`.
- Re-renderizar uma tela não pode fazer a página pular para o topo nem perder o foco: preserve a rolagem e devolva o foco ao controle equivalente.

## 4. Conteúdo educativo

### 4.1 Estrutura

São **5 áreas** e **131 módulos**:

| Chave | Rótulo | Título | Módulos | Logo |
|---|---|---|---|---|
| `computer` | Começando | Computador e seus periféricos | 11 (1 por tópico) | foto do computador |
| `windows` | Windows 11 | Conhecendo o Windows 11 | 30 | logo Windows 11 |
| `word` | Word 365 | Criando no Word 365 | 30 | logo Word |
| `powerpoint` | PowerPoint 365 | Criando no PowerPoint 365 | 30 | logo PowerPoint |
| `excel` | Excel 365 | Descobrindo o Excel 365 | 30 | logo Excel |

Cada área com 30 módulos percorre seus 10 tópicos três vezes, nos estágios **Conhecer** (módulos 1–10), **Praticar** (11–20) e **Revisar** (21–30). O título do módulo segue o formato `"<Estágio>: <Nome do tópico>"`, e o id segue o formato `"<area>-<índice>"`.

Descrições das áreas na tela inicial: Começando "Os primeiros cliques"; Windows "Explore o computador"; Word "Dê vida às palavras"; PowerPoint "Compartilhe suas ideias"; Excel "Descubra os números".

Introduções das áreas:
- **Começando:** "Conheça o computador, seus periféricos e os primeiros movimentos para usar cada recurso com calma."
- **Windows:** "Aprenda a reconhecer a tela, os botões e os lugares onde guardamos arquivos."
- **Word:** "Aprenda a escrever, mudar a aparência das palavras e guardar seus documentos."
- **PowerPoint:** "Aprenda a montar uma apresentação com páginas, textos e imagens."
- **Excel:** "Aprenda a organizar informações em células, linhas, colunas e tabelas."

### 4.2 Tópicos (dados-fonte, preservar literalmente)

Cada tópico tem: **nome | TERMO (palavra do caça-palavras) | significado | ação | exemplo | cuidado**.

**Começando (computer)**
1. Monitor | MONITOR | É a tela que mostra imagens, palavras e atividades. | Olhar para a tela para acompanhar a instrução. | Uma tela com imagens | Manter os olhos na atividade atual.
2. Mouse | MOUSE | É o objeto que ajuda a mover o ponteiro e clicar. | Segurar o mouse e apontar para um lugar. | Botão e rodinha | Mover devagar e clicar uma vez.
3. Teclado | TECLADO | É o conjunto de teclas usado para digitar. | Encontrar as letras no teclado. | Muitas teclas juntas | Pressionar uma tecla por vez.
4. Clicar | CLICAR | É pressionar e soltar um botão uma vez. | Apontar antes de clicar. | Um clique em um botão | Esperar a resposta visual.
5. Arrastar | ARRASTAR | É segurar um objeto e levá-lo para outro lugar. | Segurar, mover e soltar. | Um objeto mudando de lugar | Soltar somente sobre o alvo.
6. Ligar | LIGAR | É iniciar o computador pelo botão de energia. | Pressionar o botão de ligar uma vez. | O botão de energia | Esperar a tela aparecer.
7. Fones de ouvido | FONES | São aparelhos que reproduzem sons para quem está usando o computador. | Colocar os fones com cuidado e ouvir uma instrução. | Duas conchas ligadas por uma faixa | Começar com volume baixo e fazer uma pausa se o som incomodar.
8. Webcam | WEBCAM | É uma câmera que pode mostrar imagens de quem está diante do computador. | Olhar para a webcam quando uma atividade pedir uma imagem. | Uma pequena câmera acima da tela | Pedir ajuda antes de ligar a câmera ou participar de uma chamada.
9. Microfone | MICROFONE | É o dispositivo que capta a voz e outros sons próximos. | Falar perto do microfone quando a atividade pedir. | Um pequeno microfone ao lado da tela | Perguntar antes de compartilhar sua voz.
10. Impressora | IMPRESSORA | É o aparelho que coloca textos e imagens do computador no papel. | Escolher imprimir somente depois de conferir o documento. | Uma folha saindo do aparelho | Pedir ajuda antes de imprimir para evitar desperdício.
11. Dispositivo USB | USB | É um dispositivo pequeno que pode guardar e transportar arquivos. | Conectar o dispositivo somente quando for orientado. | Um pequeno dispositivo ligado a uma porta USB | Ejetar o dispositivo antes de retirá-lo.

**Windows 11**
1. Área de trabalho | DESKTOP | É a primeira tela que aparece depois que entramos no Windows. | Observar os ícones antes de abrir algo. | Ícones e atalhos | Ler o nome do ícone antes de abrir um programa.
2. Ícones | ICONE | São desenhos pequenos que representam programas, arquivos ou pastas. | Olhar o desenho e o nome do ícone. | Um desenho com nome embaixo | Conferir o nome antes de clicar.
3. Papel de parede | FUNDO | É a imagem que fica no fundo da Área de trabalho. | Perceber que o fundo não é um programa. | Uma imagem atrás dos ícones | Não confundir o fundo com um arquivo.
4. Barra de tarefas | TAREFAS | É a faixa que normalmente fica na parte de baixo da tela. | Usar a faixa para encontrar o Iniciar e programas abertos. | Iniciar, aplicativos e relógio | Clicar em um botão por vez.
5. Menu Iniciar | INICIAR | É o menu que reúne aplicativos e opções do Windows. | Abrir o menu pelo símbolo do Windows. | Uma lista de aplicativos | Ler o nome do aplicativo antes de abrir.
6. Programas | PROGRAMA | São aplicativos que usamos para realizar tarefas no computador. | Abrir um programa pelo seu ícone. | Word, PowerPoint ou Excel | Fechar uma janela sem apagar o programa.
7. Janelas | JANELA | É o espaço na tela onde um programa mostra seu conteúdo. | Reconhecer minimizar, maximizar e fechar. | Uma caixa com botões no alto | Usar o X para fechar somente a janela.
8. Pastas | PASTA | São espaços usados para organizar arquivos. | Abrir uma pasta e observar o que ela guarda. | Uma caixinha de organização | Verificar o nome da pasta antes de mover algo.
9. Arquivos | ARQUIVO | É algo guardado no computador, como um texto, desenho ou música. | Ler o nome do arquivo antes de abrir. | Um documento com nome | Guardar o arquivo dentro de uma pasta.
10. Desligar | DESLIGAR | É encerrar o uso do computador pelo comando próprio do Windows. | Abrir o Iniciar e escolher a opção de desligar. | A opção Desligar | Usar o comando do Windows e não retirar a tomada.

**Word 365**
1. Word | WORD | É o aplicativo usado para escrever e organizar documentos. | Abrir o Word pelo ícone ou pelo Iniciar. | Uma página para escrever | Usar o Word para textos e listas.
2. Abrir o Word | ABRIR | É iniciar o aplicativo para começar uma atividade de texto. | Encontrar o ícone do Word e abrir. | O aplicativo aparece na tela | Conferir o nome Word antes de abrir.
3. Página | PAGINA | É a área branca onde o texto do documento aparece. | Clicar na página antes de digitar. | Uma folha branca | Escrever dentro da página.
4. Cursor | CURSOR | É a linha que pisca e mostra onde a próxima letra vai aparecer. | Observar o cursor antes de escrever. | Uma linha fina piscando | Digitar somente quando o cursor estiver na página.
5. Digitar | DIGITAR | É usar o teclado para colocar letras, números ou sinais no documento. | Pressionar as teclas devagar. | Uma palavra na página | Conferir a palavra depois de digitar.
6. Apagar | APAGAR | É retirar uma letra ou parte do texto com a tecla Backspace. | Usar Backspace para corrigir uma letra. | A tecla Backspace | Apagar só o que precisa ser corrigido.
7. Negrito | NEGRITO | É uma formatação que deixa as letras mais fortes e grossas. | Selecionar o texto e tocar no botão B. | O botão B | Selecionar o texto antes de formatar.
8. Cor | COR | É uma escolha que muda a cor das letras. | Selecionar o texto antes de escolher uma cor. | Letras azuis ou amarelas | Escolher uma cor que continue fácil de ler.
9. Tamanho | TAMANHO | É o controle que deixa as letras maiores ou menores. | Selecionar o texto e escolher um tamanho. | Número do tamanho da fonte | Conferir se o texto continua visível.
10. Salvar | SALVAR | É guardar o documento para poder encontrá-lo depois. | Escolher Salvar e dar um nome ao arquivo. | Um documento guardado | Salvar antes de fechar o Word.

**PowerPoint 365**
1. PowerPoint | POWERPOINT | É o aplicativo usado para criar apresentações com vários slides. | Abrir o PowerPoint para montar uma apresentação. | Uma sequência de slides | Usar o aplicativo para mostrar ideias em telas.
2. Apresentação | SLIDES | É um conjunto organizado de slides que conta uma ideia ou história. | Organizar os slides em uma ordem. | Várias páginas juntas | Conferir a ordem antes de apresentar.
3. Slide | SLIDE | É cada página ou tela de uma apresentação. | Criar um slide para cada parte da história. | Uma página da apresentação | Colocar apenas uma ideia principal por slide.
4. Texto | TEXTO | São as palavras que explicam uma ideia dentro do slide. | Clicar na caixa de texto e escrever. | Uma frase no slide | Revisar as palavras antes de apresentar.
5. Imagem | IMAGEM | É um desenho ou foto que pode ajudar a explicar o slide. | Inserir uma imagem relacionada ao assunto. | Um desenho dentro do slide | Usar imagem que ajude a entender a ideia.
6. Novo slide | NOVO | É o comando que cria outra página na apresentação. | Escolher Novo Slide quando precisar de mais uma página. | Uma página vazia nova | Escolher o layout adequado para o novo slide.
7. Tema | TEMA | É um conjunto de cores e estilos que dá uma aparência à apresentação. | Escolher um tema antes de organizar tudo. | Cores combinando | Usar um tema legível e sem excesso.
8. Layout | LAYOUT | É a organização das caixas de texto e imagem no slide. | Escolher onde o texto e a imagem ficarão. | Título em cima e conteúdo abaixo | Deixar espaço para cada elemento.
9. Passar slides | PASSAR | É ir de um slide para o próximo durante a apresentação. | Usar a seta ou o clique para avançar. | Setas de próximo e anterior | Avançar quando terminar de explicar.
10. Modo apresentação | TELA | É a visualização que mostra os slides para quem está assistindo. | Iniciar a apresentação e observar um slide por vez. | A tela cheia com um slide | Testar a ordem antes de mostrar para alguém.

**Excel 365**
1. Excel | EXCEL | É o aplicativo usado para organizar dados em uma planilha. | Abrir o Excel para trabalhar com quadradinhos. | Uma grade de células | Usar o Excel para listas e números.
2. Planilha | PLANILHA | É a página formada por linhas, colunas e células. | Observar a grade antes de preencher. | Uma página quadriculada | Organizar os dados em lugares claros.
3. Célula | CELULA | É o quadradinho onde podemos escrever um dado. | Clicar na célula antes de digitar. | Um quadradinho selecionado | Conferir a célula escolhida.
4. Linhas | LINHAS | São fileiras que caminham na direção horizontal. | Seguir uma fileira deitada. | Uma fileira deitada | Não confundir linha com coluna.
5. Colunas | COLUNAS | São fileiras que caminham na direção vertical. | Seguir uma fileira em pé. | Uma fileira em pé | Ler o título da coluna.
6. Dados | DADOS | São as informações que colocamos nas células. | Digitar um dado em uma célula. | Nome, número ou palavra | Conferir se o dado está no lugar certo.
7. Números | NUMERO | São valores que podem ser organizados e contados na planilha. | Digitar um número em uma célula. | 2, 3 ou 10 | Revisar o número depois de escrever.
8. Tabela | TABELA | É uma organização de dados em linhas e colunas. | Colocar cada informação em uma coluna. | Linhas e colunas organizadas | Manter títulos simples e claros.
9. Selecionar célula | SELECIONAR | É clicar em uma célula para indicar onde a ação acontecerá. | Clicar uma vez na célula desejada. | Uma célula com contorno | Olhar o contorno da célula antes de digitar.
10. Soma | SOMA | É juntar valores para descobrir um total. | Observar os valores e juntar as quantidades. | 2 mais 3 formando 5 | Conferir os valores antes de somar.

Rótulos amigáveis dos termos (usados nas mensagens): ICONE→"ícone", PAGINA→"página", CELULA→"célula", NUMERO→"número", WORD/EXCEL/POWERPOINT com maiúscula, USB→"USB"; os demais em minúsculas.

### 4.3 Geração das lições (3 por módulo)

Use `sentence(x)` = texto sem pontuação final. `nome` = nome do tópico em minúsculas.

| # | Título | Descrição na trilha | Texto |
|---|---|---|---|
| 1 | Veja a Imagem | Reconheça o objeto real | "Vamos observar {nome} com calma. {significado}. Um exemplo para reconhecer isso é {exemplo em minúsculas}." |
| 2 | Entenda a Ideia | Para que serve | "Agora vamos ligar a ideia à prática. {significado}. Pense em {exemplo} e lembre-se: {cuidado em minúsculas}." |
| 3 | Como Usar | Ação prática e segura | "Sua vez de praticar. {ação}. Depois, confira o resultado. Para seguir com calma, lembre-se de {cuidado}." |

Cada lição também tem uma **Dica Amiga do Byte**:
- Etapa 1, "Pista para observar": "Observe a imagem e procure {exemplo}. Essa pista ajuda a ligar o desenho à ideia explicada."
- Etapa 2, "Para lembrar": "Quando encontrar o tema, lembre-se de {cuidado}. Assim, você pode fazer uma escolha por vez."
- Etapa 3, "Como praticar": "A ação sugerida é {ação}. Faça devagar e compare o resultado com o exemplo aprendido."

### 4.4 Geração das perguntas (16 por módulo, 4 alternativas)

Cada tópico gera 5 perguntas, que formam o banco da área:

| Tipo | Enunciado | Resposta correta |
|---|---|---|
| meaning | "Leia a explicação com atenção: o que é {Nome} e como podemos reconhecê-lo nesta atividade?" | "{significado}. Essa explicação ajuda a identificar {nome} durante a atividade." |
| action | "Pensando em {Nome}, qual ação descreve melhor o que devemos fazer, passo a passo?" | "{ação}. Faça uma etapa por vez e observe o resultado." |
| example | "Qual exemplo apresenta uma pista clara para reconhecer {Nome} durante a atividade?" | "{exemplo}. Use esse exemplo como uma pista para reconhecer o tema." |
| name | "Observe o tema da atividade: qual nome devemos procurar para identificar esta parte do computador ou aplicativo?" | "{Nome}. Esse é o nome apresentado nesta atividade." |
| safe | "Qual atitude torna o uso de {Nome} mais seguro, organizado e tranquilo para quem está aprendendo?" | "{cuidado}. Assim, você pode revisar antes de seguir." |

Os distratores são as respostas do mesmo tipo de outros tópicos da mesma área. Na versão atual, a correta mais as três primeiras outras são rotacionadas por um *seed*. O módulo `i` usa as perguntas `(i*5 + q) % total` para q de 0 a 15.

Cada pergunta tem uma **dica mágica**:
- meaning: "Pense na função principal de {nome}: {significado}. A resposta certa deve explicar essa função, sem trocar o tema por outro."
- action: "Imagine a sequência com calma: {ação em minúsculas}. Procure a alternativa que descreve esses movimentos na mesma ordem."
- example: "Use a pista visual: {exemplo}. Escolha a alternativa que apresenta essa situação como um exemplo do tema."
- name: "Compare os nomes das opções com a imagem e com o assunto da tela. Procure a alternativa que nomeia exatamente o item mostrado, sem confundir com outra parte."
- safe: "Pense no cuidado durante a atividade: {cuidado}. Escolha a alternativa que orienta uma atitude tranquila antes de avançar."

### 4.5 Palavras do caça-palavras

São 5 por módulo: os TERMOS da área a partir do índice do módulo, de forma circular, normalizados (sem acento, A–Z), com 3 a 10 letras e sem repetição.

### 4.6 Materiais externos (apenas link, com abertura opcional)

- computer: "Introdução ao Microsoft 365 para a Web" — https://support.microsoft.com/pt-br/office/get-started-with-microsoft-365-for-the-web-in-microsoft-365
- windows: "Ajuda e aprendizagem do Windows" — https://support.microsoft.com/pt-br/windows/
- word: "Conhecer o Word para a Web" — https://support.microsoft.com/pt-BR/Word/training/get-to-know-word-for-the-web
- powerpoint: "Criar uma apresentação no PowerPoint para a Web" — https://support.microsoft.com/pt-br/powerpoint/training/create-a-presentation-in-powerpoint-for-the-web
- excel: "O que é o Excel?" — https://support.microsoft.com/pt-br/excel/get-started/what-is-excel

### 4.7 Problemas de conteúdo a corrigir na reconstrução

- **Distratores fáceis de adivinhar:** como todas as alternativas terminam com o mesmo sufixo do tipo ("Essa explicação ajuda a identificar **área de trabalho**…"), cada distrator **revela o nome de outro tópico**. Na pergunta sobre "Desligar", só uma opção cita "desligar". Remova os sufixos que mencionam o tópico e mantenha as alternativas com estrutura e tamanho parecidos.
- **Repetição:** os módulos Conhecer, Praticar e Revisar do mesmo tópico têm lições idênticas. Crie variações por estágio. Por exemplo: Conhecer foca em reconhecimento, Praticar em sequência de ações e Revisar em uma mistura com tópicos anteriores.
- **Imagem desconectada:** tópicos sem foto específica recebem uma imagem genérica (por exemplo, "Desligar" mostra uma placa de circuito). Toda imagem precisa ter relação direta com o tópico.
- Mantenha os dados-fonte em JSON (`content/topics.json`) e os textos-modelo em um único arquivo, para que um educador possa editá-los sem mexer na lógica.

## 5. Fluxo de uso e regras de progressão

1. **Primeira visita → Boas-vindas** (`welcome`). Sem navegação. Pergunta como a pessoa prefere usar o Byte.
2. **Tutorial** de gestos com 3 passos obrigatórios antes do primeiro módulo.
3. **Perfil de apoio** com 3 níveis.
4. **Primeiro módulo obrigatório:** `computer-0` (Monitor). Até concluí-lo, todos os outros módulos e áreas ficam **bloqueados** ("Conclua o primeiro módulo para liberar"). Qualquer tentativa de abrir outro módulo redireciona para ele.
5. Cada módulo segue sempre a mesma ordem: **Veja** (3 lições) → **Pratique** (16 perguntas) → **Caça-palavras** (5 palavras) → **Conclusão**.
6. **Guardas de etapa:** Pratique só é liberado com as 3 lições vistas, e o Caça-palavras só com as 16 perguntas acertadas. Uma navegação direta para uma etapa bloqueada leva à primeira etapa pendente. Módulos concluídos podem ser revistos livremente.
7. **Retomada:** a "missão ativa" (área, índice e etapa) e o progresso de cada módulo (lições, perguntas, índices atuais, palavras encontradas e seus trajetos, rodada e início do cronômetro) são salvos a cada mudança. Ao recarregar, o app volta para a etapa salva. Fora do módulo, aparece o atalho **"Retomar missão: {título} (Lição|Pratique|Caça-palavras)"**.
8. **Módulo recomendado** = missão ativa não concluída → primeiro módulo em andamento → primeiro módulo não concluído.

## 6. Telas

As telas são 11: `welcome`, `home`, `tutorial`, `profile`, `modules`, `lesson`, `activity`, `crossword`, `complete`, `settings`, `adult` (Progresso).

**Moldura comum (todas as telas, exceto welcome):**
- Link "Ir para a atividade" para pular ao conteúdo.
- Marca "byte." que leva ao início.
- Navegação principal com 4 destinos: **Início**, **Atividades** (o rótulo muda: "1ª Aventura" antes de liberar o mapa, "Atividade atual" quando há missão ativa), **Progresso** e **Ajustes**.
- Botão **"Menos estímulos"** (modo conforto, alternável).
- Barra de contexto **"Você está em {tela}"**, interruptor de voz ("Voz desligada / manual / automática") e painel compacto de leitura (Ouvir, Repetir, Parar, modo).
- Dentro de um módulo, **jornada** fixa com o percentual total (média das 3 etapas) e três pílulas: Veja `n/3`, Pratique `n/16` e Palavras `n/5`, com estados bloqueada (cadeado + motivo), atual, concluída e a fazer.
- Navegação: no desktop fica em uma barra lateral; no mobile, em uma barra inferior fixa que **não pode cobrir o conteúdo**.

**welcome:** Byte com um balão ("Olá! Bem-vindo ao Byte!" + botão "Ouvir o Byte falar"). Roteiro visual de 3 passos: *Veja com calma* / *Pratique sem pressa* ("Não há relógio nem contagem regressiva") / *Aprenda brincando*. Duas escolhas grandes: **"Quero ouvir o Byte"** (voz automática) e **"Prefiro em silêncio"** (voz desligada). Interruptor de música calma e botão **"Começar Minha Aventura!"**.

**home:** Saudação "Que bom ter você aqui." e destaque "Seu próximo passo". O título e o CTA dependem do estado:
- sem tutorial → "Conhecer o Byte";
- sem perfil → "Escolher meu ritmo";
- com missão ativa → "Continuar de onde parei";
- caso contrário → "Começar a aprender" / "Continuar meu aprendizado".

Também tem o Byte com balão clicável (repete a fala), a seção "O que vamos descobrir?" com 5 cartões de área (logo, descrição, "n de N concluídos" ou bloqueado), um resumo "{n} módulos concluídos" com link para o progresso, o atalho "Vamos praticar os movimentos?" (tutorial) e o rodapé com "Meu ritmo de apoio".

**tutorial:** Stepper com 1. Toque, 2. Encaixe e 3. Avanço.
- Passo 1: botão grande "Toque no botão do Byte!".
- Passo 2: uma estrela arrastável até a "Mesa de Encaixe", com Pointer Events e captura de ponteiro. Tocar na estrela ou pressionar Enter/Espaço também conclui o passo (alternativa ao arraste). Mostra feedback ao passar sobre o alvo e mensagem gentil ao soltar fora.
- Passo 3: "Toque para praticar o avanço".

O botão "Próximo passo" / "Concluir tutorial" só aparece depois que a ação do passo é feita. Cada passo tem "Ouvir instrução".

**profile:** "Escolha o ritmo que combina com você", com a nota "Isso não é uma avaliação". Três opções:
1. **Mais autonomia** — desafios um pouco maiores e menos repetição.
2. **Mais apoio** — instruções divididas, repetição e pistas visuais.
3. **Uma ação por vez** — máxima simplicidade e tempo sem limite; ativa movimento reduzido.

> ⚠️ Hoje o nível só altera o movimento. **Na reconstrução, faça o perfil mudar de fato a experiência.** Exemplos: número de alternativas (2/3/4), dica visível desde o início, lições divididas em passos menores e tamanho da grade do caça-palavras.

**modules (Mapa de Aventuras):** Byte com balão "Escolha um tema ou continue de onde parou." Cartão herói com o módulo sugerido da área (Começar / Continuar / Revisar). Abas das 5 áreas (`role=tablist`, setas, Home e End). Busca por texto sem acentos (máximo de 80 caracteres) e filtro: Todos, Disponíveis, Em andamento ou Concluídos. Grade com **6 cartões por página e paginação** (Anterior / "Página X de Y" / Próxima). Cada cartão mostra foto, "NN. Título", detalhe da etapa ("Pratique · 5/16 respostas"), status (Disponível, Em andamento, Concluído ou Bloqueado) e ação. Quando a busca não tem resultado, mostra "Nenhum módulo encontrado" + "Limpar filtros". Área, busca, filtro e página ficam salvos.

**lesson (Veja):** Voltar, "Etapa n de 3", eyebrow "ÁREA · TÍTULO", título "{Lição}: {Tópico}". À esquerda: stepper de 3 abas, foto grande e "Ouvir o Byte". À direita: Byte, texto da lição e o cartão "Dica Amiga do Byte". Ações: "Etapa anterior" e "Próxima Etapa: {nome}" / "Pronto! Ir para o Pratique". Deslizar para os lados troca a etapa, só no toque e só se a opção estiver ligada.

**activity (Pratique):** Faixa superior com voltar, contexto, "Pergunta n de 16", barra de progresso e Byte. Dois painéis numerados:
- **1. Observe com calma:** enunciado, foto, "Ver dica mágica", "Ouvir pergunta" e "Ouvir alternativas".
- **2. Escolha uma resposta:** 4 alternativas A–D com altura equivalente.

No mobile, cada alternativa tem um botão de áudio individual. No desktop, há uma única ação "Ouvir alternativas". Os botões de áudio **não são renderizados** se a voz estiver desligada.
- **Acerto:** marca a opção, bloqueia as demais, mostra "Muito bem!" e, após 460 ms (pausa maior) ou 220 ms (pausa curta), exibe "Próxima pergunta" / "Ir para o caça-palavras".
- **Erro:** marca a opção por 500 ms e mostra "Tudo bem, tente de novo. Observe a foto com calma."
- **Dica:** substitui o feedback por um cartão "Dica Mágica do Byte" e esconde o botão de dica.

A trilha de 16 pontos aparece só no mobile.

**crossword:** Voltar para Pratique. **"Tempo tranquilo"** decorrido em mm:ss (nunca regressivo). Título "Encontre as palavras". Instrução curta. Grade **10×10 quadrada** (`role=grid`). Painel lateral com "n de 5 palavras encontradas", barra de progresso, banco de palavras em checklist (tocar em uma palavra dá a dica dela), feedback, "Cancelar seleção", "Dica mágica", "Nova rodada" e, ao terminar, **"Concluir módulo"**. Veja a seção 8.

**complete:** Byte comemorando, troféu, foto do módulo, "Parabéns! Você completou {título}." e o tempo do caça-palavras.
- No primeiro módulo: cartão **"MAPA DE AVENTURAS DESBLOQUEADO"** + "Explorar Mapa de Aventuras".
- Nos demais: "Próximo módulo: {tópico}" + "Escolher outro módulo".

Concluir limpa a missão ativa.

**settings:** Cabeçalho, Byte e link "Créditos das imagens". Três abas:
- **Visual e conforto:** cartão "Modo Super Tranquilo"; toggles Movimento (Normal/Mais calmo), Espaço visual (Padrão/Mais espaço), Tempo de resposta (Pausa maior/Pausa curta) e Deslizar lições.
- **Som e vibração:** Sons suaves + "Testar sons agora"; Música de fundo + "Ouvir trecho da melodia" (6 s); Resposta tátil; Volume geral (0–100%).
- **Voz e leitura:** ritmo Tartaruga 0,85× / Byte Amigo 1,08× / Coelho 1,30×; "Ouvir o Byte falar agora"; modos Automático / Manual / Desligada; volume da voz; velocidade (0,7–1,5); seletor de voz do navegador ("Escolha automática"); "Testar voz"; aviso quando não há voz em português.

Ações no rodapé: "Trocar perfil de apoio", "Rever tutorial inicial" e "Pronto".

**adult (Progresso):** "Meu progresso", Byte e balão. Métricas: "Módulos concluídos n de 131" e "Em andamento". Abas das 5 áreas com contagem, resumo da área, 6 cartões por página com paginação, cartão "Continue de onde parou" / "Seu próximo módulo" e as ações "Escolher módulo" e "Voltar ao início".

## 7. Mascote Byte

- Robô-monitor fofo na identidade verde: chassi *squircle* em gradiente (#34d399 → #10b981 → #205b55), tela escura (#1a443c → #122b27), olhos brancos grandes com brilho duplo, bochechas menta, antena com esfera e ondas de sinal e base de monitor. O SVG de referência está no `<template id="byte-mascot-template">` do `index.html` atual.
- Proporção sempre **1:1**. Tamanhos por tela: hero 120–176 px (welcome, home, complete), 96–120 px (tutorial, lesson, activity, crossword) e 72–96 px (profile, modules, settings, adult). O mínimo é **72 px**.
- **Estados:** `idle`, `preparing`, `speaking` e `interacting`.
  - Falando: a boca anima (visemas) com duração proporcional à velocidade da voz, `720ms × 1.08 / rate`, limitada entre 480 e 900 ms.
  - Clique no mascote: interrompe a fala atual, mostra a próxima mensagem da tela em um balão, toca o som de recompensa, dá um pulo de 200 ms e fala a mensagem.
  - O balão é clicável e acessível por teclado (Enter/Espaço) para repetir a fala.
- **Ociosidade sutil** (piscar a cada ~2,5 s, respiração leve) somente fora do modo calmo e de movimento reduzido. No modo calmo, em `prefers-reduced-motion` ou com a aba oculta, **todas** as animações param.
- Mensagens por tela (alternam a cada clique):
  - welcome: "Oi! Eu sou o Byte. Vamos aprender juntos?" / "Aqui você pode aprender no seu ritmo."
  - home: "Uma descoberta de cada vez. Estou aqui com você." / "Vamos continuar de onde você parou?"
  - profile: "Escolha o apoio que deixa você confortável." / "Você pode mudar seu ritmo quando quiser."
  - tutorial: "Observe, tente e avance quando estiver pronto." / "Você também pode usar o teclado."
  - modules: "Escolha um tema para descobrir." / "Seu progresso fica guardado neste navegador."
  - lesson: "Observe a imagem e leia uma parte de cada vez." / "Use a dica para lembrar da ideia principal."
  - activity: "Compare as quatro opções com a imagem." / "Pode tentar de novo. Aprender leva prática."
  - crossword: "Ligue as letras para encontrar uma palavra." / "A dica mostra onde uma palavra começa."
  - complete: "Você terminou! Cada descoberta conta." / "Vamos conhecer o próximo tema?"
  - settings: "Deixe o Byte confortável para você." / "Som, voz e movimento ficam sob seu controle."
  - adult: "Cada etapa conta. Continue no seu ritmo." / "Veja o que já aprendeu e escolha o próximo passo."

## 8. Caça-palavras (especificação)

- Grade de 10×10, 5 palavras e 8 direções (horizontal, vertical e diagonais, nos dois sentidos).
- **Geração determinística** por *seed*: `rodada + índiceDoMódulo*17 + tamanho(chaveDaÁrea)`, usando um LCG simples. A direção preferida de cada palavra é `DIREÇÕES[(rodada + i + índiceDoMódulo) % 8]`.
- Tentativas de posicionamento:
  1. até 7000 tentativas **sem adjacência** a letras de outras palavras;
  2. depois, até 2000 tentativas permitindo cruzamento com letra igual;
  3. em último caso, layout seguro com palavras horizontais nas linhas 0, 2, 4, 6 e 8.
- As células vazias são preenchidas com letras A–Z aleatórias pela mesma *seed*.
- **Formas de selecionar:**
  - **Dois toques:** a 1ª letra marca o início (prévia "Início: X • Agora toque na última letra"); a última fecha. Tocar de novo no início cancela. Uma célula fora de linha reta vira o novo início.
  - **Arraste** com captura de ponteiro, seguindo `elementFromPoint` e projetando a seleção em linha reta.
  - **Teclado:** *roving tabindex*. Setas movem o foco; Home/End vão à coluna 0/9 (com Ctrl, também à linha); Enter/Espaço marca o início e o fim; Esc cancela; a seleção acompanha as setas depois de marcado o início.
- A palavra é validada nos dois sentidos, e o trajeto real fica salvo. Ao recarregar, os trajetos salvos são revalidados contra a grade regenerada.
- **Mensagens:**
  - seleção incompleta (menos de 2 letras): "Seleção incompleta. Toque ou deslize por pelo menos duas letras.";
  - erro: "Ainda não. Tente outra linha, coluna ou diagonal.";
  - palavra repetida: "Você já encontrou X. Procure outra palavra da lista.";
  - acerto: "Muito bem! Palavra encontrada: x." / "Muito bem! Todas as palavras foram encontradas.".
- **Dica:** destaca somente a **primeira célula** da palavra e informa "Dica: procure "x". Começa na linha L, coluna C e tem N letras."
- **Nova rodada:** gera uma nova grade, zera as palavras encontradas e reinicia o tempo.
- O cronômetro começa ao entrar na etapa, e o tempo final aparece na conclusão.
- Escreva a lógica como funções puras (`buildPuzzle`, `lineCells`, `pathMatches`) com testes que geram as **393 grades** (131 módulos × 3 rodadas) e verificam se todas as palavras estão posicionadas em direções válidas.

## 9. Voz (leitura em voz alta)

Implemente com a Web Speech API (`speechSynthesis`) em quatro módulos independentes e testáveis:

1. **preferences:** chave `byte-voice-settings` = `{version:1, mode:"automatic"|"manual"|"off", voiceURI, language:"pt-BR", rate ∈ {0.85, 1.08, 1.30} (arredonda para o mais próximo), volume 0–1 (padrão 0.75)}`. Inclui migração de chaves antigas e *fallback* em memória quando o `localStorage` falha.
2. **content.segment:** limpa HTML e caracteres de controle e quebra o texto em frases de até 240 caracteres, sem cortar números decimais.
3. **engine:** espera as vozes carregarem (timeout de 5 s) e escolhe a voz por pontuação (voz salva +1000, `pt-BR` exato +300, `pt` +190, outras em português +100, local +30, padrão +5; ignora vozes em outros idiomas).
4. **controller:** fila de segmentos com *token* de cancelamento.
   - Estados: idle, preparing, speaking, error e unavailable.
   - *Timeout* de início de 5 s e de duração `max(30s, 4,5s + 180ms×caracteres/rate)`.
   - Ações: `read`, `stop`, `repeat`, `configure`, `setContext(tela, visita)` e `subscribe`.
   - O modo **automático** lê a orientação da tela **uma única vez por visita**. O modo **manual** só lê sob demanda. **Desligada** não emite som.
   - Uma leitura manual não é interrompida por uma automática.
   - Navegar, ocultar a aba, sair da página ou pressionar **Esc** cancela a fala.

**Comportamento durante a fala:** enquanto o Byte fala, cliques em controles que **não** são de voz ficam bloqueados (com um pulso visual no painel de voz), para não sobrepor estímulos. Controles de voz, alternativas e dicas continuam ativos. Clicar em uma alternativa cancela a fala. Implemente isso como uma opção desligável e avalie com usuários.

Cada tela fornece seu texto de leitura (por exemplo, na lição: "Etapa n. Título. Tema: X." + texto + dica). Os feedbacks (acerto, erro, dica, palavra encontrada) são falados com `force`.

## 10. Som, música e vibração

- **Efeitos** sintetizados com Web Audio:
  - "select": seno de 880→440 Hz em 60 ms;
  - "reward": arpejo C5–E5–G5–A5–C6 em triângulo + seno oitavado, passos de 115 ms.

  Os MP3 locais (`select-click.mp3`, `reward-chime.mp3`, Mixkit License) servem de *fallback*. Todo botão toca "select" ao ser clicado, exceto alternativas, células e o mascote.
- **Música generativa calma** (opcional, desligada por padrão):
  - 76 BPM, escala pentatônica de dó, 4 seções que alternam a cada 16 compassos ("Brisa Serena", "Exploração Curiosa", "Céu Aberto", "Chuva de Estrelas");
  - pad, baixo, marimba, *kick* suave, *shaker*, *wood tap* e brilhos ocasionais;
  - cadeia master com passa-baixa em 4600 Hz e ganho de no máximo `volume × 0.11`;
  - agendador com *lookahead* de 120 ms.

  A música abaixa automaticamente enquanto o Byte fala.
- **Vibração** (`navigator.vibrate`): tap 20 ms, sucesso [25, 35, 45] e erro 35. Só funciona se ligada e sem movimento reduzido.

## 11. Conforto e acessibilidade

- **Menos estímulos / Modo Super Tranquilo:** guarda as preferências atuais em `byte-comfort-before` e aplica movimento reduzido, densidade baixa, sem sons, sem música, sem vibração e voz em modo manual. O Super Tranquilo também define a voz a 0,85× com volume 0,75 e pausa maior. Desativar restaura as preferências anteriores. O modo calmo é refletido por `body[data-calm="1"]`, que zera as animações e as sombras.
- Respeitar `prefers-reduced-motion`.
- Movimentos de interface: apenas transições de 120–180 ms em cor, borda e opacidade, sem deslocar o layout.
- **WCAG 2.2 AA:**
  - contraste ≥ 4,5:1, inclusive no modo calmo;
  - alvos ≥ 48×48 px (≥ 44 px em layouts compactos; células da grade podem ser menores, com no mínimo 14 px);
  - foco visível de 3 px sem corte;
  - texto de leitura com 18 px e entrelinha 1,4–1,5; rótulos com 17 px; textos secundários com 16 px;
  - funcionar com fonte ampliada a 200% sem perder conteúdo;
  - feedback sempre em texto, além da cor;
  - regiões `aria-live` para feedback;
  - `aria-current`, `aria-pressed`, `role=switch` e `role=progressbar` com valores;
  - toda imagem tem texto alternativo descritivo;
  - toda interação por arraste tem alternativa por toque e por teclado;
  - abas navegáveis com setas, Home e End.
- Quando a voz está desligada, não renderizar controles de áudio nem espaços vazios no lugar deles.

## 12. Design visual

Tokens (`tokens.css`), com paleta quente e neutra:

```
--bg #f5f4ef; --surface #fdfcf8; --surface-muted #eeeee6; --ink #253b38; --ink-2 #5b6d67; --line #d6dfd7;
--primary #28665f (próxima ação, nunca erro); --primary-hover #1d514c; --primary-soft #e2eee7; --on-primary #fdfcf8;
--ok #356a4d / --ok-soft #e7efe4 (progresso); --hint #846329 / --hint-soft #f3edda (ajuda);
--retry-ink #86503b / --retry-soft #f5e8df (nova tentativa); --color-error #993f3a.
Modo calmo: --primary #365e58, --primary-soft #e7ece4, sem sombras.
Raios: cartão 24px, botão 14px, célula 7px. Espaços 4/8/16/24/32. Controle 48px.
Fonte: "Segoe UI", system-ui. Corpo 18px, título 26px, display 38px.
```

- Cartões e botões planos, sombra quase imperceptível, alternativas neutras (sem cores fortes por letra).
- Hierarquia de botões: primário preenchido (um por estado), secundário com contorno e terciário em texto.
- **Layout:**
  - **Mobile** (< 1200 px, e também tablets em retrato e celulares em paisagem com altura < 500 px): fluxo vertical linear, navegação inferior fixa com espaço reservado no fim da página, sem sobreposição. A captura `mobile-home.png` atual mostra textos encavalados e a barra inferior cobrindo o conteúdo; **isso não pode se repetir**.
  - **Desktop** (≥ 1200 px, ou paisagem com largura ≥ 768 e altura ≥ 500): barra lateral, tela inteira **sem rolagem da página e sem rolagem interna**, com trilhas `auto / minmax(0,1fr) / auto`. O espaço extra vai para imagens, grades e painéis, não para vazios. Abaixo da altura mínima suportada, a rolagem vertical é o *fallback* acessível. Entre 1100 px de largura e alturas de 700 e 620 px, os layouts ficam mais compactos; até 1100 px, a navegação sobe para o cabeçalho nas telas de módulo.
  - A validação cobre 15 resoluções desktop, incluindo 1920×960, 1920×1080, 1440×900, 1366×768, 1360×768, 1280×768, 1280×720, 1280×657, 1280×600, 1024×768, 1024×657, 800×600 e 800×500, e 7 cenários mobile (320, 390, 768 em retrato, celular em paisagem etc.).

## 13. Assets

- Todas as imagens são locais, em **WebP com fallback** (JPEG para fotos e PNG para ícones e mascote). Um handler global de `error` troca `.webp` pelo fallback.
- **Não use SVG em arquivos ou no DOM**, exceto se você decidir redesenhar o mascote em SVG inline, como na versão atual. Registre essa decisão.
- Fotos reais: computador, monitor, mouse, mão no mouse, teclado, fones, webcam, microfone, impressora, pen-drive, área de trabalho do Windows, janelas e Explorador, documento do Word, formatação no Word, mãos digitando, slide projetado, apresentação no notebook e planilha do Excel. As fontes são Wikimedia Commons, Unsplash e Pexels, com autor, licença e alterações em `photos/*/sources.json` e na página `credits.html`, acessível em Ajustes.
- Ícones Material Icons Rounded (Apache 2.0) com `ATTRIBUTION.md`. Logomarcas Microsoft apenas para identificar as áreas, com aviso de que não há patrocínio.
- `manifest.json` com dimensões, tamanho, fonte, licença e SHA-256 de cada asset. Scripts de importação reprodutíveis em `tools/` (Node + Sharp).
- Reaproveite a pasta `assets/` atual (fotos, ícones, logos, áudios e mascote) em vez de baixar tudo de novo.

## 14. Persistência (localStorage)

| Chave | Conteúdo |
|---|---|
| `byte-intro-done` | "1" após as boas-vindas |
| `byte-tutorial-done` | "1" após o tutorial |
| `byte-level` | 1, 2 ou 3 |
| `byte-settings` | sound, music, volume, reduceMotion, visualDensity ("normal"/"low"), responseTime ("calm"/"short"), haptics, lessonSwipe + espelho da voz |
| `byte-voice-settings` | preferências da voz (seção 9) |
| `byte-comfort-before` | preferências salvas antes do modo conforto |
| `byte-completed` | `{ "area-índice": true }` |
| `byte-module-progress` | `{ "area-índice": { lessons[], questions[], lessonIndex, questionIndex, foundWords[], foundPaths{}, round, crosswordStartedAt, page } }` |
| `byte-active-module` | `{ categoryKey, index }` |
| `byte-browse` | área, busca, filtro e página do mapa e do progresso |

Na reconstrução, **unifique tudo em uma chave versionada** (`byte-state-v2`) e escreva uma **migração** que lê as chaves antigas acima, para que ninguém perca o progresso. Toda leitura e escrita deve tolerar armazenamento indisponível (modo privado).

## 15. Testes e critérios de aceite

- **Unitários (Node, sem navegador):** geração de conteúdo (131 módulos, 393 lições, 2.096 perguntas com 4 alternativas únicas e resposta presente, 5 palavras por módulo), caça-palavras (393 grades válidas), preferências e controlador de voz (fila, cancelamento, timeouts, modos, uma leitura automática por visita) e migração de armazenamento.
- **Navegador (Playwright + Chromium):**
  - jornada completa do primeiro módulo com desbloqueio do mapa;
  - guardas contra pular etapa;
  - retomada após recarregar;
  - caça-palavras por toque, arraste e teclado;
  - voz desligada, manual e automática;
  - modo calmo;
  - teclado nas abas;
  - fonte a 200%.
- **Matriz de layout:** 15 resoluções desktop × 11 telas sem rolagem horizontal, sem rolagem interna, sem controle cortado ou encoberto, sem texto recortado, com mascote 1:1 ≥ 72 px e balão contido; 7 cenários mobile × 11 telas sem sobreposições.
- **Linha de base de conteúdo:** mantenha um JSON com os hashes dos textos educativos para provar que nada se perdeu (existe `tests/helpers/catalog-baseline.json` na versão atual), salvo as correções intencionais da seção 4.7.
- Zero erros de console e zero assets ausentes.
- Comandos únicos: `npm test` e `npm run test:layout`.

## 16. Entrega esperada

1. Proposta de arquitetura e lista de arquivos antes de codificar.
2. Implementação em etapas pequenas e verificáveis, nesta ordem: conteúdo + estado → roteador + moldura → telas → caça-palavras → voz → áudio → conforto → layouts → testes.
3. `README.md` com instruções de uso e de verificação, e `docs/decisoes.md` com as decisões tomadas, especialmente sobre os pontos marcados como "a corrigir" ou "avaliar".
4. Ao final, um relatório com o que foi preservado, o que mudou intencionalmente e os resultados dos testes.

Se algo nesta especificação for ambíguo ou contraditório, **pergunte antes de decidir** em pontos que afetam a pedagogia ou a acessibilidade. Nos demais, escolha a opção mais simples e registre a decisão.
