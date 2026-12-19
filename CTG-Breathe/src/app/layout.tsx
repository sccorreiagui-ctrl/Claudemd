import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import "@fontsource-variable/inter";
import "@/styles/globals.css";
import { Providers } from "@/components/layout/Providers";
import { themeScript } from "@/utils/themeScript";

export const metadata: Metadata = {
  title: { default: "CTG Breathe — respiração guiada", template: "%s · CTG Breathe" },
  description:
    "Exercícios guiados de respiração para o seu bem-estar, organizados pela forma como você se sente. Sem conta, sem anúncios e sem coleta de dados.",
  manifest: "/manifest.json",
  icons: { icon: "/icons/icon.svg" },
  referrer: "no-referrer",
  applicationName: "CTG Breathe",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  // Barra do navegador acompanha a paleta Serenity (valores iguais aos tokens de fundo; ver tests/unit/contrast.test.ts)
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#F5F8F6" },
    { media: "(prefers-color-scheme: dark)", color: "#101F23" },
  ],
  colorScheme: "dark light",
  // Necessário para que as áreas seguras (env(safe-area-inset-*)) valham em iPhones com notch/barra inferior.
  viewportFit: "cover",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="pt-BR" data-theme="dark" data-motion="full" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body>
        <a
          href="#conteudo"
          className="sr-only focus:not-sr-only focus:fixed focus:left-3 focus:top-3 focus:z-50 focus:rounded-md focus:bg-surface focus:px-4 focus:py-3 focus:text-text"
        >
          Ir para o conteúdo
        </a>
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
