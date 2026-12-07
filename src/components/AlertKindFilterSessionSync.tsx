"use client";

import { useEffect } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import {
  parseStoredAlertKindFilter,
  readAlertKindFilterFromSession,
  writeAlertKindFilterToSession,
} from "@/lib/alerts";

/**
 * Sincroniza `?tipo=` ↔ sessionStorage (SPRINT-083).
 * URL explícita vence; ausente restaura confirmed/recovered com replace.
 */
export function AlertKindFilterSessionSync({
  organizationId,
}: {
  organizationId: string;
}) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  useEffect(() => {
    if (!organizationId) return;

    const hasTipo = searchParams.has("tipo");
    if (hasTipo) {
      const parsed = parseStoredAlertKindFilter(searchParams.get("tipo"));
      writeAlertKindFilterToSession(
        organizationId,
        parsed === "confirmed" || parsed === "recovered" ? parsed : "all",
      );
      return;
    }

    const stored = readAlertKindFilterFromSession(organizationId);
    if (stored !== "confirmed" && stored !== "recovered") return;

    const params = new URLSearchParams(searchParams.toString());
    params.set("tipo", stored);
    const qs = params.toString();
    router.replace(qs ? `${pathname}?${qs}` : pathname, { scroll: false });
  }, [organizationId, pathname, router, searchParams]);

  return null;
}
