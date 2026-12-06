import type { MetadataRoute } from "next";
import { PUBLIC_PATHS } from "@/lib/public-site";

/**
 * Sitemap local: apenas as quatro rotas públicas.
 * Sem /org/*, /login, /cadastro, /organizacao ou APIs.
 * Sem domínio definitivo — URLs relativas ao host local via base placeholder.
 */
export default function sitemap(): MetadataRoute.Sitemap {
  // Host local explícito — sem domínio de produção inventado (A3).
  const base = (
    process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000"
  ).replace(/\/$/, "");

  return PUBLIC_PATHS.map((path) => ({
    url: path === "/" ? `${base}/` : `${base}${path}`,
    changeFrequency: "weekly" as const,
    priority: path === "/" ? 1 : 0.7,
  }));
}
