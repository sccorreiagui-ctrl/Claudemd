"use client";

import { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import { useTheme } from "@/components/layout/ThemeProvider";
import { emotions, getEmotion } from "@/data/emotions";
import { getProtocol } from "@/data/protocols";
import { sessionsByCategory } from "@/data/sessions";
import { ExerciseItem } from "./ExerciseItem";
import { FeelingCard } from "./FeelingCard";

interface Props {
  /** Categoria vinda do endereço (/explorar/<id>/). Em "/" nada é selecionado: a escolha é sempre da pessoa. */
  initialCategory?: string;
}

/**
 * Início + catálogo na MESMA página: "Como você está se sentindo?" → quatro exercícios logo abaixo,
 * cada um com 30 segundos / 1 minuto que já iniciam a sessão (duas interações até respirar).
 */
/** "/explorar/<id>/" → id (a escolha feita antes de abrir um exercício volta junto com o botão "Voltar"). */
const categoryFromPath = (pathname: string | null): string | undefined => pathname?.match(/^\/explorar\/([^/]+)\/?$/)?.[1];

export function HomeCatalog({ initialCategory }: Props) {
  const { reducedMotion } = useTheme();
  const list = [...emotions].sort((a, b) => a.order - b.order);
  const pathname = usePathname();
  const startCategory = initialCategory ?? categoryFromPath(pathname);
  const [selectedId, setSelectedId] = useState<string | null>(startCategory && getEmotion(startCategory) ? startCategory : null);
  const selected = selectedId ? getEmotion(selectedId) : undefined;
  const sectionRef = useRef<HTMLElement>(null);
  const headingRef = useRef<HTMLHeadingElement>(null);
  // Só rola/foca quando há uma escolha nova (da pessoa ou vinda do endereço), nunca por re-renderização.
  const reveal = useRef<boolean>(Boolean(startCategory));

  useEffect(() => {
    if (!selectedId || !reveal.current) return;
    reveal.current = false;
    sectionRef.current?.scrollIntoView({ behavior: reducedMotion ? "auto" : "smooth", block: "start" });
    headingRef.current?.focus({ preventScroll: true });
  }, [selectedId, reducedMotion]);

  const select = (id: string) => {
    reveal.current = true;
    setSelectedId(id);
    // Mantém o endereço coerente (recarregar ou voltar do exercício reabre a mesma categoria escolhida).
    window.history.replaceState(null, "", `/explorar/${id}/`);
  };

  return (
    <div className="mx-auto flex w-full max-w-[56rem] flex-col gap-6">
      <section aria-labelledby="como-titulo" className="flex flex-col gap-4">
        <h1 id="como-titulo" className="type-page">
          Como você está se sentindo?
        </h1>
        <ul className="feel-grid">
          {list.map((e) => (
            <li key={e.id} className="flex">
              <FeelingCard emotion={e} selected={e.id === selectedId} onSelect={() => select(e.id)} />
            </li>
          ))}
        </ul>
      </section>

      <section
        ref={sectionRef}
        id="exercicios"
        aria-labelledby="exercicios-titulo"
        className="flex scroll-mt-4 flex-col gap-4"
        hidden={!selected}
        data-testid="exercise-section"
      >
        {selected ? (
          <>
            <div className="flex flex-col gap-1">
              <h2 id="exercicios-titulo" ref={headingRef} tabIndex={-1} className="type-page outline-none" data-testid="category-title">
                {selected.name}
              </h2>
              <p className="type-secondary max-w-prose">{selected.guidance}</p>
            </div>
            {selected.note ? (
              <div className="inset max-w-prose" data-testid="category-note">
                <p className="type-body">{selected.note}</p>
              </div>
            ) : null}
            <ul className="exercise-grid">
              {sessionsByCategory(selected.id).map((s) => {
                const protocol = getProtocol(s.protocolId);
                return protocol ? <ExerciseItem key={s.id} session={s} protocol={protocol} /> : null;
              })}
            </ul>
          </>
        ) : null}
      </section>
    </div>
  );
}
