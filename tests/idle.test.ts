import { afterEach, describe, expect, it } from "vitest";
import { nextSlideIndex, resolveIdleMode, type IdleSlide } from "@/lib/kiosk/idle";
import { galleryUrlForEntry } from "@/lib/kiosk/playlist";

const slide: IdleSlide = {
  id: "slide-1",
  title: "The Beginning",
  summary: "Where it started",
  imageUrl: null,
};

describe("mode idle (AC-01)", () => {
  it("memutar slideshow bila playlist berisi", () => {
    expect(resolveIdleMode({ slides: [slide], serviceReachable: true })).toBe("slideshow");
  });

  it("jatuh ke layar merek bila playlist kosong", () => {
    expect(resolveIdleMode({ slides: [], serviceReachable: true })).toBe("brand-fallback");
  });

  it("jatuh ke layar merek bila server tidak terjangkau walau ada slide", () => {
    expect(resolveIdleMode({ slides: [slide], serviceReachable: false })).toBe("brand-fallback");
  });

  it("memutar indeks slide dan kembali ke awal", () => {
    expect(nextSlideIndex(0, 3)).toBe(1);
    expect(nextSlideIndex(2, 3)).toBe(0);
    expect(nextSlideIndex(7, 3)).toBe(2);
  });

  it("aman untuk playlist kosong dan indeks tidak wajar", () => {
    expect(nextSlideIndex(0, 0)).toBe(0);
    expect(nextSlideIndex(-2, 3)).toBe(2);
    expect(nextSlideIndex(Number.NaN, 3)).toBe(1);
  });
});

describe("QR detail & fallback koleksi (BR-07 & AC-05.2)", () => {
  const originalEnabled = process.env.GALLERY_ENABLED;
  const originalUrl = process.env.GALLERY_PUBLIC_URL;

  afterEach(() => {
    if (originalEnabled === undefined) delete process.env.GALLERY_ENABLED;
    else process.env.GALLERY_ENABLED = originalEnabled;
    if (originalUrl === undefined) delete process.env.GALLERY_PUBLIC_URL;
    else process.env.GALLERY_PUBLIC_URL = originalUrl;
  });

  const sampleEntry = {
    id: "first-campus-1996",
    menuSlug: "our-history",
    collectionSlug: "the-beginning",
    galleryAllowed: true,
  };

  it("menyembunyikan QR saat Galeri HP nonaktif", () => {
    process.env.GALLERY_ENABLED = "false";
    process.env.GALLERY_PUBLIC_URL = "https://gallery.example.com";
    expect(galleryUrlForEntry(sampleEntry)).toBeNull();
  });

  it("mengarahkan QR ke detail saat entri berizin galeri", () => {
    process.env.GALLERY_ENABLED = "true";
    process.env.GALLERY_PUBLIC_URL = "https://gallery.example.com/";
    expect(galleryUrlForEntry(sampleEntry)).toBe("https://gallery.example.com/gallery/entry/first-campus-1996");
  });

  it("menurunkan QR ke halaman koleksi induk saat entri tidak berizin galeri (AC-05.2)", () => {
    process.env.GALLERY_ENABLED = "true";
    process.env.GALLERY_PUBLIC_URL = "https://gallery.example.com";
    expect(galleryUrlForEntry({ ...sampleEntry, galleryAllowed: false })).toBe(
      "https://gallery.example.com/gallery/our-history/the-beginning",
    );
  });

  it("menyembunyikan QR saat Galeri HP aktif tetapi nol entri berizin gallery (I-02)", () => {
    process.env.GALLERY_ENABLED = "true";
    process.env.GALLERY_PUBLIC_URL = "https://gallery.example.com";
    expect(galleryUrlForEntry(sampleEntry, false)).toBeNull();
    expect(galleryUrlForEntry({ ...sampleEntry, galleryAllowed: false }, false)).toBeNull();
  });
});
