import type { LocalizedText } from "@/lib/catalog/types";
import { LOCALES, type Locale } from "@/lib/i18n/locale";
import type { Entry } from "./types";

/**
 * AC-03.1: hanya angkatan yang punya entri aktif pada kanal yang ditawarkan.
 * Urutan terbaru di atas, karena galeri alumni biasanya dicari dari angkatan terbaru.
 */
export function listYears(entries: readonly Entry[]): readonly number[] {
  const years = new Set<number>();
  for (const entry of entries) {
    if (entry.year !== null) years.add(entry.year);
  }
  return [...years].sort((a, b) => b - a);
}

/**
 * Membaca ?year= dari URL. Tahun yang tidak tersedia di koleksi ini
 * diabaikan dan dianggap "All years" (null), sehingga URL asing tidak menghasilkan halaman kosong.
 */
export function parseYearParam(
  raw: string | readonly string[] | undefined,
  available: readonly number[],
): number | null {
  const value = Array.isArray(raw) ? raw[0] : raw;
  if (!value) return null;
  const year = Number(value);
  return Number.isInteger(year) && available.includes(year) ? year : null;
}

/** AC-03.2: filter tahun; null berarti semua angkatan. */
export function filterByYear(entries: readonly Entry[], year: number | null): readonly Entry[] {
  if (year === null) return entries;
  return entries.filter((entry) => entry.year === year);
}

export interface PickedText {
  readonly value: string;
  /** Bahasa yang benar-benar dipakai bila berbeda dari bahasa yang diminta; null jika tidak ada fallback. */
  readonly fallbackLocale: Locale | null;
}

/**
 * AC-04.4: bila terjemahan untuk bahasa terpilih kosong, pakai bahasa lain
 * yang tersedia dan tandai asalnya agar halaman tidak tampil kosong.
 */
export function pickText(text: LocalizedText, locale: Locale): PickedText {
  const requested = text[locale]?.trim();
  if (requested) return { value: requested, fallbackLocale: null };

  for (const candidate of LOCALES) {
    if (candidate === locale) continue;
    const value = text[candidate]?.trim();
    if (value) return { value, fallbackLocale: candidate };
  }

  return { value: "", fallbackLocale: null };
}

/** Parameter `from` dari galeri berbentuk `menu/koleksi`; selain itu dianggap tidak valid. */
const FROM_PATTERN = /^[a-z0-9-]+\/[a-z0-9-]+$/;

export function parseFromParam(raw: string | readonly string[] | undefined): string | null {
  const value = Array.isArray(raw) ? raw[0] : raw;
  return value && FROM_PATTERN.test(value) ? value : null;
}
