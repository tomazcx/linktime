import { afterEach, describe, expect, it, vi } from "vitest";
import { adminHref, adminSecret, internalAdminRoute } from "./admin-path";

const secret = "a1b2c3d4e5f6a7b8c9d0";

afterEach(() => vi.unstubAllEnvs());

describe("adminSecret", () => {
  it("recusa ausente ou curta", () => {
    vi.stubEnv("ADMIN_PATH", "");
    expect(adminSecret()).toBeNull();
    vi.stubEnv("ADMIN_PATH", "curta");
    expect(adminSecret()).toBeNull();
    vi.stubEnv("ADMIN_PATH", "com/barra/aaaaaaaaaaaa");
    expect(adminSecret()).toBeNull();
  });

  it("monta os links do painel", () => {
    vi.stubEnv("ADMIN_PATH", secret);
    expect(adminHref()).toBe(`/${secret}`);
    expect(adminHref("/grade")).toBe(`/${secret}/grade`);
  });

  it("sem segredo, montar link falha", () => {
    vi.stubEnv("ADMIN_PATH", "");
    expect(() => adminHref("/grade")).toThrow();
  });
});

describe("internalAdminRoute", () => {
  it("mapeia o painel e o login", () => {
    expect(internalAdminRoute(`/${secret}`, secret)).toBe("/admin");
    expect(internalAdminRoute(`/${secret}/`, secret)).toBe("/admin");
    expect(internalAdminRoute(`/${secret}/grade/123`, secret)).toBe("/admin/grade/123");
    expect(internalAdminRoute(`/${secret}/login`, secret)).toBe("/login");
  });

  it("ignora outros caminhos, inclusive prefixos parecidos", () => {
    expect(internalAdminRoute("/leminski_yoga", secret)).toBeNull();
    expect(internalAdminRoute(`/${secret}x/grade`, secret)).toBeNull();
    expect(internalAdminRoute("/admin", secret)).toBeNull();
  });
});
