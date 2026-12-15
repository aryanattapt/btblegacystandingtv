/**
 * Aturan tampil QR & tombol "On your phone" / "Buka di HP" (Spec v1.2 BR-07 / AC-05.1,
 * DESIGN.md v1.3 §4a): QR hanya tampil di halaman detail konten/album (`/kiosk/entry/[id]`)
 * dan hanya bila Galeri HP aktif. Idle, Home, submenu, daftar koleksi, dan halaman angkatan
 * tidak pernah menampilkan QR maupun tombol tersebut.
 */

const ENTRY_DETAIL_PATTERN = /^\/kiosk\/entry\/[^/]+\/?$/;

export function isEntryDetailPath(path: string): boolean {
  return ENTRY_DETAIL_PATTERN.test(path);
}

export function shouldShowPhoneAccess(path: string, galleryEnabled: boolean): boolean {
  return galleryEnabled && isEntryDetailPath(path);
}

export type NavBarVariant = "standard" | "detail";

/** "detail" = 5 tombol (dengan On your phone), "standard" = 4 tombol tanpa On your phone. */
export function navBarVariant(path: string, galleryEnabled: boolean): NavBarVariant {
  return shouldShowPhoneAccess(path, galleryEnabled) ? "detail" : "standard";
}
