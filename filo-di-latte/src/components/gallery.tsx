"use client";
import { useRef, useState } from "react";
import { GlassButton } from "./glass";
import { MaskZoom } from "./motion";
import { Photo } from "./photo";

export type GalleryItem = { id: string; src: string | null; alt: string };

export function Gallery({ items }: { items: GalleryItem[] }) {
  const dlg = useRef<HTMLDialogElement>(null);
  const [i, setI] = useState(0);
  const open = (n: number) => {
    setI(n);
    dlg.current?.showModal();
  };
  const step = (d: number) => setI((v) => (v + d + items.length) % items.length);
  const cur = items[i];
  return (
    <>
      <div className="mosaic">
        {items.map((it, n) => (
          <MaskZoom key={it.id} delay={(n % 4) * 90}>
            <button type="button" onClick={() => open(n)}>
              <span className="sr">Ampliar: </span>
              <Photo src={it.src} alt={it.alt} sizes="(max-width: 760px) 50vw, (max-width: 1100px) 33vw, 25vw" />
            </button>
          </MaskZoom>
        ))}
      </div>
      <dialog
        ref={dlg}
        className="lightbox"
        aria-label="Fotografia ampliada"
        onClick={(e) => e.target === dlg.current && dlg.current?.close()}
        onKeyDown={(e) => {
          if (e.key === "ArrowRight") step(1);
          if (e.key === "ArrowLeft") step(-1);
        }}
      >
        {cur && (
          <>
            <Photo src={cur.src} alt={cur.alt} sizes="(max-width: 1000px) 92vw, 1000px" />
            <div className="bar">
              <span>{cur.alt}</span>
              <span style={{ display: "flex", gap: 8 }}>
                <GlassButton className="lg-icon" aria-label="Anterior" onClick={() => step(-1)}>←</GlassButton>
                <GlassButton className="lg-icon" aria-label="Próxima" onClick={() => step(1)}>→</GlassButton>
                <GlassButton className="lg-icon" aria-label="Fechar" onClick={() => dlg.current?.close()}>✕</GlassButton>
              </span>
            </div>
          </>
        )}
      </dialog>
    </>
  );
}
