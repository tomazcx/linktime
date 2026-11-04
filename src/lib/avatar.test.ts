import { describe, expect, it } from "vitest";
import { avatarKey, isAvatarKey, keyFromMediaUrl, mediaUrl } from "./avatar";

const profileId = "0b6f6c2e-6a1c-4c1e-9d7a-2f1f3c4d5e6f";

describe("avatar keys", () => {
  it("monta chave e URL que voltam para a mesma chave", () => {
    const key = avatarKey(profileId, "AbC123_-xyz");
    expect(isAvatarKey(key)).toBe(true);
    expect(keyFromMediaUrl(mediaUrl(key))).toBe(key);
  });

  it("recusa chaves fora do padrão", () => {
    expect(isAvatarKey("../etc/passwd")).toBe(false);
    expect(isAvatarKey(`avatars/${profileId}/../x.webp`)).toBe(false);
    expect(isAvatarKey(`avatars/${profileId}/abcdefgh.png`)).toBe(false);
    expect(isAvatarKey("outra/coisa.webp")).toBe(false);
  });

  it("ignora caminhos estáticos e links externos", () => {
    expect(keyFromMediaUrl(null)).toBeNull();
    expect(keyFromMediaUrl("/avatars/ana.jpg")).toBeNull();
    expect(keyFromMediaUrl("https://exemplo.com/foto.jpg")).toBeNull();
  });
});
