import { redirect } from "next/navigation";
import { AppHeader } from "@/components/AppHeader";
import { OrgCreateForm } from "@/components/OrgCreateForm";
import { listOrganizationsForUser } from "@/lib/org";
import { selectOrganizationAction } from "@/lib/org-actions";
import { getCurrentUser } from "@/lib/session";

export default async function OrganizationPage() {
  const user = await getCurrentUser();
  if (!user) {
    redirect("/login");
  }

  const memberships = await listOrganizationsForUser(user.id);

  return (
    <>
      <AppHeader email={user.email} />
      <main className="container page">
        <h1>Sua organização</h1>
        <p className="lead">
          Crie uma organização ou selecione uma existente para gerenciar sites.
        </p>

        {memberships.length === 0 ? (
          <div className="empty-state" role="status">
            <p>Você ainda não participa de nenhuma organização.</p>
          </div>
        ) : (
          <div className="org-list" aria-label="Organizações acessíveis">
            {memberships.map((m) => (
              <div key={m.id} className="org-item">
                <div>
                  <strong>{m.organization.name}</strong>
                  <p className="muted" style={{ margin: "0.2rem 0 0" }}>
                    Papel: {m.role}
                  </p>
                </div>
                <form action={selectOrganizationAction}>
                  <input type="hidden" name="organizationId" value={m.organizationId} />
                  <button type="submit" className="btn btn-primary">
                    Selecionar
                  </button>
                </form>
              </div>
            ))}
          </div>
        )}

        <OrgCreateForm />
      </main>
    </>
  );
}
