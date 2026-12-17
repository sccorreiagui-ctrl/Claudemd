"use client";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import type { Product } from "@/data/catalog";
import { haystack, matches, type Sort, sortProducts } from "@/lib/search";
import { GlassBar, GlassButton } from "./glass";
import { InView } from "./motion";
import { Photo } from "./photo";

export type MenuProduct = Product & {
  groupName: string;
  groupOrder: number;
  photos: { src: string | null; alt: string }[];
};
export type MenuGroup = {
  id: string;
  name: string;
  count: number;
  evidence: "site" | "briefing";
  /** Foto oficial do grupo (ou null → bloco de cor, sem foto substituta). */
  photo: { src: string | null; alt: string; focus?: string };
};

const FAV_KEY = "fdl:favoritos";

export function MenuExplorer({ products, groups }: { products: MenuProduct[]; groups: MenuGroup[] }) {
  const [q, setQ] = useState("");
  const [group, setGroup] = useState<string | null>(null);
  const [sort, setSort] = useState<Sort>("destaque");
  const [onlyFav, setOnlyFav] = useState(false);
  const [favs, setFavs] = useState<string[]>([]);
  const [sel, setSel] = useState<MenuProduct | null>(null);
  const [toast, setToast] = useState("");
  const dlg = useRef<HTMLDialogElement>(null);
  const tools = useRef<HTMLDivElement>(null);

  useEffect(() => {
    try {
      setFavs(JSON.parse(localStorage.getItem(FAV_KEY) ?? "[]"));
    } catch {
      setFavs([]);
    }
    // acesso direto por QR Code / link compartilhado (também ao mudar só o hash)
    const fromHash = () => {
      const slug = window.location.hash.slice(1);
      const hit = products.find((p) => p.slug === slug);
      if (hit) {
        setSel(hit);
        if (!dlg.current?.open) dlg.current?.showModal();
      }
      return Boolean(hit);
    };
    if (!fromHash() && new URLSearchParams(window.location.search).get("origem") === "qr") {
      tools.current?.scrollIntoView({ block: "start" });
    }
    const g = new URLSearchParams(window.location.search).get("grupo");
    if (g && groups.some((x) => x.id === g)) setGroup(g);
    window.addEventListener("hashchange", fromHash);
    return () => window.removeEventListener("hashchange", fromHash);
  }, [products, groups]);

  const toggleFav = useCallback((id: string) => {
    setFavs((cur) => {
      const next = cur.includes(id) ? cur.filter((x) => x !== id) : [...cur, id];
      try {
        localStorage.setItem(FAV_KEY, JSON.stringify(next));
      } catch {}
      return next;
    });
  }, []);

  const share = useCallback(async (p: MenuProduct) => {
    const url = `${window.location.origin}/cardapio#${p.slug}`;
    try {
      if (navigator.share) {
        await navigator.share({ title: p.name, text: `${p.name} — Filo di Latte`, url });
      } else {
        await navigator.clipboard.writeText(url);
        setToast("Link copiado");
        setTimeout(() => setToast(""), 2200);
      }
    } catch {}
  }, []);

  const groupOrder = useMemo(() => new Map(products.map((p) => [p.groupId, p.groupOrder])), [products]);

  const list = useMemo(() => {
    const filtered = products.filter(
      (p) =>
        (!group || p.groupId === group) &&
        (!onlyFav || favs.includes(p.id)) &&
        (!q || matches(q, haystack(p, p.groupName))),
    );
    return sortProducts(filtered, sort, (id) => groupOrder.get(id) ?? 99);
  }, [products, q, group, sort, onlyFav, favs, groupOrder]);

  const listTop = useRef<HTMLParagraphElement>(null);
  const pickGroup = (id: string | null) => {
    setGroup(id);
    // leva o olhar à lista sem travar a rolagem; respeita movimento reduzido
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    requestAnimationFrame(() => listTop.current?.scrollIntoView({ block: "start", behavior: reduce ? "auto" : "smooth" }));
  };
  const activeGroup = groups.find((g) => g.id === group) ?? null;

  const open = (p: MenuProduct) => {
    setSel(p);
    dlg.current?.showModal();
  };

  return (
    <>
      <div ref={tools} className="mbar" id="ferramentas">
        <GlassBar className="lg-refract" role="search" aria-label="Pesquisar e filtrar o cardápio">
          <input
            className="search"
            type="search"
            inputMode="search"
            placeholder="Buscar: pistache, croissant, café…"
            aria-label="Buscar no cardápio"
            value={q}
            onChange={(e) => setQ(e.target.value)}
          />
          <select aria-label="Ordenar" value={sort} onChange={(e) => setSort(e.target.value as Sort)}>
            <option value="destaque">Destaques primeiro</option>
            <option value="nome">Nome (A–Z)</option>
            <option value="grupo">Por grupo</option>
          </select>
          <GlassButton aria-pressed={onlyFav} onClick={() => setOnlyFav((v) => !v)}>
            ♥ Favoritos{favs.length ? ` (${favs.length})` : ""}
          </GlassButton>
        </GlassBar>
      </div>

      {/* Vitrine de categorias: cartões de foto (sem vidro) que filtram a lista; nada fica fixo na tela. */}
      <fieldset className="vitrine">
        <legend className="sr">Categorias do cardápio</legend>
        <div className="vitrine-track">
          <div className="gtile all" data-on={group === null}>
            <span className="gname">Todo o cardápio</span>
            <span className="gcount">{products.length} itens</span>
            <button type="button" className="ghit" aria-pressed={group === null} onClick={() => pickGroup(null)}>
              <span className="sr">Mostrar todo o cardápio</span>
            </button>
          </div>
          {groups.map((g) => (
            <div key={g.id} className="gtile" data-on={group === g.id} data-empty={g.count === 0} data-photo={Boolean(g.photo.src)}>
              {g.photo.src ? (
                <Photo src={g.photo.src} alt="" focus={g.photo.focus} sizes="(max-width: 760px) 160px, 220px" />
              ) : null}
              <span className="gname">{g.name}</span>
              <span className="gcount">{g.count === 0 ? "consulte a loja" : `${g.count} ${g.count === 1 ? "item" : "itens"}`}</span>
              <button
                type="button"
                className="ghit"
                aria-pressed={group === g.id}
                disabled={g.count === 0}
                title={g.count === 0 ? "Itens deste grupo ainda não confirmados — consulte a loja" : undefined}
                onClick={() => pickGroup(group === g.id ? null : g.id)}
              >
                <span className="sr">
                  {g.name}
                  {g.count === 0 ? " — itens ainda não confirmados, consulte a loja" : ""}
                </span>
              </button>
            </div>
          ))}
        </div>
      </fieldset>

      <p ref={listTop} className="status" role="status" aria-live="polite">
        {activeGroup ? `${activeGroup.name}: ` : ""}
        {list.length} {list.length === 1 ? "item" : "itens"} · valores ainda não confirmados — consulte a loja.
        {group ? (
          <>
            {" "}
            <button type="button" className="linkbtn" onClick={() => setGroup(null)}>
              Limpar categoria
            </button>
          </>
        ) : null}
      </p>

      {list.length === 0 ? (
        <p className="empty">Nada encontrado para esses filtros. Tente outra palavra (a busca ignora acentos).</p>
      ) : (
        <div className="pgrid">
          {list.map((p, i) => (
            <InView key={p.id} className={i < 2 ? "pcard" : "reveal pcard"} delay={(i % 6) * 60} id={p.slug}>
              <div className="acts">
                <GlassButton
                  className="lg-icon"
                  aria-pressed={favs.includes(p.id)}
                  aria-label={`Favoritar ${p.name}`}
                  onClick={() => toggleFav(p.id)}
                >
                  {favs.includes(p.id) ? "♥" : "♡"}
                </GlassButton>
                <GlassButton className="lg-icon" aria-label={`Compartilhar ${p.name}`} onClick={() => share(p)}>
                  ↗
                </GlassButton>
              </div>
              <Photo src={p.photos[0]?.src ?? null} alt={p.photos[0]?.alt ?? p.name} label={p.name} priority={i === 0} sizes="(max-width: 600px) 90vw, (max-width: 1100px) 45vw, 360px" />
              <div className="body">
                <h2>{p.name}</h2>
                <p style={{ fontSize: ".86rem", opacity: 0.8 }}>{p.description}</p>
                <div className="meta">
                  <span>{p.groupName}</span>
                  <span className="price q">Consulte valores na loja</span>
                </div>
                <button type="button" className="more" onClick={() => open(p)}>
                  Ver detalhes
                </button>
              </div>
            </InView>
          ))}
        </div>
      )}

      {/* biome-ignore lint/a11y/useKeyWithClickEvents: clique no fundo é atalho; Esc fecha pelo teclado (dialog nativo) */}
      <dialog
        ref={dlg}
        className="drawer"
        aria-label={sel ? `Detalhes: ${sel.name}` : "Detalhes"}
        onClick={(e) => e.target === dlg.current && dlg.current?.close()}
      >
        {sel && (
          <>
            <Photo src={sel.photos[0]?.src ?? null} alt={sel.photos[0]?.alt ?? sel.name} label={sel.name} sizes="(max-width: 760px) 100vw, 480px" />
            <div className="body">
              <p className="eyebrow">{sel.groupName}</p>
              <h2>{sel.name}</h2>
              <p>{sel.description}</p>
              <div className="kv">
                <span>
                  <b>Componentes citados pela casa:</b>{" "}
                  {sel.statedComponents.length ? sel.statedComponents.join(", ") : "não informado"}
                </span>
                <span><b>Preço:</b> consulte valores na loja</span>
                <span><b>Porções/tamanhos:</b> não confirmado</span>
                <span><b>Alergênicos:</b> não confirmado — consulte a loja antes de pedir</span>
                <span>
                  <b>Disponibilidade:</b>{" "}
                  {sel.availability === "confirmed" ? "confirmada" : "não confirmada — pergunte na loja"}
                </span>
              </div>
              <p className="src">
                Fonte: {sel.source} · verificado em {sel.verifiedAt}
              </p>
              <div className="row">
                <GlassButton solid onClick={() => dlg.current?.close()}>Fechar</GlassButton>
                <GlassButton onClick={() => share(sel)}>Compartilhar</GlassButton>
                <GlassButton aria-pressed={favs.includes(sel.id)} onClick={() => toggleFav(sel.id)}>
                  {favs.includes(sel.id) ? "♥ Favorito" : "♡ Favoritar"}
                </GlassButton>
              </div>
            </div>
          </>
        )}
      </dialog>
      {toast && (
        <p
          role="status"
          className="lg"
          style={{ position: "fixed", bottom: 24, left: "50%", transform: "translateX(-50%)", zIndex: 80 }}
        >
          {toast}
        </p>
      )}
    </>
  );
}
