import { DEFAULT_LOCALE, type Locale } from "./locale";

export interface Dictionary {
  readonly idleTouch: string;
  readonly idleScanHint: string;
  readonly idleScanDisabled: string;
  readonly idleNowShowing: string;
  readonly idlePreparing: string;
  readonly idleTouchHint: string;
  readonly idleTagline: string;
  /** Status di layar merek saat layanan belum terjangkau (TV-13). */
  readonly brandStatus: string;
  readonly yearIndexSubtitle: string;
  /** Berisi placeholder {decade}; contoh "1980s" atau "1980-an". */
  readonly decadeLabel: string;
  readonly loadingBody: string;
  readonly mediaUnavailableBody: string;
  readonly menuEmptyAction: string;
  readonly yearPageSubtitle: string;
  readonly yearPageHint: string;
  readonly homeTitle: string;
  readonly homeSubtitle: string;
  readonly homeIntro: string;
  readonly homeCollectionUnit: string;
  readonly homeFindYearHint: string;
  readonly homePhoneTitle: string;
  /** Awalan chip nomor menu, mis. "Menu 01". */
  readonly menuLabel: string;
  readonly menuEmpty: string;
  readonly menuEmptyHint: string;
  readonly menuBack: string;
  readonly navHome: string;
  readonly navBack: string;
  readonly navFindYear: string;
  readonly navOnPhone: string;
  readonly navLanguage: string;
  readonly navBackDisabled: string;
  readonly navAriaLabel: string;
  readonly loading: string;
  readonly errorTitle: string;
  readonly errorHint: string;
  readonly p1Badge: string;
  readonly languageName: string;
  readonly comingSoon: string;
  readonly entryBackToCollection: string;
  readonly photosUnit: string;
  /** Berisi placeholder {current} dan {total}, mis. "Photo 1 of 4". */
  readonly photoOf: string;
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
  readonly alumniGalleryChip: string;
  /** Berisi placeholder {year}, mis. "Class of 2005/2006" atau "Angkatan 2005/2006". */
  readonly classOfTitle: string;
  readonly yearIndexTitle: string;
  readonly yearIndexEmpty: string;
  readonly yearBackToList: string;
  readonly albumSingular: string;
  readonly albumPlural: string;
  /** Label template detail TV-43 sampai TV-45. */
  readonly detailStory: string;
  readonly detailAchievement: string;
  readonly detailRecipients: string;
  readonly detailBiography: string;
  readonly detailTimeline: string;
  readonly detailFactRole: string;
  readonly detailFactYears: string;
  readonly detailFactKnownFor: string;
  readonly detailTakeHome: string;
  readonly detailScanHint: string;
  /** Berisi placeholder {collection}. */
  readonly detailRelatedText: string;
  readonly detailMoreProfile: string;
  readonly detailMoreAchievement: string;
  readonly detailMoreFigure: string;
}

const en: Dictionary = {
  idleTouch: "Touch the screen to explore",
  idleScanHint: "Scan to open the gallery",
  idleScanDisabled: "Gallery on phone is temporarily unavailable",
  idleNowShowing: "Now showing",
  idlePreparing: "Preparing the archive for you",
  idleTouchHint: "Touch anywhere on the screen to start exploring.",
  idleTagline: "Our People.\nOur Journey.",
  brandStatus: "We'll be back in a moment",
  yearIndexSubtitle: "Tap your graduation year to see class photos, graduation memories and reunions.",
  decadeLabel: "{decade}s",
  loadingBody: "Preparing stories and photos from the school collection.",
  mediaUnavailableBody: "This photo could not be loaded right now. The title and caption below remain available.",
  menuEmptyAction: "Back to category",
  yearPageSubtitle: "Everything from this graduating class in one place.",
  yearPageHint: "Not your year? Use Find Your Year below to pick another class.",
  homeTitle: "BTB Legacy",
  homeSubtitle: "Our Story. Our People. Our Journey.",
  homeIntro: "Explore BTB School memories, milestones, and stories across generations.",
  homeCollectionUnit: "collections",
  homeFindYearHint: "Tap your graduation year",
  homePhoneTitle: "Continue on your phone",
  menuLabel: "Menu",
  menuEmpty: "No stories published here yet",
  menuEmptyHint: "New stories are added regularly. Please explore another collection or check back soon.",
  menuBack: "Back to Home",
  navHome: "Home",
  navBack: "Back",
  navFindYear: "Find Your Year",
  navOnPhone: "On your phone",
  navLanguage: "Language",
  navBackDisabled: "You are already at Home",
  navAriaLabel: "Standing TV navigation",
  loading: "Loading archive…",
  errorTitle: "The archive could not be loaded",
  errorHint: "Please wait a moment. The screen will try again shortly.",
  p1Badge: "P1",
  languageName: "English",
  comingSoon: "Coming in the next release",
  entryBackToCollection: "Back to collection",
  photosUnit: "photos",
  photoOf: "Photo {current} of {total}",
  previousPhoto: "Previous",
  nextPhoto: "Next",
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
  stillExploringBody: "This screen will return to the slideshow in {seconds} seconds. Touch anywhere to keep exploring.",
  stillExploringContinue: "Keep exploring",
  entryUnavailableTitle: "This item is no longer available",
  entryUnavailableHint: "It has been removed from the Standing TV. Returning to Home in 5 seconds.",
  alumniGalleryChip: "Alumni Gallery",
  classOfTitle: "Class of {year}",
  yearIndexTitle: "Find Your Year",
  yearIndexEmpty: "No graduation years are published yet",
  yearBackToList: "Choose another year",
  albumSingular: "album",
  albumPlural: "albums",
  detailStory: "The story",
  detailAchievement: "About this achievement",
  detailRecipients: "Honoured students",
  detailBiography: "Biography",
  detailTimeline: "Timeline",
  detailFactRole: "ROLE",
  detailFactYears: "YEARS AT BTB",
  detailFactKnownFor: "KNOWN FOR",
  detailTakeHome: "Take this home",
  detailScanHint: "Scan to open this story on your phone",
  detailRelatedText: "Tap to go back to the {collection} collection",
  detailMoreProfile: "More alumni stories",
  detailMoreAchievement: "More achievements",
  detailMoreFigure: "More leaders",
};

const id: Dictionary = {
  idleTouch: "Sentuh layar untuk menjelajah",
  idleScanHint: "Pindai untuk membuka galeri",
  idleScanDisabled: "Galeri di HP sedang tidak tersedia",
  idleNowShowing: "Sedang tayang",
  idlePreparing: "Menyiapkan arsip untukmu",
  // Tagline mengikuti terjemahan Home ID di Penpot TV-02b ("Warga Kami. Perjalanan Kami.").
  idleTouchHint: "Sentuh layar di mana saja untuk mulai menjelajah.",
  idleTagline: "Warga Kami.\nPerjalanan Kami.",
  brandStatus: "Sebentar lagi kami kembali",
  yearIndexSubtitle: "Ketuk tahun kelulusanmu untuk melihat foto angkatan, kenangan kelulusan, dan reuni.",
  decadeLabel: "{decade}-an",
  loadingBody: "Menyiapkan cerita dan foto dari koleksi sekolah.",
  mediaUnavailableBody: "Foto ini belum bisa dimuat saat ini. Judul dan keterangan di bawah tetap tersedia.",
  menuEmptyAction: "Kembali ke kategori",
  yearPageSubtitle: "Semua dari angkatan kelulusan ini dalam satu tempat.",
  yearPageHint: "Bukan angkatanmu? Gunakan Cari Angkatan di bawah untuk memilih angkatan lain.",
  homeTitle: "BTB Legacy",
  homeSubtitle: "Kisah Kami. Warga Kami. Perjalanan Kami.",
  homeIntro: "Jelajahi perjalanan, prestasi, dan momen berharga BTB School dari masa ke masa.",
  homeCollectionUnit: "koleksi",
  homeFindYearHint: "Ketuk tahun kelulusanmu",
  homePhoneTitle: "Lanjutkan di HP",
  menuLabel: "Menu",
  menuEmpty: "Belum ada cerita yang dipublikasikan di sini",
  menuEmptyHint: "Cerita baru ditambahkan secara berkala. Silakan jelajahi koleksi lain atau kembali lagi nanti.",
  menuBack: "Kembali ke Beranda",
  navHome: "Beranda",
  navBack: "Kembali",
  navFindYear: "Cari Angkatan",
  navOnPhone: "Buka di HP",
  navLanguage: "Bahasa",
  navBackDisabled: "Kamu sudah di Beranda",
  navAriaLabel: "Navigasi Standing TV",
  loading: "Memuat arsip…",
  errorTitle: "Arsip tidak dapat dimuat",
  errorHint: "Mohon tunggu sebentar. Layar akan mencoba lagi.",
  p1Badge: "P1",
  languageName: "Indonesia",
  comingSoon: "Hadir di rilis berikutnya",
  entryBackToCollection: "Kembali ke koleksi",
  photosUnit: "foto",
  photoOf: "Foto {current} dari {total}",
  previousPhoto: "Sebelumnya",
  nextPhoto: "Berikutnya",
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
  stillExploringBody: "Layar ini akan kembali ke tayangan slide dalam {seconds} detik. Sentuh di mana saja untuk terus menjelajah.",
  stillExploringContinue: "Lanjut menjelajah",
  entryUnavailableTitle: "Item ini tidak lagi tersedia",
  entryUnavailableHint: "Item ini telah dihapus dari Standing TV. Kembali ke Beranda dalam 5 detik.",
  alumniGalleryChip: "Galeri Alumni",
  classOfTitle: "Angkatan {year}",
  yearIndexTitle: "Cari Angkatan",
  yearIndexEmpty: "Belum ada angkatan yang diterbitkan",
  yearBackToList: "Pilih angkatan lain",
  albumSingular: "album",
  albumPlural: "album",
  detailStory: "Kisahnya",
  detailAchievement: "Tentang prestasi ini",
  detailRecipients: "Siswa yang dihormati",
  detailBiography: "Biografi",
  detailTimeline: "Lini masa",
  detailFactRole: "PERAN",
  detailFactYears: "MASA DI BTB",
  detailFactKnownFor: "DIKENAL KARENA",
  detailTakeHome: "Bawa pulang cerita ini",
  detailScanHint: "Pindai untuk membuka cerita ini di HP",
  detailRelatedText: "Ketuk untuk kembali ke koleksi {collection}",
  detailMoreProfile: "Cerita alumni lainnya",
  detailMoreAchievement: "Prestasi lainnya",
  detailMoreFigure: "Tokoh lainnya",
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
