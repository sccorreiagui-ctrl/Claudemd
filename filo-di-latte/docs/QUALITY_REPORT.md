# Relatório de qualidade (Fase F)

| Verificação | Resultado |
|---|---|
| `tsc --noEmit` | ✅ |
| `npm run lint` (Biome) | ✅ 0 erros (23 avisos, 1 info) |
| `npm test` | ✅ 9/9 |
| `npm run build` | ✅ `/` e `/cardapio` estáticos |
| Interações (Playwright) | ✅ 26/26 |
| Overflow horizontal | ✅ 0 px em 1440/1920/820/390/360 |
| Erros de console | ✅ nenhum |

## Lighthouse (mobile, build de produção local, **somente placeholders**)
| Página | Perf | A11y | Boas práticas | CLS | TBT |
|---|---|---|---|---|---|
| Home | 95–96 | 100 | 100 | 0,001 | 60 ms |
| Cardápio | 95 | 100 | 100 | 0 | 130 ms |

**LCP**: simulado (Lantern, 4G lenta) = **2,7 s — acima da meta de 2,5 s**. Com throttling aplicado (devtools) = **1,6 s**; medido com CPU 4× = 0,28–0,36 s. A diferença vem da cadeia CSS+fontes sob rede simulada lenta (render-blocking CSS ~160 ms). Não marco a meta como cumprida no modo simulado. Resultado **sem fotos reais**: precisa ser repetido após integrar as imagens (LCP pode mudar).

SEO 63: indexação bloqueada de propósito (`noindex`, `robots` disallow).
INP não medido em campo (só TBT em laboratório).
Orçamento inicial: ~249 KB transferidos na home (placeholders).

## Não verificado
Safari/Firefox, dispositivos reais, WCAG 2.2 AA com leitor de tela real (só auditoria automática), mapa embed (bloqueado na sandbox).


---

## Atualização 2026-12-17 — otimização de imagens (fotos oficiais)

**Mudança**: `Photo`/`Brand` passaram a usar `next/image` (AVIF/WebP + `srcset` por contexto via `sizes`), hero e primeiro cartão do cardápio com `fetchPriority="high"`, logo servido em ~2× do tamanho exibido, logo do rodapé em carregamento tardio e primeiros cartões do cardápio sem animação de entrada (que atrasava o LCP até a hidratação).

**Método e limite importante**: a sandbox não alcança o site oficial, então as medições abaixo usaram imagens **sintéticas** com as mesmas dimensões e o mesmo peso em bytes dos originais baixados no build da Vercel (log do build: 37 arquivos). Servem para comparar antes/depois; **não** substituem a medição com as fotos reais. Lighthouse 12, mobile, build de produção local.

| Cenário | Home | Cardápio |
|---|---|---|
| Antes (`<img>` com os originais): Perf / LCP simulado / transferido | 78 / 5,3 s / 892 KB | 75 / 7,2 s / 1516 KB |
| Depois: Perf / LCP simulado / transferido | 95–98 / 2,2–2,8 s / 307 KB | 90–91 / 3,3–3,5 s / 454 KB |
| Depois, throttling aplicado (devtools): Perf / LCP | 94 / 1,7 s | 94 / 1,9 s |

- Acessibilidade 100 e boas práticas 100 mantidas; CLS ≤ 0,001.
- **LCP simulado do cardápio (3,3–3,5 s) continua acima de 2,5 s**; com throttling aplicado ficou em 1,9 s. A home oscila em torno da meta no modo simulado (2,2–2,8 s entre execuções).
- Ressalva: fotos reais comprimem diferente das sintéticas; repetir com a prévia da Vercel.


## Atualização 2026-12-17 (2) — Vitrine de categorias no cardápio

O menu fixo (barra de vidro com chips sobre as fotos) foi substituído por uma **vitrine de categorias**: cartões de foto (sem Liquid Glass) que filtram a lista, com a barra de busca/ordenação/favoritos estática acima. Nada fica fixo no cardápio. No celular a vitrine é um carrossel horizontal com scroll-snap (sem travar a rolagem).

- Foto de cada cartão = imagem oficial do grupo; grupos sem foto oficial (Gelatos de frutas, Croissants salgados, Croissants, Edição Kids) usam bloco de cor, nunca foto substituta. Grupos sem itens confirmados ficam desabilitados com "consulte a loja".
- `?grupo=` e o link direto por produto continuam funcionando; "Limpar categoria" remove o filtro.
- Verificação: 30/30 interações (inclui: 11 cartões, nada `sticky`/`fixed`, sem vidro nos cartões). Lighthouse mobile do cardápio com fotos **sintéticas**: Perf 96, LCP simulado 2,6 s, com throttling aplicado 2,0 s, CLS 0,001, peso 513 KB. Contraste do texto sobre as **fotos reais** dos cartões não foi verificado (há gradiente escuro sob o texto).

### Enquadramento das fotos de grupo (2026-12-17)
Cada grupo tem `photoFocus` (object-position) em `src/data/catalog.ts`, aplicado nos cartões da vitrine e no carrossel da home: cascão `50% 12%` (foto 3:4, casquinha com gelato no topo), casquinha `50% 35%`, bebidas especiais `45% 40%`, bebidas quentes `50% 40%`, refrescantes `50% 38%`, ciabattas `58% 55%`. Os valores foram escolhidos a partir do recorte que o site oficial usa para as mesmas imagens (captura da home oficial) e do texto na base do cartão; **não foram conferidos pixel a pixel no render final com as fotos reais** (a sandbox não carrega as imagens). Ajustes finos são feitos só nesse campo.

## Atualização 2026-12-18 — Entrada por rolagem (M19 Hero Scroll Expansion)

Pedido: animação de entrada impactante e profissional, conduzida pela rolagem do mouse. Implementada como **M19** (extensão da CTG; não consta na especificação V2.0).

- **Como funciona:** no desktop (≥861×700 px) o hero fica fixo por ~1,3 tela de rolagem (`position: sticky` numa trilha de 230svh, a página rola livremente, sem scroll-lock). O texto sai, o disco dourado se expande até preencher a tela e a cor converge para o `--paper` (o mesmo fundo do divisor líquido da seção seguinte); aparece a frase "A verdadeira essência da gelateria italiana" (trecho do texto oficial do hero). Ícone de mouse ("Role para descobrir"; "Deslize…" em tela de toque) some ao primeiro movimento. Em telas menores não há pin: o disco se expande enquanto o hero rola para fora.
- **Fallbacks:** sem JS e com `prefers-reduced-motion` o hero é o mesmo de antes (estático); o CSS só ativa o efeito quando o JS marca `data-scrub="on"`, então não há trilha alta sem animação. Texto já invisível recebe `visibility: hidden` (sai da ordem de tabulação).
- **Desempenho (imagens sintéticas, Lighthouse mobile simulado):** home antes Perf 94–95 / LCP 2,8–2,9 s / CLS 0,001 / TBT 70–90 ms; depois Perf 95 / LCP 2,8–2,9 s / CLS 0,001 / TBT 60 ms, 309 KB (+1 KB). Rolagem contínua em Chromium headless: quadros de 16,7 ms (p95 16,7 ms). O LCP não muda porque o hero continua completo em scroll 0 e não há opacidade 0 nem cortina.
- **Verificação:** 30/30 interações; movimento reduzido (sem pin, sem inundação, sem ícone); âncora `/#visite-nos`; recarregar no meio da trilha restaura o estado certo; sem overflow horizontal em 1440, 1024 e 390 px.
- **Não verificado:** render com a foto real do gelato; Safari/Firefox; aparelhos reais (inércia de toque); leitor de tela. Em telas desktop com menos de 700 px de altura (ex.: notebook com barras do navegador) o efeito cai para o modo sem pin.

### M19 — intensidade aumentada (2026-12-18)
A pedido da CTG a animação do hero ficou mais intensa (desktop; o modo sem pin mantém a versão leve):
- Trilha de rolagem de 230svh → **300svh** (~2 telas de rolagem); parâmetro `height` em `.hero-track[data-scrub="on"]` (`globals.css`).
- Zoom do palco **1,16× → 1,5×** (`--zs`) e o disco **migra para o centro da tela** enquanto cresce (`--dx`); a expansão acompanha o disco.
- **Onda cappuccino** à frente da expansão dourada (`.hero-flood.echo`), ambas convergindo para o `--paper`.
- Anel de texto gira **420°** (antes 160°); coluna de texto sai com deslocamento lateral e leve redução de escala.
- Frase final entra **palavra por palavra**.
- Medição do centro do disco passou a usar geometria de layout (`offset*`), imune ao zoom/deslocamento (testado com resize no meio da animação).
- Verificação (imagens sintéticas): 30/30 interações, movimento reduzido/âncora/reload ok, quadros 16,7 ms, Lighthouse da home Perf 95–96 / LCP 2,8–2,9 s / CLS 0,001 / TBT 60–90 ms (sem mudança frente à versão anterior). **Custo:** mais rolagem antes do conteúdo (≈2 telas); se parecer demais, reduzir a altura da trilha.

### M19 — giro do gelato com a rolagem (2026-12-18)
A CTG pediu que o gelato da tela inicial gire com a rolagem, mantendo a transição existente.
- **Decisão técnica:** a foto oficial do hero é uma **foto lateral** (copo marrom com gelato rosa e cerejas, fundo desfocado), não uma vista de cima. Girar no plano da tela deixaria o copo deitado/invertido e o logotipo ilegível. O medalhão circular da foto gira então no **eixo vertical (rotateY)**, 720° entre 0% e 55% da trilha, como uma moeda de dois lados; entre 90° e 270° aplica-se `scaleX(-1)` para que o "verso" mostre a mesma foto sem espelhar. Termina de frente. No instante de borda aparece só o disco dourado.
- **Verificação (figura sintética com texto assimétrico no lugar da foto):** 16 pontos da rolagem; a componente m11 da matriz nunca ficou negativa (mínimo 0,009), ou seja, nunca espelhado; terminou em 720° de frente. 30/30 interações, movimento reduzido sem giro, quadros de 16,7 ms, Lighthouse da home Perf 95 / LCP 2,8 s / CLS 0,001.
- **Limite:** é uma ilusão de giro de uma foto plana (coin spin), não uma rotação 3D real do gelato. Um giro real exige uma sequência 360° (turntable), vídeo ou modelo 3D do produto, fornecido ou autorizado pela proprietária; não foi inventado.

### M19 — componente de sequência de frames 360° (2026-12-18)
Preparado o `FrameSequence` (giro real do pote por fotografias, controlado pela rolagem), **desligado por padrão** até a casa fotografar o pote em turntable. Detalhes, roteiro de captura, comando de conversão e como habilitar: `docs/FRAME_SEQUENCE.md`.
- Estado padrão (`enabled: false`): nenhuma mudança para o visitante; 30/30 interações; 0 requisições de quadros; 15 testes (inclui `frameIndex`/`frameUrl` e o script `seq:fetch`).
- Testado com 36 quadros **sintéticos**: ativação após o load, crossfade, quadro certo por posição de rolagem, fallback com quadro ausente, nada baixado com movimento reduzido ou no celular; Lighthouse desktop Perf 100 / LCP 0,6 s.
- Pendências: fotos reais 360° e autorização; hospedagem dos quadros (`SEQUENCE_BASE_URL` ou repositório privado); peso real (estimado 0,9–1,4 MB) e memória em aparelho real.

### Cardápio — fotos que faltavam (2026-12-19)
Pedido da CTG: preencher as imagens em branco do cardápio com fotos do site oficial.
- **Fonte:** a página oficial `/galeria` renderiza 42 fotos (a lista anterior, de 24, era só o trecho carregado sob demanda). As 18 novas entraram no manifesto (`build-manifest.mjs`) com a legenda oficial do arquivo; nada foi copiado de Instagram, Google ou terceiros. `/cardapio` do site oficial não existe (404).
- **Preenchidos:** capas dos grupos *Edição Kids*, *Croissants* e *Croissants salgados* (antes blocos cappuccino); foto extra da *Cestinha Artigianale*; iogurte/Kinder Bueno. Cinco itens passaram a existir porque o site oficial tem foto com legenda própria: *Edição Kids — gelato com negresco e recheio de Nutella*, *Soda italiana de maçã verde*, *Soda italiana de frutas vermelhas*, *Pão artesanal com creme de alho, bacon e molho de tâmara* e *Sandwiche com creme de alho, bacon e molho de tâmara* (todos `groupInferred`, preço/porção/alérgenos `null`, "consulte a loja"). Com isso, nenhum grupo fica sem item.
- **Limites de conferência:** o mapeamento foi feito só pela **legenda** do arquivo oficial; as imagens individuais não puderam ser visualizadas neste ambiente. As fotos genéricas "Soda italiana" e "Soda italiana refrescante" foram anexadas à soda de maçã verde sem confirmação de sabor; a capa de *Croissants* (morango e Nutella) e o recorte (`photoFocus`) das três capas novas precisam de conferência visual com as fotos reais.
- **Sem foto oficial (continuam como "Fotografia oficial"):** *Affogato al caffè*, *Torta de gelato*, *Crepe de casquinha*, *Sorbet Natural* (vêm de postagens da casa, não do site) e a capa de *Gelatos de frutas*. Não foram usadas fotos de outros produtos para tapar.
- **Verificação (imagens sintéticas):** placeholders no `/cardapio` caíram de 4 + 4 capas para 4 itens + 1 capa; 30/30 interações (contagem de produtos 18→23; o teste de "grupo desabilitado" ficou sem caso, pois todos os grupos têm ≥1 item); tsc, lint (0 erros) e 15 testes ok. No build real da Vercel, 17 das 18 baixaram; a da soda de maçã verde deu 404 porque o arquivo oficial se chama "…de maça verde.webp" (sem cedilha) — caminho corrigido. Três arquivos novos são de baixa resolução (382×510: *Edição Kids* e *Menu da Filo di Latte*; capa de Edição Kids ficará mais macia em telas grandes) e *Fachada* é byte a byte a mesma imagem de `store-interior`.
