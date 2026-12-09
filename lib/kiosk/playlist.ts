import type { IdleSlide } from "./idle";

/**
 * Playlist mode idle dibaca dari CMS (Publisher mengatur urutan slide).
 * Koleksi playlist belum ada di repo ini, jadi sampai lapisan data siap
 * fungsi ini mengembalikan daftar kosong dan layar merek yang tampil (AC-01.3).
 */
export async function loadIdleSlides(): Promise<readonly IdleSlide[]> {
  return [];
}

/** Flag Galeri HP: default mati sesuai Spec G1 §3 dan BR-07. */
export function isGalleryEnabled(): boolean {
  return process.env.GALLERY_ENABLED === "true";
}

export function galleryHomeUrl(): string | null {
  const base = process.env.GALLERY_PUBLIC_URL;
  if (!base) return null;
  return `${base.replace(/\/$/, "")}/gallery`;
}
