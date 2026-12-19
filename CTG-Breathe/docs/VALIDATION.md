# Validação (evidências, não suposições)

Medições feitas em **19/12/2026** em contêiner Linux, Chromium 1243 (Playwright), Node 22. Nenhum item abaixo é declarado "ok" sem o comando/medição que o sustenta.

## Como reproduzir

```bash
npm install
npm run typecheck        # tsc --noEmit
npm run lint             # eslint
npm test                 # vitest (222 testes)
npm run build            # export estático → out/ (44 páginas)
CHROMIUM_PATH=/caminho/do/chromium npm run test:e2e   # Playwright (148 testes); sem CHROMIUM_PATH usa o Chromium do Playwright (npx playwright install chromium)
```

## Resultados

| Verificação | Resultado |
|---|---|
| TypeScript estrito (+ `noUncheckedIndexedAccess`) | 0 erros |
| ESLint (regras do React Compiler incluídas) | 0 erros / 0 avisos |
| Testes unitários (Vitest) | **222 / 222** em 7 arquivos |
| Build `next build` | OK — 44 páginas estáticas (`/`, `/sobre`, 8 categorias, 32 sessões, 404) |
| Testes e2e (Playwright) | **148 / 148**, 0 falhas, 0 instáveis (desktop 1280×800 e emulação Pixel 7) |
| Acessibilidade automatizada (axe-core, WCAG 2.0/2.1/2.2 A+AA) | 0 violações em 11 telas/estados × 2 temas (home, 2 categorias, 2 setups, /sobre, 404, configurações abertas, sessão em execução, painel de desconforto, resumo) |
| Contraste (cálculo WCAG, tokens reais) | todos os pares ≥ 4,5:1 nos dois temas (`tests/unit/contrast.test.ts`) |
| Overflow horizontal | nenhum em 320/375/390/430/768/1024/1440/1920 px (home, categoria, setup, sobre, sessão, configurações) |
| Requisições externas na navegação | 0 (teste e2e) |
| Modo dev do Next (React Strict Mode, efeitos em dobro) | cronômetro avançou ≈ 9–10 s em 10 s reais (sem duplicação de loop), painel de desconforto abre, 0 erros/avisos de console (verificação manual com Playwright, não automatizada na suíte) |

### Lighthouse (v. instalada em 19/12/2026; servidor estático local; headless Chromium)

| Página | Perfil | Perf. | A11y | Boas práticas | SEO | FCP | LCP | CLS | TBT |
|---|---|---|---|---|---|---|---|---|---|
| `/` | móvel | 100 | 100 | 100 | 100 | 1,1 s | 1,1 s | 0 | 60 ms |
| `/` | desktop | 100 | 100 | 100 | 100 | 0,3 s | 0,3 s | 0 | 0 |
| `/explorar/ansiedade/` | móvel | 100 | 100 | 100 | 100 | 1,1 s | 1,1 s | 0 | 60 ms |
| `/explorar/ansiedade/` | desktop | 100 | 100 | 100 | 100 | 0,3 s | 0,3 s | 0,003 | 0 |
| `/sessao/ansiedade-desacelerar/` | móvel | 100 | 100 | 100 | 100 | 1,1 s | 1,1 s | 0 | 50 ms |
| `/sessao/ansiedade-desacelerar/` | desktop | 100 | 100 | 100 | 100 | 0,3 s | 0,3 s | 0 | 0 |
| `/sobre/` | móvel | 100 | 100 | 100 | 100 | 1,1 s | 1,1 s | 0 | 60 ms |
| `/sobre/` | desktop | 100 | 100 | 100 | 100 | 0,3 s | 0,3 s | 0 | 0 |

Metas da especificação (Perf ≥ 95, A11y ≥ 95, LCP ≤ 2,5 s): atendidas **nestas condições**. Ressalvas honestas:

- Foi medido contra `localhost` (sem latência de rede/CDN real) com throttling simulado do Lighthouse. **Não** foi medido em produção (Vercel), que é o que importa de fato. Medir novamente após publicar.
- O Lighthouse mede a página carregada (a configuração da sessão), não a animação durante a prática.
- Um problema real foi encontrado e corrigido pela medição: a transição de rota começava em `opacity: 0`, adiando a primeira pintura e causando falhas intermitentes `NO_FCP`.

### Desempenho durante a prática (Playwright + CPU 4× mais lenta, Pixel 7 emulado, 10 s por sessão)

| Sessão (visual) | Quadros | p50 | p95 | máx. | Tarefas longas |
|---|---|---|---|---|---|
| BR-01 (esfera) | 607 | 16,7 ms | 17,3 ms | 45,9 ms | 0 |
| BR-05 (ondas) | 619 | 16,7 ms | 17,4 ms | 27,9 ms | 0 |
| BR-04 (caixa) | 604 | 16,7 ms | 17,4 ms | 24,0 ms | 0 |

Emulação em Chromium **não equivale** a aparelhos reais de entrada: o gargalo esperado é GPU/memória em Android antigo, não CPU.

## Critérios de aceite — estado

| Critério | Estado | Evidência |
|---|---|---|
| 8 categorias × 4 sessões = 32; 10 protocolos; BR-06/BR-10 reservados | ✅ | `data.test.ts`, `catalog.spec.ts` |
| Todas as 32 sessões iniciam, rodam e encerram sem erro de console | ✅ | `catalog.spec.ts` (32 testes) + `integration-all-sessions.test.ts` |
| Fluxo principal em 3 interações | ✅ | `flow.spec.ts` |
| Restrições de "Medo e ansiedade intensa" no nível de dados/motor | ✅ | `safety.ts`, `safety.spec.ts`, unitários |
| Retenção só com consentimento explícito; removível | ✅ | `safety.spec.ts` |
| Botão de desconforto permanente; interrompe e não reinicia sozinho | ✅ | `safety.spec.ts`, `responsive.spec.ts` |
| SAMU 192 / CVV 188 em /sobre | ✅ | `safety.spec.ts` |
| Relógio monotônico; pausa não conta; lacuna não conta; aba oculta pausa | ✅ | `flow.spec.ts`, `engines-lifecycle.test.ts` |
| Sem loops duplicados; limpeza ao trocar rota | ✅ | `engines-lifecycle.test.ts` (driver), `flow.spec.ts` |
| Histórico/autoavaliação desativados por padrão; apagáveis | ✅ | `settings.spec.ts` |
| LocalStorage bloqueado/corrompido tolerado | ✅ | `settings.spec.ts` |
| Tema escuro padrão, claro, sistema; sem "flash" | ✅ | `settings.spec.ts` (o "flash" foi verificado por design — script inline —, não por captura de quadros) |
| Movimento reduzido | ✅ | `a11y.spec.ts` (amplitude da esfera < 0,2) |
| Navegação por teclado ao menos no fluxo de início | ◑ parcial | `a11y.spec.ts` cobre Tab→Começar; não foi testada a ordem de foco em todas as telas |
| WCAG 2.2 AA | ◑ parcial | axe automatizado limpo; **não** substitui auditoria manual com leitores de tela |
| Lighthouse | ✅ nas condições acima | tabela acima |
| Publicação em produção | ⛔ não feita (por instrução) | — |

## O que NÃO foi verificado

- **Safari/WebKit, Firefox, Safari iOS, Chrome Android reais.** Só Chromium (desktop e emulação de Pixel 7). WebKit/iOS têm particularidades (viewport dinâmico, `<dialog>`, `backdrop-filter`, timers em segundo plano) que **não** foram testadas.
- **Bloqueio de tela / segundo plano em aparelhos reais.** A lógica (pausa em `visibilitychange`/`pagehide`/`freeze` + lacuna > 2 s) foi testada por simulação; o comportamento real varia por navegador e SO. Não há Wake Lock: a tela pode apagar durante a prática, o que pausará a sessão.
- **Leitores de tela** (VoiceOver, TalkBack, NVDA, JAWS): nenhum teste manual. Os `aria-live` foram projetados mas não validados com usuários reais.
- **Teste com usuários**, inclusive pessoas com ansiedade, e **revisão clínica independente** — necessárias antes de uso comercial (ver SAFETY.md).
- **Medição em produção** (Lighthouse/Web Vitals de campo).
- **Inventário científico original da CTG**: indisponível. Apenas 3 referências foram conferidas; as 32 sessões não foram avaliadas individualmente.
- **Logotipo e fontes oficiais da CTG**: não encontrados; marca tipográfica provisória.
