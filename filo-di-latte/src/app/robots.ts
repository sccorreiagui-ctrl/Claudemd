import type { MetadataRoute } from "next";

// Versão demonstrativa: bloqueada para indexação até autorização comercial (ver docs/ASSETS_PENDING.md).
export default function robots(): MetadataRoute.Robots {
  return { rules: { userAgent: "*", disallow: "/" } };
}
