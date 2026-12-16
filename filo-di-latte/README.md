# Filo di Latte — site/cardápio digital (V2.0)

Next.js 16 · React 19 · TypeScript · Biome · Lenis. Gelateria, Rua Alecrim 15, Águas Claras, Brasília.

```bash
npm install
npm run dev        # desenvolvimento
npm run lint && npm run typecheck && npm test && npm run build
npm run assets:fetch   # baixa ativos oficiais para public/media (fora da sandbox)
```

## Regras do projeto
- Sem preços, ingredientes, alergênicos, avaliações ou datas inventados — dado não confirmado = `null` / "consulte a loja".
- Fotos: só oficiais; ausentes → placeholder identificado. `public/media/` não é versionado.
- Fonte única do catálogo: `src/data/catalog.ts`; opcional leitura remota somente-leitura (`src/lib/remote-catalog.ts`, `supabase/schema.sql` **não aplicado**).
- Indexação bloqueada (`noindex`) até autorização de publicação.
- Variáveis: ver `.env.example` (nunca `service_role`).

Documentos em `docs/`: auditoria, manifesto/pendências de ativos, paridade de conteúdo, status M01–M18, qualidade.

## Publicação
Nenhum deploy foi feito. Pronto tecnicamente para preview na Vercel (build estático); **não** pronto comercialmente até: autorização de fotos/logo, preços/dados reais do cardápio, domínio definitivo, repositório privado.
