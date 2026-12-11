export const LOCALES = ["en", "id"] as const;

export type Locale = (typeof LOCALES)[number];

/** Bahasa bawaan pengunjung sesuai BR-02 Spec G1. */
export const DEFAULT_LOCALE: Locale = "en";

export function isLocale(value: unknown): value is Locale {
  return typeof value === "string" && (LOCALES as readonly string[]).includes(value);
}

/** Membaca ?lang= dari query string; nilai asing jatuh ke bahasa bawaan. */
export function resolveLocale(value: string | string[] | undefined): Locale {
  const raw = Array.isArray(value) ? value[0] : value;
  return isLocale(raw) ? raw : DEFAULT_LOCALE;
}

/** Nilai ?lang= untuk bahasa tertentu. */
export function localeQuery(locale: Locale): string {
  return `lang=${locale}`;
}

/** Menyusun tautan ganti bahasa sambil mempertahankan query filter/asal halaman aktif (AC-04.1). */
export function buildLanguageSwitchHref(
  currentPath: string,
  otherLocale: Locale,
  currentQuery?: Readonly<Record<string, string | undefined>>,
): string {
  const params = new URLSearchParams();
  params.set("lang", otherLocale);
  if (currentQuery) {
    for (const [key, value] of Object.entries(currentQuery)) {
      if (key !== "lang" && value) {
        params.set(key, value);
      }
    }
  }
  return `${currentPath}?${params.toString()}`;
}
