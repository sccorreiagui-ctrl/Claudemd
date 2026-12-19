import type { EvidenceReference } from "@/types";

/**
 * Referências fundamentais. Metadados conferidos em 19/12/2026 diretamente nas páginas
 * das publicações (Nature/Scientific Reports, Cell Press e OMS). Não há acesso ao inventário
 * científico original da CTG nesta implementação — se existir, deve ser incorporado após
 * conferência (ver docs/SAFETY.md).
 *
 * Estas referências são ponto de partida: NÃO comprovam a eficácia de cada uma das 32 sessões
 * nem sustentam alegações específicas sobre raiva, tristeza, insônia, depressão, pânico ou
 * concentração.
 */
export const references: EvidenceReference[] = [
  {
    id: "fincham-2023",
    title: "Effect of breathwork on stress and mental health: A meta-analysis of randomised-controlled trials",
    authors: "Fincham GW, Strauss C, Montero-Marin J, Cavanagh K",
    year: 2023,
    journal: "Scientific Reports, 13(1)",
    doi: "10.1038/s41598-022-27247-y",
    url: "https://www.nature.com/articles/s41598-022-27247-y",
    limitations:
      "Metanálise de 12 ensaios (785 adultos) para o desfecho principal, estresse autorrelatado: efeito pequeno a médio (g = −0,35). A maioria dos estudos tinha risco de viés moderado, e os autores pedem cautela para evitar descompasso entre entusiasmo e evidência. Reúne técnicas variadas, não valida um ritmo específico do aplicativo.",
    verification: "verified",
    verifiedOn: "2026-12-19",
  },
  {
    id: "balban-2023",
    title: "Brief structured respiration practices enhance mood and reduce physiological arousal",
    authors: "Balban MY, Neri E, Kogon MM, Weed L, Nouriani B, Jo B, Holl G, Zeitzer JM, Spiegel D, Huberman AD",
    year: 2023,
    journal: "Cell Reports Medicine, 4(1), 100895",
    doi: "10.1016/j.xcrm.2022.100895",
    url: "https://www.cell.com/cell-reports-medicine/fulltext/S2666-3791(22)00474-8",
    limitations:
      "Estudo randomizado, remoto e exploratório (NCT05304000), não pré-registrado, com práticas diárias de 5 minutos por 1 mês e comparação com meditação mindfulness. Menor controle sobre como os participantes praticaram. Testou suspiro cíclico, respiração em caixa e hiperventilação cíclica com retenção; o aplicativo não implementa a última.",
    verification: "verified",
    verifiedOn: "2026-12-19",
  },
  {
    id: "who-2020",
    title: "Doing What Matters in Times of Stress: An Illustrated Guide",
    authors: "World Health Organization",
    year: 2020,
    journal: "Publicação da OMS (132 p.), ISBN 9789240003927",
    url: "https://www.who.int/publications/i/item/9789240003927",
    limitations:
      "Guia de autoajuda com cinco ferramentas (aterramento, desengate, ação alinhada a valores, gentileza e abrir espaço). O trecho de respiração do aterramento orienta esvaziar completamente os pulmões; o CTG Breathe deliberadamente NÃO adota essa instrução e prioriza conforto. Existe edição em português adaptada para o Brasil no mesmo repositório da OMS.",
    verification: "verified",
    verifiedOn: "2026-12-19",
  },
];

export const getReference = (id: string): EvidenceReference => {
  const ref = references.find((r) => r.id === id);
  if (!ref) throw new Error(`Referência desconhecida: ${id}`);
  return ref;
};
