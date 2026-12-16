import { orderCollectionEntries } from "@/lib/content/ordering";
import type { ContentRepository } from "@/lib/content/repository";
import type { Entry } from "@/lib/content/types";
import { resolveActivePlaylist } from "./workflow";
import type { CmsEntry, CmsState } from "./types";

// CmsEntry dipakai pada penanda izin kiosk di bawah.
import type { CmsStore } from "./store";

/** Apakah entri CMS boleh tayang di kanal kiosk (published + izin kiosk aktif). */
export function isKioskPublished(entry: CmsEntry): boolean {
  return entry.status === "published" && Boolean(entry.permissions.kiosk);
}

/** Memetakan entri CMS ke bentuk baca yang dipakai halaman TV dan Galeri HP. */
export function cmsEntryToContent(entry: CmsEntry): Entry {
  return {
    id: entry.id,
    menuSlug: entry.menuSlug,
    collectionSlug: entry.collectionSlug,
    kind: entry.kind,
    title: entry.title,
    shortSummary: entry.shortSummary,
    narrative: entry.narrative,
    year: entry.year,
    galleryAllowed: Boolean(entry.permissions.gallery),
    images: entry.images.map((image) => ({
      id: image.id,
      alt: image.alt,
      caption: image.caption,
      src: image.src ?? null,
    })),
  };
}

/**
 * ContentRepository yang membaca konten CMS yang sudah terbit.
 * Dipilih lewat `CONTENT_SOURCE=cms`. Entri yang dicabut atau diarsipkan langsung
 * tidak muncul lagi, sehingga layar TV dan Galeri HP bersih dalam <=60 detik (BR-04).
 */
export function createCmsContentRepository(store: Pick<CmsStore, "read">): ContentRepository {
  const published = (state: CmsState): readonly Entry[] =>
    state.entries.filter(isKioskPublished).map(cmsEntryToContent);

  return {
    async listByCollection(menuSlug, collectionSlug) {
      const state = await store.read();
      const matches = published(state).filter(
        (entry) => entry.menuSlug === menuSlug && entry.collectionSlug === collectionSlug,
      );
      return orderCollectionEntries(collectionSlug, matches);
    },
    async getEntry(id) {
      const state = await store.read();
      return published(state).find((entry) => entry.id === id) ?? null;
    },
    async listPlaylist(limit) {
      if (limit <= 0) return [];
      const state = await store.read();
      return resolveActivePlaylist(state).slice(0, limit).map(cmsEntryToContent);
    },
    async listAll() {
      const state = await store.read();
      return published(state);
    },
  };
}
