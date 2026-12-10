import type { LocalizedText } from "@/lib/catalog/types";

/** Album berisi banyak foto, artikel berisi narasi panjang. */
export type EntryKind = "album" | "article";

export interface EntryImage {
  readonly id: string;
  readonly alt: LocalizedText;
  readonly caption: LocalizedText;
  /** Alamat file foto. Null sampai foto asli tersedia (D-04); tanpa alamat, bingkai menampilkan teks alt. */
  readonly src?: string | null;
}

export interface Entry {
  /** Slug stabil, tanpa nama pribadi (BR-01). */
  readonly id: string;
  readonly menuSlug: string;
  readonly collectionSlug: string;
  readonly kind: EntryKind;
  readonly title: LocalizedText;
  /** Ringkasan pendek untuk TV, maksimal 120 karakter (BR-02). */
  readonly shortSummary: LocalizedText;
  readonly narrative: LocalizedText;
  /** Tahun peristiwa; null berarti belum bertanggal. */
  readonly year: number | null;
  /** Izin kanal galeri (BR-03). Kiosk selalu wajib berizin. */
  readonly galleryAllowed: boolean;
  readonly images: readonly EntryImage[];
}

/** Ringkasan satu koleksi untuk halaman daftar. */
export interface CollectionContent {
  readonly menuSlug: string;
  readonly collectionSlug: string;
  readonly entries: readonly Entry[];
}
