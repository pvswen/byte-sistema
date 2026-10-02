# Byte

Um espaço acolhedor para aprender a usar o computador, no próprio ritmo. Aplicação local em português, sem contas, chamadas de IA ou serviços externos durante o uso.

## Usar

Abra `index.html` no navegador ou sirva esta pasta com um servidor HTTP estático. Na primeira visita, escolha a voz, pratique o clique e o arraste e selecione o apoio desejado. A conclusão do primeiro módulo libera as cinco áreas.

- 131 módulos: 11 sobre computador e periféricos e 30 em cada área Windows, Word, PowerPoint e Excel.
- Cada módulo tem três etapas: Veja (3 lições), Pratique (16 perguntas com quatro alternativas) e Caça-palavras (grade 10×10 com 5 palavras). Depois vem a conclusão do módulo.
- Progresso e preferências ficam neste navegador. O botão de continuar retoma a atividade salva.
- Voz automática, manual ou desligada; Escape interrompe a fala. A voz depende das opções instaladas no navegador.
- O modo Super Tranquilo reduz estímulos. A preferência de movimento reduzido do sistema também é respeitada.
- No caça-palavras, toque na primeira letra e depois na última ou deslize em linha reta. Pelo teclado, Enter ou Espaço marca o início, as setas movem a seleção, Enter confirma e Escape cancela.
- Sessões antigas salvas na etapa de jogo são migradas para o caça-palavras, respeitando as lições e perguntas já concluídas.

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
node tests/mascot/browser.test.js
node tests/redesign/browser.test.js
git diff --check
```

As suítes usam Playwright e Edge. Os caminhos podem ser definidos por `BYTE_PLAYWRIGHT` e `BYTE_BROWSER`. Os relatórios ficam em `validation/`. Jornada verifica as três etapas, retomada e migração de sessões antigas; caça-palavras verifica 393 grades (131 módulos × 3 rodadas), toque, arraste, teclado, dicas e persistência dos trajetos em celulares, tablets e desktop. A suíte de remodelagem compara o conteúdo dos 131 módulos com a linha de base, além de testar fotos reais, logomarcas, contraste, teclado e ações primárias.

A linha de base exclui apenas o antigo `gameType`. Seus hashes anteriores e tipos removidos ficam registrados para reconstruir a projeção original e comprovar que títulos, temas, lições, perguntas, respostas e cinco palavras por módulo foram preservados.

Histórico em `memoria.md`; levantamento e resultado em `validation/remodelagem-fase0.md` e `validation/remodelagem-report.json`.

## Jogos educativos — JavaScript e Canvas

O novo trabalho segue [`PLANO_JOGOS_CANVAS.md`](PLANO_JOGOS_CANVAS.md): jogos após o caça-palavras, JavaScript puro e Canvas 2D, sem dependências ou bundler. O reconhecimento e a linha de base precedem a implementação do motor.
