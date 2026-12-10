import { describe, expect, it } from "vitest";
import { SAMPLE_ENTRIES } from "@/lib/content/entries";
import { clampTvSummary, sortForTimeline } from "@/lib/content/ordering";
import { createStaticContentRepository, orderCollectionEntries } from "@/lib/content/repository";
import type { Entry } from "@/lib/content/types";

function makeEntry(overrides: Partial<Entry> & Pick<Entry, "id">): Entry {
  return {
    menuSlug: "our-history",
    collectionSlug: "the-beginning",
    kind: "album",
    title: { en: "t", id: "t" },
    shortSummary: { en: "s", id: "s" },
    narrative: { en: "n", id: "n" },
    year: null,
    galleryAllowed: true,
    images: [],
    ...overrides,
  };
}

describe("sortForTimeline (AC-02.2)", () => {
  it("mengurutkan dari tahun terlama dan meletakkan entri tanpa tahun paling akhir", () => {
    const sorted = sortForTimeline([
      makeEntry({ id: "c", year: null }),
      makeEntry({ id: "b", year: 2010 }),
      makeEntry({ id: "a", year: 1996 }),
    ]);
    expect(sorted.map((entry) => entry.id)).toEqual(["a", "b", "c"]);
  });

  it("memakai id sebagai pemutus untuk tahun yang sama", () => {
    const sorted = sortForTimeline([
      makeEntry({ id: "z", year: 2000 }),
      makeEntry({ id: "m", year: 2000 }),
    ]);
    expect(sorted.map((entry) => entry.id)).toEqual(["m", "z"]);
  });

  it("tidak mengubah array masukan", () => {
    const input = [makeEntry({ id: "b", year: 2010 }), makeEntry({ id: "a", year: 1996 })];
    sortForTimeline(input);
    expect(input.map((entry) => entry.id)).toEqual(["b", "a"]);
  });
});

describe("orderCollectionEntries", () => {
  const entries = [makeEntry({ id: "b", year: 2010 }), makeEntry({ id: "a", year: 1996 })];

  it("mengurutkan koleksi linimasa", () => {
    expect(orderCollectionEntries("school-timeline", entries).map((e) => e.id)).toEqual(["a", "b"]);
    expect(orderCollectionEntries("milestones", entries).map((e) => e.id)).toEqual(["a", "b"]);
  });

  it("mempertahankan urutan masukan untuk koleksi lain", () => {
    expect(orderCollectionEntries("the-beginning", entries).map((e) => e.id)).toEqual(["b", "a"]);
  });
});

describe("clampTvSummary (BR-02)", () => {
  it("merapikan spasi dan membiarkan teks pendek apa adanya", () => {
    expect(clampTvSummary("  Satu   dua\ttiga  ")).toBe("Satu dua tiga");
  });

  it("memotong teks panjang hingga 120 karakter termasuk elipsis", () => {
    const clamped = clampTvSummary("a".repeat(200));
    expect(clamped).toHaveLength(120);
    expect(clamped.endsWith("…")).toBe(true);
  });
});

describe("createStaticContentRepository", () => {
  const repo = createStaticContentRepository([
    makeEntry({ id: "album-1", kind: "album", images: [{ id: "i", alt: { en: "a", id: "a" }, caption: { en: "c", id: "c" } }] }),
    makeEntry({ id: "album-empty", kind: "album", images: [] }),
    makeEntry({ id: "article-1", kind: "article" }),
    makeEntry({ id: "album-2", kind: "album", images: [{ id: "j", alt: { en: "a", id: "a" }, caption: { en: "c", id: "c" } }] }),
  ]);

  it("mengembalikan entri sesuai menu dan koleksi", async () => {
    const found = await repo.listByCollection("our-history", "the-beginning");
    expect(found.map((entry) => entry.id)).toEqual(["album-1", "album-empty", "article-1", "album-2"]);
    expect(await repo.listByCollection("our-history", "tidak-ada")).toEqual([]);
  });

  it("mencari entri berdasarkan id dan mengembalikan null jika tidak ada", async () => {
    expect((await repo.getEntry("article-1"))?.kind).toBe("article");
    expect(await repo.getEntry("tidak-ada")).toBeNull();
  });

  it("playlist hanya berisi album yang punya foto dan dibatasi limit", async () => {
    const playlist = await repo.listPlaylist(10);
    expect(playlist.map((entry) => entry.id)).toEqual(["album-1", "album-2"]);
    expect(await repo.listPlaylist(1)).toHaveLength(1);
    expect(await repo.listPlaylist(0)).toEqual([]);
  });
});

describe("data contoh (SAMPLE_ENTRIES)", () => {
  it("setiap ringkasan muat di layar TV (maksimal 120 karakter)", () => {
    for (const entry of SAMPLE_ENTRIES) {
      expect(entry.shortSummary.en.length, entry.id).toBeLessThanOrEqual(120);
      expect(entry.shortSummary.id.length, entry.id).toBeLessThanOrEqual(120);
    }
  });

  it("id entri unik", () => {
    const ids = SAMPLE_ENTRIES.map((entry) => entry.id);
    expect(new Set(ids).size).toBe(ids.length);
  });
});
