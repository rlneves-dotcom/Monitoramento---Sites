import Link from "next/link";
import { DEV_BANNER, PRODUCT_NAME } from "@/lib/public-site";

const NAV = [
  { href: "/", label: "Início" },
  { href: "/disponibilidade-integridade", label: "Disponibilidade e integridade" },
  { href: "/planos", label: "Planos" },
  { href: "/faq", label: "FAQ" },
] as const;

type PublicChromeProps = {
  children: React.ReactNode;
};

export function PublicChrome({ children }: PublicChromeProps) {
  return (
    <div className="public-shell">
      <p className="public-banner" role="status">
        {DEV_BANNER}
      </p>
      <header className="public-header">
        <div className="container public-header-inner">
          <Link className="public-brand" href="/">
            {PRODUCT_NAME}
          </Link>
          <nav className="public-nav" aria-label="Navegação pública">
            {NAV.map((item) => (
              <Link key={item.href} href={item.href}>
                {item.label}
              </Link>
            ))}
            <Link className="btn btn-primary public-cta" href="/login">
              Acessar área local
            </Link>
          </nav>
        </div>
      </header>
      <main className="public-main container">{children}</main>
      <footer className="public-footer">
        <div className="container">
          <p>
            <strong>{PRODUCT_NAME}</strong> — produto em desenvolvimento. Sem
            publicação nem contratação nesta etapa.
          </p>
          <p className="muted">
            <Link href="/login">Entrar</Link>
            {" · "}
            <Link href="/faq">FAQ</Link>
            {" · "}
            <Link href="/planos">Planos</Link>
          </p>
        </div>
      </footer>
    </div>
  );
}
