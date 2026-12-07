import { NextResponse } from "next/server";
import {
  buildSitesListCsv,
  listSitesForCsvExport,
  sitesListCsvFilename,
} from "@/lib/sites-list-export";
import { getCurrentUser } from "@/lib/session";

export const dynamic = "force-dynamic";

export async function GET(
  _request: Request,
  context: { params: Promise<{ orgId: string }> },
) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "UNAUTHORIZED" }, { status: 401 });
  }

  const { orgId } = await context.params;

  try {
    const rows = await listSitesForCsvExport(user.id, orgId);
    const body = buildSitesListCsv(rows);
    const filename = sitesListCsvFilename(orgId);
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
