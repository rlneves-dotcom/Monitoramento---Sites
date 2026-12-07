import { MICROCOPY_ALERTS } from "@/lib/alerts";

/** Classe dedicada do selo FP (SPRINT-054). */
export const ALERT_FP_SEAL_CLASS = "alert-fp";

export function AlertFalsePositiveSeal() {
  return (
    <span className={ALERT_FP_SEAL_CLASS} role="status">
      {MICROCOPY_ALERTS.falsePositiveLabel}
    </span>
  );
}
