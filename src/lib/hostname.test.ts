import { describe, expect, it } from "vitest";
import { displayUrlFromHostname, normalizeHostname } from "@/lib/hostname";

describe("normalizeHostname", () => {
  it("normaliza URL completa", () => {
    expect(normalizeHostname("HTTPS://WWW.Exemplo.COM.BR/path?x=1")).toBe(
      "www.exemplo.com.br",
    );
  });

  it("aceita host sem protocolo", () => {
    expect(normalizeHostname("loja.exemplo.com")).toBe("loja.exemplo.com");
  });

  it("rejeita vazio", () => {
    expect(() => normalizeHostname("   ")).toThrow("HOSTNAME_EMPTY");
  });

  it("rejeita localhost", () => {
    expect(() => normalizeHostname("localhost")).toThrow("HOSTNAME_NOT_ALLOWED");
  });

  it("rejeita IP", () => {
    expect(() => normalizeHostname("127.0.0.1")).toThrow("HOSTNAME_NOT_ALLOWED");
  });
});

describe("displayUrlFromHostname", () => {
  it("usa https por padrão", () => {
    expect(displayUrlFromHostname("exemplo.com")).toBe("https://exemplo.com");
  });
});
