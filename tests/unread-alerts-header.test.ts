import { describe, expect, it } from "vitest";
import {
  MICROCOPY_ALERTS,
  formatUnreadBadgeCount,
  unreadBadgeAriaLabel,
} from "@/lib/alerts";

describe("SPRINT-044 unread header contract helpers", () => {
  it("formata badge e cap 99+", () => {
    expect(formatUnreadBadgeCount(0)).toBe("0");
    expect(formatUnreadBadgeCount(3)).toBe("3");
    expect(formatUnreadBadgeCount(99)).toBe("99");
    expect(formatUnreadBadgeCount(100)).toBe("99+");
  });

  it("microcopy distingue zero e indisponível", () => {
    expect(MICROCOPY_ALERTS.unreadZero).toBe("Nenhum aviso não lido");
    expect(MICROCOPY_ALERTS.unreadUnavailable).toBe(
      "Contagem de avisos indisponível",
    );
    expect(MICROCOPY_ALERTS.unreadZero).not.toBe(
      MICROCOPY_ALERTS.unreadUnavailable,
    );
    expect(unreadBadgeAriaLabel(1)).toBe("1 aviso não lido");
    expect(unreadBadgeAriaLabel(2)).toBe("2 avisos não lidos");
  });
});
