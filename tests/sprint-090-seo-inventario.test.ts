import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";
import { PUBLIC_PATHS } from "@/lib/public-site";

const inventory = readFileSync(
  resolve(process.cwd(), "docs/200-inventario-seo-tecnico-local.md"),
  "utf8",
);

describe("SPRINT-090 inventário SEO técnico", () => {
  it("lista as quatro rotas públicas", () => {
    for (const path of PUBLIC_PATHS) {
      expect(inventory).toContain(path === "/" ? "`/`" : `\`${path}\``);
    }
  });

  it("registra robots Disallow e X-Robots-Tag", () => {
    expect(inventory).toMatch(/Disallow/);
    expect(inventory).toMatch(/X-Robots-Tag/);
    expect(inventory).toMatch(/noindex/);
  });

  it("lista lacunas e R6", () => {
    expect(inventory).toMatch(/## 6\. Lacunas frente a `docs\/05`/);
    expect(inventory).toMatch(/R6/);
    expect(inventory).toMatch(/JSON-LD/);
  });
});
