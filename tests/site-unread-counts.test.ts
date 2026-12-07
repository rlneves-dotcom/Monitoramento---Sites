import { describe, expect, it } from "vitest";
import {
  collectUnreadCountsBySite,
  formatUnreadBadgeCount,
  unreadBadgeAriaLabel,
} from "@/lib/alerts";

describe("SPRINT-074 contagem não lidos por site", () => {
  it("agrega só sites permitidos; omite zero e fora do escopo", () => {
    const map = collectUnreadCountsBySite(
      [
        { siteId: "a", count: 2 },
        { siteId: "x", count: 9 },
        { siteId: "b", count: 0 },
        { siteId: "c", count: 100 },
      ],
      ["a", "b", "c"],
    );
    expect([...map.entries()].sort()).toEqual([
      ["a", 2],
      ["c", 100],
    ]);
    expect(map.has("b")).toBe(false);
    expect(map.has("x")).toBe(false);
  });

  it("lista vazia / counts inválidos", () => {
    expect(collectUnreadCountsBySite([], ["a"]).size).toBe(0);
    expect(
      collectUnreadCountsBySite([{ siteId: "a", count: -3 }], ["a"]).size,
    ).toBe(0);
  });

  it("reutiliza cap 99+ e aria-label de não lidos", () => {
    expect(formatUnreadBadgeCount(99)).toBe("99");
    expect(formatUnreadBadgeCount(100)).toBe("99+");
    expect(unreadBadgeAriaLabel(1)).toBe("1 aviso não lido");
    expect(unreadBadgeAriaLabel(3)).toBe("3 avisos não lidos");
  });
});
