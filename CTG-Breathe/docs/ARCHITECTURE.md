# Arquitetura

## Visão geral

Aplicação **100% no navegador**, exportada como site estático (`output: "export"`). Sem backend, banco, autenticação, IA, analytics ou telemetria. Rotas dinâmicas são todas pré-geradas por `generateStaticParams` (`dynamicParams = false`): 8 categorias + 32 sessões + `/`, `/sobre` e 404 = 44 páginas.

```
src/
  data/        dados puros (emoções, protocolos, sessões, referências, rótulos, textos de segurança)
  engines/     lógica de sessão sem React: seis motores + controlador + relógio + driver de quadros
  types/       modelo de dados
  utils/       storage versionado, preferências, histórico, formatação, autoavaliação, script de tema
  hooks/       elo entre stores/controlador e React
  components/  layout, emotions, exercises, breathing, session, safety, settings
  app/         rotas (/, /explorar/[categoria], /sessao/[id], /sobre, not-found)
  styles/      tokens.css (tokens centralizados) + globals.css
```

Dados são **completamente separados** de componentes. Tempos nos dados estão em segundos; o runtime trabalha em milissegundos.

## Início e catálogo (V1.2)

- `HomeCatalog` (client) é usado por `/` e por `/explorar/[categoria]/` (este abre com a categoria já selecionada; as 8 páginas continuam estáticas). Sentimentos são botões `aria-pressed` (`FeelingCard`); os 4 exercícios (`ExerciseItem`) aparecem na mesma página, com foco movido para o título da categoria. `history.replaceState` mantém o endereço coerente e o botão Voltar do navegador reabre a categoria.
- Início direto: `ExerciseItem` guarda a duração em `utils/pendingStart.ts` (memória do módulo) e navega; `SessionScreen` lê com `peek`, valida na MESMA validação do motor e limpa em efeito. Nada de duração/retenção vem da URL.
- Mobile first: CSS escrito para 320–430 px e ampliado (`feel-grid` 2→4 colunas em ≥768 px, `exercise-grid` 1→2 colunas em ≥640 px, conteúdo centralizado em ≤56 rem). Folha inferior de configurações (`dialog.sheet` + alça) no celular, modal centralizado no desktop.

## Experiência de execução (V1.1 — Operation Simplicity)

- `SessionLauncher` (tela de abertura da sessão): nome, `BloomVisual` em repouso, botões **30 segundos** / **1 minuto** (`start-30`, `start-60`), "Mais durações" (`more-durations`), aviso curto de segurança e "Informações e ajustes" (`SessionDetails`: preparo, ajustes, pausas com consentimento, ciência). Os padrões vêm de `launcherConfiguration()` (`src/engines/config.ts`): **pausas desligadas**, contagem BR-08 **mental**; `withQuickStart()` acrescenta `skipTransition: true` (sem os 5 s de acomodação).
- `SessionRunner` (tela de prática): somente nome do exercício, instrução de fase, animação, cronômetro, Pausar/Retomar, Encerrar e o botão de desconforto. Sem códigos de protocolo, sem texto científico.
- Durações rápidas (`src/data/durations.ts`): 30 s e 60 s são autorizadas para **todos** os protocolos na validação (`isQuickDuration`). A cadência **não** é alterada; a sessão termina exatamente no alvo (ciclo incompleto não é contado). Para os sequenciais (BR-09, BR-11, BR-12) o campo `quickSteps` seleciona um subconjunto de etapas (cada uma ≥ 7 s).
- Animação única `BloomVisual` (3 camadas de pétalas SVG, brilho e núcleo; sem biblioteca). Lê apenas o `VisualFrame`. Fora de `running` (pausa, encerramento, tela inicial) o controlador devolve um quadro de repouso (nível 0,5, `ambient`), e `useVisualFrame` assenta a forma suavemente. O elemento é decorativo e tem `pointer-events: none` (o brilho extrapola a caixa e já interceptou cliques nos botões — bug encontrado pelo e2e).
- Exceção: BR-08 no modo interativo mantém `BreathCounter` (os pontos são o próprio controle).
- Encerramento: `phaseLabel = "Retorne à sua respiração natural."` (`RETURN_TO_NATURAL`, `src/data/labels.ts`), sem instrução auxiliar.

## Máquina de estados da sessão

`configuration → preparation → initial-transition (5 s, opcional; omitida nos inícios do launcher) → running ⇄ paused → closing (5 s) → completed | interrupted`

- `SessionController` (`src/engines/runtime.ts`) é o único dono do estado, do relógio e do motor. Há **no máximo um controlador ativo**: criar um novo descarta o anterior.
- **Tempo efetivo** (`effectiveMs`) só avança em `running`, a partir de diferenças de um relógio monotônico (`performance.now`). Preparação, pausa, transição e encerramento nunca contam.
- **A animação nunca controla o cronômetro.** Os visuais apenas *leem* o `VisualFrame`.
- Lacuna entre ticks > `MAX_TICK_MS` (2 s) ⇒ pausa por "suspensão" e o intervalo **não** é contado.
- `Clock` é injetável (`FakeClock` nos testes unitários); nos e2e usa-se `page.clock` do Playwright.

## Ciclo de vida e limpeza

- `FrameDriver`: **um único** loop `requestAnimationFrame`, ativo somente enquanto o controlador está em estado que precisa de relógio. Cliques repetidos nunca criam loops duplicados.
- `attachLifecycle`: `visibilitychange`, `freeze`, `pagehide` ⇒ pausa por "hidden".
- `SessionRunner` cria controlador + driver + listeners **dentro de um efeito** (seguro em Strict Mode) e limpa tudo no retorno do efeito; mudar de rota descarta tudo. O controlador é publicado por uma pequena store externa (`useExternalValue`) para evitar `setState` em efeito.

## Quadro visual (`VisualFrame`)

Cada motor produz `{ level 0..1, slew, phase, phaseProgress, trace, cycleProgress, running, ambient }`. `useVisualFrame` entrega o quadro a cada frame **sem renderização React** (atualiza DOM/SVG via refs) e limita a variação do nível por `slew` (transições controladas na retomada e nas trocas de cadência). Movimento reduzido ⇒ amplitude pequena. Snapshot React (`SessionRuntime`) atualiza no máximo 1×/s ou quando algo visível muda.

## Segurança por construção

Ver `docs/SAFETY.md`. Resumo: validação em `engines/safety.ts`, criação de motor que falha fechada, retenções só removíveis, parâmetros de URL ignorados (a página lê apenas o `id`).

## Armazenamento e privacidade

- LocalStorage **versionado** (`{ v: 1, d: ... }`); dados inválidos/corrompidos ⇒ padrão. Se o LocalStorage estiver bloqueado, cai em memória (vale até fechar a página).
- Preferências: aparência (automática por padrão), movimento, duração preferida, autoavaliação (**desativada**), histórico (**desativado**).
- Histórico: só grava se o usuário ativar; máx. 200 entradas; apagável (histórico ou tudo).
- Nenhuma requisição externa durante a navegação (verificado por e2e). Links externos (DOI) abrem em nova aba com `noopener noreferrer`.
- `Referrer-Policy: no-referrer` (meta + `vercel.json`), `Link prefetch={false}` e sem analytics.
- **Ressalva:** os slugs das sessões são legíveis (ex.: `/sessao/ansiedade-desacelerar/`), como pede a especificação. O provedor de hospedagem pode registrar URLs acessadas em logs técnicos. O app não identifica o usuário, mas essa exposição existe e está descrita em /sobre.
- Next.js coleta telemetria *de build* por padrão; desativada neste repositório com `next telemetry disable` (ver README). Isso não afeta o app em produção.

## Tema e tokens (CTG Serenity, V1.2)

`tokens.css` centraliza cores (Serenity Light como base; `[data-theme="dark"]` = Serenity Night), espaço, raios, movimento e escala tipográfica (`clamp`). Valores aprovados: Light — fundo #F5F8F6, superfície #FFFFFF, primária #2D6D65, accent #7CB5AA, texto #20352F, muted #50665F, soft surface #DEEEEA, borda #D4E3DE, texto sobre primário #FFFFFF. Night — fundo #101F23, superfície #192D30, primária #91C7B9, accent #578F83, texto #E7F2EF, muted #A7BCB7, texto sobre primário #101F23.

Tokens **derivados** (não vieram do documento; decisões minhas, medidas): `--color-elevated` (soft surface; no Night #213A3D), `--color-border-strong` (#6F8A83 / #648B86, ≥ 3:1 para bordas de controles), `--color-border` Night #2A4347, `--color-primary-hover`, `--color-selected` (mistura de 14 % da primária sobre a superfície), `--color-focus`, `--color-safety/-bg` (âmbar suave), `--color-error`, `--orb-*` (derivados de primária/accent) e `--ambient-strength` (0,9 claro / 0,55 noite: iluminação ambiente reduzida à noite).

Achados de contraste da paleta aprovada: a borda #D4E3DE tem só 1,2–1,3:1 (serve de divisor, não de borda de controle) e o accent #7CB5AA tem 2,2:1 sobre o fundo claro (só decorativo: animação/realces). `tests/unit/contrast.test.ts` trava a paleta, mede os pares nos dois temas e proíbe HEX avulso em componentes.

Aparência: Claro / Escuro / Automático. **Padrão = Automático** (dispositivo). Script inline no `<head>` aplica tema/movimento antes da pintura (sem "flash"); `ThemeProvider` hidrata e acompanha mudanças do sistema. Cores do navegador (`themeColor` no layout, `manifest.json`) são HEX estáticos iguais aos fundos dos tokens (verificado por teste).

## Acessibilidade

Alvos ≥ 44–48 px; foco visível (3 px); `role="timer"` sem anúncio por segundo + anúncio por minuto; fase anunciada (`aria-live` polite) nos motores cronometrados e instrução anunciada nos motores lentos; `<dialog>` nativo para configurações (foco preso, ESC fecha, foco retorna); `prefers-reduced-motion` e preferência explícita; informação nunca só por cor ou animação.

## Recursos institucionais

Inspeção da V1.2: `public/brand` e `public/fonts` estão vazios e não há logotipo da CTG em nenhum lugar do repositório (o outro projeto ali — orçamentos — usa uma paleta própria que não é identidade de marca). Não foram encontrados logotipo/fontes oficiais da CTG. A marca "CTG Breathe" é **tipográfica provisória** (CTG semibold + Breathe light, Inter) e o ícone (`public/icons/icon.svg`) é uma esfera genérica — **não é um logotipo institucional**. Substituir quando houver ativos oficiais.

## Decisões autônomas a revisar

- Projeto em `CTG-Breathe/` dentro do repositório (o caminho "Área de Trabalho/Projetos CTG" não existe no ambiente em nuvem).
- BR-02: durações [3,5], padrão 5; ciclos [1,2,3], padrão 3; pausa "respiração normal" entre ciclos.
- BR-08 padrão interativo; BR-04 sem opção pré-selecionada; BR-05 padrão "ondas" com opção "esfera"; BR-09 padrão ambiental com opção "sem animação".
- Servidor estático próprio (`scripts/serve-static.mjs`) em vez de dependência extra.
- ESLint 9 (flat config) por compatibilidade com `eslint-config-next`.
