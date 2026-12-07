import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

describe("active org cookie vs RSC", () => {
  it("setActiveOrganization engole falha de mutação em render", () => {
    const src = readFileSync(
      join(process.cwd(), "src/lib/org-actions.ts"),
      "utf8",
    );
    expect(src).toMatch(/store\.set\([\s\S]*catch/);
  });

  it("acceptInviteAction seta org ativa antes do redirect", () => {
    const src = readFileSync(
      join(process.cwd(), "src/lib/team-actions.ts"),
      "utf8",
    );
    expect(src).toContain("setActiveOrganization(result.organizationId)");
    expect(src.indexOf("setActiveOrganization")).toBeLessThan(
      src.indexOf("invite_accepted"),
    );
  });
});
