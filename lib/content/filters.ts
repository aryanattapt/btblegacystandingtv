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

/** BR-08: tahun kelulusan 2006 tampil sebagai angkatan 2005/2006. */
export function formatYearLabel(graduationYear: number): string {
  return `${graduationYear - 1}/${graduationYear}`;
}

/** Urutan tampil koleksi pada halaman angkatan: tiga koleksi alumni dahulu (AC-03.2). */
const YEAR_GROUP_PRIORITY = ["class-photos", "graduation-memories", "alumni-reunions"];

export interface YearGroup {
  readonly collectionSlug: string;
  readonly entries: readonly Entry[];
}

/**
 * AC-03.2: semua materi satu angkatan, dikelompokkan per koleksi.
 * Koleksi tanpa entri tidak ditampilkan; angkatan kosong menghasilkan daftar kosong (AC-03.4).
 */
export function groupEntriesForYear(entries: readonly Entry[], year: number): readonly YearGroup[] {
  const groups = new Map<string, Entry[]>();
  for (const entry of entries) {
    if (entry.year !== year) continue;
    const bucket = groups.get(entry.collectionSlug) ?? [];
    bucket.push(entry);
    groups.set(entry.collectionSlug, bucket);
  }

  const rank = (slug: string): number => {
    const index = YEAR_GROUP_PRIORITY.indexOf(slug);
    return index === -1 ? YEAR_GROUP_PRIORITY.length : index;
  };

  return [...groups.keys()]
    .map((slug, position) => ({ slug, position }))
    .sort((a, b) => rank(a.slug) - rank(b.slug) || a.position - b.position)
    .map(({ slug }) => ({ collectionSlug: slug, entries: groups.get(slug) ?? [] }));
}

/** Parameter `from` untuk Back dari halaman angkatan, berbentuk `year/YYYY`. */
const YEAR_ORIGIN_PATTERN = /^year\/(\d{4})$/;

export function parseYearOriginParam(raw: string | readonly string[] | undefined): number | null {
  const value = Array.isArray(raw) ? raw[0] : raw;
  const match = value ? YEAR_ORIGIN_PATTERN.exec(value) : null;
  return match?.[1] ? Number(match[1]) : null;
}

/** Parameter `from` dari galeri berbentuk `menu/koleksi`; selain itu dianggap tidak valid. */
const FROM_PATTERN = /^[a-z0-9-]+\/[a-z0-9-]+$/;

export function parseFromParam(raw: string | readonly string[] | undefined): string | null {
  const value = Array.isArray(raw) ? raw[0] : raw;
  return value && FROM_PATTERN.test(value) ? value : null;
}
