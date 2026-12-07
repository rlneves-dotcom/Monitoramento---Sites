import { describe, expect, it } from "vitest";
import {
  SITES_LIST_CSV_HEADER,
  buildSitesListCsv,
  sitesListCsvFilename,
} from "@/lib/sites-list-export";

describe("buildSitesListCsv", () => {
  it("vazio retorna só cabeçalho", () => {
    const csv = buildSitesListCsv([]);
    expect(csv).toBe(`${SITES_LIST_CSV_HEADER}\n`);
  });

  it("ordem das colunas Nome,URL,Classificação,Atualidade", () => {
    const csv = buildSitesListCsv([
      {
        name: "Portal",
        urlDisplay: "https://exemplo.com.br",
        classificationLabel: "Saudável",
        freshnessLabel: "Observação recente",
      },
      {
        name: "Sem saúde",
        urlDisplay: "http://127.0.0.1/api/local-health",
        classificationLabel: "",
        freshnessLabel: "Sem observação registrada",
      },
    ]);
    const lines = csv.trimEnd().split("\n");
    expect(lines[0]).toBe(SITES_LIST_CSV_HEADER);
    expect(lines[1]).toBe(
      "Portal,https://exemplo.com.br,Saudável,Observação recente",
    );
    expect(lines[2]).toBe(
      "Sem saúde,http://127.0.0.1/api/local-health,,Sem observação registrada",
    );
  });

  it("preserva acentos e escapa aspas/vírgulas/quebras", () => {
    const csv = buildSitesListCsv([
      {
        name: 'Site "A", B\nC',
        urlDisplay: "https://açúcar.example",
        classificationLabel: "Falha confirmada",
        freshnessLabel: "Sem observação recente",
      },
    ]);
    expect(csv).toContain('"Site ""A"", B\nC"');
    expect(csv).toContain("https://açúcar.example");
  });

  it("neutraliza fórmulas em todos os campos de dados", () => {
    const csv = buildSitesListCsv([
      {
        name: "=CMD()",
        urlDisplay: "+http://evil",
        classificationLabel: "-1+1",
        freshnessLabel: "@SUM(1)",
      },
    ]);
    expect(csv).toContain("'=CMD()");
    expect(csv).toContain("'+http://evil");
    expect(csv).toContain("'-1+1");
    expect(csv).toContain("'@SUM(1)");
  });

  it("filename usa 8 chars da org", () => {
    expect(sitesListCsvFilename("abcdefghijklmnop")).toBe(
      "sites-abcdefgh.csv",
    );
  });
});
