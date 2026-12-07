import { NextResponse } from "next/server";
import {
  buildIncidentEvidenceCsv,
  getIncidentEvidenceExport,
} from "@/lib/incident-evidence-export";
import { getCurrentUser } from "@/lib/session";

export const dynamic = "force-dynamic";

export async function GET(
  _request: Request,
  context: {
    params: Promise<{ orgId: string; siteId: string; incidentId: string }>;
  },
) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "UNAUTHORIZED" }, { status: 401 });
  }

  const { orgId, siteId, incidentId } = await context.params;

  try {
    const { evidences } = await getIncidentEvidenceExport(
      user.id,
      orgId,
      siteId,
      incidentId,
    );
    const body = buildIncidentEvidenceCsv(evidences);
    const filename = `evidencias-${incidentId.slice(0, 8)}.csv`;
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
    if (msg === "INCIDENT_NOT_FOUND") {
      return NextResponse.json({ error: "NOT_FOUND" }, { status: 404 });
    }
    if (msg === "FORBIDDEN_ROLE" || msg === "FORBIDDEN_ORG") {
      return NextResponse.json({ error: "FORBIDDEN" }, { status: 403 });
    }
    return NextResponse.json({ error: "FORBIDDEN" }, { status: 403 });
  }
}
