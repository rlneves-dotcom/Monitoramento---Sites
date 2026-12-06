import {
  AVAILABILITY,
  type AvailabilityResult,
} from "@/lib/health";

export const LOCAL_HEALTH_PATH = "/api/local-health";

export const LOCAL_PROBE_SITE = {
  hostnameNormalized: "127.0.0.1",
  name: "Ambiente local (probe)",
  urlDisplay: "http://127.0.0.1/api/local-health",
  authorizationScope:
    "Observação local controlada do endpoint de saúde deste ambiente de desenvolvimento.",
} as const;

const LOOPBACK_HOSTS = new Set(["127.0.0.1", "localhost"]);

export type ProbeOutcome = {
  availabilityResult: AvailabilityResult;
  durationMs: number;
  /** Apenas para diagnóstico em memória — nunca persistir. */
  detail: string;
};

export function isLoopbackHostname(hostname: string): boolean {
  return LOOPBACK_HOSTS.has(hostname.trim().toLowerCase());
}

/**
 * Valida URL allowlist: http(s) + host loopback literal + path exato /api/local-health.
 * Sem userinfo, query ou fragment.
 */
export function parseAllowedProbeUrl(raw: string): URL {
  let url: URL;
  try {
    url = new URL(raw.trim());
  } catch {
    throw new Error("PROBE_URL_INVALID");
  }
  if (url.protocol !== "http:" && url.protocol !== "https:") {
    throw new Error("PROBE_URL_PROTOCOL");
  }
  if (!isLoopbackHostname(url.hostname)) {
    throw new Error("PROBE_URL_HOST");
  }
  if (url.username || url.password) {
    throw new Error("PROBE_URL_USERINFO");
  }
  if (url.search || url.hash) {
    throw new Error("PROBE_URL_EXTRA");
  }
  const path = url.pathname.replace(/\/$/, "") || "/";
  if (path !== LOCAL_HEALTH_PATH) {
    throw new Error("PROBE_URL_PATH");
  }
  return url;
}

export function resolveConfiguredProbeUrl(): URL {
  const port = process.env.PORT || "3000";
  const fallback = `http://127.0.0.1:${port}${LOCAL_HEALTH_PATH}`;
  const raw = process.env.LOCAL_HEALTH_PROBE_URL?.trim() || fallback;
  return parseAllowedProbeUrl(raw);
}

export type ProbeFetch = (
  url: string,
  init: RequestInit,
) => Promise<Response>;

/**
 * Observa só a URL allowlisted. Sem seguir redirects.
 * Não devolve body — apenas status/erro de rede.
 */
export async function probeLocalHealth(
  fetchImpl: ProbeFetch = fetch,
  url: URL = resolveConfiguredProbeUrl(),
  timeoutMs = 2_000,
): Promise<ProbeOutcome> {
  // Revalida mesmo se o caller passar URL (defesa em profundidade)
  parseAllowedProbeUrl(url.toString());

  const started = Date.now();
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);

  try {
    const res = await fetchImpl(url.toString(), {
      method: "GET",
      redirect: "error",
      signal: controller.signal,
      cache: "no-store",
      headers: { Accept: "application/json" },
    });
    const durationMs = Date.now() - started;

    if (res.type === "opaqueredirect" || (res.status >= 300 && res.status < 400)) {
      return {
        availabilityResult: AVAILABILITY.TIMEOUT_AMBIGUOUS,
        durationMs,
        detail: "redirect_blocked",
      };
    }

    if (res.status >= 200 && res.status < 300) {
      // Consome body sem guardar
      await res.arrayBuffer().catch(() => undefined);
      return {
        availabilityResult: AVAILABILITY.UP,
        durationMs,
        detail: `http_${res.status}`,
      };
    }

    if (res.status >= 500) {
      await res.arrayBuffer().catch(() => undefined);
      return {
        availabilityResult: AVAILABILITY.DOWN,
        durationMs,
        detail: `http_${res.status}`,
      };
    }

    await res.arrayBuffer().catch(() => undefined);
    return {
      availabilityResult: AVAILABILITY.TIMEOUT_AMBIGUOUS,
      durationMs,
      detail: `http_${res.status}`,
    };
  } catch (e) {
    const durationMs = Date.now() - started;
    const name = e instanceof Error ? e.name : "";
    const msg = e instanceof Error ? e.message : String(e);

    if (name === "AbortError" || /aborted|timeout/i.test(msg)) {
      return {
        availabilityResult: AVAILABILITY.TIMEOUT_AMBIGUOUS,
        durationMs,
        detail: "timeout",
      };
    }

    // redirect: 'error' no undici/node
    if (/redirect/i.test(msg)) {
      return {
        availabilityResult: AVAILABILITY.TIMEOUT_AMBIGUOUS,
        durationMs,
        detail: "redirect_blocked",
      };
    }

    // conexão recusada / ECONNREFUSED → DOWN inequívoco
    if (/ECONNREFUSED|fetch failed|network/i.test(msg) || name === "TypeError") {
      return {
        availabilityResult: AVAILABILITY.DOWN,
        durationMs,
        detail: "connection_refused",
      };
    }

    return {
      availabilityResult: AVAILABILITY.TIMEOUT_AMBIGUOUS,
      durationMs,
      detail: "ambiguous_error",
    };
  } finally {
    clearTimeout(timer);
  }
}

export function localProbeErrorMessage(code: string): string | null {
  switch (code) {
    case "PROBE_URL_INVALID":
    case "PROBE_URL_PROTOCOL":
    case "PROBE_URL_HOST":
    case "PROBE_URL_PATH":
    case "PROBE_URL_USERINFO":
    case "PROBE_URL_EXTRA":
      return "Destino de observação local inválido ou fora da allowlist.";
    case "NOT_LOCAL_PROBE_SITE":
      return "Observação local só é permitida no registro de teste dedicado (127.0.0.1).";
    case "SITE_NOT_ELIGIBLE":
      return "Site de probe local inativo ou sem autorização validada.";
    default:
      return null;
  }
}
