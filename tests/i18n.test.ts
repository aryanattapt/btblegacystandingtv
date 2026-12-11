import { describe, expect, it } from "vitest";
import { getDictionary, nextLocale } from "@/lib/i18n/dictionary";
import { buildLanguageSwitchHref, DEFAULT_LOCALE, isLocale, resolveLocale } from "@/lib/i18n/locale";

describe("bahasa (BR-02 & AC-04)", () => {
  it("memakai EN sebagai bahasa bawaan", () => {
    expect(DEFAULT_LOCALE).toBe("en");
    expect(resolveLocale(undefined)).toBe("en");
  });

  it("menerima lang=en dan lang=id, menolak nilai asing", () => {
    expect(resolveLocale("id")).toBe("id");
    expect(resolveLocale(["id", "en"])).toBe("id");
    expect(resolveLocale("fr")).toBe("en");
    expect(isLocale("fr")).toBe(false);
  });

  it("menukar bahasa dua arah", () => {
    expect(nextLocale("en")).toBe("id");
    expect(nextLocale("id")).toBe("en");
  });

  it("menyediakan kunci yang sama pada kedua kamus", () => {
    const en = Object.keys(getDictionary("en")).sort();
    const id = Object.keys(getDictionary("id")).sort();
    expect(id).toEqual(en);
  });

  it("menerjemahkan label navigasi utama", () => {
    expect(getDictionary("en").navHome).toBe("Home");
    expect(getDictionary("id").navHome).toBe("Beranda");
    expect(getDictionary("id").homeCollectionUnit).toBe("koleksi");
    expect(getDictionary("en").homeCollectionUnit).toBe("collections");
  });

  it("mempertahankan query filter dan asal saat berpindah bahasa (AC-04.1)", () => {
    expect(
      buildLanguageSwitchHref("/kiosk/menu/alumni-gallery/class-photos", "id", { year: "2006" }),
    ).toBe("/kiosk/menu/alumni-gallery/class-photos?lang=id&year=2006");

    expect(
      buildLanguageSwitchHref("/kiosk/entry/class-photos-2005", "id", { from: "year/2006", year: undefined }),
    ).toBe("/kiosk/entry/class-photos-2005?lang=id&from=year%2F2006");

    expect(buildLanguageSwitchHref("/kiosk", "en")).toBe("/kiosk?lang=en");
  });
});
