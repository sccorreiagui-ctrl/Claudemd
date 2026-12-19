import Link from "next/link";
import { AppFooter } from "@/components/layout/AppFooter";
import { AppHeader } from "@/components/layout/AppHeader";

export default function NotFound() {
  return (
    <>
      <AppHeader />
      <main id="conteudo" className="container-narrow flex flex-1 flex-col items-start gap-4 py-10">
        <h1 className="type-page">Página não encontrada</h1>
        <p className="type-body text-muted">Este endereço não corresponde a nenhuma categoria ou exercício.</p>
        <Link href="/" prefetch={false} className="btn btn-primary">
          Voltar ao início
        </Link>
      </main>
      <AppFooter />
    </>
  );
}
