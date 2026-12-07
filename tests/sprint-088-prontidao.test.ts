import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

const matrixPath = resolve(
  process.cwd(),
  "docs/191-matriz-prontidao-comercial.md",
);

describe("SPRINT-088 matriz de prontidão", () => {
  const text = readFileSync(matrixPath, "utf8");

  it("tem matriz de funções com classificações", () => {
    expect(text).toMatch(/## 1\. Matriz de funções/);
    expect(text).toMatch(/Disponível \(local\)/);
    expect(text).toMatch(/Planejado/);
    expect(text).toMatch(/Cadastro \/ login/);
    expect(text).toMatch(/Cobrança real/);
  });

  it("lista decisões de Renato R1–R10", () => {
    expect(text).toMatch(/## 2\. Dependências e decisões de Renato/);
    for (let i = 1; i <= 10; i++) {
      expect(text).toContain(`R${i}`);
    }
  });

  it("registra isolamento documental", () => {
    expect(text).toMatch(/## 3\. Isolamento desta entrega/);
    expect(text).toMatch(/CreateAgent/);
    expect(text).toMatch(/Somente docs/);
  });
});
