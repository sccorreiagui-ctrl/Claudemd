import Link from "next/link";

export function AppFooter() {
  return (
    <footer className="container-app mt-auto pt-8 pb-[max(var(--space-5),env(safe-area-inset-bottom))]">
      <div className="mx-auto flex w-full max-w-[56rem] flex-col gap-1 border-t border-border pt-4">
        <p className="type-meta">Correia Technology Group</p>
        <p className="type-meta max-w-prose">
          Prática de bem-estar. Não é tratamento nem substitui acompanhamento profissional.
        </p>
        <Link href="/sobre/" prefetch={false} className="link-underline type-meta inline-flex min-h-[44px] items-center self-start text-text">
          Sobre e segurança
        </Link>
      </div>
    </footer>
  );
}
