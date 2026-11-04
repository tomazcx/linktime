import { describe, expect, it } from "vitest";
import { clientIp, formatWait, retryAfterMs, type LimitRule } from "./login-limits";

const rule: LimitRule = { key: "ip", max: 3, windowMs: 10 * 60_000 };
const now = new Date("2026-11-03T12:00:00Z");
const minutesAgo = (m: number) => new Date(now.getTime() - m * 60_000);

describe("retryAfterMs", () => {
  it("libera abaixo do limite", () => {
    expect(retryAfterMs([minutesAgo(1), minutesAgo(2)], now, rule)).toBe(0);
  });

  it("bloqueia ao atingir o limite até a falha mais antiga sair da janela", () => {
    expect(retryAfterMs([minutesAgo(1), minutesAgo(2), minutesAgo(4)], now, rule)).toBe(6 * 60_000);
  });

  it("ignora falhas fora da janela", () => {
    expect(retryAfterMs([minutesAgo(1), minutesAgo(2), minutesAgo(11)], now, rule)).toBe(0);
  });

  it("com mais falhas que o limite, conta as mais recentes", () => {
    const failures = [minutesAgo(1), minutesAgo(2), minutesAgo(3), minutesAgo(9)];
    expect(retryAfterMs(failures, now, rule)).toBe(7 * 60_000);
  });
});

describe("clientIp", () => {
  it("prefere X-Real-IP", () => {
    expect(clientIp(new Headers({ "x-real-ip": "1.1.1.1", "x-forwarded-for": "9.9.9.9" }))).toBe("1.1.1.1");
  });

  it("usa o último salto do X-Forwarded-For (o primeiro pode ser forjado pelo cliente)", () => {
    expect(clientIp(new Headers({ "x-forwarded-for": "6.6.6.6, 2.2.2.2" }))).toBe("2.2.2.2");
  });

  it("sem cabeçalho, agrupa como desconhecido", () => {
    expect(clientIp(new Headers())).toBe("unknown");
  });
});

describe("formatWait", () => {
  it("arredonda para cima em minutos ou horas", () => {
    expect(formatWait(30_000)).toBe("1 minuto");
    expect(formatWait(6 * 60_000 + 1)).toBe("7 minutos");
    expect(formatWait(90 * 60_000)).toBe("2 horas");
  });
});
