import { describe, expect, it } from "vitest";
import { isNextNavigationSignal, unexpectedActionErrorMessage } from "@/lib/cms/action-errors";

describe("I-12: galat tak terduga tidak ditelan tetapi sinyal navigasi Next.js diteruskan", () => {
  it("mengenali sinyal redirect/notFound Next.js berdasarkan digest", () => {
    expect(isNextNavigationSignal({ digest: "NEXT_REDIRECT;replace;/admin/login;307;" })).toBe(true);
    expect(isNextNavigationSignal({ digest: "NEXT_NOT_FOUND" })).toBe(true);
    expect(isNextNavigationSignal({ digest: "NEXT_HTTP_ERROR_FALLBACK;404" })).toBe(true);
  });

  it("tidak menganggap galat biasa sebagai sinyal navigasi", () => {
    expect(isNextNavigationSignal(new Error("boom"))).toBe(false);
    expect(isNextNavigationSignal(null)).toBe(false);
    expect(isNextNavigationSignal("string")).toBe(false);
    expect(isNextNavigationSignal({})).toBe(false);
  });

  it("pesan galat tak terduga umum dan tidak membocorkan pesan internal", () => {
    const message = unexpectedActionErrorMessage(new Error("SQL rahasia SELECT * FROM staff"));
    expect(message).toMatch(/Isian Anda tetap utuh/);
    expect(message).not.toContain("SQL rahasia");
  });
});
