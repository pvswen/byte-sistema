# Fotografias e capturas reais

As fotos vêm de Wikimedia Commons, Unsplash e Pexels: 10 de hardware e 11 de software. Não há SVGs, ilustrações geradas por IA nem recriações de telas.

- `hardware/` e `software/`: fotografias originais otimizadas (WebP com fallback JPEG). Autor, licença, fonte e alterações estão em `sources.json` de cada pasta.
- `topics/`: 30 recortes, um por tema, feitos a partir das fotos acima por `tools/make-topic-photos.js`, sem baixar nada novo. Cada recorte herda a licença da foto de origem e registra o retângulo em `topics/sources.json`.

Os créditos completos estão em `credits.html`, na raiz do projeto, que também abre pelos Ajustes. Para regenerar: `npm run photos` e `npm run assets` (Node + Sharp). A aplicação funciona offline.
