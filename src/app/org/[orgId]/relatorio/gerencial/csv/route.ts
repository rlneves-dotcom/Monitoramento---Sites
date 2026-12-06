import { NextResponse } from "next/server";
import { METRICS_DEFAULT_WINDOW_HOURS } from "@/lib/availability-metrics";
import {
  OrgExportLimitError,
  getOrgHealthExport,
} from "@/lib/health-report";
import {
  buildOrgManagerialCsv,
  buildOrgManagerialReport,
  requireOrgAdministrator,
} from "@/lib/managerial-report";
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
  context: { params: Promise<{ orgId: string }> },
) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "UNAUTHORIZED" }, { status: 401 });
  }

  const { orgId } = await context.params;
  try {
    await requireOrgAdministrator(user.id, orgId);
  } catch {
    return NextResponse.json({ error: "FORBIDDEN" }, { status: 403 });
  }

  const url = new URL(request.url);
  const hours = parseWindowHours(url.searchParams.get("hours"));

  try {
    const exportData = await getOrgHealthExport(user.id, orgId, {
      windowHours: hours,
    });
    const managerial = buildOrgManagerialReport(exportData);
    const body = buildOrgManagerialCsv(managerial);
    const filename = `relatorio-gerencial-${orgId.slice(0, 8)}-${hours}h.csv`;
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
    if (err instanceof OrgExportLimitError) {
      return NextResponse.json(
        {
          error: err.code,
          message: err.message,
          siteCount: err.siteCount,
          dataRows: err.dataRows,
        },
        { status: 413 },
      );
    }
    return NextResponse.json({ error: "FORBIDDEN" }, { status: 403 });
  }
}
