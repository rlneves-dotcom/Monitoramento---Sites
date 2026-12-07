import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

function readDoc(name: string): string {
  return readFileSync(resolve(process.cwd(), "docs", name), "utf8");
}

describe("SPRINT-089 rascunhos de políticas", () => {
  it("privacidade cobre dados e consentimento", () => {
    const t = readDoc("194-rascunho-privacidade-e-consentimento.md");
    expect(t).toMatch(/RASCUNHO LOCAL/);
    expect(t).toMatch(/não publicar/i);
    expect(t).toMatch(/e-mail/);
    expect(t).toMatch(/Consentimento/);
  });

  it("termos cobrem escopo e responsabilidade", () => {
    const t = readDoc("195-rascunho-termos-de-uso.md");
    expect(t).toMatch(/Limites de responsabilidade/);
    expect(t).toMatch(/Pendente Renato/);
  });

  it("suporte marca canais pendentes", () => {
    const t = readDoc("196-rascunho-suporte.md");
    expect(t).toMatch(/Canais \(a definir\)/);
    expect(t).toMatch(/Pendente Renato/);
  });

  it("lista D1–D14 de decisões antes de publicar", () => {
    const t = readDoc("197-decisoes-renato-antes-de-publicar.md");
    for (let i = 1; i <= 14; i++) {
      expect(t).toContain(`D${i}`);
    }
  });
});
