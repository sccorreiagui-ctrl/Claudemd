# Manifesto de ativos

Fonte única: `src/data/assets-manifest.json` (gerado por `scripts/build-manifest.mjs`). **55 ativos oficiais identificados. Os 24 primeiros caminhos da galeria foram confirmados em 2026-12-17 (`/gallery/<nome>.webp`, 1920×1280); outros 18 foram listados em 2026-12-19 a partir da página `/galeria` oficial (renderizada por completo) e só terão o download confirmado no primeiro `assets:fetch` com acesso à rede; os demais caminhos ainda não foram validados individualmente.**

| Grupo | Qtde | IDs |
|---|---|---|
| Logo | 2 | `brand-logo` (`/logo.png`), `brand-logo-2` (`/logo2.png`) |
| Fachada/ambiente | 1 | `store-interior` |
| Hero | 1 | `hero-gelato-cherry` |
| Grupos do cardápio | 6 | `grupo-*` |
| Galeria | 42 | `galeria-*` (24 + 18 adicionadas em 2026-12-19) |
| Miniaturas de vídeo | 3 | `video-thumb-*` |

Todos: `authorization` registra a autorização da proprietária informada pela CTG em 2026-12-17 (comprovante a arquivar); `localPath/width/height/bytes/sha256 = null` até o download. `officialUrl` = origem + caminho original (validade do caminho direto **não verificada**).

## Política de uso (`src/lib/assets.ts`)
1. Existe arquivo local em `/media/*` → usa o local.
2. Senão, só com `NEXT_PUBLIC_ASSET_MODE=official-remote` (demo interna) usa a URL oficial.
3. Senão → placeholder identificado "Fotografia oficial" (nunca foto falsa, stock ou IA).

## Como baixar (fora desta sandbox)
```bash
npm run assets:fetch -- --dry-run
npm run assets:fetch
```
`public/media/` está no `.gitignore` de propósito: as fotos **não** entram no GitHub; a Vercel as baixa a cada build (`vercel.json`). O script preenche bytes/sha256/dimensões e **não** altera `authorization`.
