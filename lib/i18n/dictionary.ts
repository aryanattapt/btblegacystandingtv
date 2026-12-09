import { DEFAULT_LOCALE, type Locale } from "./locale";

export interface Dictionary {
  readonly idleTouch: string;
  readonly idleScanHint: string;
  readonly idleScanDisabled: string;
  readonly idleNowShowing: string;
  readonly idlePreparing: string;
  readonly homeEyebrow: string;
  readonly homeTitle: string;
  readonly homeSubtitle: string;
  readonly homeCollectionUnit: string;
  readonly menuEmpty: string;
  readonly menuEmptyHint: string;
  readonly menuBack: string;
  readonly navHome: string;
  readonly navBack: string;
  readonly navFindYear: string;
  readonly navOnPhone: string;
  readonly navLanguage: string;
  readonly navBackDisabled: string;
  readonly loading: string;
  readonly errorTitle: string;
  readonly errorHint: string;
  readonly p1Badge: string;
  readonly languageName: string;
  readonly comingSoon: string;
}

const en: Dictionary = {
  idleTouch: "Touch the screen to explore",
  idleScanHint: "Scan to open the gallery on your phone",
  idleScanDisabled: "Gallery on phone is temporarily unavailable",
  idleNowShowing: "Now showing",
  idlePreparing: "Preparing the archive for you",
  homeEyebrow: "BTB School · Est. 1986",
  homeTitle: "Our People. Our Journey.",
  homeSubtitle: "Choose a chapter to explore",
  homeCollectionUnit: "collections",
  menuEmpty: "No stories published here yet",
  menuEmptyHint: "This collection will be available once the school publishes it.",
  menuBack: "Back to Home",
  navHome: "Home",
  navBack: "Back",
  navFindYear: "Find Your Year",
  navOnPhone: "On your phone",
  navLanguage: "Language",
  navBackDisabled: "You are already at Home",
  loading: "Loading the archive",
  errorTitle: "The archive could not be loaded",
  errorHint: "Please wait a moment. The screen will try again shortly.",
  p1Badge: "P1",
  languageName: "English",
  comingSoon: "Coming in the next release",
};

const id: Dictionary = {
  idleTouch: "Sentuh layar untuk menjelajah",
  idleScanHint: "Pindai untuk membuka galeri di HP Anda",
  idleScanDisabled: "Galeri di HP sedang tidak tersedia",
  idleNowShowing: "Sedang tayang",
  idlePreparing: "Menyiapkan arsip untuk Anda",
  homeEyebrow: "BTB School · Berdiri sejak 1986",
  homeTitle: "Kisah Kami, Perjalanan Kita.",
  homeSubtitle: "Pilih bab untuk dijelajahi",
  homeCollectionUnit: "koleksi",
  menuEmpty: "Belum ada cerita yang diterbitkan di sini",
  menuEmptyHint: "Koleksi ini akan tersedia setelah sekolah menerbitkannya.",
  menuBack: "Kembali ke Beranda",
  navHome: "Beranda",
  navBack: "Kembali",
  navFindYear: "Cari Angkatan",
  navOnPhone: "Buka di HP",
  navLanguage: "Bahasa",
  navBackDisabled: "Anda sudah di Beranda",
  loading: "Memuat arsip",
  errorTitle: "Arsip tidak dapat dimuat",
  errorHint: "Mohon tunggu sebentar. Layar akan mencoba lagi.",
  p1Badge: "P1",
  languageName: "Indonesia",
  comingSoon: "Hadir di rilis berikutnya",
};

const DICTIONARIES: Record<Locale, Dictionary> = { en, id };

export function getDictionary(locale: Locale): Dictionary {
  return DICTIONARIES[locale] ?? DICTIONARIES[DEFAULT_LOCALE];
}

export function nextLocale(locale: Locale): Locale {
  return locale === "en" ? "id" : "en";
}
