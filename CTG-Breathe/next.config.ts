import type { NextConfig } from "next";

/**
 * CTG Breathe roda integralmente no navegador: exportação estática, sem servidor,
 * sem backend e sem funções em runtime. Todas as rotas dinâmicas conhecidas são
 * geradas antecipadamente por generateStaticParams.
 */
const nextConfig: NextConfig = {
  output: "export",
  trailingSlash: true,
  images: { unoptimized: true },
  reactStrictMode: true,
  poweredByHeader: false,
};

export default nextConfig;
