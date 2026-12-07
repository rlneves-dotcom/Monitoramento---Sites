import { observeLocalNowAction } from "@/lib/health-actions";
import { MICROCOPY_HEALTH } from "@/lib/health";

type Props = {
  organizationId: string;
  siteId: string;
};

export function ObserveLocalButton({ organizationId, siteId }: Props) {
  return (
    <form action={observeLocalNowAction.bind(null, organizationId, siteId)}>
      <button type="submit" className="btn btn-primary">
        {MICROCOPY_HEALTH.observeNow}
      </button>
    </form>
  );
}
