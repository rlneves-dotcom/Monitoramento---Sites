"use client";

import { useEffect, type CSSProperties, type ReactNode } from "react";
import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import {
  buildAvisosHref,
  clearAlertBoxFiltersFromSession,
  resolveStoredAlertSiteFilter,
  readAlertSiteFilterFromSession,
  writeAlertKindFilterToSession,
  writeAlertSiteFilterToSession,
  type AlertKindFilter,
  type AlertReadFilter,
} from "@/lib/alerts";

/**
 * Sincroniza `?siteId=` ↔ sessionStorage (SPRINT-076).
 * URL explícita vence; ausente restaura site válido com replace.
 */
export function AlertSiteFilterSessionSync({
  organizationId,
  allowedSiteIds,
}: {
  organizationId: string;
  allowedSiteIds: string[];
}) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const allowedKey = allowedSiteIds.join("\0");

  useEffect(() => {
    if (!organizationId) return;
    const allowed = allowedKey ? allowedKey.split("\0") : [];

    const hasSiteId = searchParams.has("siteId");
    if (hasSiteId) {
      const raw = String(searchParams.get("siteId") ?? "").trim();
      const valid = resolveStoredAlertSiteFilter(raw, allowed);
      if (valid) {
        writeAlertSiteFilterToSession(organizationId, valid);
      } else {
        // explícito inválido/vazio: limpa sessão e não restaura
        writeAlertSiteFilterToSession(organizationId, null);
      }
      return;
    }

    const stored = readAlertSiteFilterFromSession(organizationId);
    const valid = resolveStoredAlertSiteFilter(stored, allowed);
    if (!valid) {
      if (stored) writeAlertSiteFilterToSession(organizationId, null);
      return;
    }

    const params = new URLSearchParams(searchParams.toString());
    params.set("siteId", valid);
    const qs = params.toString();
    router.replace(qs ? `${pathname}?${qs}` : pathname, { scroll: false });
  }, [organizationId, allowedKey, pathname, router, searchParams]);

  return null;
}

/** Limpa siteId na sessão e navega sem o parâmetro (preserva filtros). */
export function AlertSiteFilterClearLink({
  organizationId,
  filtro,
  tipo,
  clearAll,
  className,
  children,
}: {
  organizationId: string;
  filtro: AlertReadFilter;
  tipo?: AlertKindFilter | null;
  /** Se true, limpa leitura/site/tipo da sessão (SPRINT-083). */
  clearAll?: boolean;
  className?: string;
  children: ReactNode;
}) {
  return (
    <Link
      className={className}
      href={
        clearAll
          ? buildAvisosHref(organizationId, {
              filtro: "all",
              tipo: "all",
            })
          : buildAvisosHref(organizationId, { filtro, tipo })
      }
      onClick={() => {
        if (clearAll) {
          clearAlertBoxFiltersFromSession(organizationId);
          return;
        }
        writeAlertSiteFilterToSession(organizationId, null);
      }}
    >
      {children}
    </Link>
  );
}

/** Limpa só o filtro de tipo na sessão (preserva leitura/site). */
export function AlertKindFilterClearLink({
  organizationId,
  filtro,
  siteId,
  className,
  children,
}: {
  organizationId: string;
  filtro: AlertReadFilter;
  siteId?: string | null;
  className?: string;
  children: ReactNode;
}) {
  return (
    <Link
      className={className}
      href={buildAvisosHref(organizationId, {
        filtro,
        siteId,
        tipo: "all",
      })}
      onClick={() => writeAlertKindFilterToSession(organizationId, "all")}
    >
      {children}
    </Link>
  );
}

/** Form GET do filtro de site; grava/limpa sessão no submit. */
export function AlertSiteFilterForm({
  organizationId,
  action,
  "aria-label": ariaLabel,
  style,
  children,
}: {
  organizationId: string;
  action: string;
  "aria-label": string;
  style?: CSSProperties;
  children: ReactNode;
}) {
  return (
    <form
      method="get"
      action={action}
      style={style}
      aria-label={ariaLabel}
      onSubmit={(e) => {
        const fd = new FormData(e.currentTarget);
        const siteId = String(fd.get("siteId") ?? "").trim();
        writeAlertSiteFilterToSession(organizationId, siteId || null);
      }}
    >
      {children}
    </form>
  );
}
