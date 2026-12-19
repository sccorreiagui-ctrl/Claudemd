import { AppFooter } from "@/components/layout/AppFooter";
import { AppHeader } from "@/components/layout/AppHeader";
import { HomeCatalog } from "@/components/home/HomeCatalog";

export default function HomePage() {
  return (
    <>
      <AppHeader />
      <main id="conteudo" className="container-app pb-6 pt-3">
        <HomeCatalog />
      </main>
      <AppFooter />
    </>
  );
}
