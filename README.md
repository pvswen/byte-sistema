# Byte

Um espaço acolhedor para aprender a usar o computador, no próprio ritmo. Aplicação local em português, sem contas, chamadas de IA ou serviços externos durante o uso.

## Usar

Abra `index.html` ou execute `node tools/preview-server.js` nesta pasta e abra [Byte local](http://127.0.0.1:4173). Na primeira visita, escolha a voz, pratique o clique e o arraste e selecione o apoio desejado. A conclusão do primeiro módulo libera as cinco áreas.

- 131 módulos: 11 sobre computador e periféricos e 30 em cada área Windows, Word, PowerPoint e Excel.
- Todos os módulos seguem Veja (3 lições) → Pratique (16 perguntas com quatro alternativas) → Caça-palavras (grade 10×10 com 5 palavras) → Conclusão.
- Progresso e preferências ficam neste navegador. O botão de continuar retoma a atividade salva.
- Voz automática, manual ou desligada; Escape interrompe a fala. A voz depende das opções instaladas no navegador.
- O modo Super Tranquilo reduz estímulos. A preferência de movimento reduzido do sistema também é respeitada.
- No caça-palavras, toque na primeira letra e depois na última ou deslize em linha reta. Pelo teclado, Enter ou Espaço marca o início, as setas movem a seleção, Enter confirma e Escape cancela.

## Interface e manutenção

`tokens.css` define cores semânticas, tipografia, espaços e movimento. `styles.css` reúne componentes e telas; `interactions.css` contém as interações e o caça-palavras; `desktop.css` e `mobile.css` organizam cada formato.

A interface desktop é ativada a partir de 1200px e também em paisagem com largura de pelo menos 768px e altura de pelo menos 500px. A navegação é lateral; nas lições, atividades, caça-palavras e conclusão com até 1100px de largura, fica no cabeçalho para ampliar o espaço educativo. Tokens fluidos e três camadas compactas (largura 1100px, alturas 700px e 620px) ajustam os painéis. Tablets em retrato e celulares em paisagem abaixo de 500px de altura mantêm o formato mobile com rolagem vertical. As ações possuem rótulos, foco visível e alternativas ao arraste. Abas funcionam com setas, Home e End.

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
node tests/mascot/browser.test.js
node tests/redesign/browser.test.js
git diff --check
```

As suítes usam Playwright e Edge. Os caminhos podem ser definidos por `BYTE_PLAYWRIGHT` e `BYTE_BROWSER`. Os relatórios ficam em `validation/`. Jornada verifica as etapas e retomada; caça-palavras verifica 393 grades (131 módulos × 3 rodadas), toque, arraste, teclado, dicas e persistência dos trajetos em celulares, tablets e desktop. A suíte de remodelagem compara o conteúdo dos 131 módulos com a linha de base, além de testar fotos reais, logomarcas, contraste, teclado e ações primárias.

A matriz desktop cobre 15 resoluções e 11 telas, incluindo 800×500. Ela verifica rolagem, texto recortado, sobreposição de conteúdo, fontes, controles, foco, Byte, balões e imagens. O relatório registra as falhas por tela e resolução; a execução retorna erro se qualquer verificação falhar. Para verificar somente determinadas telas, defina `BYTE_LAYOUT_ROUTES` com os nomes das rotas separados por vírgulas antes de executar a suíte. Além dos layouts iniciais, esse recorte verifica voz, música, perfis, retomada, Tutorial, catálogo, lições longas e atividades com dica, feedback, áudio e balões do Byte. Também verifica a grade quadrada 10×10, palavras completas, seleção pelo teclado, nova rodada, conclusão após as cinco palavras e os estados de desbloqueio e término dos módulos. Ajustes e Progresso também cobrem as três abas, modos de voz, escolhas de conforto e todas as páginas das cinco áreas; o Bloco 6 faz o fechamento geral.

A linha de base registra os hashes do conteúdo educativo atual para comprovar que títulos, temas, lições, perguntas, respostas e cinco palavras por módulo foram preservados.

Histórico em `memoria.md`; levantamento e resultado em `validation/remodelagem-fase0.md` e `validation/remodelagem-report.json`.
