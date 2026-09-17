# Byte

Plataforma infantil local para introdução ao uso do computador e aos aplicativos Windows 11, Word 365, PowerPoint 365 e Excel 365.

## Estrutura

- index.html: ponto de entrada da aplicação.
- styles.css: identidade visual, acessibilidade sensorial e responsividade.
- interactions.css: ícones SVG, mascote interativo e trilha de progresso.
- mobile.css: navegação inferior, botões com rótulos, conforto sensorial e ajustes finais de responsividade.
- desktop.css: área de trabalho desktop sem rolagem, navegação lateral e layouts compactos por tela.
- app.js: dados das categorias, etapas teóricas, perguntas, mini-jogos, progresso e caça-palavras.
- assets/images/characters/: mascote Byte.
- assets/images/topics/: SVGs transparentes relacionados aos temas dos módulos.
- assets/images/logos/: logos locais das quatro categorias.
- assets/audio/: efeitos suaves opcionais, desligados por padrão.

## Conteúdo implementado

- Tutorial inicial interativo, obrigatório na primeira visita e revisável em Configurações.
- Tela de boas-vindas na primeira visita, com explicação do sistema e escolha inicial para ligar ou desligar a voz.
- Perfis de apoio 1, 2 e 3, com ritmo e quantidade de apoio diferentes.
- 3 etapas ilustradas antes das perguntas.
- 11 módulos na trilha inicial “Começando”, incluindo monitor, mouse, teclado, fones de ouvido, webcam, microfone, impressora e dispositivo USB.
- 30 módulos contínuos em cada categoria principal.
- 50 questões geradas a partir dos 10 temas de cada categoria; cada módulo usa 16 questões, sempre com 4 alternativas.
- Mini-jogo temático entre o quiz e o caça-palavras.
- Caça-palavras 10x10 com 5 termos, oito direções, diagonais e palavras invertidas.
- Seleção por arraste com mouse ou toque, feedback de seleção incompleta/incorreta/correta, destaque na grade e marcação da lista.
- Cronômetro de tempo decorrido, contador, nova rodada e tela de conclusão.
- Narração opcional pelo recurso de voz do próprio navegador.
- Preferências locais para som, volume, narração, movimento, espaço visual e pausa de resposta.

Todo o conteúdo roda localmente, sem scraping, URLs externas de imagens ou chamadas de IA em tempo real.

## Interface Byte

- Alternativas identificadas por A, B, C e D, sem ícones decorativos ao lado do texto.
- Botões grandes, ações principais em violeta e estados de foco e resposta bem visíveis.
- Mascote permanece parado, pula ao clicar e pisca em ciclos de cinco segundos.
- O mascote e a logo usam uma identidade arredondada e carismática; o favicon é um ícone quadrado próprio para a aba do navegador.
- A opção Movimento e a preferência do sistema por redução de movimento desativam as animações.
- Progresso do módulo em área própria abaixo da atividade: 21 etapas, percentual e trilha horizontal sem barra de rolagem visível.
- A trilha aceita toque, roda do mouse, botões SVG, setas do teclado, Home e End.
- O SVG do mascote é local; sua versão inline em index.html permite que as opções de conforto controlem olhos e braço. Ao alterar o desenho, mantenha o template e o arquivo SVG sincronizados.

Os resultados das verificações estão em memoria.md e validation/results.json. A aplicação pode ser aberta pelo index.html ou servida por um servidor HTTP local.

## Navegação e conforto no celular

- Barra inferior com Início, Atividades, Progresso e Ajustes, ícones acompanhados de texto e indicação da tela atual.
- Retomar atividade preserva a etapa e as respostas durante a visita. Recarregar ou fechar a página encerra essa sessão; conclusões e preferências continuam salvas localmente.
- Menos estímulos reduz movimento, desliga música, efeitos e vibração e mantém a voz sob comando (ou desligada, se essa já era a escolha). Restaurar preferências recupera as escolhas anteriores.
- Vibração e navegação por deslize começam desligadas e podem ser ativadas em Ajustes. As lições sempre oferecem botões de etapa.
- Alterar os controles de conforto preserva foco e posição de rolagem. A preferência do sistema por movimento reduzido também é respeitada.
- A fonte de ícones é local, sem dependência de conexão com o Google Fonts.

Validação: `node tests/voice/unit.test.js`, `node tests/voice/browser.test.js`, `node tests/mobile/browser.test.js` e `node tests/desktop/browser.test.js`. Os testes de navegador usam Playwright e Microsoft Edge; os caminhos podem ser definidos por `BYTE_PLAYWRIGHT` e `BYTE_BROWSER`. Os relatórios ficam em `validation/mobile-report.json` e `validation/desktop-report.json`.
