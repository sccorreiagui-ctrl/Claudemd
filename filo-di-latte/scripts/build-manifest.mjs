// Gera src/data/assets-manifest.json a partir do levantamento feito no site oficial.
// Fonte: https://www.gelateriafilodilatte.com.br/ e /galeria (consultados em 2026-12-16 via Firecrawl).
import { writeFileSync } from "node:fs";

const ORIGIN = "https://www.gelateriafilodilatte.com.br";
const CONSULTED = "2026-12-16";

// [slug, caminho público original (decodificado), categoria, produto|null, alt corrigido, secções]
const gallery = [
  ["atendimento", "/gallery/Atendimento FIlo di Latte.webp", "ambiente", null, "Atendimento na Filo di Latte"],
  ["atendimento-especial", "/gallery/Atendimento especial Filo di Latte.webp", "ambiente", null, "Atendimento especial na Filo di Latte"],
  ["balcao", "/gallery/Balcão de atendimento da Filo di Latte.webp", "ambiente", null, "Balcão de atendimento da Filo di Latte"],
  ["bebida-pistache-chocolate-branco-a", "/gallery/Bebida de pistache com chocolante branco.webp", "bebida", "bebida-pistache-chocolate-branco", "Bebida de pistache com chocolate branco"],
  ["bebida-pistache-chocolate-branco-b", "/gallery/Bebida de pistache com chocolate branco - delicioso.webp", "bebida", "bebida-pistache-chocolate-branco", "Bebida de pistache com chocolate branco"],
  ["bebida-pistache-chocolate-branco-c", "/gallery/Bebida deliciosa de pistache com chocolate branco.webp", "bebida", "bebida-pistache-chocolate-branco", "Bebida de pistache com chocolate branco"],
  ["bebida-pistache-chocolate", "/gallery/Bebida deliciosa de pistache com chocolate.webp", "bebida", "bebida-pistache-chocolate", "Bebida de pistache com chocolate"],
  ["bebida-iogurte-frutas-vermelhas", "/gallery/Bebida deliciosa de Iogurte com frutas vermelhas e café com kinder bueno.webp", "bebida", "bebida-iogurte-frutas-vermelhas", "Bebida de iogurte com frutas vermelhas e café com Kinder Bueno"],
  ["cafe-mini-casquinha", "/gallery/Café acompanhado de mini casquinha recheada.webp", "cafe", "cafe-mini-casquinha", "Café acompanhado de mini casquinha recheada"],
  ["cafe-kinder-iogurte", "/gallery/Café com kinder bueno e ogurte com Frutas Vermelhas.webp", "cafe", "cafe-kinder-bueno", "Café com Kinder Bueno e iogurte com frutas vermelhas"],
  ["cafe-croissant-pistache-morango", "/gallery/Café expresso e croissant com ganache de pistache e morongo.webp", "cafe", "croissant-ganache-pistache-morango", "Café espresso e croissant com ganache de pistache e morango"],
  ["cafe-croissant-morango-nutella", "/gallery/Café expresso e croissant com morango e nutella.webp", "cafe", "croissant-morango-nutella", "Café espresso e croissant com morango e Nutella"],
  ["cafe-espresso-italiano", "/gallery/Café expresso italiano.webp", "cafe", "espresso", "Café espresso italiano"],
  ["cafe-espresso", "/gallery/Café expresso.webp", "cafe", "espresso", "Café espresso"],
  ["cascao-gelato-a", "/gallery/Cascão Artigianale com gelato.webp", "gelato", "cascao-artigianale", "Cascão Artigianale com gelato"],
  ["cascao-nutella-morango", "/gallery/Cascão Artigianale recheado de nutella e gelato de morango.webp", "gelato", "cascao-nutella-morango", "Cascão Artigianale recheado de Nutella e gelato de morango"],
  ["cascao-ganache-pistache", "/gallery/Cascão artesanal recheada com ganache de pistache.webp", "gelato", "cascao-ganache-pistache", "Cascão artesanal recheado com ganache de pistache"],
  ["cascao-gelato-b", "/gallery/Cascão artigianale com gelato(1).webp", "gelato", "cascao-artigianale", "Cascão Artigianale com gelato"],
  ["cascao-gelato-morango", "/gallery/Cascão artigianali com gelato de morango.webp", "gelato", "cascao-gelato-morango", "Cascão Artigianale com gelato de morango"],
  ["cestinha", "/gallery/Cestinha Artigianale.webp", "gelato", "cestinha-artigianale", "Cestinha Artigianale"],
  ["croissant-pistache-morango-especial", "/gallery/Croissant  especial com ganache de pistache delicioso e morango.webp", "padaria", "croissant-ganache-pistache-morango", "Croissant especial com ganache de pistache e morango"],
  ["croissant-pistache-morango", "/gallery/Croissant com ganache de pistache e morango.webp", "padaria", "croissant-ganache-pistache-morango", "Croissant com ganache de pistache e morango"],
  ["croissant-morango-nutella", "/gallery/Croissant com morango e nutella.webp", "padaria", "croissant-morango-nutella", "Croissant com morango e Nutella"],
  ["croissant-queijo-presunto-pesto", "/gallery/Croissant de queijo, presunto e pesto de pistache.webp", "padaria", "croissant-queijo-presunto-pesto", "Croissant de queijo, presunto e pesto de pistache"],
  // Fotos adicionais publicadas na galeria oficial (conferidas em 2026-12-19; legenda = nome do arquivo oficial).
  ["edicao-kids-negresco-nutella", "/gallery/Edição Kids - Gelato com negresco e recheio de nutella.webp", "gelato", "edicao-kids-negresco-nutella", "Edição Kids — gelato com negresco e recheio de Nutella"],
  ["soda-maca-verde", "/gallery/Soda italiana de maça verde.webp", "bebida", "soda-italiana-maca-verde", "Soda italiana de maçã verde"],
  ["soda-frutas-vermelhas", "/gallery/Soda italiana de frutas vermelhas.webp", "bebida", "soda-italiana-frutas-vermelhas", "Soda italiana de frutas vermelhas"],
  ["soda-refrescante", "/gallery/Soda italiana refrescante.webp", "bebida", null, "Soda italiana refrescante"],
  ["soda-italiana", "/gallery/Soda italiana.webp", "bebida", null, "Soda italiana"],
  ["casquinha-trufada-tres-sabores", "/gallery/Sorvete na casquinha Artigianale, trufada com 3 sabores.webp", "gelato", null, "Sorvete na casquinha Artigianale, trufada com 3 sabores"],
  ["casquinha-trufada-pistache", "/gallery/Sorvete na casquinha Artegianale, trufada com ganache de pistache.webp", "gelato", null, "Sorvete na casquinha Artigianale, trufada com ganache de pistache"],
  ["cestinha-sorvete", "/gallery/Sorvete na Cestinha Artigianale.webp", "gelato", "cestinha-artigianale", "Sorvete na Cestinha Artigianale"],
  ["gelatos-deliciosos", "/gallery/Gelatos deliciosos.webp", "gelato", null, "Gelatos deliciosos"],
  ["pao-artesanal-a", "/gallery/Pão artesanal com creme de alho, bacon e molho de tâmara.webp", "padaria", "pao-artesanal-alho-bacon-tamara", "Pão artesanal com creme de alho, bacon e molho de tâmara"],
  ["pao-artesanal-b", "/gallery/Delicioso pão artesanal com creme de alho, bacon e molho de tâmara.webp", "padaria", "pao-artesanal-alho-bacon-tamara", "Pão artesanal com creme de alho, bacon e molho de tâmara"],
  ["pao-artesanal-c", "/gallery/Maravilhoso pão artesanal com creme de alho, bacon e molho de tâmara.webp", "padaria", "pao-artesanal-alho-bacon-tamara", "Pão artesanal com creme de alho, bacon e molho de tâmara"],
  ["sandwiche-croissant-focaccia", "/gallery/Sandwiche, disponível no Croissant e na Focaccia, com creme de alho, bacon e molho de tâmara.webp", "padaria", "sandwiche-alho-bacon-tamara", "Sandwiche, disponível no croissant e na focaccia, com creme de alho, bacon e molho de tâmara"],
  ["iogurte-kinder", "/gallery/Iogurte com frutas vermelhas e café com kinder bueno.webp", "bebida", "bebida-iogurte-frutas-vermelhas", "Iogurte com frutas vermelhas e café com Kinder Bueno"],
  ["espaco", "/gallery/Espaço Filo di Latte.webp", "ambiente", null, "Espaço Filo di Latte"],
  ["gelateria-cafeteria", "/gallery/Filo di Latte - Gelateria e Cafeteria Gourmet.webp", "ambiente", null, "Filo di Latte — Gelateria e Cafeteria Gourmet"],
  ["fachada", "/gallery/Fachada da Filo di Latte - Gelateria e Cafeteria Gourmet.webp", "ambiente", null, "Fachada da Filo di Latte"],
  ["menu-casa", "/gallery/Menu da Filo di Latte.webp", "ambiente", null, "Menu da Filo di Latte"],
];

const products = [
  ["bebidas-especiais", "/products/Bebidas Especiais.Criações Únicas e Maravilhosas da Casa.webp", "Bebidas Especiais"],
  ["bebidas-quentes-geladas", "/products/Bebidas Quentes e Geladas.Opções de Cafés e Chocolates Quentinhos.webp", "Bebidas Quentes e Geladas"],
  ["bebidas-refrescantes", "/products/Bebidas Refrescantes.Sucos, Sodas e Drinks Gelados para o Verão.webp", "Bebidas Refrescantes"],
  ["cascoes-cestinhas", "/products/Cascão e Cestinhas Artigianalle.Gelatos com Cascão Artesanais e Crocantes.webp", "Cascão e Cestinhas Artigianale"],
  ["casquinha-cafe", "/products/Casquinha com Café.O Gelato Perfeito e um Espresso Italiano.webp", "Casquinha com Café"],
  ["ciabatas-croissants-focaccias", "/products/Ciabatas, Croissants e Focaccias.Sandwiches maravilhosos.webp", "Ciabatas, Croissants e Focaccias"],
];

const entries = [];
const base = (o) => ({
  company: "Filo di Latte — Águas Claras, Brasília",
  sourcePage: `${ORIGIN}/`,
  consultedAt: CONSULTED,
  authenticity: "Oficial confirmado (publicado no domínio oficial; correspondência visual ainda não inspecionada)",
  authorization: "Autorização da proprietária informada pela CTG em 2026-12-17 — comprovante a arquivar (escopo: ativos publicados no site oficial)",
  localPath: null,
  width: null,
  height: null,
  format: "webp",
  bytes: null,
  sha256: null,
  sections: [],
  effects: [],
  ...o,
});

entries.push(base({ id: "brand-logo", name: "Logotipo (logo.png)", type: "logo", originalPath: "/logo.png", product: null, alt: "Logotipo da Filo di Latte", format: "png", sections: ["nav", "hero", "cardapio", "footer"], effects: ["M15"] }));
entries.push(base({ id: "brand-logo-2", name: "Logotipo alternativo (logo2.png)", type: "logo", originalPath: "/logo2.png", product: null, alt: "Logotipo da Filo di Latte (versão alternativa)", format: "png", sections: ["footer"], effects: [] }));
entries.push(base({ id: "store-interior", name: "Interior da loja (store-bg.webp)", type: "ambiente", originalPath: "/store-bg.webp", product: null, alt: "Interior da Filo di Latte", sections: ["essencia", "visite-nos"], effects: ["M04", "M13"] }));
entries.push(base({ id: "hero-gelato-cherry", name: "Gelato com cerejas (gelato-cherry.png)", type: "produto", originalPath: "/gelato-cherry.png", product: null, alt: "Gelato Filo di Latte com cerejas frescas", format: "png", sections: ["hero"], effects: ["M03", "M04"], note: "Produto não identificado no cardápio — usar apenas como imagem de abertura do site original; confirmar sabor." }));
for (const [slug, path, name] of products) {
  entries.push(base({ id: `grupo-${slug}`, name, type: "grupo-cardapio", originalPath: path, product: null, alt: name, sections: ["universo", "cardapio"], effects: ["M10", "M11", "M13"] }));
}
for (const [slug, path, cat, product, alt] of gallery) {
  entries.push(base({
    id: `galeria-${slug}`, name: alt, type: cat, originalPath: path, product, alt,
    sourcePage: `${ORIGIN}/galeria`,
    sections: cat === "ambiente" ? ["the-filo-experience"] : ["the-filo-experience", "cardapio"],
    effects: ["M05", "M10", "M13"],
  }));
}
for (const [slug, path, name] of [
  ["cafe", "/cafe-thumb.webp", "O Café mais delicioso!"],
  ["gelateria", "/gelateria-thumb.webp", "Filo Di Latte. Uma experiência incrível"],
  ["cascao", "/cascao-thumb.webp", "Sabores Especiais! Aproveite!"],
]) {
  entries.push(base({ id: `video-thumb-${slug}`, name: `Miniatura do vídeo — ${name}`, type: "video-thumb", originalPath: path, product: null, alt: name, sections: ["the-filo-experience"], effects: ["M10"], note: "Arquivo de vídeo não localizado no HTML renderizado (carregado sob interação). Pendente." }));
}

const out = entries.map((e) => ({
  ...e,
  officialUrl: `${ORIGIN}${encodeURI(e.originalPath)}`,
}));
writeFileSync(new URL("../src/data/assets-manifest.json", import.meta.url), `${JSON.stringify({ generatedAt: CONSULTED, origin: ORIGIN, count: out.length, assets: out }, null, 2)}\n`);
console.log(`manifest: ${out.length} recursos`);
