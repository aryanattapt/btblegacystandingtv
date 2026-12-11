import { afterEach, describe, expect, it } from "vitest";
import { GET } from "@/app/gallery/api/entries/[id]/status/route";
import { SAMPLE_ENTRIES } from "@/lib/content/entries";
import { getGalleryDictionary } from "@/lib/gallery/dictionary";
import {
  filterGalleryYearEntries,
  findGalleryEntry,
  isGalleryPublicActive,
  listGalleryByCollection,
  listGalleryEntries,
} from "@/lib/gallery/visibility";

function callStatus(id: string) {
  return GET(new Request(`http://localhost/gallery/api/entries/${id}/status`), {
    params: Promise.resolve({ id }),
  });
}

describe("Galeri HP · visibilitas & izin kanal (BR-03, AC-05.4)", () => {
  const originalEnabled = process.env.GALLERY_ENABLED;

  afterEach(() => {
    if (originalEnabled === undefined) delete process.env.GALLERY_ENABLED;
    else process.env.GALLERY_ENABLED = originalEnabled;
  });

  it("menyembunyikan seluruh entri saat GALLERY_ENABLED nonaktif", async () => {
    process.env.GALLERY_ENABLED = "false";
    expect(isGalleryPublicActive()).toBe(false);
    expect(await listGalleryEntries()).toEqual([]);
    expect(await listGalleryByCollection("our-history", "the-beginning")).toEqual([]);
    expect(await findGalleryEntry("first-campus-1996")).toBeNull();
  });

  it("hanya menampilkan entri berizin gallery saat GALLERY_ENABLED=true", async () => {
    process.env.GALLERY_ENABLED = "true";
    expect(isGalleryPublicActive()).toBe(true);

    const allowed = await listGalleryEntries();
    expect(allowed.length).toBeGreaterThan(0);
    expect(allowed.every((entry) => entry.galleryAllowed)).toBe(true);

    // sports-2016 memiliki galleryAllowed=false pada data contoh
    expect(await findGalleryEntry("sports-2016")).toBeNull();
    expect(await findGalleryEntry("first-campus-1996")).not.toBeNull();
  });

  it("endpoint status galeri menghormati flag dan mengirim Cache-Control no-store", async () => {
    process.env.GALLERY_ENABLED = "true";
    const okRes = await callStatus("first-campus-1996");
    expect(okRes.status).toBe(200);
    expect(okRes.headers.get("Cache-Control")).toBe("no-store");
    expect(await okRes.json()).toEqual({ available: true });

    const forbiddenRes = await callStatus("sports-2016");
    expect(await forbiddenRes.json()).toEqual({ available: false });

    process.env.GALLERY_ENABLED = "false";
    const disabledRes = await callStatus("first-campus-1996");
    expect(await disabledRes.json()).toEqual({ available: false });
  });
});

describe("Galeri HP · filter kombinasi angkatan & koleksi (AC-03.2, AC-03.4)", () => {
  const galleryOnly = SAMPLE_ENTRIES.filter((entry) => entry.galleryAllowed);

  it("memfilter menurut tahun saja, koleksi saja, maupun keduanya", () => {
    const byYear = filterGalleryYearEntries(galleryOnly, 2006, null);
    expect(byYear.map((e) => e.id)).toEqual(["class-photos-2005"]);

    const byCol = filterGalleryYearEntries(galleryOnly, null, "class-photos");
    expect(byCol.map((e) => e.id)).toEqual(["class-photos-2005", "class-photos-2018"]);

    const combined = filterGalleryYearEntries(galleryOnly, 2018, "class-photos");
    expect(combined.map((e) => e.id)).toEqual(["class-photos-2018"]);

    const empty = filterGalleryYearEntries(galleryOnly, 2006, "alumni-reunions");
    expect(empty).toEqual([]);
  });
});

describe("Galeri HP · kamus dwibahasa EN/ID (AC-04.1)", () => {
  it("memiliki kunci yang sama dan terisi pada kedua bahasa", () => {
    const en = getGalleryDictionary("en");
    const id = getGalleryDictionary("id");
    expect(Object.keys(id).sort()).toEqual(Object.keys(en).sort());
    for (const value of [...Object.values(en), ...Object.values(id)]) {
      expect(value.trim()).not.toBe("");
    }
  });
});
