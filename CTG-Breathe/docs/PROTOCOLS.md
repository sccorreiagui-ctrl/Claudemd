# Protocolos e catálogo

Fonte da verdade: `src/data/protocols.ts` e `src/data/sessions.ts` (as tabelas abaixo foram **geradas** a partir dos dados, não digitadas).
BR-06 e BR-10 permanecem **reservados** (não implementados; `RESERVED_PROTOCOL_IDS`). Dez protocolos, 32 sessões, 6 motores.

## Protocolos implementados

| ID | Técnica | Motor | Cadência | Durações | Retenção | Respaldo |
|---|---|---|---|---|---|---|
| BR-01 | Respiração diafragmática | M01 | timed — I 4 s / E 6 s; I 3 s / E 4 s | 3/5/10 min | não | indireto |
| BR-02 | Suspiro fisiológico cíclico | M02 | manual | 3/5 min; 1/2/3 ciclos | não | direto |
| BR-03 | Expiração prolongada | M01 | timed — I 4 s / E 6 s; Introdutório: inspirar 3 s · expirar 5 s | 1/3/5/10 min | não | indireto |
| BR-04 | Respiração em caixa | M02 | timed — 4–4–4–4 s (tradicional); 3–3–3–3 s (introdutório) | 3/5 min | opcional, com consentimento | indireto |
| BR-05 | Respiração coerente | M01 | timed — I 5 s / E 5 s; I 4 s / E 4 s | 5/10/15 min | não | indireto |
| BR-07 | Respiração consciente | M03 | natural | 3/5/10/15 min | não | indireto |
| BR-08 | Respiração com contagem | M04 | natural | 3/5/10 min | não | sem referência verificada |
| BR-09 | Respiração com aterramento | M05 | natural | 2/3/5 min | não | indireto |
| BR-11 | Respiração com relaxamento muscular | M05 | natural — I 4 s / E 6 s | 5/10/15 min | não | adaptação funcional |
| BR-12 | Respiração com acolhimento emocional | M06 | natural | 5/10 min | não | indireto |

Além das durações da coluna, **todos** os protocolos aceitam **30 s** e **1 min** (V1.1, `src/data/durations.ts`), sem alterar a cadência. BR-09, BR-11 e BR-12 usam um subconjunto de etapas nessas durações (`quickSteps`).

Legenda do respaldo: ver "Classificação de evidência" abaixo. "Cadência" mostra o ritmo padrão e os alternativos autorizados.

## Motores

| Motor | Uso | Comportamento |
|---|---|---|
| M01 | BR-01, BR-03, BR-05 | Ciclos temporizados (inspirar/expirar). Só conta ciclos **completos**; pode alternar para respiração natural (nunca o inverso sem escolha). |
| M02 | BR-02, BR-04 | Multifase. BR-02: manual, o usuário avança cada fase (inspiração → inspiração complementar → expiração → respiração normal). BR-04: caixa; retenções só com consentimento explícito e removíveis durante a sessão; sem retenção vira respiração simétrica (4–4 ou 3–3 s). |
| M03 | BR-07 | Respiração natural com orientações textuais rotativas; sem cadência. |
| M04 | BR-08 | Contagem 1–9, modo mental ou interativo (intervalo mínimo de 700 ms entre toques). Sem pontuação, ranking ou penalidade. |
| M05 | BR-09, BR-11 | Etapas sequenciais com tempo distribuído proporcionalmente; pular etapa replaneja o tempo restante. BR-11 tem ritmo 4–6 opcional e mapa corporal. |
| M06 | BR-12 | Respiração natural + etapas contemplativas; alternância "voltar ao ambiente". |

## Regras de ciclo (M01/M02)

- Ciclos contam apenas quando completos; ciclos degradados (por retomada ou remoção de retenção) não contam.
- Se o tempo restante não comporta a próxima retenção + a fase seguinte, a retenção é **pulada** (nunca se prende o ar perto do fim).
- Retomada após pausa começa sempre em fase nova e confortável, nunca no meio de uma retenção.
- Mudanças de pendência (ex.: remover retenções) são aplicadas na fronteira do ciclo.

## Classificação de evidência

Cada protocolo traz `evidenceSummary` (kind + nota) e `evidence[]` (referências). As referências são **ponto de partida**, não prova de cada exercício:

| Referência | Verificada em 19/12/2026 | Limites |
|---|---|---|
| Fincham et al., *Sci Rep* 13(1), 2023 — doi 10.1038/s41598-022-27247-y | página do periódico | Metanálise de 12 ECRs (785 adultos), g = −0,35 para estresse; risco de viés moderado; heterogeneidade das técnicas. |
| Balban et al., *Cell Rep Med* 4(1):100895, 2023 — doi 10.1016/j.xcrm.2022.100895 | página do periódico | Ensaio exploratório remoto, não pré-registrado (NCT05304000); 5 min/dia por 1 mês; sustenta o "suspiro cíclico" (BR-02), não as demais técnicas. |
| OMS, *Doing What Matters in Times of Stress* (2020), ISBN 9789240003927 | documento da OMS | Guia de autoajuda; **não** foi adotada a instrução "esvazie completamente os pulmões" (ver SAFETY.md). |

O inventário científico original da CTG **não estava acessível** nesta implementação. Se existir, deve ser incorporado após conferência — até lá, nada nas descrições promete resultado.

## Catálogo de sessões

### 1. Ansiedade

| # | Sessão (id) | Protocolo | Duração | Variante |
|---|---|---|---|---|
| 1 | Desacelerar (`ansiedade-desacelerar`) | BR-01 | 5 min | standard |
| 2 | Soltar a tensão (`ansiedade-soltar-a-tensao`) | BR-03 | 5 min | standard |
| 3 | Encontrar equilíbrio (`ansiedade-encontrar-equilibrio`) | BR-05 | 5 min | standard |
| 4 | Voltar ao presente (`ansiedade-voltar-ao-presente`) | BR-09 | 3 min | standard |

### 2. Raiva e irritabilidade

| # | Sessão (id) | Protocolo | Duração | Variante |
|---|---|---|---|---|
| 1 | Reduzir a intensidade (`raiva-reduzir-a-intensidade`) | BR-03 | 5 min | standard |
| 2 | Liberar a tensão física (`raiva-liberar-a-tensao-fisica`) | BR-11 | 5 min | standard |
| 3 | Recuperar a calma (`raiva-recuperar-a-calma`) | BR-01 | 5 min | standard |
| 4 | Interromper o impulso (`raiva-interromper-o-impulso`) | BR-02 | 3 ciclos | standard |

### 3. Estresse

| # | Sessão (id) | Protocolo | Duração | Variante |
|---|---|---|---|---|
| 1 | Aliviar a pressão (`estresse-aliviar-a-pressao`) | BR-02 | 5 min | standard |
| 2 | Restabelecer o ritmo (`estresse-restabelecer-o-ritmo`) | BR-05 | 5 min | standard |
| 3 | Desacelerar o corpo (`estresse-desacelerar-o-corpo`) | BR-01 | 5 min | standard |
| 4 | Relaxamento profundo (`estresse-relaxamento-profundo`) | BR-11 | 10 min | standard |

### 4. Tristeza

| # | Sessão (id) | Protocolo | Duração | Variante |
|---|---|---|---|---|
| 1 | Acolher o sentimento (`tristeza-acolher-o-sentimento`) | BR-12 | 5 min | standard |
| 2 | Um momento comigo (`tristeza-um-momento-comigo`) | BR-07 | 5 min | standard |
| 3 | Reconectar-se ao presente (`tristeza-reconectar-se-ao-presente`) | BR-09 | 3 min | standard |
| 4 | Redirecionar a atenção (`tristeza-redirecionar-a-atencao`) | BR-08 | 5 min | standard |

### 5. Melancolia e ruminação

| # | Sessão (id) | Protocolo | Duração | Variante |
|---|---|---|---|---|
| 1 | Redirecionar os pensamentos (`melancolia-redirecionar-os-pensamentos`) | BR-08 | 5 min | standard |
| 2 | Observar sem julgar (`melancolia-observar-sem-julgar`) | BR-07 | 10 min | standard |
| 3 | Retornar ao agora (`melancolia-retornar-ao-agora`) | BR-09 | 5 min | standard |
| 4 | Acolher o momento (`melancolia-acolher-o-momento`) | BR-12 | 10 min | standard |

### 6. Medo e ansiedade intensa

| # | Sessão (id) | Protocolo | Duração | Variante |
|---|---|---|---|---|
| 1 | Reconectar-se ao ambiente (`medo-reconectar-se-ao-ambiente`) | BR-09 | 3 min | standard |
| 2 | Respirar naturalmente (`medo-respirar-naturalmente`) | BR-07 | 3 min | adapted |
| 3 | Estabilizar a respiração (`medo-estabilizar-a-respiracao`) | BR-01 | 5 min | soft |
| 4 | Relaxar o corpo (`medo-relaxar-o-corpo`) | BR-11 | 5 min | soft |

### 7. Dificuldade para dormir

| # | Sessão (id) | Protocolo | Duração | Variante |
|---|---|---|---|---|
| 1 | Desacelerar para dormir (`sono-desacelerar-para-dormir`) | BR-03 | 5 min | standard |
| 2 | Ritmo noturno (`sono-ritmo-noturno`) | BR-05 | 10 min | standard |
| 3 | Relaxamento noturno (`sono-relaxamento-noturno`) | BR-11 | 10 min | standard |
| 4 | Descansar a mente (`sono-descansar-a-mente`) | BR-07 | 10 min | standard |

### 8. Dispersão e falta de concentração

| # | Sessão (id) | Protocolo | Duração | Variante |
|---|---|---|---|---|
| 1 | Recuperar o foco (`foco-recuperar-o-foco`) | BR-08 | 5 min | standard |
| 2 | Organizar a atenção (`foco-organizar-a-atencao`) | BR-04 | 3 min | standard |
| 3 | Atenção ao presente (`foco-atencao-ao-presente`) | BR-07 | 5 min | standard |
| 4 | Preparar-se para começar (`foco-preparar-se-para-comecar`) | BR-01 | 5 min | standard |

Variantes: `soft` (BR-01/BR-11 em "Medo e ansiedade intensa": começa em respiração natural) e `adapted` (BR-07 com textos de atenção ao ambiente).
