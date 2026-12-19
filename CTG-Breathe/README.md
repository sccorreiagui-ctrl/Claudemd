# CTG Breathe — V1.2 (Mobile & Emotional Design)

Aplicativo web de bem-estar com **exercícios guiados de respiração**, organizados pela forma como a pessoa se sente.
Funciona inteiramente no navegador: sem conta, sem backend, sem anúncios, sem analytics.

> Prática de bem-estar. Não é tratamento, não faz diagnóstico e não substitui acompanhamento profissional.
> **Status: V1.2 homologada localmente (Chromium); NÃO publicada.** O preview protegido na Vercel ainda tem a V1.0. Histórico: V1.0 (Operation Breathe) → V1.1 (Simplicity: sessões de 30 s/1 min, flor respiratória) → V1.2 (mobile first + paleta CTG Serenity). Leia `docs/VALIDATION.md` (o que foi e o que **não** foi verificado) e `docs/SAFETY.md` (decisões clínicas em aberto) antes de qualquer publicação.

## Conteúdo

- 8 categorias emocionais × 4 sessões = **32 sessões**; 10 protocolos (BR-06 e BR-10 reservados); 6 motores (M01–M06).
- **Início (V1.2):** "Como você está se sentindo?" com 8 cartões compactos (2 colunas no celular). Ao escolher, os 4 exercícios aparecem na mesma página, cada um com **30 segundos** e **1 minuto** que já iniciam a sessão — duas interações até respirar.
- Paleta **CTG Serenity** (Claro e Noite) em tokens semânticos; aparência Claro / Escuro / Automático (padrão = dispositivo, sem "flash"). Movimento reduzido; português do Brasil.
- **Início imediato (V1.1):** toda sessão abre com **30 segundos** e **1 minuto** a um toque; as durações longas ficam em "Mais durações"; ajustes e ciência ficam em "Informações e ajustes". Animação única "flor" (pétalas translúcidas) para todas as técnicas.
- Ao final: "Retorne à sua respiração natural."
- Botão permanente **"Estou sentindo desconforto"**; SAMU 192 / CVV 188 em `/sobre`.
- Autoavaliação opcional (0–10) e histórico local opcional — **ambos desativados por padrão**, apagáveis.

## Rodando

Requisitos: Node.js ≥ 20 (testado com 22).

```bash
cd CTG-Breathe
npm install
npm run dev            # desenvolvimento em http://localhost:3000
npm run build          # exporta o site estático para out/ (44 páginas)
npm start              # serve out/ (node scripts/serve-static.mjs [porta])
```

Qualidade:

```bash
npm run typecheck
npm run lint
npm test                                   # 310 testes unitários (Vitest)
npm run test:e2e                           # 328 testes e2e (Playwright); precisa de `npm run build` antes
CHROMIUM_PATH=/caminho/chromium npm run test:e2e   # se o Chromium do Playwright não estiver instalado
npm run check                              # typecheck + lint + unitários + build + e2e
```

Para desativar a telemetria **de build** do Next.js (não existe telemetria no app): `npx next telemetry disable`.

## Estrutura

```
src/data        dados puros (protocolos, sessões, textos de segurança)
src/engines     motores, controlador de sessão, relógio, driver de quadros
src/components  layout · emotions · exercises · breathing · session · safety · settings
src/app         rotas: /  /explorar/[categoria]  /sessao/[id]  /sobre
src/styles      tokens.css (tokens centralizados) · globals.css
tests/unit      Vitest        tests/e2e   Playwright + axe-core
docs/           PROTOCOLS · ARCHITECTURE · SAFETY · VALIDATION · evidence/v1.2 (capturas mobile claro/escuro)
```

## Publicação (NÃO executada)

O site é estático (`out/`). Para a Vercel: projeto Next.js padrão, `vercel.json` já define `Referrer-Policy: no-referrer`, `nosniff`, `X-Frame-Options: DENY` e `Permissions-Policy` restritiva. **Só publicar após** a revisão clínica/profissional e a re-medição de Lighthouse em produção. Slugs de página são legíveis (spec), o que expõe nomes de exercícios em logs de hospedagem — ver `docs/ARCHITECTURE.md`.

## Limitações conhecidas

- Testado apenas em Chromium (desktop + emulação móvel). Safari/iOS, Firefox e aparelhos físicos **não** foram testados.
- Sem Wake Lock: se a tela apagar, a sessão pausa (retomada voluntária).
- Marca tipográfica provisória (não há ativos oficiais da CTG no ambiente).
- Respaldo científico limitado a 3 referências conferidas; as sessões não foram avaliadas individualmente.
