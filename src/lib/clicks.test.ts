import { describe, expect, it } from "vitest";
import { classClickHref, isBotUserAgent, linkClickHref, parseClickTarget } from "./clicks";

const ID = "6f1c1a52-6c2b-4c39-9a52-1f0f8e7c2b11";

describe("isBotUserAgent", () => {
  it.each([
    "WhatsApp/2.23.20.0 A",
    "facebookexternalhit/1.1 (+http://www.facebook.com/externalhit_uatext.php)",
    "TelegramBot (like TwitterBot)",
    "Mozilla/5.0 (compatible; Googlebot/2.1; +http://www.google.com/bot.html)",
    "Slackbot-LinkExpanding 1.0",
    "Mozilla/5.0 (X11; Linux x86_64) HeadlessChrome/120.0.0.0",
    "curl/8.4.0",
    "",
  ])("bot/prévia: %s", (ua) => {
    expect(isBotUserAgent(ua)).toBe(true);
  });

  it.each([
    // Navegador interno do Instagram: é gente de verdade
    "Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Mobile/15E148 Instagram 300.0.0.0",
    "Mozilla/5.0 (Linux; Android 14) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0 Mobile Safari/537.36",
    "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Safari/605.1.15",
  ])("pessoa: %s", (ua) => {
    expect(isBotUserAgent(ua)).toBe(false);
  });
});

describe("hrefs de rastreio", () => {
  it("link", () => {
    expect(linkClickHref(ID)).toBe(`/r/l/${ID}`);
  });

  it("aula fixa leva a data; aula extra, o id da exceção", () => {
    expect(classClickHref({ slotId: ID, exceptionId: null, date: "2026-11-02" })).toBe(`/r/s/${ID}?d=2026-11-02`);
    expect(classClickHref({ slotId: null, exceptionId: ID, date: "2026-11-02" })).toBe(`/r/x/${ID}`);
  });
});

describe("parseClickTarget", () => {
  it("aceita os três tipos", () => {
    expect(parseClickTarget("l", ID, null)).toEqual({ kind: "link", id: ID });
    expect(parseClickTarget("s", ID, "2026-11-02")).toEqual({ kind: "slot", id: ID, date: "2026-11-02" });
    expect(parseClickTarget("x", ID, null)).toEqual({ kind: "extra", id: ID });
  });

  it("rejeita entradas inválidas", () => {
    expect(parseClickTarget("z", ID, null)).toBeNull();
    expect(parseClickTarget("l", "nao-uuid", null)).toBeNull();
    expect(parseClickTarget("s", ID, null)).toBeNull();
    expect(parseClickTarget("s", ID, "02/11/2026")).toBeNull();
  });
});
