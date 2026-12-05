import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Monitoramento - Sites",
  description: "Cadastro e organização de sites autorizados",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="pt-BR">
      <body>{children}</body>
    </html>
  );
}
