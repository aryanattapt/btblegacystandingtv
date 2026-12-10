import { describe, expect, it } from "vitest";
import { formatYearLabel, groupEntriesForYear, parseYearOriginParam } from "@/lib/content/filters";
import { createStaticContentRepository } from "@/lib/content/repository";
import type { Entry } from "@/lib/content/types";

function makeEntry(id: string, collectionSlug: string, year: number | null, menuSlug = "alumni-gallery"): Entry {
  return {
    id,
    menuSlug,
    collectionSlug,
    kind: "album",
    title: { en: id, id },
    shortSummary: { en: id, id },
    narrative: { en: id, id },
    year,
    galleryAllowed: false,
    images: [],
  };
}

describe("Find Your Year (AC-03.1 & AC-03.2)", () => {
  it("menampilkan tahun kelulusan sebagai label 2005/2006 (BR-08)", () => {
    expect(formatYearLabel(2006)).toBe("2005/2006");
    expect(formatYearLabel(2007)).toBe("2006/2007");
  });

  it("menerima asal halaman angkatan dalam bentuk year/YYYY", () => {
    expect(parseYearOriginParam("year/2006")).toBe(2006);
    expect(parseYearOriginParam(["year/2007", "x"])).toBe(2007);
  });

  it("menolak asal angkatan yang tidak aman atau tidak lengkap", () => {
    expect(parseYearOriginParam("year/20060")).toBeNull();
    expect(parseYearOriginParam("year/abc")).toBeNull();
    expect(parseYearOriginParam("alumni-gallery/class-photos")).toBeNull();
    expect(parseYearOriginParam("year/2006/extra")).toBeNull();
    expect(parseYearOriginParam(undefined)).toBeNull();
  });

  it("mengelompokkan entri satu angkatan per koleksi, koleksi alumni didahulukan", () => {
    const entries = [
      makeEntry("reunion-1", "alumni-reunions", 2006),
      makeEntry("trip-1", "field-trips", 2006, "memories"),
      makeEntry("class-1", "class-photos", 2006),
      makeEntry("class-2", "class-photos", 2006),
      makeEntry("other-year", "class-photos", 2007),
    ];

    const groups = groupEntriesForYear(entries, 2006);

    expect(groups.map((group) => group.collectionSlug)).toEqual([
      "class-photos",
      "alumni-reunions",
      "field-trips",
    ]);
    expect(groups[0]?.entries.map((entry) => entry.id)).toEqual(["class-1", "class-2"]);
  });

  it("mengembalikan daftar kosong bila angkatan tidak punya entri (AC-03.4)", () => {
    expect(groupEntriesForYear([makeEntry("a", "class-photos", 2006)], 1999)).toEqual([]);
  });

  it("repositori menyediakan seluruh entri untuk daftar angkatan", async () => {
    const repo = createStaticContentRepository([makeEntry("a", "class-photos", 2006)]);
    const all = await repo.listAll();
    expect(all.map((entry) => entry.id)).toEqual(["a"]);
  });
});
