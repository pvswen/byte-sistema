# Byte

Um espaço acolhedor para aprender a usar o computador, no próprio ritmo. Aplicação local em português, sem contas, chamadas de IA ou serviços externos durante o uso.

## Usar

Para usar os jogos, execute `node tools/preview-server.js` nesta pasta e abra [Byte local](http://127.0.0.1:4173). Os módulos JavaScript dos jogos exigem HTTP; as demais atividades também podem ser abertas por `index.html`. Na primeira visita, escolha a voz, pratique o clique e o arraste e selecione o apoio desejado. A conclusão do primeiro módulo libera as cinco áreas.

- 131 módulos: 11 sobre computador e periféricos e 30 em cada área Windows, Word, PowerPoint e Excel.
- Cada módulo começa com Veja (3 lições), Pratique (16 perguntas com quatro alternativas) e Caça-palavras (grade 10×10 com 5 palavras). Os quatro aplicativos têm Jogo como quarta etapa antes da conclusão; computador e periféricos mantêm três etapas.
- Progresso e preferências ficam neste navegador. O botão de continuar retoma a atividade salva.
- Voz automática, manual ou desligada; Escape interrompe a fala. A voz depende das opções instaladas no navegador.
- O modo Super Tranquilo reduz estímulos. A preferência de movimento reduzido do sistema também é respeitada.
- No caça-palavras, toque na primeira letra e depois na última ou deslize em linha reta. Pelo teclado, Enter ou Espaço marca o início, as setas movem a seleção, Enter confirma e Escape cancela.
- Sessões do jogo antigo são migradas para o caça-palavras. O novo jogo salva posição e checkpoint separadamente e retoma somente ao pressionar Iniciar. Conclusões anteriores são preservadas.

## Interface e manutenção

`tokens.css` define cores semânticas, tipografia, espaços e movimento. `styles.css` reúne componentes e telas; `interactions.css` contém as interações e o caça-palavras; `desktop.css` e `mobile.css` organizam cada formato.

A partir de 1200px, a interface desktop usa navegação lateral e painéis sem rolagem nos tamanhos validados. Tablets, celulares e ampliação de texto mantêm a rolagem vertical necessária para não esconder conteúdo. As ações possuem rótulos, foco visível e alternativas ao arraste. Abas funcionam com setas, Home e End.

O mascote e os ícones são imagens locais WebP com fallback PNG. Não há SVGs em execução ou no conjunto final de arquivos. Fontes, licenças e tamanhos estão em [`assets/images/README.md`](assets/images/README.md) e no manifesto individual. O gerador de raster lê as fontes históricas do checkpoint Git, sem criar arquivos vetoriais.

O motor de voz fica em `assets/js/voice/`. Somente a apresentação dos controles mudou; a lógica de síntese, cancelamento e progressão foi preservada.

## Verificação

```text
node --check app.js
node tests/voice/unit.test.js
node tests/voice/browser.test.js
node tests/mobile/browser.test.js
node tests/desktop/browser.test.js
node tests/journey/browser.test.js
node tests/crossword/browser.test.js
node tests/games/browser.test.js
node tests/games/windows.test.js
node tests/games/word.test.js
node tests/games/excel.test.js
node tests/mascot/browser.test.js
node tests/redesign/browser.test.js
git diff --check
```

As suítes usam Playwright e Edge. Os caminhos podem ser definidos por `BYTE_PLAYWRIGHT` e `BYTE_BROWSER`. Os relatórios ficam em `validation/`. Jornada verifica as etapas, retomada e migração de sessões antigas; caça-palavras verifica 393 grades (131 módulos × 3 rodadas), toque, arraste, teclado, dicas e persistência dos trajetos em celulares, tablets e desktop. Jogos usa HTTP local em `BYTE_URL` (padrão `http://127.0.0.1:4173`) e verifica movimento, pausa, retomada, conclusão, descarte e seis layouts sem screenshots. A suíte de remodelagem compara o conteúdo dos 131 módulos com a linha de base, além de testar fotos reais, logomarcas, contraste, teclado e ações primárias.

A linha de base exclui apenas o antigo `gameType`. Seus hashes anteriores e tipos removidos ficam registrados para reconstruir a projeção original e comprovar que títulos, temas, lições, perguntas, respostas e cinco palavras por módulo foram preservados.

Histórico em `memoria.md`; levantamento e resultado em `validation/remodelagem-fase0.md` e `validation/remodelagem-report.json`.

## Jogos educativos — JavaScript e Canvas

O trabalho segue [`PLANO_JOGOS_CANVAS.md`](PLANO_JOGOS_CANVAS.md): JavaScript puro e Canvas 2D, sem dependências ou bundler. Windows 11 tem três fases de plataforma por módulo: recolher pistas, alcançar o checkpoint e responder uma pergunta do tema. Byte usa o sprite atual, com saltos baixos, chão contínuo e sem perigos. Word tem três fases de coleta e transformação de um documento-alvo. Excel tem puzzles de células, seleção, valores e soma, com desfazer ilimitado. PowerPoint usa a preparação do motor até seu bloco.

Setas/WASD ou botões movem, Espaço age e Enter confirma no alvo. P/Esc e Pausar interrompem; Ouvir pausa e usa o controlador de voz atual. Depois de três respostas incorretas é possível pular a fase. Se o carregamento falhar três vezes, a mesma opção evita bloquear o módulo. Sair salva a posição e remove o motor. Contrato e tamanhos em [`games/README.md`](games/README.md).

No Windows, Espaço pula e Enter abre a pergunta no checkpoint após recolher as três pistas. Setas/WASD escolhem uma resposta, Enter confirma e os quatro botões aceitam toque. Um erro retorna ao checkpoint com as pistas preservadas. A conclusão exige terminar ou pular as três fases. O relatório `validation/games-windows-block2.json` cobre 30 módulos, 90 percursos físicos e perguntas em seis tamanhos; a física é exercitada com RAF controlado, sem alterar a posição do personagem nos testes.

No Word, esquerda/direita ou A/D movem Byte. Espaço ou Coletar usa a ferramenta ao lado dele; passar por uma ferramenta não a escolhe. As três ferramentas corretas mudam o documento conforme o tema: abrir, escrever, corrigir, formatar ou salvar. A seleção precede a formatação e o nome precede salvar. Um erro mantém os efeitos corretos e retorna ao último checkpoint. Enter em Conferir avança somente quando o documento corresponde ao alvo. O relatório `validation/games-word-block3.json` cobre 30 módulos/90 fases, erros, retomada, voz, toque e seis layouts, sem screenshots.

No Excel, setas/WASD movem Byte por células e empurram valores. Espaço/Aplicar seleciona ou usa a célula; Enter/Confirmar confere o objetivo. Desfazer ou Z volta cada movimento e ação sem limite, também após sair e retomar. Cada módulo pratica seu próprio tema; somente Soma exige somar. O relatório `validation/games-excel-block4.json` cobre 30 módulos/90 fases, soluções reais, 400 undos consecutivos, retomada, voz, toque e seis layouts, sem screenshots.
