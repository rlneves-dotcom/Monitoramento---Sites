"use client";

import {
  cancelInviteAction,
  promoteReviewerAction,
  revokeReviewerAction,
} from "@/lib/team-actions";
import { MICROCOPY_TEAM } from "@/lib/team";

export function PromoteReviewerButton({
  organizationId,
  targetUserId,
}: {
  organizationId: string;
  targetUserId: string;
}) {
  return (
    <form
      action={async () => {
        await promoteReviewerAction(organizationId, targetUserId);
      }}
    >
      <button type="submit" className="btn btn-primary">
        Tornar revisor
      </button>
    </form>
  );
}

export function RevokeReviewerButton({
  organizationId,
  targetUserId,
}: {
  organizationId: string;
  targetUserId: string;
}) {
  return (
    <form
      action={async () => {
        if (!window.confirm(MICROCOPY_TEAM.revokeConfirm)) return;
        await revokeReviewerAction(organizationId, targetUserId);
      }}
    >
      <button type="submit" className="btn btn-secondary">
        Revogar revisor
      </button>
    </form>
  );
}

export function CancelInviteButton({
  organizationId,
  inviteId,
}: {
  organizationId: string;
  inviteId: string;
}) {
  return (
    <form
      action={async () => {
        await cancelInviteAction(organizationId, inviteId);
      }}
    >
      <button type="submit" className="btn btn-secondary">
        Cancelar
      </button>
    </form>
  );
}
