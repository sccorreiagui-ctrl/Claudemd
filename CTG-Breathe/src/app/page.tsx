import { AppFooter } from "@/components/layout/AppFooter";
import { AppHeader } from "@/components/layout/AppHeader";
import { EmotionCard } from "@/components/emotions/EmotionCard";
import { emotions } from "@/data/emotions";
import { sessionsByCategory } from "@/data/sessions";

export default function HomePage() {
  const list = [...emotions].sort((a, b) => a.order - b.order);
  return (
    <>
      <AppHeader />
      <main id="conteudo" className="container-app flex flex-col gap-8 pb-6 pt-4">
        <section className="flex max-w-2xl flex-col gap-3">
          <h1 className="type-hero">Respire. Um passo de cada vez.</h1>
          <p className="type-body text-muted">
            Como você está se sentindo agora? Escolha uma opção e comece um exercício guiado de respiração, sem cadastro e sem
            coleta de dados.
          </p>
        </section>

        <section aria-labelledby="emocoes-titulo" className="flex flex-col gap-4">
          <h2 id="emocoes-titulo" className="type-component">
            Escolha como você se sente
          </h2>
          <ul className="grid grid-cols-1 gap-4 min-[560px]:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {list.map((e) => (
              <li key={e.id} className="flex">
                <EmotionCard emotion={e} sessionCount={sessionsByCategory(e.id).length} />
              </li>
            ))}
          </ul>
        </section>

        <p className="type-secondary max-w-2xl">
          O CTG Breathe é uma prática de bem-estar. Não é tratamento, não faz diagnóstico e não substitui acompanhamento profissional.
        </p>
      </main>
      <AppFooter />
    </>
  );
}
