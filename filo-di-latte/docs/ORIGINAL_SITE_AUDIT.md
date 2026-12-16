# Auditoria do site oficial e do projeto anterior

Consulta feita em 2026-12-16 por leitura (Firecrawl). Nenhum recurso privado foi acessado.

## 1. Site oficial (gelateriafilodilatte.com.br)
- **Páginas públicas: 2** — `/` e `/galeria` (confirmado pelo sitemap). Âncoras da home: `#hero #sobre #cardapio #contato`.
- **Textos capturados**: H1 "Sabores que Encantam"; "Nossa História"; 3 valores; seção de cardápio com 6 grupos exibidos; contato/endereço/horários.
- **Contato**: Rua Alecrim, 15, Loja 02 — Águas Claras, Brasília-DF, CEP 71938-720 · (61) 99805-0981 · WhatsApp `api.whatsapp.com/message/SJYAJK3DDMVON1` · Instagram @gelateriafilodilatte · contato@filodilatte.com.br.
- **Horários (site oficial)**: ter–sex 12h–20h · sáb 12h–20h30 · dom 12h–21h.
- **Identidade visual oficial**: `#541D12` (primário/texto), `#F2E8DE` (fundo), `#E5CB85` (acento); fontes Playfair Display (títulos) e Inter (corpo).
- **Logo**: `/logo.png` (e `/logo2.png`) — existem, mas **não foram baixados** (ver ASSETS_PENDING).
- **Galeria**: 24 fotos visíveis + "Carregando mais fotos…" (carregamento dinâmico; mais fotos existem e não foram enumeradas).
- **Vídeos**: apenas miniaturas (`cafe-thumb`, `gelateria-thumb`, `cascao-thumb`); sem fonte de vídeo no HTML renderizado.
- **Analytics de terceiros** no site oficial (não replicado).

## 2. Divergências encontradas
| Tema | Observação | Tratamento |
|---|---|---|
| Domínio | `og:url` = filodilatte.com.br; site servido em gelateriafilodilatte.com.br | Nada assumido; confirmar domínio definitivo com o cliente |
| Tipografia | Oficial: Playfair/Inter. Spec V2.0: Cormorant Garamond/Manrope | Seguida a spec; divergência registrada |
| Paleta | Oficial (#541D12/#F2E8DE/#E5CB85) vs Sensory Elegance (Espresso #483426, Oro #A88A56, Crema #F7F2E7…) | Ver §4 |
| Horários | Site oficial vs Instagram (ambíguo) vs diretório de terceiros (contradiz) | Exibido o oficial com nota "confirme antes de ir"; **sem** status aberto/fechado |
| Grafia | "Artigianalle" no oficial | Normalizado para "Artigianale" |
| Grupos do cardápio | 6 visíveis no site; 4 só no briefing (Croissants salgados, Croissants, Edição Kids, Gelatos de frutas) | Marcados `evidence: "briefing"`; chips desabilitados quando sem itens |
| Preços | Valores citados por influenciadora (Cascão R$25, croissant de farofa de bacon R$26, Brunch R$39, petit gâteau R$33) | **Terceiro, não confirmado — NÃO usado**. UI: "consulte valores na loja" |
| Avaliações | App de terceiro (4,7/115) com descrição gerada por IA | **Não exibido** |

## 3. Projeto anterior
- Repositório de trabalho (`sccorreiagui-ctrl/Claudemd`) continha outro projeto (orçamentos Rigel/FastAPI), sem relação.
- O conceito Filo di Latte existia apenas na Vercel: `filo-di-latte-concept` (deploy READY, 39 arquivos, sem imagens em `public/`, todos os ativos como placeholders) e `filo-di-latte-conceito` (sem deploys). O MCP da Vercel devolve arquivos truncados, então o código-fonte **não pôde ser recuperado íntegro**.
- **Decisão**: reconstruir em `filo-di-latte/` mantendo stack e nomes de módulos. Os projetos Vercel existentes **não foram alterados**.
- Checkpoint Git: tag local `checkpoint/pre-filo-v2`.

## 4. Cores — oficial × Sensory Elegance
O site usa a paleta oficial como marca (marrom #541D12, creme #F2E8DE, dourado #E5CB85) nos botões, títulos e anel hero; a paleta Sensory Elegance entra como camada de atmosfera (Oliva #354A36 na seção Experience, Crema/Cappuccino em superfícies). Não foi possível validar contraste sobre fotos reais (ainda ausentes).
