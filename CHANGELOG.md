# Changelog

## 2.0.0 (09/10/2026)

Reconstrução completa do Byte (a v1 fica na tag `v1-final`).

### Conteúdo
- 5 áreas, 131 módulos, 393 lições e 2.096 perguntas geradas de `content/topics.json` e `content/templates.json`. Os dados-fonte estão preservados: o modo legado reproduz os 131 hashes da v1.
- Distratores sem pistas, estágios distintos (Conhecer, Praticar, Revisar) e uma imagem por tema.

### Interface (v3)
- Visual novo "Quarto silencioso": paleta, fonte Atkinson Hyperlegible Next embutida, botões em pílula e moldura com trilho (desktop) ou barra inferior (mobile).
- Mascote Byte em traço plano, com os mesmos estados e falas.
- Desktop sem rolagem a partir de 1024 × 600, com layout fluido. Contraste WCAG 2.2 AA verificado por teste.

### Recursos
- Caça-palavras determinístico com toque, arraste e teclado. Voz desligada, manual ou automática. Sons, música com ducking e Menos estímulos. Perfis que mudam alternativas, dicas, divisão das lições e direções.

### Dados
- Estado único `byte-state-v2`, com migração automática das chaves da v1.

### Qualidade
- `npm test`: conteúdo, caça-palavras, voz, estado, contraste, orçamento de tamanho, jornada e recursos no navegador.
- `npm run test:layout`: 352 combinações de tela × resolução sem falhas.
- Orçamento de tamanho: nenhum arquivo de interface acima de 12 KB.
