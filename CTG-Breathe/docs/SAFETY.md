# Segurança

O CTG Breathe é uma **prática de bem-estar**. Não é tratamento, não faz diagnóstico e não substitui acompanhamento profissional. Nenhum texto do aplicativo promete cura, redução garantida de sintomas ou resultado individual (há teste automatizado procurando termos como "garante", "cura", "comprovadamente").

## Onde cada regra é imposta

As regras críticas **não dependem da interface** nem de parâmetros de URL:

| Camada | Arquivo | O que garante |
|---|---|---|
| Dados | `src/data/protocols.ts` | `restrictedCategories`, `naturalOnlyCategories`, `breathHolding`, `requiresExplicitRetentionConsent` por protocolo. |
| Validação | `src/engines/safety.ts` | `validateConfiguration` rejeita: protocolo restrito na categoria, retenção em protocolo/categoria que não admite, retenção sem consentimento explícito, duração/ciclos/ritmo/cadência/visual/contagem fora do autorizado. |
| Motor | `src/engines/factory.ts`, `runtime.ts` | `SessionController.prepare()` chama `assertConfigurationSafe`; a criação do motor **falha fechada** (lança `SafetyViolationError`; nenhuma prática ocorre). Durante a execução só é possível **remover** retenções, nunca introduzi-las. |
| Interface | `ExerciseItem.tsx`, `SessionLauncher.tsx`, `SessionDetails.tsx` | Mostra somente opções permitidas. **Pausas começam desligadas** e só entram com opt-in explícito em "Informações e ajustes"; o motor ainda lança erro se `holds` vier indefinido no BR-04. A interface é conveniência — a garantia está na validação/motor. |
| Testes | `tests/unit/*`, `tests/e2e/safety.spec.ts` | Todas as 32 sessões percorridas ponta a ponta; combinações proibidas rejeitadas; parâmetros de URL ignorados. |

## Categoria "Medo e ansiedade intensa"

- Nenhuma sessão usa BR-02 (suspiro fisiológico) nem BR-04 (caixa); nenhuma retenção é possível (rejeitada na validação).
- Prioridade a respiração natural e aterramento externo: BR-09, BR-07 (variante *adaptada*, atenção ao ambiente), BR-01 e BR-11 (variante *suave*, começam em respiração natural).
- `naturalOnlyCategories` limita BR-11 a respiração natural nesta categoria. Há uma **decisão clínica em aberto** sobre o ritmo opcional do BR-01 suave — ver abaixo.

## Início direto pelo catálogo (V1.2)

- Os botões 30 s / 1 min / "Mais durações" do catálogo só são habilitados se `validateConfiguration` aprovar; ao abrir a sessão, `SessionScreen` valida de novo. A duração viaja em memória (nunca na URL): `?duracao=`/`?holds=` continuam ignorados (teste e2e).
- Pausas (BR-04) continuam começando **desligadas**; a escolha explícita está em "Informações e ajustes" (link no próprio cartão do exercício). "Medo e ansiedade intensa" mostra o aviso de que não há retenção, suspiro cíclico ou respiração em caixa.
- A simplificação visual não removeu nada: o botão "Estou sentindo desconforto", Pausar e Encerrar continuam visíveis na execução. O botão de desconforto usa âmbar suave (alerta reservado à segurança).
- Cores de sentimento foram removidas: a identificação é por nome e ícone; a paleta não carrega nenhuma alegação terapêutica.

## Durações rápidas (V1.1)

- 30 s e 1 min valem para todas as 32 sessões. **Não** alteram a cadência respiratória; são adaptações do dia a dia, **não** equivalentes clínicos das versões longas.
- Com ritmos lentos, 30 s rendem poucos ciclos (ex.: 4 s/6 s ⇒ 3 ciclos) e o último é cortado no alvo.
- A categoria "Medo e ansiedade intensa" mantém: sem BR-02, sem BR-04, sem retenção, respiração natural.
- Ao final (e ao encerrar) aparece "Retorne à sua respiração natural.". O desconforto continua parando tudo imediatamente.
- **Decisões autônomas a revisar:** (a) subconjunto de etapas (`quickSteps`) nos sequenciais BR-09/BR-11/BR-12 é decisão de conteúdo **não revisada** por profissional; (b) início sem os 5 s de acomodação; (c) pausas desligadas e contagem mental por padrão; (d) o texto de encerramento próprio do BR-07 foi substituído pela mensagem global.

## Botão "Estou sentindo desconforto"

Visível durante toda a prática (antes do resumo). Ao acionar:

1. A sessão é **interrompida imediatamente** (estado `paused`, motivo `discomfort`); o cronômetro de prática para.
2. Mensagem: "Interrompa o exercício e retorne à sua respiração natural. Não tente compensar com inspirações profundas ou rápidas."
3. Três opções de apoio: respirar naturalmente, perceber os pontos de apoio do corpo, observar o ambiente.
4. Informações de emergência (SAMU 192) e apoio emocional (CVV 188) aparecem no painel.
5. **Nunca reinicia sozinho.** O usuário escolhe "Continuar de forma mais suave" (remove qualquer retenção e recomeça em fase confortável) ou "Encerrar sessão".

"Encerrar" está sempre disponível e é imediato, sem confirmação e sem julgamento.

## Situações específicas

| Situação | Comportamento |
|---|---|
| Ritmo desconfortável | Oferece respiração natural ("Respirar no meu ritmo", BR-01). |
| Tontura ou formigamento | Orientação de interromper a técnica e respirar naturalmente (painel de segurança em /sobre). |
| Desconforto com retenção | Retenções removíveis a qualquer momento ("Continuar sem pausas"). |
| Aumento da ansiedade | Aterramento externo ou encerramento. |
| Dor no peito, desmaio, falta de ar intensa | Procurar atendimento de urgência (SAMU 192). |
| Risco de autoagressão/suicídio | Texto em /sobre e no painel de desconforto: SAMU 192, serviço de emergência; CVV 188 como apoio emocional que **não substitui** emergência. |
| Sintomas persistentes | Recomendação de avaliação profissional. |

O aplicativo **não faz triagem** de risco e não detecta crises; apenas informa.

## Outros comportamentos de proteção

- Pausa automática ao ocultar a aba, congelar ou ocultar a página (retomada sempre voluntária).
- Lacuna de relógio > 2 s (ex.: tela bloqueada) pausa por "suspensão" e **não** conta o intervalo.
- Retenção é pulada se o tempo restante não a comporta.
- Contagem (BR-08) sem pontuação/ranking; autoavaliação 0–10 opcional, desativada por padrão, com mensagens neutras ("O desconforto relatado aumentou. Não é necessário insistir no exercício.").
- Aviso geral antes de qualquer prática: não praticar dirigindo, operando máquinas, na água ou em atividades que exigem atenção integral.

## Decisões clínicas em aberto (exigem revisão profissional independente antes de uso comercial)

Estas foram resolvidas por mim de forma conservadora, **mas não por um profissional de saúde**:

1. **BR-01 suave em "Medo e ansiedade intensa"** permite *opcionalmente* o ritmo guiado 3–4 s (sem retenção). O padrão é respiração natural. Se a revisão entender que a categoria deve ser *exclusivamente* natural, remover `"timed"` de `constraints.pacing` em `src/data/sessions.ts` (um ajuste de dados; os testes indicam o que muda).
2. **BR-02 (suspiro fisiológico)** envolve inspiração dupla e expiração longa. Foi excluído do medo intenso, mas **não** há triagem para condições respiratórias/cardiovasculares; há apenas aviso textual.
3. **BR-04 com retenções** é oferecido nas demais categorias com consentimento explícito. Retenções são o ponto de maior risco clínico do conjunto; considerar remover ou limitar de vez.
4. **WHO "Doing What Matters"**: a instrução de aterramento "esvazie completamente os pulmões" **não foi adotada** (conflita com a regra de não forçar expirações). Documentado como limitação.
5. **Categorias Tristeza/Melancolia**: conteúdo de acolhimento (BR-12). Não há triagem de ideação suicida; apenas o texto informativo. Revisão recomendada.
6. **Relaxamento muscular (BR-11)** implementado como atenção a regiões do corpo **sem** tensionar músculos (evita risco de câimbra/dor). É uma adaptação, classificada como "adaptação funcional".
7. **Insônia/depressão/pânico/concentração**: nenhuma alegação é feita; as referências não sustentam esses desfechos.
