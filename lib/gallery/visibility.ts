import { getContentRepository } from "@/lib/content/repository";
import type { Entry } from "@/lib/content/types";
import { isGalleryEnabled } from "@/lib/kiosk/playlist";

/**
 * Satu-satunya gerbang visibilitas untuk kanal Galeri HP (`/gallery/*`).
 * Seluruh halaman dan endpoint galeri wajib melewati modul ini agar izin kanal `gallery`
 * dan flag `GALLERY_ENABLED` selalu konsisten (BR-03, BR-07, AC-05.4).
 */
export function isGalleryPublicActive(): boolean {
  return isGalleryEnabled();
}

export async function listGalleryEntries(): Promise<readonly Entry[]> {
  if (!isGalleryPublicActive()) return [];
  const all = await getContentRepository().listAll();
  return all.filter((entry) => entry.galleryAllowed);
}

export async function listGalleryByCollection(
  menuSlug: string,
  collectionSlug: string,
): Promise<readonly Entry[]> {
  if (!isGalleryPublicActive()) return [];
  const entries = await getContentRepository().listByCollection(menuSlug, collectionSlug);
  return entries.filter((entry) => entry.galleryAllowed);
}

export async function findGalleryEntry(id: string): Promise<Entry | null> {
  if (!isGalleryPublicActive()) return null;
  const entry = await getContentRepository().getEntry(id);
  if (!entry || !entry.galleryAllowed) return null;
  return entry;
}

/**
 * Filter kombinasi angkatan + koleksi untuk Galeri HP (AC-03.2 & AC-03.4).
 * Nilai null berarti semua angkatan / semua koleksi.
 */
export function filterGalleryYearEntries(
  entries: readonly Entry[],
  year: number | null,
  collectionSlug: string | null,
): readonly Entry[] {
  return entries.filter((entry) => {
    if (year !== null && entry.year !== year) return false;
    if (collectionSlug !== null && entry.collectionSlug !== collectionSlug) return false;
    return true;
  });
}
