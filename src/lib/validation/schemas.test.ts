import { describe, expect, it } from "vitest";
import { classSlotSchema, linkSchema, profileSchema, studioSchema } from "./schemas";

describe("studioSchema", () => {
  it("normaliza opcionais vazios para null", () => {
    const r = studioSchema.parse({
      name: " Lótus ",
      address: "",
      mapsUrl: "",
      bookingUrl: "https://lotus.example",
      instagram: "",
      color: "#7d8f69",
      notes: "",
    });
    expect(r).toEqual({
      name: "Lótus",
      address: null,
      mapsUrl: null,
      bookingUrl: "https://lotus.example",
      instagram: null,
      color: "#7d8f69",
      notes: null,
    });
  });

  it("rejeita link de agendamento sem https", () => {
    const r = studioSchema.safeParse({ name: "X", bookingUrl: "javascript:alert(1)", color: "#000000" });
    expect(r.success).toBe(false);
  });
});

describe("classSlotSchema", () => {
  it("converte números e checkbox", () => {
    const r = classSlotSchema.parse({
      studioId: "6f1c1a52-6c2b-4c39-9a52-1f0f8e7c2b11",
      weekday: "1",
      startTime: "07:00",
      durationMin: "60",
      title: "Hatha",
      active: "on",
    });
    expect(r).toMatchObject({ weekday: 1, durationMin: 60, active: true, level: null });
  });

  it("checkbox ausente = inativo", () => {
    const r = classSlotSchema.parse({
      studioId: "6f1c1a52-6c2b-4c39-9a52-1f0f8e7c2b11",
      weekday: "1",
      startTime: "07:00",
      durationMin: "60",
      title: "Hatha",
    });
    expect(r.active).toBe(false);
  });

  it("rejeita horário inválido", () => {
    expect(classSlotSchema.safeParse({ startTime: "25:00" }).success).toBe(false);
  });
});

describe("linkSchema", () => {
  const base = { kind: "BUTTON", label: "Site", url: "https://x.com", icon: "", startsAt: "", endsAt: "" };

  it("aceita mailto e tel", () => {
    expect(linkSchema.safeParse({ ...base, url: "mailto:a@b.com" }).success).toBe(true);
    expect(linkSchema.safeParse({ ...base, url: "tel:+5511999999999" }).success).toBe(true);
  });

  it("rejeita javascript:", () => {
    expect(linkSchema.safeParse({ ...base, url: "javascript:alert(1)" }).success).toBe(false);
  });

  it("rejeita ícone fora da coleção", () => {
    expect(linkSchema.safeParse({ ...base, icon: "nao-existe" }).success).toBe(false);
  });

  it("social exige ícone", () => {
    expect(linkSchema.safeParse({ ...base, kind: "SOCIAL" }).success).toBe(false);
    expect(linkSchema.safeParse({ ...base, kind: "SOCIAL", icon: "brand:instagram" }).success).toBe(true);
  });

  it("fim precisa ser depois do início", () => {
    const r = linkSchema.safeParse({ ...base, startsAt: "2026-11-10T10:00", endsAt: "2026-11-01T10:00" });
    expect(r.success).toBe(false);
  });
});

describe("profileSchema", () => {
  it("valida slug", () => {
    const ok = profileSchema.parse({ displayName: "Ana", slug: "Ana-Yoga", bio: "", avatarUrl: "" });
    expect(ok.slug).toBe("ana-yoga");
    expect(profileSchema.safeParse({ displayName: "Ana", slug: "a" }).success).toBe(false);
    expect(profileSchema.safeParse({ displayName: "Ana", slug: "ana yoga" }).success).toBe(false);
  });

  it("bio até 160 caracteres", () => {
    expect(profileSchema.safeParse({ displayName: "Ana", slug: "ana", bio: "x".repeat(161) }).success).toBe(false);
  });
});
