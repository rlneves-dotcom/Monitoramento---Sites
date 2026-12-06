import { NextResponse } from "next/server";

/**
 * Endpoint fixo de saúde do próprio ambiente local (SPRINT-009).
 * Sem autenticação de produto — só sinaliza que o processo HTTP responde.
 * Destino exclusivo da allowlist LOCAL_HEALTH_PROBE_URL.
 */
export async function GET() {
  return NextResponse.json(
    { ok: true, service: "monitoramento-sites", scope: "local-dev" },
    {
      status: 200,
      headers: {
        "Cache-Control": "no-store",
        "X-Robots-Tag": "noindex, nofollow",
      },
    },
  );
}
