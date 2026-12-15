import type { Entry } from "./types";

/**
 * AC-02.2: entri berurutan dari tahun terlama ke terbaru,
 * dan entri tanpa tahun diletakkan paling akhir.
 */
export function sortForTimeline(entries: readonly Entry[]): readonly Entry[] {
  return [...entries].sort((a, b) => {
    if (a.year === null && b.year === null) return a.id.localeCompare(b.id);
    if (a.year === null) return 1;
    if (b.year === null) return -1;
    if (a.year !== b.year) return a.year - b.year;
    return a.id.localeCompare(b.id);
  });
}

/** Membatasi panjang ringkasan TV agar tidak melebihi 120 karakter (BR-02). */
export function clampTvSummary(text: string, limit = 120): string {
  const clean = text.trim().replace(/\s+/g, " ");
  if (clean.length <= limit) return clean;
  return `${clean.slice(0, limit - 1).trimEnd()}…`;
}

/**
 * Koleksi yang tampil sebagai linimasa dan diurutkan menurut tahun (AC-02.2).
 * Koleksi lain mempertahankan urutan masukan dari CMS.
 */
const TIMELINE_COLLECTIONS = new Set(["school-timeline", "milestones"]);

export function orderCollectionEntries(
  collectionSlug: string,
  entries: readonly Entry[],
): readonly Entry[] {
  return TIMELINE_COLLECTIONS.has(collectionSlug) ? sortForTimeline(entries) : entries;
}
