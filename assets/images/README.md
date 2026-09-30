# Imagens do Byte

Imagens locais em WebP, com fallback PNG para ícones/mascote e JPEG para fotografias. A aplicação funciona offline.

- **Imagens educativas:** 19 fotografias e 2 capturas reais de Wikimedia Commons, Unsplash e Pexels. Capas de módulos, lições, perguntas e imagens de equipamentos nos jogos usam fontes reais relacionadas ao tema. Não há SVG nem imagem educativa gerada por IA. Autoria, licença individual e alterações em [créditos](photos/credits.html), [hardware](photos/hardware/sources.json) e [software](photos/software/sources.json).
- **Ícones:** 92 Material Icons Rounded do banco oficial gratuito [Google Material Design Icons](https://github.com/google/material-design-icons), PNG com cópias WebP. Licença [Apache 2.0](icons/LICENSE.txt), detalhes em [atribuição](icons/ATTRIBUTION.md). Sem emojis. Botões mantêm seus nomes e a navegação por teclado.
- **Logomarcas:** Windows 11, Word, PowerPoint e Excel identificam suas áreas e os aplicativos ensinados. Fontes herdadas em [logos/README.md](logos/README.md); marcas pertencentes à Microsoft, sem indicação de patrocínio.
- **Mascote e marca Byte:** arte local existente no projeto, distribuída sob a licença MIT. Versões atuais, animações e identidade foram preservadas. Ilustrações antigas permanecem no conjunto local, mas as imagens educativas em uso são as fontes reais acima.

O `manifest.json` registra dimensões, pesos, fontes e licenças. Fotografias/capturas e ícones importados incluem hashes SHA-256.

Reprodução: `node tools/import-free-icons.js`, `node tools/import-hardware-photos.js`, `node tools/import-software-photos.js`, `node tools/update-photo-catalog.js`. Importadores exigem rede durante a reconstrução, Node.js e Sharp (`BYTE_NODE_MODULES` pode configurar as dependências).

`node tools/rasterize-assets.js` recupera as ilustrações originais do checkpoint Git `dba477aafa1ff54887c70218e0215e658acde657` e chama o importador dos ícones. Não grava SVG nem substitui as fotografias importadas.
