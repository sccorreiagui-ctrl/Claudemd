import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { AppFooter } from "@/components/layout/AppFooter";
import { AppHeader } from "@/components/layout/AppHeader";
import { HomeCatalog } from "@/components/home/HomeCatalog";
import { emotions, getEmotion } from "@/data/emotions";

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

  // Mesma página do início, já com a categoria aberta (endereço direto / retorno de um exercício).
  return (
    <>
      <AppHeader />
      <main id="conteudo" className="container-app pb-6 pt-3">
        <HomeCatalog initialCategory={emotion.id} />
      </main>
      <AppFooter />
    </>
  );
}
