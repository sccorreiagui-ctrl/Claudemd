import { store } from "@/data/store";

/** Fotografia real (src resolvido no servidor) ou espaço claramente identificado — nunca uma imagem substituta falsa. */
export function Photo({
  src,
  alt,
  label,
  className = "",
  priority = false,
}: {
  src: string | null;
  alt: string;
  label?: string;
  className?: string;
  priority?: boolean;
}) {
  return (
    <div className={`photo ${className}`}>
      {src ? (
        // biome-ignore lint/performance/noImgElement: fonte externa/local pré-otimizada; ver docs/ASSETS_PENDING.md
        <img
          src={src}
          alt={alt}
          loading={priority ? "eager" : "lazy"}
          fetchPriority={priority ? "high" : "auto"}
          decoding="async"
        />
      ) : (
        <div className="slot" role="img" aria-label={`${alt} (fotografia oficial pendente)`}>
          <b>Fotografia oficial</b>
          <span>{label ?? alt}</span>
        </div>
      )}
    </div>
  );
}

/** Logotipo oficial quando disponível; caso contrário, assinatura tipográfica neutra e provisória (não é o logotipo). */
export function Brand({ logoSrc, className = "" }: { logoSrc: string | null; className?: string }) {
  if (logoSrc) {
    // biome-ignore lint/performance/noImgElement: logotipo oficial
    return <img className={className} src={logoSrc} alt={`Logotipo da ${store.name}`} height={38} />;
  }
  return (
    <span className={`wordmark ${className}`} title="Logotipo oficial pendente (docs/ASSETS_PENDING.md)">
      Filo di Latte
    </span>
  );
}
