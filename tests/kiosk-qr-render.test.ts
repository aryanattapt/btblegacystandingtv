import { mkdtemp, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { IdleScreen } from "@/app/kiosk/_components/IdleScreen";
import { DetailPanel } from "@/app/kiosk/_components/EntryDetailScreen";
import KioskHomePage from "@/app/kiosk/page";
import MenuPage from "@/app/kiosk/menu/[slug]/page";
import CollectionPage from "@/app/kiosk/menu/[slug]/[collection]/page";
import YearPage from "@/app/kiosk/year/page";
import EntryPage from "@/app/kiosk/entry/[id]/page";
import { getDictionary } from "@/lib/i18n/dictionary";

const ORIGINAL_ENV = {
  enabled: process.env.GALLERY_ENABLED,
  url: process.env.GALLERY_PUBLIC_URL,
};

beforeEach(() => {
  process.env.GALLERY_ENABLED = "true";
  process.env.GALLERY_PUBLIC_URL = "https://gallery.example.com";
});

afterEach(() => {
  if (ORIGINAL_ENV.enabled === undefined) delete process.env.GALLERY_ENABLED;
  else process.env.GALLERY_ENABLED = ORIGINAL_ENV.enabled;
  if (ORIGINAL_ENV.url === undefined) delete process.env.GALLERY_PUBLIC_URL;
  else process.env.GALLERY_PUBLIC_URL = ORIGINAL_ENV.url;
});

describe("IdleScreen tanpa QR walau Galeri HP aktif (Spec v1.2 AC-01.1)", () => {
  it("tidak merender kotak QR, teks pindai, atau URL galeri", () => {
    const html = renderToStaticMarkup(
      createElement(IdleScreen, {
        mode: "slideshow",
        slides: [{ id: "slide-1", title: "The Beginning", summary: "Where it started", imageUrl: null }],
        dictionary: getDictionary("en"),
        schoolName: "Bina Tunas Bangsa School",
      }),
    );

    expect(html).toContain("Touch the screen to explore");
    expect(html).not.toContain(">QR<");
    expect(html).not.toContain("Continue on your phone");
    expect(html).not.toContain("Scan to open the gallery");
    expect(html).not.toContain("gallery.example.com");
  });
});

describe("DetailPanel mempertahankan QR kontekstual di detail (AC-05.1 & AC-05.2)", () => {
  function renderPanel(qrUrl: string | null) {
    return renderToStaticMarkup(
      createElement(DetailPanel, {
        backHref: "/kiosk/menu/our-history/the-beginning",
        relatedTitle: "Back to collection",
        relatedText: "More from this collection",
        dictionary: getDictionary("en"),
        qrUrl,
      }),
    );
  }

  it("menampilkan kartu QR saat URL tersedia (galeri aktif)", () => {
    const html = renderPanel("https://gallery.example.com/gallery/entry/first-campus-1996");
    expect(html).toContain("Take this home");
    expect(html).toContain("https://gallery.example.com/gallery/entry/first-campus-1996");
  });

  it("menyembunyikan kartu QR saat galeri nonaktif (qrUrl null)", () => {
    const html = renderPanel(null);
    expect(html).not.toContain("Take this home");
    expect(html).not.toContain(">QR<");
  });
});

describe("layar non-detail tidak merender QR maupun tombol On your phone", () => {
  it("Home: tanpa panel QR, CTA Find Your Year satu kolom penuh", async () => {
    const element = await KioskHomePage({ searchParams: Promise.resolve({ lang: "en" }) });
    const html = renderToStaticMarkup(element);

    expect(html).toContain("Find Your Year");
    expect(html).not.toContain("Continue on your phone");
    expect(html).not.toContain("On your phone");
    expect(html).not.toContain(">QR<");
    expect(html).not.toContain("gallery.example.com");
    expect(html).not.toContain("grid-cols-2");
    expect(html).toContain("grid-cols-1");
  });

  it("Submenu /kiosk/menu/[slug]: 4 tombol tanpa On your phone", async () => {
    const element = await MenuPage({
      params: Promise.resolve({ slug: "our-history" }),
      searchParams: Promise.resolve({ lang: "en" }),
    });
    const html = renderToStaticMarkup(element);

    expect(html).not.toContain("On your phone");
    expect(html).not.toContain(">QR<");
    expect(html).toContain(">Home<");
  });

  it("Daftar koleksi /kiosk/menu/[slug]/[collection]: tanpa QR & On your phone", async () => {
    const element = await CollectionPage({
      params: Promise.resolve({ slug: "our-history", collection: "school-timeline" }),
      searchParams: Promise.resolve({ lang: "en" }),
    });
    const html = renderToStaticMarkup(element);

    expect(html).not.toContain("On your phone");
    expect(html).not.toContain(">QR<");
  });

  it("Find Your Year /kiosk/year: tanpa QR & On your phone", async () => {
    const element = await YearPage({ searchParams: Promise.resolve({ lang: "en" }) });
    const html = renderToStaticMarkup(element);

    expect(html).not.toContain("On your phone");
    expect(html).not.toContain(">QR<");
  });
});

describe("detail /kiosk/entry/[id] mengikuti Spec v1.2 & AC-05.2", () => {
  async function renderEntry(id: string) {
    const element = await EntryPage({
      params: Promise.resolve({ id }),
      searchParams: Promise.resolve({ lang: "en" }),
    });
    return renderToStaticMarkup(element);
  }

  it("galeri aktif: tombol On your phone & panel QR detail tampil", async () => {
    const html = await renderEntry("first-campus-1996");
    expect(html).toContain("On your phone");
    expect(html).toContain("Take this home");
    expect(html).toContain("https://gallery.example.com/gallery/entry/first-campus-1996");
  });

  it("galeri nonaktif: tombol On your phone & panel QR detail disembunyikan penuh", async () => {
    process.env.GALLERY_ENABLED = "false";
    const html = await renderEntry("first-campus-1996");
    expect(html).not.toContain("On your phone");
    expect(html).not.toContain("Take this home");
  });

  it("entri tidak tersedia (TV-12) bukan layar detail: On your phone disembunyikan", async () => {
    const html = await renderEntry("tidak-ada");
    expect(html).toContain("This item is no longer available");
    expect(html).not.toContain("On your phone");
  });
});

describe("I-02: Galeri HP aktif tetapi nol entri berizin gallery", () => {
  it("detail tidak menampilkan QR maupun On your phone", async () => {
    const dir = await mkdtemp(join(tmpdir(), "btb-kiosk-i02-"));
    const cmsFile = join(dir, "cms.json");
    const now = "2026-12-16T06:00:00.000Z";
    await writeFile(
      cmsFile,
      JSON.stringify({
        staff: [],
        audit: [],
        playlist: { version: 0, items: [], updatedAt: "", updatedBy: "" },
        entries: [
          {
            id: "cms-article-1",
            contentVersion: 1,
            revision: 1,
            status: "published",
            menuSlug: "our-history",
            collectionSlug: "milestones",
            kind: "article",
            title: { en: "CMS Article", id: "Artikel CMS" },
            shortSummary: { en: "Summary", id: "Ringkasan" },
            narrative: { en: "Narrative", id: "Narasi" },
            year: 2010,
            images: [],
            permissions: { kiosk: { evidence: "Surat", grantedAt: now, grantedBy: "staff-publisher" } },
            reviewNote: null,
            createdAt: now,
            createdBy: "staff-editor",
            updatedAt: now,
            updatedBy: "staff-publisher",
          },
        ],
      }),
      "utf8",
    );

    const prevSource = process.env.CONTENT_SOURCE;
    const prevFile = process.env.CMS_DATA_FILE;
    process.env.CONTENT_SOURCE = "cms";
    process.env.CMS_DATA_FILE = cmsFile;
    try {
      const element = await EntryPage({
        params: Promise.resolve({ id: "cms-article-1" }),
        searchParams: Promise.resolve({ lang: "en" }),
      });
      const html = renderToStaticMarkup(element);
      expect(html).toContain("CMS Article");
      expect(html).not.toContain("On your phone");
      expect(html).not.toContain("Take this home");
    } finally {
      if (prevSource === undefined) delete process.env.CONTENT_SOURCE;
      else process.env.CONTENT_SOURCE = prevSource;
      if (prevFile === undefined) delete process.env.CMS_DATA_FILE;
      else process.env.CMS_DATA_FILE = prevFile;
      await rm(dir, { recursive: true, force: true });
    }
  });
});
