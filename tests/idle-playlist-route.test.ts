import { describe, expect, it } from "vitest";
import { GET } from "@/app/kiosk/api/playlist/route";
import { clampSlideIndex, parseIdleSlidesResponse } from "@/lib/kiosk/idle";

describe("GET /kiosk/api/playlist (AC-01.3 & AC-09.2)", () => {
  it("mengembalikan daftar slide berizin dengan Cache-Control no-store", async () => {
    const response = await GET();

    expect(response.status).toBe(200);
    expect(response.headers.get("Cache-Control")).toBe("no-store");

    const body: unknown = await response.json();
    const parsed = parseIdleSlidesResponse(response.ok, body);
    expect(parsed).not.toBeNull();
    expect(parsed!.length).toBeGreaterThan(0);
  });
});

describe("parseIdleSlidesResponse & clampSlideIndex", () => {
  it("menolak respons gagal atau bentuk data tak dikenal agar layar merek aktif", () => {
    expect(parseIdleSlidesResponse(false, { slides: [] })).toBeNull();
    expect(parseIdleSlidesResponse(true, null)).toBeNull();
    expect(parseIdleSlidesResponse(true, { slides: "bukan-array" })).toBeNull();
    expect(parseIdleSlidesResponse(true, { slides: [{ id: 123 }] })).toBeNull();
  });

  it("menerima array slide kosong sebagai sinyal tidak ada konten aktif", () => {
    expect(parseIdleSlidesResponse(true, { slides: [] })).toEqual([]);
  });

  it("menjaga indeks tetap berada di rentang saat playlist menyusut", () => {
    expect(clampSlideIndex(4, 2)).toBe(1);
    expect(clampSlideIndex(0, 0)).toBe(0);
    expect(clampSlideIndex(-3, 5)).toBe(0);
    expect(clampSlideIndex(Number.NaN, 3)).toBe(0);
  });
});
