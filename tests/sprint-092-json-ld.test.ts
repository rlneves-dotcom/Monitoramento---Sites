import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";
import robots from "@/app/robots";
import {
  jsonLdForPublicPath,
  parsePlanPriceBrl,
  serializeJsonLd,
} from "@/lib/public-json-ld";
import {
  FAQ_ITEMS,
  NOINDEX_HEADER_VALUE,
  PRODUCT_NAME,
  PUBLIC_PATHS,
} from "@/lib/public-site";

describe("SPRINT-092 JSON-LD público", () => {
  it("gera JSON parseável para cada PUBLIC_PATHS", () => {
    for (const path of PUBLIC_PATHS) {
      const raw = serializeJsonLd(jsonLdForPublicPath(path));
      expect(() => JSON.parse(raw)).not.toThrow();
      const parsed = JSON.parse(raw) as unknown;
      expect(parsed).toBeTruthy();
    }
  });

  it("home inclui WebSite e SoftwareApplication sem offers", () => {
    const graph = jsonLdForPublicPath("/") as Record<string, unknown>[];
    expect(Array.isArray(graph)).toBe(true);
    const types = graph.map((n) => n["@type"]);
    expect(types).toContain("WebSite");
    expect(types).toContain("SoftwareApplication");
    expect(graph.some((n) => "offers" in n)).toBe(false);
    expect(graph[0]?.name).toBe(PRODUCT_NAME);
  });

  it("FAQPage espelha FAQ_ITEMS", () => {
    const page = jsonLdForPublicPath("/faq") as {
      "@type": string;
      mainEntity: { name: string }[];
    };
    expect(page["@type"]).toBe("FAQPage");
    expect(page.mainEntity).toHaveLength(FAQ_ITEMS.length);
    expect(page.mainEntity[0]?.name).toBe(FAQ_ITEMS[0]?.question);
  });

  it("parsePlanPriceBrl extrai BRL de priceLabel", () => {
    expect(parsePlanPriceBrl("R$ 9,90/mês")).toBe("9.90");
    expect(parsePlanPriceBrl("R$ 0,00/mês")).toBe("0.00");
  });

  it("preserva anti-indexação (robots Disallow + noindex doc)", () => {
    const doc = robots();
    const rules = Array.isArray(doc.rules) ? doc.rules : [doc.rules];
    for (const rule of rules) {
      expect(rule.disallow).toBe("/");
    }
    expect(NOINDEX_HEADER_VALUE).toBe("noindex, nofollow");
    const nextCfg = readFileSync(
      resolve(process.cwd(), "next.config.ts"),
      "utf8",
    );
    expect(nextCfg).toMatch(/X-Robots-Tag/);
    expect(nextCfg).toMatch(/noindex, nofollow/);
  });
});
