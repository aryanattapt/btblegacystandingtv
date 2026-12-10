import type { IdleSlide } from "./idle";
import { getContentRepository } from "@/lib/content/repository";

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
    imageUrl: null,
  }));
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
