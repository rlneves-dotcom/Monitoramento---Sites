import { describe, expect, it } from "vitest";
import {
  CONSULTATION_NOTE,
  ENTRY_PLANS,
  FAQ_ITEMS,
  NOINDEX_HEADER_VALUE,
  PUBLIC_PATHS,
  isPublicPath,
} from "@/lib/public-site";
import robots from "@/app/robots";
import sitemap from "@/app/sitemap";

describe("SPRINT-008 presença pública", () => {
  it("expõe exatamente as quatro rotas públicas aprovadas", () => {
    expect([...PUBLIC_PATHS]).toEqual([
      "/",
      "/disponibilidade-integridade",
      "/planos",
      "/faq",
    ]);
  });

  it("não trata rotas privadas como públicas", () => {
    for (const path of [
      "/login",
      "/cadastro",
      "/organizacao",
      "/org/abc/sites",
      "/org/abc/avisos",
      "/org/abc/plano",
      "/api/health",
    ]) {
      expect(isPublicPath(path)).toBe(false);
    }
  });

  it("sitemap lista só as rotas públicas", () => {
    const entries = sitemap();
    const urls = entries.map((e) => {
      const u = e.url;
      if (u.startsWith("http")) {
        try {
          return new URL(u).pathname || "/";
        } catch {
          return u;
        }
      }
      return u === "" ? "/" : u;
    });
    expect(urls.sort()).toEqual([...PUBLIC_PATHS].sort());
    expect(urls).not.toContain("/login");
    expect(urls.some((u) => u.includes("/org/"))).toBe(false);
  });

  it("robots.txt bloqueia de forma ampla no ambiente local", () => {
    const doc = robots();
    const rules = Array.isArray(doc.rules) ? doc.rules : [doc.rules];
    expect(rules.length).toBeGreaterThan(0);
    for (const rule of rules) {
      expect(rule.disallow).toBe("/");
    }
  });

  it("mantém cabeçalho noindex documentado", () => {
    expect(NOINDEX_HEADER_VALUE).toBe("noindex, nofollow");
  });

  it("FAQ tem no mínimo 6 perguntas aprovadas", () => {
    expect(FAQ_ITEMS.length).toBeGreaterThanOrEqual(6);
    expect(FAQ_ITEMS[0]?.question).toContain("Monitoramento - Sites");
  });

  it("planos de entrada ≤ 4 com indicação sob consulta", () => {
    expect(ENTRY_PLANS.length).toBeGreaterThanOrEqual(3);
    expect(ENTRY_PLANS.length).toBeLessThanOrEqual(4);
    expect(CONSULTATION_NOTE.toLowerCase()).toContain("sob consulta");
  });
});
