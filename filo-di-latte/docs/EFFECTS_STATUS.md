# Status dos efeitos M01–M18 (nomes conforme a especificação V2.0) + M19 (extensão CTG)

Verificação: build/typecheck/lint/9 testes unitários, 26 verificações de interação em Chromium (Playwright) e screenshots em 1440/1920/820/390/360. **Fotos reais ausentes** (ver ASSETS_PENDING): efeitos que dependem de foto foram validados apenas com placeholders — "implementado" aqui não significa "validado com fotografia oficial".

| # | Efeito | Status | Observação honesta |
|---|---|---|---|
| M01 | Liquid Glass | ✅ | Só em botões, ícones, nav e barras; CSS em camadas + brilho que segue o ponteiro; refração SVG só no Chromium; ausência em cards/fotos/modais verificada por teste |
| M02 | Magnetic Button | ✅ | CTAs principais; desligado em toque e reduced-motion |
| M03 | Floating Elements | ⚠️ | Flutuação por CSS (pausa fora da tela); **sem recortes de produto reais** (não há fotos recortadas autorizadas) — usa o slot/placeholder |
| M04 | Multi-layer Parallax | ✅ | Hero e Essência, só processa quando visível |
| M05 | Scroll Reveal | ✅ | IntersectionObserver; sem JS o conteúdo aparece (`noscript`) |
| M06 | Split Text Animation | ✅ | Texto acessível via sr-only; hero em CSS puro (não atrasa LCP) |
| M07 | Dynamic Color Transition | ✅ | `@property` interpola fundo/tinta/acento por sabor; sem suporte → troca sem interpolação. Sabores = componentes citados pela casa, paletas editoriais |
| M08 | Organic Liquid Transition | ✅ | Divisores SVG com ondulação ao entrar na viewport |
| M09 | Exploded View Animation | ⚠️ | Estrutura pronta; camadas só fazem sentido com fotos reais do mesmo produto (pendentes); hoje com placeholders |
| M10 | Mask Reveal | ✅ | Observa o wrapper `.maskwrap` (IO não dispara em alvo totalmente recortado) |
| M11 | Horizontal Scroll | ⚠️ | Scroll-snap nativo, não "pinned"; sem scroll-lock por exigência da spec |
| M12 | Tilt Card | ✅ | Cards selecionados; desligado em toque/reduced-motion |
| M13 | Cinematic Image Zoom | ⚠️ | Implementado junto da máscara; efeito de textura só visível com foto real |
| M14 | Rotating Circular Text | ✅ | Letras HTML (não SVG) — evita candidato a LCP; pausa fora da tela |
| M15 | Sticky Navigation | ✅ | Compacta/recolhe/reaparece; máx. 4 itens; "Início" some ≤640px |
| M16 | Hover Feedback | ✅ | Estados hover/foco em botões, cards e zoom; sem hover em dispositivos de toque |
| M17 | Smooth Scrolling | ✅ | Lenis; desligado com reduced-motion; sem scroll-lock |
| M18 | Cinematic Page Transition | ⚠️ | View Transitions API: só Chromium; demais navegadores navegam normalmente |

`prefers-reduced-motion`: conteúdo visível e sem animação (testado).
| M19 | Hero Scroll Expansion (extensão CTG, fora da especificação) | ✅ | Entrada conduzida pela rolagem: o disco dourado do hero se expande até virar o fundo da seção seguinte. Desktop ≥861×700: hero com `position: sticky` numa trilha de 230svh (sem scroll-lock). Telas menores: sem pin, o disco se expande enquanto o hero rola. Sem JS e com `prefers-reduced-motion`: hero estático. Só `transform`/`opacity`/`clip-path`. O medalhão da foto do gelato gira 720° no eixo vertical (como uma moeda de dois lados; o lado de trás é desespelhado, então a foto e o logotipo nunca aparecem invertidos). Um giro no plano da tela foi descartado: a foto oficial é lateral (copo com gelato e cerejas) e ficaria de cabeça para baixo. Giro real por sequência de fotos 360° (`FrameSequence`) está pronto e desligado até existirem as fotos (`docs/FRAME_SEQUENCE.md`). |
