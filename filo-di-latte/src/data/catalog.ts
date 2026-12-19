/**
 * Fonte única do catálogo (homepage, experiência sensorial, vitrines e cardápio).
 * REGRA: nenhum preço, ingrediente, alergênico ou porção é inventado. `null` = não confirmado.
 * Evidências: "site" (site oficial), "galeria" (galeria oficial), "instagram" (perfil oficial).
 */
export type Evidence = "site" | "galeria" | "instagram";
export type Availability = "confirmed" | "unconfirmed";

export type Parent = { id: string; name: string; order: number };
export type Group = {
  id: string;
  parent: string;
  name: string;
  tagline: string;
  /** Texto exibido no site oficial (consulta 2026-12-16). null = grupo informado no briefing e não localizado nas páginas públicas. */
  officialTagline: string | null;
  /** "site" = apareceu na home oficial; "briefing" = listado pela CTG, ainda não observado nas páginas públicas. */
  evidence: "site" | "briefing";
  assetId: string | null;
  /** object-position do recorte da foto do grupo em cartões (assunto da foto; vide docs/QUALITY_REPORT.md). */
  photoFocus?: string;
  order: number;
};

export type Product = {
  id: string;
  slug: string;
  groupId: string;
  name: string;
  description: string;
  /** Componentes citados literalmente pela empresa no nome/legenda — não é lista completa de ingredientes. */
  statedComponents: string[];
  assetIds: string[];
  priceInCents: number | null;
  sizes: string[] | null;
  allergens: string[] | null;
  availability: Availability;
  featured: boolean;
  sensory: SensoryId;
  evidence: Evidence;
  source: string;
  /** Grupo atribuído por inferência editorial (a empresa não publicou a classificação). */
  groupInferred: boolean;
  verifiedAt: string;
};

export type SensoryId = "pistache" | "morango" | "espresso" | "frutas-vermelhas" | "creme";

export const parents: Parent[] = [
  { id: "gelatos", name: "Gelatos", order: 1 },
  { id: "cafeteria", name: "Cafeteria", order: 2 },
  { id: "padaria", name: "Padaria & Lanches", order: 3 },
  { id: "kids", name: "Kids", order: 4 },
];

export const groups: Group[] = [
  { id: "cascoes-cestinhas", parent: "gelatos", name: "Cascão e Cestinhas Artigianale", tagline: "Gelatos com cascão artesanais e crocantes", officialTagline: "Gelatos com Cascão Artesanais e Crocantes", evidence: "site", assetId: "grupo-cascoes-cestinhas", photoFocus: "50% 12%", order: 1 },
  { id: "casquinha-com-cafe", parent: "gelatos", name: "Casquinha com Café", tagline: "O gelato perfeito e um espresso italiano", officialTagline: "O Gelato Perfeito e um Espresso Italiano", evidence: "site", assetId: "grupo-casquinha-cafe", photoFocus: "50% 35%", order: 2 },
  { id: "gelatos-de-frutas", parent: "gelatos", name: "Gelatos de frutas", tagline: "Grupo informado pela CTG; aguardando confirmação no cardápio oficial", officialTagline: null, evidence: "briefing", assetId: null, order: 3 },
  { id: "bebidas-especiais", parent: "cafeteria", name: "Bebidas Especiais", tagline: "Criações únicas e maravilhosas da casa", officialTagline: "Criações Únicas e Maravilhosas da Casa", evidence: "site", assetId: "grupo-bebidas-especiais", photoFocus: "45% 40%", order: 4 },
  { id: "bebidas-quentes-e-geladas", parent: "cafeteria", name: "Bebidas Quentes e Geladas", tagline: "Opções de cafés e chocolates quentinhos", officialTagline: "Opções de Cafés e Chocolates Quentinhos", evidence: "site", assetId: "grupo-bebidas-quentes-geladas", photoFocus: "50% 40%", order: 5 },
  { id: "bebidas-refrescantes", parent: "cafeteria", name: "Bebidas Refrescantes", tagline: "Sucos, sodas e drinks gelados para o verão", officialTagline: "Sucos, Sodas e Drinks Gelados para o Verão", evidence: "site", assetId: "grupo-bebidas-refrescantes", photoFocus: "50% 38%", order: 6 },
  { id: "ciabattas-croissants-focaccias", parent: "padaria", name: "Ciabattas, Croissants e Focaccias", tagline: "Sanduíches maravilhosos", officialTagline: "Sandwiches maravilhosos", evidence: "site", assetId: "grupo-ciabatas-croissants-focaccias", photoFocus: "58% 55%", order: 7 },
  { id: "croissants-salgados", parent: "padaria", name: "Croissants salgados", tagline: "Grupo informado pela CTG; aguardando confirmação no cardápio oficial", officialTagline: null, evidence: "briefing", assetId: "galeria-croissant-queijo-presunto-pesto", order: 8 },
  { id: "croissants", parent: "padaria", name: "Croissants", tagline: "Croissants doces e combinações da casa", officialTagline: null, evidence: "briefing", assetId: "galeria-croissant-morango-nutella", order: 9 },
  { id: "edicao-kids", parent: "kids", name: "Edição Kids", tagline: "Grupo informado pela CTG; aguardando confirmação no cardápio oficial", officialTagline: null, evidence: "briefing", assetId: "galeria-edicao-kids-negresco-nutella", order: 10 },
];

const V = "2026-12-16";
const G = (p: string) => `Galeria oficial — gelateriafilodilatte.com.br/galeria (${p})`;
const IG = (code: string, date: string) => `Instagram oficial @gelateriafilodilatte — post ${code} (${date})`;

type Seed = Omit<Product, "slug" | "priceInCents" | "sizes" | "allergens" | "availability" | "verifiedAt" | "groupInferred"> &
  Partial<Pick<Product, "groupInferred">>;

const seeds: Seed[] = [
  { id: "bebida-pistache-chocolate-branco", groupId: "bebidas-especiais", name: "Bebida de pistache com chocolate branco", description: "Bebida registrada na galeria oficial da casa.", statedComponents: ["pistache", "chocolate branco"], assetIds: ["galeria-bebida-pistache-chocolate-branco-a", "galeria-bebida-pistache-chocolate-branco-b", "galeria-bebida-pistache-chocolate-branco-c"], featured: true, sensory: "pistache", evidence: "galeria", source: G("3 fotos") },
  { id: "bebida-pistache-chocolate", groupId: "bebidas-especiais", name: "Bebida de pistache com chocolate", description: "Bebida registrada na galeria oficial da casa.", statedComponents: ["pistache", "chocolate"], assetIds: ["galeria-bebida-pistache-chocolate"], featured: false, sensory: "pistache", evidence: "galeria", source: G("1 foto") },
  { id: "bebida-iogurte-frutas-vermelhas", groupId: "bebidas-especiais", name: "Bebida de iogurte com frutas vermelhas", description: "Bebida registrada na galeria oficial da casa.", statedComponents: ["iogurte", "frutas vermelhas"], assetIds: ["galeria-bebida-iogurte-frutas-vermelhas", "galeria-iogurte-kinder"], featured: true, sensory: "frutas-vermelhas", evidence: "galeria", source: G("2 fotos") },
  { id: "espresso", groupId: "bebidas-quentes-e-geladas", name: "Café espresso", description: "Espresso italiano, registrado na galeria oficial.", statedComponents: ["café espresso"], assetIds: ["galeria-cafe-espresso-italiano", "galeria-cafe-espresso"], featured: true, sensory: "espresso", evidence: "galeria", source: G("2 fotos") },
  { id: "cafe-kinder-bueno", groupId: "bebidas-quentes-e-geladas", name: "Café com Kinder Bueno", description: "Combinação registrada na galeria oficial.", statedComponents: ["café", "Kinder Bueno"], assetIds: ["galeria-cafe-kinder-iogurte"], featured: false, sensory: "espresso", evidence: "galeria", source: G("1 foto") },
  { id: "cafe-mini-casquinha", groupId: "casquinha-com-cafe", name: "Café com mini casquinha recheada", description: "Café acompanhado de mini casquinha recheada, registrado na galeria oficial.", statedComponents: ["café", "mini casquinha recheada"], assetIds: ["galeria-cafe-mini-casquinha"], featured: true, sensory: "espresso", evidence: "galeria", source: G("1 foto") },
  { id: "affogato-al-caffe", groupId: "casquinha-com-cafe", name: "Affogato al caffè", description: "Gelato artesanal sobre espresso quente, divulgado pela casa.", statedComponents: ["gelato artesanal", "espresso"], assetIds: [], featured: false, sensory: "espresso", evidence: "instagram", source: IG("Dghboihgq7E", "04/12/2026"), groupInferred: true },
  { id: "cascao-artigianale", groupId: "cascoes-cestinhas", name: "Cascão Artigianale com gelato", description: "Cascão artesanal com gelato, registrado na galeria oficial.", statedComponents: ["cascão artesanal", "gelato"], assetIds: ["galeria-cascao-gelato-a", "galeria-cascao-gelato-b"], featured: true, sensory: "creme", evidence: "galeria", source: G("2 fotos") },
  { id: "cascao-nutella-morango", groupId: "cascoes-cestinhas", name: "Cascão Artigianale recheado de Nutella e gelato de morango", description: "Combinação registrada na galeria oficial.", statedComponents: ["cascão", "Nutella", "gelato de morango"], assetIds: ["galeria-cascao-nutella-morango"], featured: true, sensory: "morango", evidence: "galeria", source: G("1 foto") },
  { id: "cascao-ganache-pistache", groupId: "cascoes-cestinhas", name: "Cascão artesanal recheado com ganache de pistache", description: "Combinação registrada na galeria oficial.", statedComponents: ["cascão artesanal", "ganache de pistache"], assetIds: ["galeria-cascao-ganache-pistache"], featured: true, sensory: "pistache", evidence: "galeria", source: G("1 foto") },
  { id: "cascao-gelato-morango", groupId: "cascoes-cestinhas", name: "Cascão Artigianale com gelato de morango", description: "Combinação registrada na galeria oficial.", statedComponents: ["cascão", "gelato de morango"], assetIds: ["galeria-cascao-gelato-morango"], featured: false, sensory: "morango", evidence: "galeria", source: G("1 foto") },
  { id: "cestinha-artigianale", groupId: "cascoes-cestinhas", name: "Cestinha Artigianale", description: "Cestinha artesanal, registrada na galeria oficial.", statedComponents: [], assetIds: ["galeria-cestinha", "galeria-cestinha-sorvete"], featured: false, sensory: "creme", evidence: "galeria", source: G("2 fotos") },
  { id: "torta-de-gelato", groupId: "cascoes-cestinhas", name: "Torta de gelato", description: "Novidade divulgada pela casa: casquinha crocante com chocolate branco e gelato de torta de limão.", statedComponents: ["casquinha crocante", "chocolate branco", "gelato de torta de limão"], assetIds: [], featured: false, sensory: "creme", evidence: "instagram", source: IG("Dg3WKRMgHmj", "12/12/2026"), groupInferred: true },
  { id: "crepe-de-casquinha", groupId: "cascoes-cestinhas", name: "Crepe de casquinha", description: "Crepe feito com a massa crocante da casquinha, divulgado pela casa.", statedComponents: ["massa de casquinha"], assetIds: [], featured: false, sensory: "morango", evidence: "instagram", source: IG("DgsBsvHAuAO", "08/12/2026"), groupInferred: true },
  { id: "sorbet-natural", groupId: "gelatos-de-frutas", name: "Sorbet Natural", description: "Divulgado pela casa em 24/11/2026. Composição e informações nutricionais a confirmar.", statedComponents: [], assetIds: [], featured: false, sensory: "frutas-vermelhas", evidence: "instagram", source: IG("DgH9dc6geSV", "24/11/2026"), groupInferred: true },
  { id: "croissant-ganache-pistache-morango", groupId: "croissants", name: "Croissant com ganache de pistache e morango", description: "Croissant registrado na galeria oficial.", statedComponents: ["ganache de pistache", "morango"], assetIds: ["galeria-croissant-pistache-morango", "galeria-croissant-pistache-morango-especial", "galeria-cafe-croissant-pistache-morango"], featured: true, sensory: "pistache", evidence: "galeria", source: G("3 fotos") },
  { id: "croissant-morango-nutella", groupId: "croissants", name: "Croissant com morango e Nutella", description: "Croissant registrado na galeria oficial.", statedComponents: ["morango", "Nutella"], assetIds: ["galeria-croissant-morango-nutella", "galeria-cafe-croissant-morango-nutella"], featured: true, sensory: "morango", evidence: "galeria", source: G("2 fotos") },
  { id: "croissant-queijo-presunto-pesto", groupId: "croissants-salgados", name: "Croissant de queijo, presunto e pesto de pistache", description: "Croissant salgado registrado na galeria oficial.", statedComponents: ["queijo", "presunto", "pesto de pistache"], assetIds: ["galeria-croissant-queijo-presunto-pesto"], featured: false, sensory: "pistache", evidence: "galeria", source: G("1 foto") },
  { id: "edicao-kids-negresco-nutella", groupId: "edicao-kids", name: "Edição Kids — gelato com negresco e recheio de Nutella", description: "Edição Kids registrada na galeria oficial da casa.", statedComponents: ["gelato", "negresco", "Nutella"], assetIds: ["galeria-edicao-kids-negresco-nutella"], featured: false, sensory: "creme", evidence: "galeria", source: G("1 foto"), groupInferred: true },
  { id: "soda-italiana-maca-verde", groupId: "bebidas-refrescantes", name: "Soda italiana de maçã verde", description: "Soda italiana registrada na galeria oficial da casa.", statedComponents: ["maçã verde"], assetIds: ["galeria-soda-maca-verde", "galeria-soda-refrescante", "galeria-soda-italiana"], featured: false, sensory: "pistache", evidence: "galeria", source: G("3 fotos de sodas italianas; a associação das duas fotos genéricas ao sabor não foi confirmada"), groupInferred: true },
  { id: "soda-italiana-frutas-vermelhas", groupId: "bebidas-refrescantes", name: "Soda italiana de frutas vermelhas", description: "Soda italiana registrada na galeria oficial da casa.", statedComponents: ["frutas vermelhas"], assetIds: ["galeria-soda-frutas-vermelhas"], featured: false, sensory: "frutas-vermelhas", evidence: "galeria", source: G("1 foto"), groupInferred: true },
  { id: "pao-artesanal-alho-bacon-tamara", groupId: "ciabattas-croissants-focaccias", name: "Pão artesanal com creme de alho, bacon e molho de tâmara", description: "Pão artesanal registrado na galeria oficial da casa.", statedComponents: ["pão artesanal", "creme de alho", "bacon", "molho de tâmara"], assetIds: ["galeria-pao-artesanal-a", "galeria-pao-artesanal-b", "galeria-pao-artesanal-c"], featured: false, sensory: "creme", evidence: "galeria", source: G("3 fotos"), groupInferred: true },
  { id: "sandwiche-alho-bacon-tamara", groupId: "ciabattas-croissants-focaccias", name: "Sandwiche com creme de alho, bacon e molho de tâmara", description: "Disponível no croissant e na focaccia, conforme legenda da galeria oficial.", statedComponents: ["creme de alho", "bacon", "molho de tâmara"], assetIds: ["galeria-sandwiche-croissant-focaccia"], featured: false, sensory: "creme", evidence: "galeria", source: G("1 foto"), groupInferred: true },
];

export const products: Product[] = seeds.map((s) => ({
  groupInferred: false,
  ...s,
  slug: s.id,
  priceInCents: null,
  sizes: null,
  allergens: null,
  availability: "unconfirmed" as const,
  verifiedAt: V,
}));

/** Atmosferas sensoriais (decisão artística CTG; não são cores oficiais da marca). */
export const sensory: Record<SensoryId, { label: string; bg: string; ink: string; accent: string; glow: string }> = {
  pistache: { label: "Pistache", bg: "#DDE5C9", ink: "#2F3B22", accent: "#7F9455", glow: "#EEF3DE" },
  morango: { label: "Morango", bg: "#F6D9D3", ink: "#4A1F17", accent: "#C0485A", glow: "#FBE9E5" },
  espresso: { label: "Espresso", bg: "#E6D2BA", ink: "#3A2418", accent: "#8B5A36", glow: "#F1E3D1" },
  "frutas-vermelhas": { label: "Frutas vermelhas", bg: "#EBD2DD", ink: "#4B1D35", accent: "#A63D6B", glow: "#F6E4EC" },
  creme: { label: "Crema", bg: "#F2E8DE", ink: "#541D12", accent: "#E5CB85", glow: "#FBF6EE" },
};

export const groupById = (id: string) => groups.find((g) => g.id === id);
export const parentById = (id: string) => parents.find((p) => p.id === id);
export const productById = (id: string) => products.find((p) => p.id === id);
