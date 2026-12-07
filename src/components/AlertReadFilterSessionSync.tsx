"use client";

import { useEffect } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import {
  parseStoredAlertReadFilter,
  readAlertReadFilterFromSession,
  writeAlertReadFilterToSession,
} from "@/lib/alerts";

/**
 * Sincroniza `?filtro=` ↔ sessionStorage (SPRINT-075).
 * URL explícita (all/unread/read) vence; ausente restaura unread/read com replace.
 */
export function AlertReadFilterSessionSync({
  organizationId,
}: {
  organizationId: string;
}) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  useEffect(() => {
    if (!organizationId) return;

    const hasFiltro = searchParams.has("filtro");
    if (hasFiltro) {
      const parsed = parseStoredAlertReadFilter(searchParams.get("filtro"));
      writeAlertReadFilterToSession(
        organizationId,
        parsed === "unread" || parsed === "read" ? parsed : "all",
      );
      return;
    }

    const stored = readAlertReadFilterFromSession(organizationId);
    if (stored !== "unread" && stored !== "read") return;

    const params = new URLSearchParams(searchParams.toString());
    params.set("filtro", stored);
    const qs = params.toString();
    router.replace(qs ? `${pathname}?${qs}` : pathname, { scroll: false });
  }, [organizationId, pathname, router, searchParams]);

  return null;
}
