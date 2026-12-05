/**
 * Normaliza hostname a partir de URL ou host digitado.
 * - lowercase
 * - remove protocolo, path, query, fragment, porta padrão
 * - remove trailing dot e www. opcional? Mantemos www. para distinguir www.x.com de x.com
 *   conforme declaração do usuário (unicidade por hostname literal normalizado).
 */
export function normalizeHostname(input: string): string {
  const raw = input.trim().toLowerCase();
  if (!raw) {
    throw new Error("HOSTNAME_EMPTY");
  }

  let candidate = raw;
  if (!candidate.includes("://")) {
    candidate = `https://${candidate}`;
  }

  let url: URL;
  try {
    url = new URL(candidate);
  } catch {
    throw new Error("HOSTNAME_INVALID");
  }

  if (url.protocol !== "http:" && url.protocol !== "https:") {
    throw new Error("HOSTNAME_INVALID_PROTOCOL");
  }

  let host = url.hostname;
  if (!host || host.includes(" ")) {
    throw new Error("HOSTNAME_INVALID");
  }

  if (host.endsWith(".")) {
    host = host.slice(0, -1);
  }

  // Produto exige domínio público — rejeitar localhost e IPv4 literal
  if (host === "localhost" || /^\d{1,3}(?:\.\d{1,3}){3}$/.test(host)) {
    throw new Error("HOSTNAME_NOT_ALLOWED");
  }

  if (!host.includes(".")) {
    throw new Error("HOSTNAME_INVALID");
  }

  return host;
}

export function displayUrlFromHostname(hostname: string, preferHttps = true): string {
  const scheme = preferHttps ? "https" : "http";
  return `${scheme}://${hostname}`;
}

export function hostnameErrorMessage(code: string): string {
  switch (code) {
    case "HOSTNAME_EMPTY":
      return "Informe o endereço do site.";
    case "HOSTNAME_INVALID":
    case "HOSTNAME_INVALID_PROTOCOL":
      return "Informe um endereço válido (ex.: exemplo.com.br).";
    case "HOSTNAME_NOT_ALLOWED":
      return "Informe um domínio público autorizado.";
    default:
      return "Não foi possível validar o endereço.";
  }
}
