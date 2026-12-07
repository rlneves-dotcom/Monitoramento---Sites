import { describe, expect, it } from "vitest";
import { navItemIsCurrent } from "@/lib/nav-current";

describe("SPRINT-087 navItemIsCurrent", () => {
  const org = "org-abc";

  it("marca Sites na lista e no detalhe", () => {
    expect(navItemIsCurrent(`/org/${org}/sites`, "sites", org)).toBe(true);
    expect(
      navItemIsCurrent(`/org/${org}/sites/site-1`, "sites", org),
    ).toBe(true);
    expect(navItemIsCurrent(`/org/${org}/jornada-mvp`, "sites", org)).toBe(
      true,
    );
  });

  it("marca Avisos apenas na caixa", () => {
    expect(navItemIsCurrent(`/org/${org}/avisos`, "avisos", org)).toBe(true);
    expect(
      navItemIsCurrent(`/org/${org}/avisos?filter=unread`, "avisos", org),
    ).toBe(true);
    expect(navItemIsCurrent(`/org/${org}/sites`, "avisos", org)).toBe(false);
  });

  it("não confunde Plano/Equipe/Retenção", () => {
    expect(navItemIsCurrent(`/org/${org}/plano`, "plano", org)).toBe(true);
    expect(navItemIsCurrent(`/org/${org}/equipe`, "equipe", org)).toBe(true);
    expect(navItemIsCurrent(`/org/${org}/retencao`, "retencao", org)).toBe(
      true,
    );
    expect(navItemIsCurrent(`/org/${org}/sites`, "plano", org)).toBe(false);
  });
});
