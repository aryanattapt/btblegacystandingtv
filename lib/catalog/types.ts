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
  /** Keterangan singkat pada baris koleksi (Penpot `TV CollectionRow` & header koleksi). */
  readonly description: LocalizedText;
  /** true bila koleksi baru tersedia pada fase P1 dan flag-nya mati secara default. */
  readonly p1?: boolean;
  /** Foto thumbnail baris koleksi (jalur di `public/`). Tanpa foto, baris memakai latar netral. */
  readonly thumbSrc?: string;
}

/** Pintasan tambahan di bawah daftar koleksi (mis. TV-03a Alumni Gallery → tampilan angkatan). */
export interface MenuShortcut {
  readonly slug: string;
  /** Jalur tujuan tanpa query `?lang=`, mis. `/kiosk/year`. */
  readonly href: string;
  readonly title: LocalizedText;
  readonly description: LocalizedText;
  readonly thumbSrc?: string;
}

export interface MainMenu {
  /** Slug tetap sesuai katalog P0 Spec G1 §3.1. */
  readonly slug: string;
  /** Urutan tampil di Home, mulai dari 1. */
  readonly order: number;
  readonly title: LocalizedText;
  /** Label pendek untuk kartu Home 3x2 (Penpot TV-02: "Memories", "People of BTB"). */
  readonly shortTitle?: LocalizedText;
  readonly tagline: LocalizedText;
  /** Foto sampul kartu Home (jalur di `public/`). */
  readonly coverSrc?: string;
  readonly collections: readonly Collection[];
  /** Tampilan/pintasan tambahan sesuai Spec G1 §3.1 (bukan koleksi editorial). */
  readonly shortcuts?: readonly MenuShortcut[];
}
