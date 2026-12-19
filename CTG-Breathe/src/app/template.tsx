import type { ReactNode } from "react";

/** Transição suave entre rotas (desativada automaticamente com movimento reduzido). */
export default function Template({ children }: { children: ReactNode }) {
  return <div className="page-enter flex min-h-dvh flex-col">{children}</div>;
}
