import type { MetadataRoute } from "next";

/**
 * Ambiente local/dev: bloqueio amplo.
 * Com Disallow amplo, robôs não leem meta/noindex das páginas —
 * validar X-Robots-Tag nas respostas HTTP (A3).
 */
export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      disallow: "/",
    },
  };
}
