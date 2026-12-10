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
  readonly homeIntro: string;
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
  readonly entryBackToCollection: string;
  readonly photosUnit: string;
  readonly previousPhoto: string;
  readonly nextPhoto: string;
  readonly sampleBadge: string;
  readonly timelineLabel: string;
  readonly entryNoMedia: string;
  readonly yearFilterLabel: string;
  readonly allYears: string;
  readonly clearFilters: string;
  readonly noItemsForYear: string;
  /** Berisi placeholder {language}; diisi lewat formatTranslationFallback. */
  readonly translationFallback: string;
  readonly swipeHint: string;
  readonly mediaUnavailable: string;
  readonly mediaRetry: string;
  /** Berisi placeholder {seconds}. */
  readonly stillExploringBody: string;
  readonly stillExploringTitle: string;
  readonly stillExploringContinue: string;
  readonly entryUnavailableTitle: string;
  readonly entryUnavailableHint: string;
  readonly yearIndexTitle: string;
  readonly yearIndexEmpty: string;
  readonly yearBackToList: string;
}

const en: Dictionary = {
  idleTouch: "Touch the screen to explore",
  idleScanHint: "Scan to open the gallery on your phone",
  idleScanDisabled: "Gallery on phone is temporarily unavailable",
  idleNowShowing: "Now showing",
  idlePreparing: "Preparing the archive for you",
  homeEyebrow: "BTB School",
  homeTitle: "BTB Legacy",
  homeSubtitle: "Our Story. Our People. Our Journey.",
  homeIntro: "Explore BTB School memories and milestones",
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
  entryBackToCollection: "Back to collection",
  photosUnit: "photos",
  previousPhoto: "Previous photo",
  nextPhoto: "Next photo",
  sampleBadge: "Sample content",
  timelineLabel: "Timeline",
  entryNoMedia: "Photos for this story are not available yet",
  yearFilterLabel: "Graduation year",
  allYears: "All years",
  clearFilters: "Clear filters",
  noItemsForYear: "No items for this year",
  translationFallback: "Shown in {language}: translation not available yet",
  swipeHint: "Swipe or use the buttons to see more photos",
  mediaUnavailable: "Media unavailable",
  mediaRetry: "Try again",
  stillExploringTitle: "Still exploring?",
  stillExploringBody: "The screen returns to the welcome screen in {seconds} seconds.",
  stillExploringContinue: "Keep exploring",
  entryUnavailableTitle: "This story is no longer available",
  entryUnavailableHint: "Returning to Home…",
  yearIndexTitle: "Choose a graduation year",
  yearIndexEmpty: "No graduation years are published yet",
  yearBackToList: "Choose another year",
};

const id: Dictionary = {
  idleTouch: "Sentuh layar untuk menjelajah",
  idleScanHint: "Pindai untuk membuka galeri di HP Anda",
  idleScanDisabled: "Galeri di HP sedang tidak tersedia",
  idleNowShowing: "Sedang tayang",
  idlePreparing: "Menyiapkan arsip untuk Anda",
  // Draf terjemahan: menunggu persetujuan klien sebelum dianggap final.
  homeEyebrow: "BTB School",
  homeTitle: "BTB Legacy",
  homeSubtitle: "Kisah Kami. Orang-Orang Kami. Perjalanan Kami.",
  homeIntro: "Jelajahi kenangan dan tonggak sejarah BTB School",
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
  entryBackToCollection: "Kembali ke koleksi",
  photosUnit: "foto",
  previousPhoto: "Foto sebelumnya",
  nextPhoto: "Foto berikutnya",
  sampleBadge: "Konten contoh",
  timelineLabel: "Linimasa",
  entryNoMedia: "Foto untuk cerita ini belum tersedia",
  yearFilterLabel: "Angkatan",
  allYears: "Semua angkatan",
  clearFilters: "Hapus filter",
  noItemsForYear: "Belum ada entri untuk angkatan ini",
  translationFallback: "Ditampilkan dalam {language}: terjemahan belum tersedia",
  swipeHint: "Geser atau gunakan tombol untuk melihat foto lain",
  mediaUnavailable: "Media tidak tersedia",
  mediaRetry: "Coba lagi",
  stillExploringTitle: "Masih menjelajah?",
  stillExploringBody: "Layar akan kembali ke layar pembuka dalam {seconds} detik.",
  stillExploringContinue: "Lanjutkan menjelajah",
  entryUnavailableTitle: "Cerita ini sudah tidak tersedia",
  entryUnavailableHint: "Kembali ke Beranda…",
  yearIndexTitle: "Pilih tahun kelulusan",
  yearIndexEmpty: "Belum ada angkatan yang diterbitkan",
  yearBackToList: "Pilih angkatan lain",
};

const DICTIONARIES: Record<Locale, Dictionary> = { en, id };

export function getDictionary(locale: Locale): Dictionary {
  return DICTIONARIES[locale] ?? DICTIONARIES[DEFAULT_LOCALE];
}

/** Pesan fallback bahasa (AC-04.4), dengan nama bahasa sumber dari kamus bahasa tersebut. */
export function formatTranslationFallback(locale: Locale, fallbackLocale: Locale): string {
  return getDictionary(locale).translationFallback.replace(
    "{language}",
    getDictionary(fallbackLocale).languageName,
  );
}

export function nextLocale(locale: Locale): Locale {
  return locale === "en" ? "id" : "en";
}
