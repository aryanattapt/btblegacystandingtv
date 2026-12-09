import { describe, expect, it } from "vitest";
import { getDictionary, nextLocale } from "@/lib/i18n/dictionary";
import { DEFAULT_LOCALE, isLocale, resolveLocale } from "@/lib/i18n/locale";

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
});
