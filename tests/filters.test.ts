import { describe, expect, it } from "vitest";
import { formatTranslationFallback, getDictionary } from "@/lib/i18n/dictionary";
import { LOCALES } from "@/lib/i18n/locale";
import {
  filterByYear,
  listYears,
  parseFromParam,
  parseYearParam,
  pickText,
} from "@/lib/content/filters";
import type { Entry } from "@/lib/content/types";

function makeEntry(id: string, year: number | null): Entry {
  return {
    id,
    menuSlug: "alumni-gallery",
    collectionSlug: "class-photos",
    kind: "album",
    title: { en: "t", id: "t" },
    shortSummary: { en: "s", id: "s" },
    narrative: { en: "n", id: "n" },
    year,
    galleryAllowed: true,
    images: [],
  };
}

const ENTRIES = [makeEntry("a", 2005), makeEntry("b", 2018), makeEntry("c", 2005), makeEntry("d", null)];

describe("pilihan angkatan (AC-03.1)", () => {
  it("hanya menawarkan tahun yang punya entri, terbaru di atas, tanpa null", () => {
    expect(listYears(ENTRIES)).toEqual([2018, 2005]);
  });

  it("mengembalikan daftar kosong bila tidak ada entri bertahun", () => {
    expect(listYears([makeEntry("x", null)])).toEqual([]);
  });
});

describe("parseYearParam", () => {
  const available = [2018, 2005];

  it("menerima tahun yang tersedia", () => {
    expect(parseYearParam("2005", available)).toBe(2005);
    expect(parseYearParam(["2018", "2005"], available)).toBe(2018);
  });

  it("mengabaikan tahun yang tidak tersedia, kosong, atau bukan angka", () => {
    expect(parseYearParam("1999", available)).toBeNull();
    expect(parseYearParam("abc", available)).toBeNull();
    expect(parseYearParam("2005.5", available)).toBeNull();
    expect(parseYearParam(undefined, available)).toBeNull();
    expect(parseYearParam("", available)).toBeNull();
  });
});

describe("filterByYear (AC-03.2 dan AC-03.4)", () => {
  it("null berarti semua angkatan", () => {
    expect(filterByYear(ENTRIES, null)).toHaveLength(4);
  });

  it("memfilter sesuai tahun", () => {
    expect(filterByYear(ENTRIES, 2005).map((entry) => entry.id)).toEqual(["a", "c"]);
  });

  it("menghasilkan daftar kosong bila tidak ada kecocokan", () => {
    expect(filterByYear(ENTRIES, 2001)).toEqual([]);
  });
});

describe("pickText (AC-04.4)", () => {
  it("memakai bahasa yang diminta bila terisi", () => {
    expect(pickText({ en: "Hello", id: "Halo" }, "id")).toEqual({ value: "Halo", fallbackLocale: null });
  });

  it("jatuh ke bahasa lain dan menandainya bila terjemahan kosong", () => {
    expect(pickText({ en: "Hello", id: "  " }, "id")).toEqual({ value: "Hello", fallbackLocale: "en" });
  });

  it("mengembalikan string kosong bila semua bahasa kosong", () => {
    expect(pickText({ en: "", id: "" }, "en")).toEqual({ value: "", fallbackLocale: null });
  });
});

describe("formatTranslationFallback", () => {
  it("menyebut bahasa sumber dalam bahasa tampilan", () => {
    expect(formatTranslationFallback("id", "en")).toBe("Ditampilkan dalam English: terjemahan belum tersedia");
    expect(formatTranslationFallback("en", "id")).toBe("Shown in Indonesia: translation not available yet");
  });

  it("kamus tidak memuat fungsi agar aman dikirim ke komponen klien", () => {
    for (const locale of LOCALES) {
      for (const value of Object.values(getDictionary(locale))) {
        expect(typeof value).not.toBe("function");
      }
    }
  });
});

describe("parseFromParam", () => {
  it("menerima pola menu/koleksi yang aman", () => {
    expect(parseFromParam("alumni-gallery/class-photos")).toBe("alumni-gallery/class-photos");
  });

  it("menolak nilai yang bisa dipakai untuk membelokkan tautan", () => {
    expect(parseFromParam("//evil.example")).toBeNull();
    expect(parseFromParam("a/b/c")).toBeNull();
    expect(parseFromParam("a/b?x=1")).toBeNull();
    expect(parseFromParam(undefined)).toBeNull();
  });
});
