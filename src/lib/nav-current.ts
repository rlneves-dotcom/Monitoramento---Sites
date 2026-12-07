/** Determina se o item de nav está na rota atual (SPRINT-087). */
export function navItemIsCurrent(
  pathname: string,
  key: string,
  organizationId: string,
): boolean {
  const base = `/org/${organizationId}`;
  const path = pathname.split("?")[0] ?? pathname;
  switch (key) {
    case "sites":
      return (
        path === `${base}/sites` ||
        path.startsWith(`${base}/sites/`) ||
        path === `${base}/jornada-mvp`
      );
    case "plano":
      return path === `${base}/plano` || path.startsWith(`${base}/plano/`);
    case "retencao":
      return path === `${base}/retencao` || path.startsWith(`${base}/retencao/`);
    case "equipe":
      return path === `${base}/equipe` || path.startsWith(`${base}/equipe/`);
    case "avisos":
      return path === `${base}/avisos` || path.startsWith(`${base}/avisos/`);
    default:
      return false;
  }
}
