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

/**
 * Metadata untuk template detail TV-43 sampai TV-45. Template dipilih dari menu induk,
 * jadi setiap bagian di sini opsional; bagian yang kosong tidak ditampilkan.
 * Nama orang tidak dipakai (BR-01): penerima dan tokoh dikenali dari peran atau urutan.
 */
export interface EntryDetails {
  /** Baris di bawah judul, mis. "Alumna · Peneliti kualitas air". */
  readonly meta: LocalizedText;
  /** Kutipan dan atribusinya (template Profil). */
  readonly quote?: { readonly text: LocalizedText; readonly attribution: LocalizedText };
  /** Label pendek berbentuk chip (template Profil). */
  readonly tags?: readonly LocalizedText[];
  /** Penerima atau peserta (template Prestasi). */
  readonly recipients?: readonly { readonly name: LocalizedText; readonly role: LocalizedText }[];
  /** Fakta singkat (template Tokoh). Labelnya diambil dari kamus. */
  readonly facts?: readonly { readonly label: "role" | "years" | "knownFor"; readonly value: LocalizedText }[];
  /** Lini masa (template Tokoh). */
  readonly timeline?: readonly { readonly year: string; readonly event: LocalizedText }[];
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
  /** Metadata template detail; hanya dipakai pada koleksi yang punya template. */
  readonly details?: EntryDetails;
}

/** Ringkasan satu koleksi untuk halaman daftar. */
export interface CollectionContent {
  readonly menuSlug: string;
  readonly collectionSlug: string;
  readonly entries: readonly Entry[];
}
