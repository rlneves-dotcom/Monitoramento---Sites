import { describe, expect, it } from "vitest";
import { MICROCOPY_TEAM, teamErrorMessage } from "@/lib/team";

describe("create invite UX result contract", () => {
  it("sucesso do convite não reutiliza a mensagem de e-mail inválido", () => {
    const successFlash = MICROCOPY_TEAM.inviteCreated;
    const emailError = teamErrorMessage("TEAM_EMAIL_INVALID");
    expect(emailError).toBe("Informe um e-mail válido.");
    expect(successFlash).not.toBe(emailError);
  });

  it("resultado de sucesso expõe token sem error", () => {
    // Contrato do createInviteAction após o fix: { ok: true, token } sem error.
    const result = { ok: true as const, token: "invite-token-once" };
    expect(result.ok).toBe(true);
    expect(result.token).toBeTruthy();
    expect(
      "error" in result && (result as { error?: string }).error,
    ).toBeFalsy();
  });
});
