# Plano de refinamento UI/UX desktop — Byte

Data: 23/09/2026. Status: pronto para execução.

## Objetivo e escopo

Refinar a interface desktop para tornar as ações mais claras, corrigir o espaçamento dos botões e dar ao Byte uma presença consistente, com animações suaves de interação e fala.

- Aplicar o layout desktop a partir de 992 px, exclusivamente em `desktop.css`.
- Preservar lógica, conteúdo educacional, regras, arraste, progressão, bloqueio do primeiro módulo e funcionamento da voz.
- Preservar IDs, atributos ARIA, atalhos, gerenciamento de foco e seletores utilizados pelos testes.
- Manter a paleta atual centralizada em `tokens.css`, fonte system-ui, corpo de pelo menos 18 px e entrelinha 1,5 para textos de leitura.
- Manter zero rolagem da página e zero scrollers internos no desktop, com grades `auto / minmax(0, 1fr) / auto` quando aplicável.
- Preservar o fluxo mobile; alterações compartilhadas precisam passar pelos testes de regressão.
- A animação da boca durante a fala é uma ampliação visual deliberada do comportamento anterior do mascote. Não alterar o motor de voz.

## 1. Corrigir espaçamento e alinhamento dos botões

Criar uma regra consistente para cada família de controles, substituindo conflitos existentes na cascata em vez de acumular novos overrides.

| Aspecto | Critério de implementação |
| --- | --- |
| Área de interação | Botões de ação com altura mínima de 48 px; botões apenas com ícone, no mínimo 48 × 48 px. |
| Espaçamento interno | Usar 8 px no eixo vertical e 24 px no horizontal; em controles compactos, 16 px no horizontal. A altura cresce quando o texto precisar de outra linha. |
| Ícone e rótulo | Intervalo de 8 px, alinhamento vertical central e ícone sem encolhimento. |
| Grupo de ações | Intervalo padrão de 16 px entre botões. Usar 8 px em barras compactas quando necessário para o encaixe. |
| Conteúdo e ações | Separação padrão de 24 px; admitir 16 px em layouts compactos. |
| Relação com o cartão | Respeitar o padding do contêiner, normalmente 16 ou 24 px, inclusive no rodapé. |
| Dimensões comparáveis | Botões equivalentes no mesmo grupo devem ter altura e padding consistentes. Larguras iguais apenas quando ajudarem a comparar opções. |
| Hierarquia | Um botão primário por estado; secundários com contorno e terciários em texto. Cartões de escolha mantêm tratamento neutro. |
| Rótulos longos | Permitir quebra natural. Não cortar texto, reduzir fonte abaixo de 18 px ou comprimir o alvo para encaixar. |
| Foco | Reservar espaço para o contorno de 3 px e seu afastamento, sem corte nem sobreposição ao botão vizinho. |

Revisar também estados selecionado, desabilitado, foco, acerto, tentativa e leitura em andamento: bordas e conteúdo desses estados não devem deslocar os controles.

As células do caça-palavras mantêm a geometria necessária à grade 10×10. A regra de 48 px aplica-se aos seus botões externos de ação; não ampliar as células de forma que quebre a grade ou o contrato sem rolagem. Não aplicar o espaçamento dos grupos de botões às células da grade.

## 2. Reservar o espaço do Byte em cada tela

Usar uma área própria no layout, com um mascote principal visível por tela. O balão fica próximo ao Byte e dentro dessa área, sem cobrir imagens relevantes, instruções, respostas ou controles. Ilustrações didáticas dos simuladores não devem ser removidas por essa regra.

Os tamanhos abaixo são faixas de largura propostas. Nos desktops compactos, reduzir primeiro o espaço ornamental e o tamanho do mascote dentro da faixa; preservar leitura e interação.

| Tela | Posição e tamanho do Byte | Refinamento das ações |
| --- | --- | --- |
| Welcome | Ao lado da apresentação; 120–160 px. | Opções de voz com dimensões equivalentes e intervalo de 16 px; preservar a ação direta existente. |
| Home | Na área de apresentação, próximo da orientação inicial; 120–160 px. | Separar a ação principal dos atalhos por 24 px. |
| Profile | Junto ao cabeçalho de orientação; 72–96 px. | Uniformizar opções e manter o avanço em uma área de ações clara. |
| Tutorial | No painel de orientação; 96–120 px. | Distinguir espacialmente os controles do exercício e os de avanço. |
| Modules | Junto ao título e à orientação da área; 72–96 px. | Separar filtros, início da atividade e paginação; paginação com tratamento secundário. |
| Lesson | No painel de explicação; 96–120 px. | Alinhar anterior/próximo e preservar o espaço de leitura da lição. |
| Activity | No painel “1. Observe com calma”; 96–120 px. | Uniformizar A–D; separar respostas, “Ouvir alternativas” e avanço. |
| Game | No painel de orientação à esquerda; 96–120 px. | Manter aproximadamente 31/69 entre orientação e jogo; controles não invadem a área de arraste. |
| Crossword | Junto às instruções, fora da grade; 96–120 px. | Agrupar ações externas sem apertar nem cobrir a grade. |
| Complete | Ao lado do resumo; 120–160 px. | Destacar a continuidade e manter as demais ações secundárias. |
| Settings | Próximo ao cabeçalho do painel; 72–96 px. | Regularizar espaçamento de abas, escolhas, ajustes e teste de voz. |
| Adult | Próximo ao resumo do progresso; 72–96 px. | Separar abas, cartões e paginação, evitando rótulos sobrepostos. |

Em Pratique, manter os dois painéis numerados, a ação consolidada “Ouvir alternativas” e a ausência da trilha desktop de 16 pontos. A abertura de dicas e feedback não deve comprimir ou encobrir as alternativas.

## 3. Aplicar animações leves

Centralizar os parâmetros de movimento em tokens e reaproveitar as classes existentes.

| Elemento | Comportamento proposto |
| --- | --- |
| Botões e cartões interativos | Transições de cor, borda e opacidade entre 120–180 ms, sem alterar suas dimensões. |
| Entrada de mensagens | Fade de aproximadamente 150 ms, dentro de uma área já reservada. |
| Troca de tela | Fade discreto de até 180 ms, sem deslocamento da página e sem atrasar o foco ou a interação. |
| Piscar do Byte | Piscada breve e ocasional, sem movimento do corpo. |
| Clique no Byte | Pequeno pulo de até 4 px, com duração de até 200 ms; evitar acúmulo de animações em cliques repetidos. |
| Acerto e nova tentativa | Cor suave, ícone e mensagem; preservar “Muito bem!” e “Tudo bem, tente de novo”. |

Não introduzir flutuação contínua, tremores, confetes, flashes ou contadores animados que criem pressão. Nenhuma ação deve depender de aguardar uma animação terminar.

Super Tranquilo e a preferência existente de reduzir movimento devem interromper as animações não essenciais, inclusive boca, piscada e pulo. Respeitar também `prefers-reduced-motion`, conforme a [técnica C39 da W3C](https://www.w3.org/WAI/WCAG22/Techniques/css/C39).

## 4. Animar o Byte falando

Usar o estado de reprodução já fornecido pelo controlador de voz. O clique em “Ouvir” sozinho não inicia a animação: a boca acompanha a reprodução efetiva.

| Estado | Representação visual |
| --- | --- |
| Silencioso | Expressão neutra; piscada ocasional quando o movimento estiver permitido. |
| Preparando leitura | Expressão neutra e indicação de espera existente, quando disponível. |
| Falando | Alternância suave entre duas ou três posições da boca, mantendo cabeça e corpo estáveis. |
| Pausado | Interromper imediatamente o movimento e manter expressão neutra. |
| Concluído, cancelado ou com erro | Encerrar a animação e retornar ao estado neutro. |
| Voz desligada | Mascote neutro; preservar o controle existente para ativar a voz, sem exibir ações de leitura desnecessárias. |
| Super Tranquilo ou movimento reduzido | Expressão estática e indicação textual de fala, sem movimento. |

- Usar transições curtas entre as posições da boca e pequenas pausas entre elas; evitar movimento acelerado ou exagerado.
- Não somar pulo e fala: durante a reprodução, manter o movimento concentrado no rosto.
- Encerrar o estado visual ao trocar de tela e impedir que eventos atrasados da leitura anterior reativem o mascote errado.
- Limpar listeners e animações vinculados à tela descartada.
- Preservar leitura automática/manual, velocidade, volume, cancelamento e demais comportamentos existentes.
- Não transferir foco ao mascote nem anunciar cada movimento da boca às tecnologias assistivas.

## 5. Ordem de execução

1. **Fundação:** definir espaçamentos dos controles, área reservada do Byte, tokens de movimento e estados visuais de fala. Consultar apenas trechos necessários do código; não ler `memoria.md` integralmente nem repetir inspeções já realizadas.
2. **Bloco A — welcome, home, profile, tutorial:** aplicar o sistema de botões e a composição inicial do mascote.
3. **Bloco B — lesson, activity:** preservar a hierarquia de leitura e estabilizar respostas, dicas, áudio e avanço.
4. **Bloco C — game, crossword, complete:** preservar as áreas de interação, a grade e os espaços dos controles durante todos os estados.
5. **Bloco D — modules, adult, settings:** revisar filtros, paginação, escolhas de conforto e todos os painéis de voz.
6. **Fechamento:** consolidar regras duplicadas afetadas pelo trabalho, retirar overrides que deixaram de ser necessários e registrar até 10 linhas datadas em `memoria.md`.

Editar por patches ou substituições localizadas. Não reescrever arquivos completos nem criar documentação adicional além do registro solicitado.

## 6. Validação e aceite

Executar testes ao fim de cada bloco, apresentando apenas falhas. Corrigir as falhas relacionadas antes de encerrar o bloco.

Ao fim de cada bloco:

```text
node --check app.js
node tests/desktop/browser.test.js
node tests/mobile/browser.test.js
```

Na validação final, acrescentar:

```text
git diff --check
node tests/voice/unit.test.js
node tests/voice/browser.test.js
```

As suítes existentes incluem capturas de tela rotineiras. Executá-las com um preload temporário que desative somente essas capturas, preservando todas as asserções e os arquivos de teste. Usar screenshots apenas quando necessárias para diagnosticar uma falha.

- Desktop: os 72 layouts existentes, incluindo atenção especial a 1024×768 e 1280×720.
- Regressão mobile: 60 layouts e 9 grupos funcionais.
- Verificar voz desligada, manual e automática; iniciar, pausar, interromper e concluir leitura, inclusive durante navegação rápida.
- Verificar dicas abertas, textos longos, acerto, nova tentativa, controles desabilitados e preferências de conforto existentes.
- Zero erro de console, overflow, scroller interno ou controle encoberto nos cenários desktop verificados.
- Alvos e espaçamentos dos botões conforme a seção 1; nenhum salto de posição causado por estados ou animações.
- Byte visível, balão contido e área de interação livre em todas as telas.
- Foco visível de 3 px, ordem de teclado preservada e contraste dos textos de pelo menos 4,5:1.
- Super Tranquilo e movimento reduzido sem animações não essenciais; a reprodução de voz continua funcional conforme a preferência existente.
- Entrega final curta: alterações, resultados dos testes e eventuais limitações concretas.
