import { NextResponse } from "next/server";
import {
  buildIncidentTimelineCsv,
  getIncidentTimelineExport,
  timelineCsvFilename,
} from "@/lib/incident-timeline-export";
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
    const timeline = await getIncidentTimelineExport(
      user.id,
      orgId,
      siteId,
      incidentId,
    );
    const body = buildIncidentTimelineCsv(timeline.items);
    const filename = timelineCsvFilename(incidentId);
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
    return NextResponse.json({ error: "FORBIDDEN" }, { status: 403 });
  }
}
