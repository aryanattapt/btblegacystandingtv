import { describe, expect, it } from "vitest";
import { isEntryDetailPath, navBarVariant, shouldShowPhoneAccess } from "@/lib/kiosk/qr";
import { buildNavItems } from "@/lib/kiosk/nav";
import { getDictionary } from "@/lib/i18n/dictionary";

/** Rute layar Standing TV yang bukan detail konten/album (Spec v1.2 BR-07). */
const NON_DETAIL_PATHS = [
  "/kiosk",
  "/kiosk/idle",
  "/kiosk/menu/our-history",
  "/kiosk/menu/our-history/school-timeline",
  "/kiosk/year",
  "/kiosk/year/2006",
];

describe("aturan tampil QR & tombol On your phone (Spec v1.2 BR-07, AC-05.1)", () => {
  it("hanya rute detail konten/album yang dikenali sebagai detail", () => {
    expect(isEntryDetailPath("/kiosk/entry/first-campus-1996")).toBe(true);
    expect(isEntryDetailPath("/kiosk/entry/first-campus-1996/")).toBe(true);
    for (const path of NON_DETAIL_PATHS) {
      expect(isEntryDetailPath(path)).toBe(false);
    }
    expect(isEntryDetailPath("/kiosk/entry/")).toBe(false);
    expect(isEntryDetailPath("/kiosk/entry/a/b")).toBe(false);
  });

  it("menyembunyikan QR & On your phone di Idle, Home, submenu, daftar koleksi, dan halaman angkatan", () => {
    for (const path of NON_DETAIL_PATHS) {
      expect(shouldShowPhoneAccess(path, true)).toBe(false);
      expect(navBarVariant(path, true)).toBe("standard");
    }
  });

  it("menampilkan QR & On your phone hanya di detail saat Galeri HP aktif", () => {
    const detail = "/kiosk/entry/first-campus-1996";
    expect(shouldShowPhoneAccess(detail, true)).toBe(true);
    expect(navBarVariant(detail, true)).toBe("detail");
    expect(shouldShowPhoneAccess(detail, false)).toBe(false);
    expect(navBarVariant(detail, false)).toBe("standard");
  });
});

describe("susunan tombol bilah navigasi bawah (DESIGN.md v1.3 §4a)", () => {
  const dictionary = getDictionary("en");

  function keysAt(path: string, galleryEnabled: boolean) {
    const items = buildNavItems({
      locale: "en",
      currentPath: path,
      backHref: path === "/kiosk" ? undefined : "/kiosk",
      showOnPhone: shouldShowPhoneAccess(path, galleryEnabled),
    });
    return items.map((item) => item.key);
  }

  it("memakai 4 tombol (Back, Home, Find Your Year, Language) di semua layar non-detail", () => {
    for (const path of NON_DETAIL_PATHS) {
      const items = buildNavItems({
        locale: "en",
        currentPath: path,
        backHref: path === "/kiosk" ? undefined : "/kiosk",
        showOnPhone: shouldShowPhoneAccess(path, true),
      });
      expect(items.map((item) => item.key)).toEqual(["back", "home", "findYear", "language"]);
      expect(items.some((item) => item.key === "onPhone")).toBe(false);
    }
  });

  it("memakai 5 tombol termasuk On your phone hanya di detail saat Galeri HP aktif", () => {
    expect(keysAt("/kiosk/entry/first-campus-1996", true)).toEqual([
      "back",
      "home",
      "findYear",
      "onPhone",
      "language",
    ]);
    expect(keysAt("/kiosk/entry/first-campus-1996", false)).toEqual([
      "back",
      "home",
      "findYear",
      "language",
    ]);
  });

  it("menonaktifkan Back di Home dan menandai halaman aktif", () => {
    const home = buildNavItems({ locale: "en", currentPath: "/kiosk", showOnPhone: false });
    expect(home.find((item) => item.key === "back")).toMatchObject({ href: null, disabled: true });
    expect(home.find((item) => item.key === "home")).toMatchObject({ current: true });

    const year = buildNavItems({ locale: "en", currentPath: "/kiosk/year", backHref: "/kiosk", showOnPhone: false });
    expect(year.find((item) => item.key === "findYear")).toMatchObject({
      href: "/kiosk/year?lang=en",
      current: true,
      emphasis: "gold",
    });
  });

  it("mempertahankan query filter saat ganti bahasa", () => {
    const items = buildNavItems({
      locale: "id",
      currentPath: "/kiosk/year",
      currentQuery: { year: "2006" },
      showOnPhone: false,
    });
    expect(items.find((item) => item.key === "language")?.href).toBe("/kiosk/year?lang=en&year=2006");
  });

  it("label tombol tersedia di kedua bahasa", () => {
    expect(dictionary.navOnPhone).toBe("On your phone");
    expect(getDictionary("id").navOnPhone).toBe("Buka di HP");
  });
});
