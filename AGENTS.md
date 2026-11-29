<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

## Overdrive: arte dos circuitos

Use o estilo cartoon aprovado em toda arte nova ou revisada de Overdrive, incluindo árvores, construções, veículos e objetos decorativos. Use como referência o primeiro pinheiro de `public/volta-rapida/gp-arboreto-cartoon.webp`. Nas árvores, desenhe a copa em massas de cor, com poucos planos de luz e sombra e um contorno fino. Varie a silhueta e os galhos para distinguir espécies e biomas. Whispering Woods conserva a vegetação já aprovada. Prepare cada ilustração para ficar nítida quando exibida no jogo em Full HD (1920 × 1080). Dimensione a fonte pela maior área que o objeto ocupa nessa tela e confira o resultado no zoom real da corrida.

Cada circuito tem um conjunto próprio de instalações e decorações. Desenhe as arquibancadas, boxes, veículos de apoio e resgate de acordo com o lugar. Reaproveite os sistemas de animação, som e corrida. Confira os elementos no zoom real e compare suas silhuetas com as dos circuitos anteriores.

Revise o contato da sombra no primeiro apoio visível de cada peça, incluindo bordas arredondadas e pés separados. Projete partes elevadas apenas sobre o plano que recebe a sombra. Confira também o contorno iluminado de objetos na água e a diversidade de silhuetas das árvores na escala da corrida.

Na junção com o terreno, leve a cor do material até a borda dos troncos, pilares, rochas e construções. Reserve o traço fino para as bordas expostas e confira a espessura no zoom da corrida. Ao preparar uma ilustração, marque os apoios na imagem e a altura de cada massa que projeta sombra. Revise o objeto isolado sobre fundo claro e depois na pista, principalmente o apoio mais à esquerda, pedras separadas e saliências elevadas. O exportador de recortes em `scripts/finish-scenery-cutouts.cjs` trabalha sobre o original em resolução nativa antes da publicação.

Use uma câmera paralela fixa para o cenário de todos os circuitos. Com a luz na direção das 10h30 de um mostrador, as sombras partem dos apoios visíveis e seguem a diagonal inferior direita da tela. Gire a planta das construções e mantenha as verticais e a face visível coerentes em todo o circuito. Confira os assets no jogo em Full HD. Nas árvores, varie as silhuetas das copas e suavize o contorno na junção entre tronco e solo. Patrocínios fictícios devem ter nome, ramo e símbolo legível na escala da corrida.

## Overdrive: idiomas

Os nomes próprios de todos os circuitos aparecem em inglês nos cinco idiomas, inclusive na seleção, nas salas online e durante a corrida.

Toda nova funcionalidade e todo texto visível ao jogador devem oferecer suporte, desde a implementação inicial, a português brasileiro, inglês, espanhol, francês e alemão. Use o catálogo compartilhado `public/volta-rapida/i18n.js` e declare as novas chaves em `i18n.d.ts`. Mantenha as traduções centralizadas e reutilizáveis, incluindo mensagens dinâmicas, acessibilidade, corrida e multiplayer. A escolha de idioma é individual, deve ser persistida e aplicada imediatamente. Verifique textos longos no modo incorporado e em tela cheia.
