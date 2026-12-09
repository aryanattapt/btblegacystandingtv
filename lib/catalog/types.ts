import type { Locale } from "@/lib/i18n/locale";

/**
 * Teks dwibahasa. BR-02 mewajibkan kedua bahasa terisi sebelum terbit,
 * jadi tipe ini memaksa keduanya ada sejak level data.
 */
export type LocalizedText = Record<Locale, string>;

export interface Collection {
  /** Slug tetap, tanpa nama pribadi (BR-01). */
  readonly slug: string;
  readonly title: LocalizedText;
  /** true bila koleksi baru tersedia pada fase P1 dan flag-nya mati secara default. */
  readonly p1?: boolean;
}

export interface MainMenu {
  /** Slug tetap sesuai katalog P0 Spec G1 §3.1. */
  readonly slug: string;
  /** Urutan tampil di Home, mulai dari 1. */
  readonly order: number;
  readonly title: LocalizedText;
  readonly tagline: LocalizedText;
  readonly collections: readonly Collection[];
}
