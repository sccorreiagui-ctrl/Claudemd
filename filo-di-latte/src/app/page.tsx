import { Fragment } from "react";
import { FlavorExperience } from "@/components/flavor-experience";
import { FrameSequence } from "@/components/frame-sequence";
import { Gallery } from "@/components/gallery";
import { GlassLink } from "@/components/glass";
import { HeroScrub, InView, LiquidDivider, MaskZoom, Parallax, Reveal, RotatingText, SplitText, Tilt } from "@/components/motion";
import { Brand, Photo } from "@/components/photo";
import { groupById, groups, parentById, products as staticProducts } from "@/data/catalog";
import { addressLine, store } from "@/data/store";
import { assetSrc, getAsset } from "@/lib/assets";
import manifest from "@/data/assets-manifest.json";
import { loadProducts } from "@/lib/remote-catalog";
import { galleryItems, photoOf, toFlavorItems } from "@/lib/view-models";

export const revalidate = 300;

const SHOWCASE = [
  "cascao-ganache-pistache",
  "croissant-ganache-pistache-morango",
  "bebida-pistache-chocolate-branco",
  "cafe-mini-casquinha",
];

const jsonLd = {
  "@context": "https://schema.org",
  "@type": "IceCreamShop",
  name: "Filo di Latte",
  telephone: store.phone.tel,
  email: store.email,
  address: {
    "@type": "PostalAddress",
    streetAddress: store.address.street,
    addressLocality: store.address.city,
    addressRegion: store.address.uf,
    postalCode: store.address.cep,
    addressCountry: "BR",
  },
  geo: { "@type": "GeoCoordinates", latitude: store.geo.lat, longitude: store.geo.lng },
  openingHoursSpecification: [
    { "@type": "OpeningHoursSpecification", dayOfWeek: ["Tuesday", "Wednesday", "Thursday", "Friday"], opens: "12:00", closes: "20:00" },
    { "@type": "OpeningHoursSpecification", dayOfWeek: "Saturday", opens: "12:00", closes: "20:30" },
    { "@type": "OpeningHoursSpecification", dayOfWeek: "Sunday", opens: "12:00", closes: "21:00" },
  ],
  sameAs: [store.instagram.url],
};

export default async function Home() {
  const { products } = await loadProducts();
  const byId = new Map(products.map((p) => [p.id, p]));
  const logo = assetSrc("brand-logo");
  const logo2 = assetSrc("brand-logo-2") ?? logo;
  const hero = photoOf("hero-gelato-cherry");
  const interior = photoOf("store-interior");
  const flavors = toFlavorItems(products);
  const showcase = SHOWCASE.map((id) => byId.get(id) ?? staticProducts.find((p) => p.id === id)).flatMap((p) => (p ? [p] : []));
  const featured = products.filter((p) => p.featured).slice(0, 6);
  const galleryIds = manifest.assets
    .filter((a) => a.id.startsWith("galeria-"))
    .sort((a, b) => Number(b.type === "ambiente") - Number(a.type === "ambiente"))
    .map((a) => a.id);
  const explode = byId.get("croissant-ganache-pistache-morango") ?? staticProducts[0];
  const ex = explode.assetIds.map((id) => ({ src: assetSrc(id), alt: getAsset(id)?.alt ?? explode.name }));
  const videos = ["video-thumb-cafe", "video-thumb-gelateria", "video-thumb-cascao"].map((id) => ({
    id,
    src: assetSrc(id),
    title: getAsset(id)?.alt ?? "Vídeo",
  }));

  return (
    <>
      {/* biome-ignore lint/security/noDangerouslySetInnerHtml: JSON-LD estático, sem entrada de usuário; "<" escapado */}
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />

      {/* CENA 1 — Hero Experience (M19: a rolagem expande o disco dourado até o fundo da próxima seção) */}
      <HeroScrub>
      <section className="hero" id="hero" aria-labelledby="hero-h">
        <div className="hero-flood echo" aria-hidden="true" />
        <div className="hero-flood" aria-hidden="true" />
        <div className="wrap grid">
          <div>
            <p className="eyebrow">Gelateria e cafeteria artesanal · Águas Claras, Brasília</p>
            <h1 id="hero-h" style={{ marginTop: 18 }}>
              <SplitText text="Sabores que" eager />
              <br />
              <em>
                <SplitText text="encantam" base={3} eager />
              </em>
            </h1>
            <p className="lede enter" style={{ marginTop: 22, ["--d" as string]: "450ms" }}>
              Gelatos artesanais feitos com ingredientes frescos e muito amor. Descubra a verdadeira essência da gelateria italiana em Brasília.
            </p>
            <div className="cta enter" style={{ ["--d" as string]: "600ms" }}>
              <GlassLink href="/cardapio" solid refract>Ver cardápio</GlassLink>
              <GlassLink href="/#visite-nos">Como chegar</GlassLink>
            </div>
          </div>
          <InView className="stage" aria-hidden={hero.src ? undefined : "true"}>
            <Parallax speed={0.05} className="disc-wrap" style={{ position: "absolute", inset: 0 }}>
              <div className="disc" />
            </Parallax>
            <div className="ring float" style={{ ["--t" as string]: "12s" }}>
              <RotatingText text="Gelatos · Cafés · Croissants" />
            </div>
            <Parallax speed={0.1} className="prod" style={{ position: "absolute", inset: "12%" }}>
              <Photo src={hero.src} alt={hero.alt || "Gelato Filo di Latte"} label="Gelato da casa" priority sizes="(max-width: 900px) 80vw, 520px" />
              <FrameSequence />
            </Parallax>
          </InView>
        </div>
        <p className="hero-act2" aria-hidden="true">
          <span className="eyebrow">Brasília · Águas Claras</span>
          <span className="act2-line">
            {["A", "verdadeira", "essência", "da", "gelateria", "italiana"].map((w, i) => (
              <Fragment key={w}>
                <span className="act2-w" style={{ ["--i" as string]: i }}>
                  {w}
                </span>{" "}
              </Fragment>
            ))}
          </span>
        </p>
        <div className="scrollcue" aria-hidden="true">
          <span className="mouse"><i /></span>
          <span className="cue-mouse">Role para descobrir</span>
          <span className="cue-touch">Deslize para descobrir</span>
        </div>
      </section>
      </HeroScrub>

      {/* CENA 2 — Sensory Flavor Experience */}
      <FlavorExperience items={flavors} />

      {/* CENA 3 — Universo gastronômico */}
      <section className="scene" id="universo" aria-labelledby="uni-h">
        <div className="wrap">
          <p className="eyebrow">Nosso cardápio</p>
          <h2 id="uni-h" style={{ fontSize: "clamp(2.4rem,5.6vw,4.8rem)", marginTop: 12 }}>
            <SplitText text="Muito além do gelato" />
          </h2>
          <p className="lede" style={{ marginTop: 16 }}>
            Explore nossa seleção de gelatos artesanais, cafés especiais e sobremesas italianas.
          </p>
        </div>
        {/* biome-ignore lint/a11y/noNoninteractiveTabindex: região rolável precisa ser alcançável por teclado */}
        <section className="scroller" style={{ marginTop: 40 }} tabIndex={0} aria-label="Grupos do cardápio (role para o lado)">
          {groups.map((g, i) => {
            const ph = photoOf(g.assetId);
            return (
              <Reveal key={g.id} delay={i * 70}>
                <Tilt>
                  <a className="gcard" href={`/cardapio?grupo=${g.id}`}>
                    <MaskZoom>
                      <Photo src={ph.src} alt={ph.alt || g.name} label={g.name} focus={g.photoFocus} sizes="(max-width: 760px) 70vw, 340px" />
                    </MaskZoom>
                    <span className="pill">{parentById(g.parent)?.name}</span>
                    <h3>{g.name}</h3>
                    <p>{g.evidence === "site" ? g.tagline : "Consulte as opções na loja."}</p>
                  </a>
                </Tilt>
              </Reveal>
            );
          })}
        </section>
      </section>

      <LiquidDivider from="var(--paper)" to="var(--ink)" />

      {/* CENA 4 — Nossa essência */}
      <section className="scene essence" id="sobre" aria-labelledby="ess-h">
        <div className="wrap grid">
          <div>
            <p className="eyebrow">Nossa história</p>
            <h2 id="ess-h" style={{ marginTop: 12 }}>
              <SplitText text="Nasceu da paixão pela tradição italiana" />
            </h2>
            <Reveal delay={200}>
              <p className="lede" style={{ marginTop: 22 }}>
                A Filo di Latte nasceu da paixão pela tradição italiana e pelo desejo de trazer gelatos autênticos e de qualidade excepcional para Brasília.
              </p>
            </Reveal>
            <div className="vals">
              {[
                ["Feito com Amor", "Cada gelato é preparado artesanalmente com dedicação e paixão pela arte italiana."],
                ["Ingredientes Frescos", "Utilizamos apenas ingredientes selecionados e frescos para garantir qualidade superior."],
                ["Sabores Únicos", "Combinações exclusivas e receitas tradicionais que conquistam todos os paladares."],
              ].map(([t, d], i) => (
                <Reveal key={t} delay={i * 120} className="val">
                  <h3>{t}</h3>
                  <p>{d}</p>
                </Reveal>
              ))}
            </div>
          </div>
          <div className="parallax">
            <Parallax speed={0.07} style={{ position: "absolute", inset: 0 }}>
              <MaskZoom>
                <Photo src={interior.src} alt={interior.alt || "Interior da Filo di Latte"} label="Interior da loja" sizes="(max-width: 900px) 100vw, 50vw" />
              </MaskZoom>
            </Parallax>
          </div>
        </div>
      </section>

      {/* CENA 5 — Specialties Showcase */}
      <section className="scene spec" id="especialidades" aria-labelledby="spec-h">
        <div className="wrap">
          <p className="eyebrow">Combinações da casa</p>
          <h2 id="spec-h" style={{ fontSize: "clamp(2.4rem,5.6vw,4.8rem)", marginTop: 12 }}>
            <SplitText text="Especialidades que merecem uma foto" />
          </h2>
          <div className="cards">
            {showcase.map((p, i) => {
              const ph = photoOf(p.assetIds[0] ?? null);
              return (
                <Reveal key={p.id} delay={i * 100}>
                  <Tilt className="scard">
                    <div className="tilt-in">
                      <MaskZoom>
                        <Photo src={ph.src} alt={ph.alt || p.name} label={p.name} sizes="(max-width: 760px) 80vw, 320px" />
                      </MaskZoom>
                    </div>
                    <h3>{p.name}</h3>
                    <p>{p.statedComponents.length ? p.statedComponents.join(" · ") : p.description}</p>
                  </Tilt>
                </Reveal>
              );
            })}
          </div>

          <InView className="explode">
            <div className="stack" aria-hidden={ex.every((e) => !e.src) ? "true" : undefined}>
              <div className="base"><Photo src={ex[0]?.src ?? null} alt={ex[0]?.alt ?? explode.name} label={explode.name} sizes="(max-width: 900px) 70vw, 420px" /></div>
              <div className="l1 float" style={{ ["--t" as string]: "9s" }}><Photo src={ex[1]?.src ?? null} alt={ex[1]?.alt ?? explode.name} label="Outro ângulo" sizes="(max-width: 900px) 35vw, 200px" /></div>
              <div className="l2 float" style={{ ["--t" as string]: "11s", ["--dl" as string]: "-4s" }}><Photo src={ex[2]?.src ?? null} alt={ex[2]?.alt ?? explode.name} label="Em composição" sizes="(max-width: 900px) 35vw, 200px" /></div>
            </div>
            <div>
              <p className="eyebrow">Exploded view editorial</p>
              <h3 style={{ fontSize: "clamp(2rem,4vw,3.2rem)", marginTop: 10 }}>{explode.name}</h3>
              <p className="lede" style={{ marginTop: 14 }}>
                As camadas abaixo são fotografias reais do mesmo produto, em ângulos diferentes. Componentes citados pela casa:
              </p>
              <ul>{explode.statedComponents.map((c) => <li key={c}>{c}</li>)}</ul>
            </div>
          </InView>
        </div>
      </section>

      {/* CENA 6 — Cardápio em destaque */}
      <section className="scene" id="cardapio" aria-labelledby="dest-h">
        <div className="wrap">
          <p className="eyebrow">Em destaque</p>
          <h2 id="dest-h" style={{ fontSize: "clamp(2.4rem,5.6vw,4.8rem)", margin: "12px 0 36px" }}>
            <SplitText text="Para começar a escolher" />
          </h2>
          <div className="pgrid">
            {featured.map((p, i) => {
              const ph = photoOf(p.assetIds[0] ?? null);
              return (
                <Reveal key={p.id} className="pcard" delay={(i % 3) * 90}>
                  <Photo src={ph.src} alt={ph.alt || p.name} label={p.name} sizes="(max-width: 760px) 90vw, (max-width: 1100px) 45vw, 360px" />
                  <div className="body">
                    <h3>{p.name}</h3>
                    <div className="meta">
                      <span>{groupById(p.groupId)?.name}</span>
                      <span className="price q">Consulte valores na loja</span>
                    </div>
                    <a className="more" href={`/cardapio#${p.slug}`} style={{ all: "revert", fontSize: ".82rem", fontWeight: 700 }}>Ver no cardápio</a>
                  </div>
                </Reveal>
              );
            })}
          </div>
          <div style={{ marginTop: 40, textAlign: "center" }}>
            <GlassLink href="/cardapio" solid refract>Abrir cardápio completo</GlassLink>
          </div>
        </div>
      </section>

      {/* CENA 7 — The Filo Experience */}
      <section className="scene exp" id="experiencia" aria-labelledby="exp-h">
        <div className="wrap">
          <p className="eyebrow" style={{ color: "var(--gold)" }}>The Filo Experience</p>
          <h2 id="exp-h" style={{ fontSize: "clamp(2.4rem,5.6vw,4.8rem)", marginTop: 12 }}>
            <SplitText text="Momentos que fazem parte da nossa história" />
          </h2>
          <Gallery items={galleryItems(galleryIds)} />
          <p className="lede" style={{ marginTop: 18, fontSize: ".9rem" }}>
            A galeria oficial publica mais fotografias de forma dinâmica; a lista completa será incorporada após a conferência com a casa.
          </p>
          <div className="videos">
            {videos.map((v) => (
              <Reveal key={v.id} className="vid">
                <Photo src={v.src} alt={v.title} label={v.title} sizes="(max-width: 760px) 90vw, 33vw" />
                <h3>{v.title}</h3>
                <a href={store.instagram.url} target="_blank" rel="noopener noreferrer" style={{ fontSize: ".85rem" }}>
                  Ver no Instagram oficial
                </a>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* CENA 8 — Avaliações */}
      <section className="scene reviews" id="avaliacoes" aria-labelledby="rev-h">
        <div className="wrap" style={{ maxWidth: 760 }}>
          <p className="eyebrow">Avaliações</p>
          <h2 id="rev-h" style={{ fontSize: "clamp(2.2rem,5vw,4rem)", margin: "12px 0 18px" }}>O que dizem sobre a gente</h2>
          <p className="lede" style={{ marginInline: "auto" }}>
            Só exibimos avaliações verificáveis e autorizadas. Enquanto isso, você pode ler as opiniões reais no Google Maps e acompanhar a casa no Instagram.
          </p>
          <div style={{ display: "flex", gap: 12, justifyContent: "center", flexWrap: "wrap", marginTop: 28 }}>
            <GlassLink href={store.mapsLink}>Avaliações no Google Maps</GlassLink>
            <GlassLink href={store.instagram.url}>{store.instagram.handle}</GlassLink>
          </div>
        </div>
      </section>

      {/* CENA 9 — Visite-nos */}
      <section className="scene visit" id="visite-nos" aria-labelledby="vis-h">
        <div className="wrap grid">
          <div>
            <p className="eyebrow">Visite nossa loja</p>
            <h2 id="vis-h" style={{ fontSize: "clamp(2.4rem,5vw,4.2rem)", marginTop: 12 }}>Estamos em Águas Claras</h2>
            <dl>
              <div><dt>Endereço</dt><dd>{addressLine}</dd></div>
              <div><dt>Telefone</dt><dd><a href={`tel:${store.phone.tel}`}>{store.phone.display}</a></dd></div>
              <div>
                <dt>Horário de funcionamento</dt>
                <dd>{store.hours.map((h) => <div key={h.days}>{h.days}: {h.time}</div>)}</dd>
              </div>
              <div><dt>E-mail</dt><dd><a href={`mailto:${store.email}`}>{store.email}</a></dd></div>
            </dl>
            <p className="src" style={{ marginTop: 14 }}>Horários conforme o site oficial; confirme antes de ir.</p>
            <div className="links">
              <GlassLink href={store.whatsapp} solid>WhatsApp</GlassLink>
              <GlassLink href={store.mapsLink}>Abrir no Google Maps</GlassLink>
              <GlassLink href={store.instagram.url}>Instagram</GlassLink>
            </div>
          </div>
          <iframe title="Mapa: Gelateria Filo Di Latte em Águas Claras" src={store.mapsEmbed} loading="lazy" referrerPolicy="no-referrer-when-downgrade" />
        </div>
      </section>

      <LiquidDivider from="var(--crema)" to="var(--ink)" />

      {/* CENA 10 — Closing Experience */}
      <section className="scene closing" id="fim" aria-labelledby="end-h">
        <div className="wrap">
          <h2 id="end-h"><SplitText text="O sabor que abraça" /></h2>
          <div className="ring"><RotatingText text="Filo di Latte" size={240} /></div>
          <div style={{ marginTop: 22 }}><GlassLink href="/cardapio" solid>Ver cardápio</GlassLink></div>
          <footer className="footer">
            <div>
              <Brand logoSrc={logo2} />
              <p style={{ marginTop: 10 }}>{addressLine}</p>
            </div>
            <div>
              <p>© {new Date().getFullYear()} Filo di Latte. Todos os direitos reservados.</p>
              <p>Experiência digital por CTG — Correia Technology Group.</p>
            </div>
          </footer>
        </div>
      </section>
    </>
  );
}
