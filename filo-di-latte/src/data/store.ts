/** Dados públicos da loja — fonte: site oficial (consulta 2026-12-16). Reconfirmar antes da publicação comercial. */
export const store = {
  name: "Filo di Latte",
  legalNote: "Gelateria e cafeteria artesanal",
  address: { street: "Rua Alecrim, 15, Loja 02", district: "Águas Claras", city: "Brasília", uf: "DF", cep: "71938-720" },
  phone: { display: "(61) 99805-0981", tel: "+5561998050981" },
  whatsapp: "https://api.whatsapp.com/message/SJYAJK3DDMVON1?autoload=1&app_absent=0",
  instagram: { handle: "@gelateriafilodilatte", url: "https://instagram.com/gelateriafilodilatte" },
  email: "contato@filodilatte.com.br",
  geo: { lat: -15.838486099999997, lng: -48.0174513 },
  mapsEmbed:
    "https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3838.344402333483!2d-48.0174513!3d-15.838486099999997!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x935a33d60ad368bb%3A0xc703c51efce270ba!2sGelateria%20Filo%20Di%20Latte!5e0!3m2!1spt-BR!2sbr!4v1761448066173!5m2!1spt-BR!2sbr",
  mapsLink:
    "https://www.google.com/maps/search/?api=1&query=Gelateria+Filo+Di+Latte+Rua+Alecrim+15+Aguas+Claras+Brasilia",
  hours: [
    { days: "Terça a sexta", time: "12h às 20h" },
    { days: "Sábado", time: "12h às 20h30" },
    { days: "Domingo", time: "12h às 21h" },
  ],
  /** Divergências encontradas entre fontes — não resolvidas; não exibir status "aberto/fechado". */
  divergences: [
    "Instagram: bio diz 'Terça a sábado de 12h às 20h; sábado 12h às 20h30' (ambíguo quanto a sexta/sábado).",
    "Duo Gourmet (terceiro): lista segunda a sexta 12h–21h e sábado/domingo sem horário — contradiz o site oficial.",
    "Domínio canônico nos metadados do site oficial é filodilatte.com.br, mas o site é servido em gelateriafilodilatte.com.br.",
  ],
} as const;

export const addressLine = `${store.address.street} · ${store.address.district}, ${store.address.city}–${store.address.uf} · CEP ${store.address.cep}`;
