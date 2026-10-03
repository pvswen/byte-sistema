# Linha de base — remodelagem Byte

Verificação: 29/09/2026, Windows, Node 24.20.0, Microsoft Edge headless e Playwright local. Execução direta por `file://`, sem servidor ou portas concorrentes. Referência preservada no commit `dba477a`.

- `memoria.md` lido integralmente (2.163 linhas). Há relatos históricos duplicados; o contrato desktop de 19/09 e a consolidação visual de 23–25/09 representam as decisões recentes. Último registro: nenhuma pendência de implementação.
- Desktop: **72 layouts aprovados**, três painéis de ajustes, 22 páginas do mapa e 22 de progresso; dica, tentativa e acerto. Sem overflow, controles encobertos ou falhas de recursos.
- Mobile: **60 layouts e nove grupos funcionais aprovados**, incluindo fonte de 200%, navegação, retomada, foco/rolagem, preferências, conforto, vibração e gestos.
- Voz: testes unitários e de navegador aprovados. Migração, segmentação, fila, estados e controles preservados; a síntese real depende das vozes instaladas.
- Jornada: desbloqueio progressivo, guardas contra salto de etapa, persistência após recarga, revisão e nove larguras aprovados.
- Mascote: 24 telas (desktop/mobile), estados de fala, intervalos, velocidade, cancelamento, erros, eventos atrasados, redução de movimento e cliques repetidos aprovados. A cobertura será adaptada para imagens raster, substituindo as verificações do SVG.

## Invariantes a preservar

São 131 módulos: Computador 11; Windows, Word, PowerPoint e Excel 30 cada. Os templates de lição, pergunta, palavras e conclusão são compartilhados. A impressão digital do conteúdo textual e das respostas está em `tests/helpers/catalog-baseline.json`; imagens não entram no cálculo.

A primeira missão bloqueia o mapa até a conclusão. O progresso de cada etapa e a missão ativa são persistidos. As quatro alternativas e a grade de 10×10 devem permanecer funcionais. Todos os módulos seguem Veja → Pratique → Caça-palavras → Conclusão. Voz desligada/manual/automática, interrupção segura, foco visível, navegação por teclado e restauração de preferências são contratos de comportamento.

Desktop a partir de 992×600 deve mostrar conteúdo e ações sem rolagem interna, corte ou sobreposição. Abaixo da altura suportada, o fluxo vertical é um fallback acessível. Mobile mantém fluxo linear, navegação inferior e fonte ampliada. As escolhas visuais anteriores podem ser substituídas pelo plano atual, preservando esses comportamentos.

## Cobertura adicional planejada

Ausência de SVGs em disco e nas 11 telas; carregamento de imagens raster com texto alternativo; integridade do catálogo; ação primária única nos estados com continuidade; ausência do menu removido; teclado em abas de ajustes; contraste das combinações semânticas em modo normal e calmo; mascote raster sincronizado com a fala, sem animações contínuas.
