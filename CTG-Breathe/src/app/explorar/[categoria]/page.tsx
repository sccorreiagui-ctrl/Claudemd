import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { AppFooter } from "@/components/layout/AppFooter";
import { AppHeader } from "@/components/layout/AppHeader";
import { ExerciseCard } from "@/components/exercises/ExerciseCard";
import { emotionIcons } from "@/components/emotions/icons";
import { emotions, getEmotion } from "@/data/emotions";
import { getProtocol } from "@/data/protocols";
import { sessionsByCategory } from "@/data/sessions";
import type { CSSProperties } from "react";

export const dynamicParams = false;

export function generateStaticParams() {
  return emotions.map((e) => ({ categoria: e.id }));
}

type Params = { params: Promise<{ categoria: string }> };

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { categoria } = await params;
  const e = getEmotion(categoria);
  return e ? { title: e.name, description: e.guidance } : {};
}

export default async function CategoryPage({ params }: Params) {
  const { categoria } = await params;
  const emotion = getEmotion(categoria);
  if (!emotion) notFound();
  const Icon = emotionIcons[emotion.icon];
  const list = sessionsByCategory(emotion.id);

  return (
    <>
      <AppHeader back={{ href: "/", label: "Voltar ao início" }} />
      <main id="conteudo" className="container-app flex flex-col gap-6 pb-6 pt-4" style={{ "--accent": emotion.color } as CSSProperties}>
        <header className="flex items-start gap-4">
          <span className="accent-badge" aria-hidden="true">
            <Icon size={24} />
          </span>
          <div className="flex flex-col gap-2">
            <h1 className="type-page">{emotion.name}</h1>
            <p className="type-body text-muted">{emotion.guidance}</p>
          </div>
        </header>

        {emotion.note ? (
          <div className="inset max-w-3xl" data-testid="category-note">
            <p className="type-body">{emotion.note}</p>
          </div>
        ) : null}

        <section aria-labelledby="exercicios-titulo" className="flex flex-col gap-4">
          <h2 id="exercicios-titulo" className="type-component">
            Exercícios
          </h2>
          <ul className="grid grid-cols-1 gap-4 min-[620px]:grid-cols-2 xl:grid-cols-4">
            {list.map((s) => {
              const protocol = getProtocol(s.protocolId);
              return protocol ? (
                <li key={s.id} className="flex">
                  <ExerciseCard session={s} protocol={protocol} category={emotion} />
                </li>
              ) : null;
            })}
          </ul>
        </section>
      </main>
      <AppFooter />
    </>
  );
}
