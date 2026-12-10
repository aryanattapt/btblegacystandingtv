import { SAMPLE_ENTRIES } from "./entries";
import { sortForTimeline } from "./ordering";
import type { Entry } from "./types";

/**
 * Pintu baca konten untuk lapisan UI.
 * Sumber nyata adalah CMS/PostgreSQL; sampai itu ada, dipakai data contoh.
 */
export interface ContentRepository {
  listByCollection(menuSlug: string, collectionSlug: string): Promise<readonly Entry[]>;
  getEntry(id: string): Promise<Entry | null>;
  /** Kandidat slide mode idle, sudah berurutan. */
  listPlaylist(limit: number): Promise<readonly Entry[]>;
  /** Seluruh entri yang tayang di kanal TV, untuk daftar angkatan (AC-03.1). */
  listAll(): Promise<readonly Entry[]>;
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

export function createStaticContentRepository(
  entries: readonly Entry[] = SAMPLE_ENTRIES,
): ContentRepository {
  const playlistSource = entries.filter((entry) => entry.kind === "album" && entry.images.length > 0);

  return {
    async listByCollection(menuSlug, collectionSlug) {
      const matches = entries.filter(
        (entry) => entry.menuSlug === menuSlug && entry.collectionSlug === collectionSlug,
      );
      return orderCollectionEntries(collectionSlug, matches);
    },
    async getEntry(id) {
      return entries.find((entry) => entry.id === id) ?? null;
    },
    async listPlaylist(limit) {
      if (limit <= 0) return [];
      return playlistSource.slice(0, limit);
    },
    async listAll() {
      return entries;
    },
  };
}

/** Sumber data konten, dikendalikan env CONTENT_SOURCE. */
export function getContentRepository(): ContentRepository {
  const source = process.env.CONTENT_SOURCE ?? "static";

  if (source === "postgres") {
    throw new Error(
      "CONTENT_SOURCE=postgres belum siap: lapisan Postgres menunggu adapter data dari Tech Lead. Gunakan CONTENT_SOURCE=static.",
    );
  }

  return createStaticContentRepository();
}
