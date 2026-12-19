import Link from "next/link";

export function AppFooter() {
  return (
    <footer className="container-app mt-auto pt-10 pb-[max(var(--space-5),env(safe-area-inset-bottom))]">
      <div className="flex flex-col gap-2 border-t border-border pt-5 sm:flex-row sm:items-center sm:justify-between">
        <p className="type-secondary">Correia Technology Group</p>
        <p className="type-meta max-w-prose sm:text-right">
          Prática de bem-estar. Não é tratamento nem substitui acompanhamento profissional.{" "}
          <Link href="/sobre/" prefetch={false} className="link-underline text-text">
            Sobre e segurança
          </Link>
        </p>
      </div>
    </footer>
  );
}
