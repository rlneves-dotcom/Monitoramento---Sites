import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";
import { PUBLIC_PATHS } from "@/lib/public-site";

const map = readFileSync(
  resolve(process.cwd(), "docs/203-mapeamento-json-ld-publico.md"),
  "utf8",
);

describe("SPRINT-091 mapeamento JSON-LD", () => {
  it("cobre todas as PUBLIC_PATHS", () => {
    for (const path of PUBLIC_PATHS) {
      expect(map).toContain(`\`${path === "/" ? "/" : path}\``);
    }
  });

  it("propõe FAQPage e Offer/ItemList factuais", () => {
    expect(map).toMatch(/FAQPage/);
    expect(map).toMatch(/ItemList/);
    expect(map).toMatch(/ENTRY_PLANS|FAQ_ITEMS/);
  });

  it("condiciona implementação a GO e preserva noindex", () => {
    expect(map).toMatch(/condicionada a GO/i);
    expect(map).toMatch(/noindex/);
    expect(map).toMatch(/Disallow/);
  });
});
