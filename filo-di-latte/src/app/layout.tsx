import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import { LiquidGlassDefs } from "@/components/glass";
import { SmoothScroll } from "@/components/motion";
import { SiteNav } from "@/components/site-nav";
import { assetSrc } from "@/lib/assets";
import "./globals.css";

export const metadata: Metadata = {
  title: { default: "Filo di Latte — Gelateria e cafeteria artesanal em Águas Claras", template: "%s · Filo di Latte" },
  description:
    "Gelatos artesanais, cafés e croissants em Águas Claras, Brasília. Veja o cardápio, a galeria e como chegar.",
  robots: { index: false, follow: false }, // versão demonstrativa: indexação só após autorização comercial
  openGraph: { title: "Filo di Latte", description: "Sabores que encantam, em Águas Claras.", locale: "pt_BR", type: "website" },
};

export const viewport: Viewport = { themeColor: "#541D12", width: "device-width", initialScale: 1 };

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="pt-BR">
      <body>
        <noscript>
          <style>{".reveal,.mask,.zoom img{opacity:1!important;transform:none!important;clip-path:none!important}.split .w>span{transform:none!important}"}</style>
        </noscript>
        <a className="skip" href="#conteudo">Pular para o conteúdo</a>
        <LiquidGlassDefs />
        <SmoothScroll />
        <SiteNav logoSrc={assetSrc("brand-logo")} />
        <main id="conteudo">{children}</main>
      </body>
    </html>
  );
}
