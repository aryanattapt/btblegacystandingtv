import type { IdleSlide } from "./idle";
import { getContentRepository } from "@/lib/content/repository";
import type { Entry } from "@/lib/content/types";

/** Jumlah maksimum slide mode idle sebelum berputar kembali. */
export const IDLE_PLAYLIST_LIMIT = 8;

/**
 * Playlist mode idle berasal dari entri album berizin kiosk yang ditandai
 * Publisher di CMS. Sampai CMS ada, sumbernya data contoh.
 */
export async function loadIdleSlides(): Promise<readonly IdleSlide[]> {
  const entries = await getContentRepository().listPlaylist(IDLE_PLAYLIST_LIMIT);

  return entries.map((entry) => ({
    id: entry.id,
    title: entry.title.en,
    summary: entry.shortSummary.en,
    // Foto pertama entri album sebagai latar slide; entri tanpa foto memakai foto idle standar.
    imageUrl: entry.images[0]?.src ?? null,
  }));
}

/** Flag Galeri HP: default mati sesuai Spec G1 §3 dan BR-07. */
export function isGalleryEnabled(): boolean {
  return process.env.GALLERY_ENABLED === "true";
}

/**
 * BR-07 / I-02: kanal Galeri HP dianggap tersedia hanya bila flag aktif DAN ada
 * minimal satu entri tayang yang berizin `gallery`. Bila nol entri, QR dan tombol
 * "On your phone" disembunyikan penuh walau flag menyala.
 */
export function hasGalleryContent(entries: readonly Entry[]): boolean {
  return entries.some((entry) => entry.galleryAllowed);
}

export async function isGalleryChannelAvailable(): Promise<boolean> {
  if (!isGalleryEnabled()) return false;
  const entries = await getContentRepository().listAll();
  return hasGalleryContent(entries);
}

function galleryBaseUrl(): string | null {
  const base = process.env.GALLERY_PUBLIC_URL?.trim();
  if (!base) return null;
  return base.replace(/\/$/, "");
}

export function galleryHomeUrl(): string | null {
  const base = galleryBaseUrl();
  return base ? `${base}/gallery` : null;
}

/**
 * BR-07 & AC-05.2: QR di layar detail mengarah ke detail galeri jika entri berizin `gallery`;
 * jika tidak berizin `gallery`, QR otomatis turun ke halaman koleksi induknya.
 * Jika Galeri HP nonaktif, belum dikonfigurasi, atau tidak ada konten berizin gallery,
 * kembalikan null (QR disembunyikan).
 */
export function galleryUrlForEntry(
  entry: Pick<Entry, "id" | "menuSlug" | "collectionSlug" | "galleryAllowed">,
  galleryHasContent = true,
): string | null {
  if (!isGalleryEnabled()) return null;
  if (!galleryHasContent) return null;
  const base = galleryBaseUrl();
  if (!base) return null;
  if (entry.galleryAllowed) {
    return `${base}/gallery/entry/${encodeURIComponent(entry.id)}`;
  }
  return `${base}/gallery/${encodeURIComponent(entry.menuSlug)}/${encodeURIComponent(entry.collectionSlug)}`;
}
