import { NextResponse } from "next/server";
import { METRICS_DEFAULT_WINDOW_HOURS } from "@/lib/availability-metrics";
import {
  buildSiteHealthCsv,
  getSiteHealthReport,
} from "@/lib/health-report";
import { getCurrentUser } from "@/lib/session";

export const dynamic = "force-dynamic";

function parseWindowHours(raw: string | null): number {
  const n = Number(raw);
  if (!Number.isFinite(n) || n < 1 || n > 24 * 90) {
    return METRICS_DEFAULT_WINDOW_HOURS;
  }
  return Math.floor(n);
}

export async function GET(
  request: Request,
  context: { params: Promise<{ orgId: string; siteId: string }> },
) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "UNAUTHORIZED" }, { status: 401 });
  }

  const { orgId, siteId } = await context.params;
  const url = new URL(request.url);
  const hours = parseWindowHours(url.searchParams.get("hours"));

  try {
    const report = await getSiteHealthReport(user.id, orgId, siteId, {
      windowHours: hours,
    });
    const body = buildSiteHealthCsv(report);
    const filename = `relatorio-saude-${siteId.slice(0, 8)}-${hours}h.csv`;
    return new NextResponse(body, {
      status: 200,
      headers: {
        "Content-Type": "text/csv; charset=utf-8",
        "Content-Disposition": `attachment; filename="${filename}"`,
        "Cache-Control": "no-store",
        "X-Robots-Tag": "noindex, nofollow",
      },
    });
  } catch (err) {
    const msg = err instanceof Error ? err.message : "ERROR";
    if (msg === "SITE_NOT_FOUND") {
      return NextResponse.json({ error: "NOT_FOUND" }, { status: 404 });
    }
    return NextResponse.json({ error: "FORBIDDEN" }, { status: 403 });
  }
}
