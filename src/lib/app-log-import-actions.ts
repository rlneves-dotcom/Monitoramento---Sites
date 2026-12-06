"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import {
  formatAppLogParseError,
  importAppLogBatch,
  softRemoveAppLogBatch,
  type AppLogParseError,
  type AppLogParseErrorCategory,
} from "@/lib/app-log-import";
import { getCurrentUser } from "@/lib/session";
import { MICROCOPY } from "@/lib/sites";

function revalidateSite(organizationId: string, siteId: string) {
  revalidatePath(`/org/${organizationId}/sites`);
  revalidatePath(`/org/${organizationId}/sites/${siteId}`);
}

const PARSE_CATEGORIES = new Set<string>([
  "BATCH_TOO_LARGE",
  "LINE_TOO_LARGE",
  "EMPTY_BATCH",
  "TOO_MANY_RECORDS",
  "JSON_INVALID",
  "FIELDS_INVALID",
  "TIMESTAMP_INVALID",
  "LEVEL_INVALID",
  "MESSAGE_INVALID",
  "MESSAGE_FORBIDDEN",
  "BATCH_LIMIT",
]);

function errorMessageFromUnknown(e: unknown): string {
  if (e instanceof Error) {
    const withParse = e as Error & { parseError?: AppLogParseError };
    if (withParse.parseError) {
      return formatAppLogParseError(withParse.parseError);
    }
    if (PARSE_CATEGORIES.has(e.message)) {
      return formatAppLogParseError({
        line: null,
        category: e.message as AppLogParseErrorCategory,
      });
    }
    if (e.message === "BATCH_NOT_FOUND" || e.message === "SITE_NOT_FOUND") {
      return "Lote não encontrado neste site.";
    }
    if (e.message === "FORBIDDEN_ORG") {
      return "Sem permissão nesta organização.";
    }
  }
  return MICROCOPY.unexpected;
}

export async function importAppLogBatchAction(
  organizationId: string,
  siteId: string,
  formData: FormData,
): Promise<void> {
  const user = await getCurrentUser();
  if (!user) redirect("/login");
  try {
    const pasted = String(formData.get("jsonlText") ?? "");
    const file = formData.get("jsonlFile");
    let raw = pasted;
    if (file && typeof file === "object" && "arrayBuffer" in file) {
      const blob = file as File;
      if (blob.size > 0) {
        raw = await blob.text();
      }
    }
    await importAppLogBatch(user.id, organizationId, siteId, raw);
    revalidateSite(organizationId, siteId);
    redirect(`/org/${organizationId}/sites/${siteId}?ok=app_log_imported`);
  } catch (e) {
    const code = e instanceof Error ? e.message : "UNKNOWN";
    if (code === "NEXT_REDIRECT") throw e;
    const msg = errorMessageFromUnknown(e);
    redirect(
      `/org/${organizationId}/sites/${siteId}?err=${encodeURIComponent(msg)}`,
    );
  }
}

export async function removeAppLogBatchAction(
  organizationId: string,
  siteId: string,
  batchId: string,
): Promise<void> {
  const user = await getCurrentUser();
  if (!user) redirect("/login");
  try {
    await softRemoveAppLogBatch(user.id, organizationId, siteId, batchId);
    revalidateSite(organizationId, siteId);
    redirect(`/org/${organizationId}/sites/${siteId}?ok=app_log_removed`);
  } catch (e) {
    const code = e instanceof Error ? e.message : "UNKNOWN";
    if (code === "NEXT_REDIRECT") throw e;
    const msg = errorMessageFromUnknown(e);
    redirect(
      `/org/${organizationId}/sites/${siteId}?err=${encodeURIComponent(msg)}`,
    );
  }
}
