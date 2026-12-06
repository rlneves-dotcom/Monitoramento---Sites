import { describe, expect, it } from "vitest";
import {
  ALERT_PREFS_SECTION_ID,
  MICROCOPY_ALERTS,
  alertPrefsSectionHref,
} from "@/lib/alerts";

describe("SPRINT-078 atalho preferências", () => {
  it("rótulo e fragmento estável #preferencias-avisos", () => {
    expect(MICROCOPY_ALERTS.prefsShortcutLabel).toBe("Preferências de avisos");
    expect(ALERT_PREFS_SECTION_ID).toBe("preferencias-avisos");
    expect(alertPrefsSectionHref()).toBe("#preferencias-avisos");
  });
});
