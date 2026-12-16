import { describe, expect, it, afterEach } from "vitest";
import { SESSION_TTL_MS, createSessionToken, verifySessionToken } from "@/lib/cms/session";
import { isMockOidcEnabled } from "@/lib/cms/oidc";

const NOW = 1_800_000_000_000;

describe("token sesi CMS", () => {
  it("menerima token yang dibuat untuk staf yang sama sebelum kedaluwarsa", () => {
    const token = createSessionToken("staff-editor", NOW);
    expect(verifySessionToken(token, NOW + 1_000)).toBe("staff-editor");
  });

  it("menolak token kedaluwarsa", () => {
    const token = createSessionToken("staff-editor", NOW);
    expect(verifySessionToken(token, NOW + SESSION_TTL_MS + 1)).toBeNull();
  });

  it("menolak token yang diubah atau kosong", () => {
    const token = createSessionToken("staff-editor", NOW);
    expect(verifySessionToken(`${token}x`, NOW)).toBeNull();
    expect(verifySessionToken(token.replace("staff-editor", "staff-publisher"), NOW)).toBeNull();
    expect(verifySessionToken(undefined, NOW)).toBeNull();
    expect(verifySessionToken("bukan.token.valid", NOW)).toBeNull();
  });
});

describe("flag login mock OIDC", () => {
  const original = process.env.ADMIN_MOCK_OIDC;
  afterEach(() => {
    if (original === undefined) delete process.env.ADMIN_MOCK_OIDC;
    else process.env.ADMIN_MOCK_OIDC = original;
  });

  it("mengikuti env ADMIN_MOCK_OIDC", () => {
    process.env.ADMIN_MOCK_OIDC = "true";
    expect(isMockOidcEnabled()).toBe(true);
    process.env.ADMIN_MOCK_OIDC = "false";
    expect(isMockOidcEnabled()).toBe(false);
  });
});
