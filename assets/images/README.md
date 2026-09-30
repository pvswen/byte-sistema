# Imagens do Byte

Todas as imagens da interface são locais. WebP é o formato principal; PNG é o fallback. A troca não exige rede nem altera o conteúdo educativo.

## Fontes e licenças

- **Mascote, pictogramas e ilustrações educativas locais:** fontes do repositório Byte no checkpoint `dba477aafa1ff54887c70218e0215e658acde657`, distribuídas sob a licença MIT do projeto, copyright Pedro Vinicius. O mascote veio do template então presente em `index.html`, rasterizado com a nova paleta e dois estados estáticos: normal e falando.
- **Ícones de interface:** Material Symbols Rounded, Google, [Apache 2.0](https://github.com/google/material-design-icons/blob/master/LICENSE). Cópia integral em `icons/LICENSE.txt`. Rasterizados em 96×96, com a cor de texto do Byte. Botões mantêm seus rótulos; ícones redundantes ficam ocultos das tecnologias assistivas.
- **Identificação dos produtos Microsoft:** logos herdados das fontes registradas em [`logos/README.md`](logos/README.md). Marcas pertencem à Microsoft e são usadas para identificar os aplicativos ensinados; não indicam patrocínio. Não se atribui a licença MIT às marcas.

O `manifest.json` registra cada imagem, sua fonte histórica, licença, papel, dimensões e peso das versões WebP/PNG. O Git preserva os originais.

As fotos JPG herdadas não possuíam autoria/URL/licença individual suficiente. Foram substituídas por ilustrações locais do mesmo tema e retiradas do conjunto distribuído. Nenhuma imagem externa foi baixada para a nova interface.

## Reprodução

`node tools/rasterize-assets.js` lê os originais diretamente do checkpoint Git em memória e produz os rasters. Requer Sharp, Playwright e Edge; `BYTE_NODE_MODULES` e `BYTE_BROWSER` configuram os caminhos. O gerador não grava SVGs. Mantenha o histórico do checkpoint para reproduzir a conversão exata.
