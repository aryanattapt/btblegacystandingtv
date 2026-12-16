import { readFileSync } from "node:fs";
import { join } from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import { isMockOidcEnabled } from "@/lib/cms/oidc";
import { SESSION_TTL_MS, createSessionToken, verifySessionToken } from "@/lib/cms/session";

const ORIGINAL = {
  nodeEnv: process.env.NODE_ENV,
  mock: process.env.ADMIN_MOCK_OIDC,
  secret: process.env.ADMIN_SESSION_SECRET,
};

function restore(key: "NODE_ENV" | "ADMIN_MOCK_OIDC" | "ADMIN_SESSION_SECRET") {
  const value = ORIGINAL[key === "NODE_ENV" ? "nodeEnv" : key === "ADMIN_MOCK_OIDC" ? "mock" : "secret"];
  const env = process.env as Record<string, string | undefined>;
  if (value === undefined) delete env[key];
  else env[key] = value;
}

afterEach(() => {
  restore("NODE_ENV");
  restore("ADMIN_MOCK_OIDC");
  restore("ADMIN_SESSION_SECRET");
});

describe("B-01: login mock tidak boleh aktif di produksi", () => {
  it("mematikan mock di produksi walau ADMIN_MOCK_OIDC=true", () => {
    (process.env as Record<string, string>).NODE_ENV = "production";
    process.env.ADMIN_MOCK_OIDC = "true";
    expect(isMockOidcEnabled()).toBe(false);
  });

  it("mematikan mock di produksi walau env tidak diisi", () => {
    (process.env as Record<string, string>).NODE_ENV = "production";
    delete process.env.ADMIN_MOCK_OIDC;
    expect(isMockOidcEnabled()).toBe(false);
  });

  it(".env.example tidak menyalakan mock secara bawaan", () => {
    const example = readFileSync(join(process.cwd(), ".env.example"), "utf8");
    const line = example.split(/\r?\n/).find((row) => row.trim().startsWith("ADMIN_MOCK_OIDC="));
    expect(line?.trim()).toBe("ADMIN_MOCK_OIDC=false");
  });
});

describe("I-09: ADMIN_SESSION_SECRET wajib di produksi", () => {
  it("menolak membuat token di produksi tanpa secret yang memadai", () => {
    (process.env as Record<string, string>).NODE_ENV = "production";
    delete process.env.ADMIN_SESSION_SECRET;
    expect(() => createSessionToken("staff-editor", 1_800_000_000_000)).toThrow(/ADMIN_SESSION_SECRET/);
  });

  it("menolak secret pendek di produksi", () => {
    (process.env as Record<string, string>).NODE_ENV = "production";
    process.env.ADMIN_SESSION_SECRET = "pendek";
    expect(() => createSessionToken("staff-editor", 1_800_000_000_000)).toThrow(/ADMIN_SESSION_SECRET/);
  });

  it("menerima secret cukup panjang di produksi", () => {
    (process.env as Record<string, string>).NODE_ENV = "production";
    process.env.ADMIN_SESSION_SECRET = "0123456789abcdef0123456789abcdef";
    const now = 1_800_000_000_000;
    const token = createSessionToken("staff-editor", now);
    expect(verifySessionToken(token, now + SESSION_TTL_MS - 1)).toBe("staff-editor");
  });
});
