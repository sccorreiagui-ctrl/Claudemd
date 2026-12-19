# CLAUDE.md — CTG Breathe

Guia para agentes que mexem neste projeto. Linguagem de produto: **português do Brasil**.

## Regras inegociáveis

1. **Segurança vem dos dados e do motor, não da UI.** Nunca contornar `src/engines/safety.ts`. "Medo e ansiedade intensa": sem BR-02, sem BR-04, sem retenção. Retenção só com consentimento explícito e só *removível* durante a sessão.
2. **Sem alegações clínicas.** Nada de "cura", "garante", "comprovado". Evidência é descrita com limitações (`evidenceSummary`).
3. **Privacidade:** sem backend, analytics, telemetria, IA, cookies de terceiros ou requisições externas. Histórico e autoavaliação continuam **desativados por padrão**.
4. **A animação nunca controla o tempo.** O tempo efetivo é do `SessionController` (relógio monotônico). Visuais só leem `VisualFrame` (via `useVisualFrame`, sem renderizar o React por quadro).
5. **Um único loop de quadros e um único controlador ativo**; tudo é limpo ao sair da rota.
6. **Dados separados da UI.** Mudar catálogo = mexer em `src/data/*` e atualizar `tests/unit/data.test.ts` (que trava o catálogo aprovado: 8×4=32, 10 protocolos, BR-06/BR-10 reservados).
7. **Tokens centralizados** (`src/styles/tokens.css`). Texto secundário sobre superfície elevada usa `--color-muted-on-elevated` (o `muted` puro reprova contraste no tema claro).
8. Não inventar logotipo institucional. A marca é tipográfica provisória.

## Execução V1.1 (Simplicity)

- Início: `SessionLauncher` (30 s / 1 min / "Mais durações" / "Informações e ajustes" → `SessionDetails`). Padrões em `launcherConfiguration()`; `withQuickStart()` pula a transição. Durações rápidas em `src/data/durations.ts`; sequenciais usam `quickSteps`.
- Um único visual (`BloomVisual`); decorativo ⇒ **`pointer-events: none`**, nunca remover. BR-08 interativo mantém `BreathCounter`.
- Mensagem final fixa: `RETURN_TO_NATURAL` ("Retorne à sua respiração natural."). Tela de prática sem códigos de protocolo nem texto científico.
- testids: `start-30`, `start-60`, `more-durations`, `start-min-N`, `info-toggle`, `session-details`, `phase-label`, `summary-time`.

## Convenções

- TypeScript estrito (`noUncheckedIndexedAccess`). Não suprimir erros de TS/ESLint; o lint inclui regras do React Compiler (nada de `setState` síncrono em efeito — use derivação ou `useExternalValue`).
- Rotas dinâmicas precisam de `generateStaticParams` e `dynamicParams = false` (site estático).
- Links: `prefetch={false}`; URLs com barra final (`trailingSlash`).
- Sem bibliotecas pesadas de animação: CSS/SVG.
- Ao tocar em sessão/engine, rodar `npm run check` e `npm run build && npm run test:e2e`.

## Testes

- Unitários: relógio falso (`FakeClock`) em `tests/unit/helpers.ts`.
- e2e: relógio do Playwright (`installClock` → `freezeClock` **antes** de iniciar sessão → `page.clock.runFor`). O cronômetro mostra o último instante de 1 s: comparar com `expectTimerNear` (±1 s).
- axe com relógio congelado não termina: chamar `page.clock.resume()` antes de auditar.

## Documentação

`docs/PROTOCOLS.md` (catálogo gerado dos dados), `ARCHITECTURE.md`, `SAFETY.md` (inclui decisões clínicas em aberto), `VALIDATION.md` (o que foi e o que não foi medido). Atualizar números só com medição nova.
