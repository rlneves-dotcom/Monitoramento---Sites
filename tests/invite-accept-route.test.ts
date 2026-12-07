import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { MICROCOPY_TEAM } from "@/lib/team";

describe("rota de aceite sem membership", () => {
  it("expõe microcopy apontando /convite", () => {
    expect(MICROCOPY_TEAM.inviteAcceptHint).toMatch(/\/convite/);
    expect(MICROCOPY_TEAM.inviteAcceptCta).toMatch(/convite/i);
  });

  it("página /convite existe e não usa requireMembership", () => {
    const src = readFileSync(
      join(process.cwd(), "src/app/convite/page.tsx"),
      "utf8",
    );
    expect(src).toContain("AcceptInviteForm");
    expect(src).not.toContain("requireMembership");
  });

  it("equipe ainda redireciona sem membership", () => {
    const src = readFileSync(
      join(process.cwd(), "src/app/org/[orgId]/equipe/page.tsx"),
      "utf8",
    );
    expect(src).toContain('redirect("/organizacao")');
    expect(src).toContain('href="/convite"');
  });
});
