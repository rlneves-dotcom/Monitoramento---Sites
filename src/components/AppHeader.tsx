import Link from "next/link";
import { logoutAction } from "@/lib/auth-actions";

export function AppHeader({
  email,
  organizationName,
  organizationId,
  unreadAlerts = 0,
}: {
  email: string;
  organizationName?: string;
  organizationId?: string;
  unreadAlerts?: number;
}) {
  return (
    <header className="app-header">
      <div className="container app-header-inner">
        <div className="app-nav">
          <strong className="brand" style={{ margin: 0 }}>
            Monitoramento - Sites
          </strong>
          {organizationId ? (
            <nav aria-label="Principal">
              <Link href={`/org/${organizationId}/sites`}>Sites</Link>
              <Link href={`/org/${organizationId}/plano`}>Plano</Link>
              <Link href={`/org/${organizationId}/retencao`}>Retenção</Link>
              <Link href={`/org/${organizationId}/equipe`}>Equipe</Link>
              <Link href={`/org/${organizationId}/avisos`}>
                Avisos
                {unreadAlerts > 0 ? (
                  <span className="unread-badge" aria-label={`${unreadAlerts} não lidos`}>
                    {unreadAlerts}
                  </span>
                ) : null}
              </Link>
            </nav>
          ) : null}
        </div>
        <div className="app-nav">
          {organizationName ? (
            <span className="muted" aria-label="Organização ativa">
              {organizationName}
            </span>
          ) : null}
          <span className="muted">{email}</span>
          <form action={logoutAction}>
            <button type="submit" className="btn btn-secondary">
              Sair
            </button>
          </form>
        </div>
      </div>
    </header>
  );
}
