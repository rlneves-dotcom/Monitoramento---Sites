import { NextResponse } from "next/server";
import {
  parseAlertKindFilter,
  type AlertReadFilter,
} from "@/lib/alerts";
import {
  avisosListCsvFilename,
  buildAvisosListCsv,
  listAvisosForCsvExport,
} from "@/lib/avisos-list-export";
import { getCurrentUser } from "@/lib/session";

export const dynamic = "force-dynamic";

function parseReadFilter(raw: string | null): AlertReadFilter {
  if (raw === "unread" || raw === "read" || raw === "all") return raw;
  return "all";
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
  const url = new URL(request.url);
  const filtro = parseReadFilter(url.searchParams.get("filtro"));
  const siteId = String(url.searchParams.get("siteId") ?? "").trim() || null;
  const tipo = parseAlertKindFilter(url.searchParams.get("tipo"));

  try {
    const rows = await listAvisosForCsvExport(user.id, orgId, {
      filtro,
      siteId,
      tipo,
    });
    const body = buildAvisosListCsv(rows);
    const filename = avisosListCsvFilename(orgId);
    return new NextResponse(body, {
      status: 200,
      headers: {
        "Content-Type": "text/csv; charset=utf-8",
        "Content-Disposition": `attachment; filename="${filename}"`,
        "Cache-Control": "no-store",
        "X-Robots-Tag": "noindex, nofollow",
      },
    });
  } catch {
    return NextResponse.json({ error: "FORBIDDEN" }, { status: 403 });
  }
}
