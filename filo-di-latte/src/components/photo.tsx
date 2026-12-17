import Image from "next/image";
import { store } from "@/data/store";

/** Fotografia real (src resolvido no servidor) ou espaço claramente identificado — nunca uma imagem substituta falsa. */
export function Photo({
  src,
  alt,
  label,
  className = "",
  priority = false,
  sizes = "(max-width: 760px) 90vw, 400px",
  focus,
}: {
  src: string | null;
  alt: string;
  label?: string;
  className?: string;
  priority?: boolean;
  /** Largura renderizada por breakpoint; define o srcset (evita baixar 1920px para um cartão de 340px). */
  sizes?: string;
  /** object-position do recorte (ex.: "50% 12%") para manter o assunto da foto visível. */
  focus?: string;
}) {
  return (
    <div className={`photo ${className}`}>
      {src ? (
        // Arquivos locais passam pelo otimizador do Next (AVIF/WebP + srcset). URLs remotas (modo demo) ficam sem otimização.
        <Image
          src={src}
          alt={alt}
          fill
          sizes={sizes}
          priority={priority}
          fetchPriority={priority ? "high" : "auto"}
          quality={72}
          unoptimized={/^https?:/.test(src)}
          style={focus ? { objectPosition: focus } : undefined}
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
export function Brand({
  logoSrc,
  className = "",
  priority = false,
}: { logoSrc: string | null; className?: string; priority?: boolean }) {
  if (logoSrc) {
    // Logotipo 593×157 exibido a ~38px de altura: o otimizador entrega ~2× o tamanho real em vez do PNG de ~50 KB.
    return (
      <Image
        className={className}
        src={logoSrc}
        alt={`Logotipo da ${store.name}`}
        width={143}
        height={38}
        priority={priority}
        quality={72}
        unoptimized={/^https?:/.test(logoSrc)}
        style={{ height: 38, width: "auto" }}
      />
    );
  }
  return (
    <span className={`wordmark ${className}`} title="Logotipo oficial pendente (docs/ASSETS_PENDING.md)">
      Filo di Latte
    </span>
  );
}
