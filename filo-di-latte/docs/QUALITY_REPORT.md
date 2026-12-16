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
