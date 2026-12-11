import { DEFAULT_LOCALE, type Locale } from "@/lib/i18n/locale";

export interface GalleryDictionary {
  readonly brand: string;
  readonly galleryTag: string;
  readonly schoolEyebrow: string;
  readonly motto: string;
  readonly heroSubtitle: string;
  readonly findYourYear: string;
  readonly exploreTitle: string;
  readonly collectionsSummary: string;
  readonly collectionsUnit: string;
  readonly entriesUnit: string;
  readonly back: string;
  readonly home: string;
  readonly navAriaLabel: string;
  readonly switchLanguageAria: string;
  readonly allYears: string;
  readonly allCollections: string;
  readonly clearFilters: string;
  readonly loadingTitle: string;
  readonly loadingBody: string;
  readonly emptyFilterTitle: string;
  readonly emptyFilterBody: string;
  readonly emptyCollectionTitle: string;
  readonly emptyCollectionBody: string;
  readonly networkErrorTitle: string;
  readonly networkErrorBody: string;
  readonly tryAgain: string;
  readonly removedTitle: string;
  readonly removedBody: string;
  readonly backToGallery: string;
  readonly disabledTitle: string;
  readonly disabledBody: string;
  readonly campusBadge: string;
  readonly storyHeading: string;
  readonly recipientsHeading: string;
  readonly timelineHeading: string;
  readonly previousPhoto: string;
  readonly nextPhoto: string;
  readonly photoCounter: string;
  readonly p1Note: string;
  readonly noMediaNote: string;
  readonly mediaUnavailable: string;
}

const en: GalleryDictionary = {
  brand: "BTB Legacy",
  galleryTag: "Online Gallery",
  schoolEyebrow: "BTB SCHOOL DIGITAL ARCHIVE",
  motto: "Our Story. Our People. Our Journey.",
  heroSubtitle: "Explore curated school memories, alumni milestones, and campus history.",
  findYourYear: "Find Your Year",
  exploreTitle: "Explore 6 Collections",
  collectionsSummary: "29 curated collections · P0",
  collectionsUnit: "collections",
  entriesUnit: "entries",
  back: "Back",
  home: "Home",
  navAriaLabel: "Online gallery navigation",
  switchLanguageAria: "Switch language between English and Indonesian",
  allYears: "All years",
  allCollections: "All collections",
  clearFilters: "Clear filters",
  loadingTitle: "Loading archive…",
  loadingBody: "Fetching approved stories and photos for your phone.",
  emptyFilterTitle: "No items for this year",
  emptyFilterBody: "No published gallery items match the current year and collection filter.",
  emptyCollectionTitle: "No stories published in the gallery yet",
  emptyCollectionBody: "This collection does not have gallery-approved items yet. Please explore another collection.",
  networkErrorTitle: "The gallery is temporarily unavailable",
  networkErrorBody: "Please check your internet connection and try again.",
  tryAgain: "Try again",
  removedTitle: "This item is no longer available",
  removedBody: "The school may have withdrawn gallery permission for this entry.",
  backToGallery: "Back to gallery",
  disabledTitle: "Online gallery is currently unavailable",
  disabledBody: "The school has paused public mobile gallery access. Please visit the Standing TV at BTB School.",
  campusBadge: "Available on campus Standing TV",
  storyHeading: "Story",
  recipientsHeading: "Honoured students",
  timelineHeading: "Timeline",
  previousPhoto: "Previous",
  nextPhoto: "Next",
  photoCounter: "Photo {current} / {total}",
  p1Note: "Then & Now is scheduled for P1.",
  noMediaNote: "Photos for this story are not available in the mobile gallery yet.",
  mediaUnavailable: "Photo unavailable",
};

const id: GalleryDictionary = {
  brand: "BTB Legacy",
  galleryTag: "Galeri Online",
  schoolEyebrow: "ARSIP DIGITAL BTB SCHOOL",
  motto: "Kisah Kami. Warga Kami. Perjalanan Kami.",
  heroSubtitle: "Jelajahi kenangan sekolah, jejak alumni, dan sejarah kampus BTB dalam genggaman.",
  findYourYear: "Cari Angkatanmu",
  exploreTitle: "Jelajahi 6 Menu Utama",
  collectionsSummary: "29 koleksi terkurasi · P0",
  collectionsUnit: "koleksi",
  entriesUnit: "entri",
  back: "Kembali",
  home: "Beranda",
  navAriaLabel: "Navigasi galeri online",
  switchLanguageAria: "Ganti bahasa Inggris atau Indonesia",
  allYears: "Semua tahun",
  allCollections: "Semua koleksi",
  clearFilters: "Hapus filter",
  loadingTitle: "Memuat arsip…",
  loadingBody: "Mengambil cerita dan foto berizin tayang untuk ponselmu.",
  emptyFilterTitle: "Belum ada entri untuk angkatan ini",
  emptyFilterBody: "Kombinasi filter angkatan dan koleksi saat ini tidak memiliki item tayang di galeri.",
  emptyCollectionTitle: "Belum ada cerita tayang di galeri",
  emptyCollectionBody: "Koleksi ini belum memiliki materi berizin galeri HP. Silakan jelajahi koleksi lainnya.",
  networkErrorTitle: "Galeri sedang tidak dapat dimuat",
  networkErrorBody: "Periksa koneksi internet Anda lalu coba muat ulang.",
  tryAgain: "Coba lagi",
  removedTitle: "Konten ini sudah tidak tersedia",
  removedBody: "Sekolah mungkin telah mencabut izin tayang galeri untuk entri ini.",
  backToGallery: "Kembali ke galeri",
  disabledTitle: "Galeri online sedang nonaktif",
  disabledBody: "Akses galeri publik di HP sedang dijeda oleh sekolah. Silakan jelajahi di Standing TV kampus BTB.",
  campusBadge: "Tersedia di Standing TV kampus",
  storyHeading: "Narasi",
  recipientsHeading: "Siswa yang dihormati",
  timelineHeading: "Lini masa",
  previousPhoto: "Sebelumnya",
  nextPhoto: "Berikutnya",
  photoCounter: "Foto {current} / {total}",
  p1Note: "Fitur Then & Now masuk tahap lanjutan P1.",
  noMediaNote: "Foto untuk cerita ini belum tersedia di galeri HP.",
  mediaUnavailable: "Foto tidak tersedia",
};

const DICTIONARIES: Record<Locale, GalleryDictionary> = { en, id };

export function getGalleryDictionary(locale: Locale): GalleryDictionary {
  return DICTIONARIES[locale] ?? DICTIONARIES[DEFAULT_LOCALE];
}
