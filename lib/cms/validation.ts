import { MAIN_MENUS } from "@/lib/catalog/menus";
import type { LocalizedText } from "@/lib/catalog/types";
import type { Channel, FieldError, DraftInput, CmsEntry } from "./types";

/** Batas ringkasan pendek TV (BR-02). */
export const TV_SUMMARY_MAX = 120;

/** Koleksi yang wajib menyebut angkatan (AC-07.3). */
export const YEAR_REQUIRED_COLLECTIONS = new Set(["class-photos", "graduation-memories"]);

const SLUG_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

/** Kanal izin yang sah (BR-03). Nilai dari form wajib diperiksa terhadap daftar ini (I-06). */
export const CHANNELS: readonly Channel[] = ["kiosk", "gallery", "nameSearch"];

export function parseChannel(raw: string): Channel | null {
  return (CHANNELS as readonly string[]).includes(raw) ? (raw as Channel) : null;
}

export function isChannel(raw: unknown): raw is Channel {
  return typeof raw === "string" && (CHANNELS as readonly string[]).includes(raw);
}

/** Path aset lokal untuk foto: diawali satu `/`, bukan URL luar atau protocol-relative (I-03). */
export function isAllowedImageSrc(src: string): boolean {
  if (!/^\/(?!\/)[A-Za-z0-9._~%!$&'()*+,;=:@/-]+$/.test(src)) return false;
  return !src.split("/").some((segment) => segment === "..");
}

function filled(text: string | undefined): boolean {
  return typeof text === "string" && text.trim().length > 0;
}

export function isValidEntryId(id: string): boolean {
  return id.length > 0 && id.length <= 60 && SLUG_PATTERN.test(id);
}

/** Mencari menu induk dari slug koleksi (slug koleksi unik di seluruh katalog). */
export function findMenuSlugForCollection(collectionSlug: string): string | null {
  for (const menu of MAIN_MENUS) {
    if (menu.collections.some((collection) => collection.slug === collectionSlug)) return menu.slug;
  }
  return null;
}

export function collectionBelongsToMenu(menuSlug: string, collectionSlug: string): boolean {
  const menu = MAIN_MENUS.find((item) => item.slug === menuSlug);
  return Boolean(menu?.collections.some((collection) => collection.slug === collectionSlug));
}

/** Label field dalam bahasa Indonesia untuk ditampilkan di formulir CMS. */
const IMAGE_FIELD_PATTERN = /^images\.(\d+)\.(alt|caption)\.(en|id)$/;
const IMAGE_SRC_PATTERN = /^images\.(\d+)\.src$/;

export function describeField(field: string): string {
  const imageMatch = IMAGE_FIELD_PATTERN.exec(field);
  if (imageMatch) {
    const index = Number(imageMatch[1] ?? "0") + 1;
    const kind = imageMatch[2] === "alt" ? "Teks alternatif" : "Caption";
    const locale = (imageMatch[3] ?? "").toUpperCase();
    return `${kind} foto ${index} (${locale})`;
  }
  const srcMatch = IMAGE_SRC_PATTERN.exec(field);
  if (srcMatch) {
    return `Alamat foto ${Number(srcMatch[1] ?? "0") + 1}`;
  }
  const labels: Record<string, string> = {
    id: "Slug",
    menuSlug: "Menu",
    collectionSlug: "Koleksi",
    "title.en": "Judul (EN)",
    "title.id": "Judul (ID)",
    "shortSummary.en": "Ringkasan TV (EN)",
    "shortSummary.id": "Ringkasan TV (ID)",
    "alt": "Teks alternatif foto",
    "caption": "Caption foto",
    "src": "Alamat gambar",
    "narrative.en": "Narasi (EN)",
    "narrative.id": "Narasi (ID)",
    year: "Angkatan",
    images: "Foto",
  };
  return labels[field] ?? field;
}

function checkBilingual(
  errors: FieldError[],
  key: string,
  value: LocalizedText,
  max?: number,
): void {
  (["en", "id"] as const).forEach((locale) => {
    const text = value?.[locale] ?? "";
    if (!filled(text)) {
      errors.push({ field: `${key}.${locale}`, message: `Wajib diisi (${locale.toUpperCase()})` });
      return;
    }
    if (max !== undefined && text.trim().length > max) {
      errors.push({
        field: `${key}.${locale}`,
        message: `Maksimal ${max} karakter (${locale.toUpperCase()})`,
      });
    }
  });
}

function checkCollectionYearSummary(input: {
  menuSlug: string;
  collectionSlug: string;
  shortSummary: LocalizedText;
  year: number | null;
}): FieldError[] {
  const errors: FieldError[] = [];

  if (!MAIN_MENUS.some((menu) => menu.slug === input.menuSlug)) {
    errors.push({ field: "menuSlug", message: "Menu tidak dikenal" });
  } else if (!collectionBelongsToMenu(input.menuSlug, input.collectionSlug)) {
    errors.push({ field: "collectionSlug", message: "Koleksi tidak termasuk menu ini" });
  }

  (["en", "id"] as const).forEach((locale) => {
    const summary = input.shortSummary?.[locale] ?? "";
    if (summary.trim().length > TV_SUMMARY_MAX) {
      errors.push({
        field: `shortSummary.${locale}`,
        message: `Maksimal ${TV_SUMMARY_MAX} karakter (${locale.toUpperCase()})`,
      });
    }
  });

  if (input.year !== null) {
    if (!Number.isInteger(input.year) || input.year < 1900 || input.year > 2100) {
      errors.push({ field: "year", message: "Tahun kelulusan harus 1900–2100" });
    }
  }

  return errors;
}

/** Pemeriksaan saat menyimpan draf: struktur wajib benar, teks boleh belum lengkap. */
export function validateDraftInput(input: DraftInput): FieldError[] {
  const errors: FieldError[] = [];

  if (!isValidEntryId(input.id)) {
    errors.push({
      field: "id",
      message: "Slug hanya huruf kecil, angka, dan tanda hubung; maksimal 60 karakter",
    });
  }

  return [...errors, ...checkCollectionYearSummary(input)];
}

/** Pemeriksaan lengkap sebelum draf diajukan review (AC-07.3, BR-02). */
export function validateEntryForReview(
  entry: Pick<
    CmsEntry,
    "menuSlug" | "collectionSlug" | "kind" | "title" | "shortSummary" | "narrative" | "year" | "images"
  >,
): FieldError[] {
  const errors = checkCollectionYearSummary(entry);

  checkBilingual(errors, "title", entry.title);
  checkBilingual(errors, "shortSummary", entry.shortSummary, TV_SUMMARY_MAX);
  checkBilingual(errors, "narrative", entry.narrative);

  if (YEAR_REQUIRED_COLLECTIONS.has(entry.collectionSlug) && entry.year === null) {
    errors.push({ field: "year", message: "Angkatan wajib diisi untuk koleksi ini" });
  }

  if (entry.kind === "album" && entry.images.length === 0) {
    errors.push({ field: "images", message: "Album wajib memiliki minimal satu foto" });
  }

  // BR-02: alt dan caption dwibahasa wajib untuk semua foto, termasuk artikel (I-08).
  entry.images.forEach((image, index) => {
    if (image.src !== null && image.src !== undefined && !isAllowedImageSrc(image.src)) {
      errors.push({
        field: `images.${index}.src`,
        message: `Alamat foto ${index + 1} harus path lokal yang diawali '/'`,
      });
    }
    (["en", "id"] as const).forEach((locale) => {
      if (!filled(image.alt?.[locale])) {
        errors.push({
          field: `images.${index}.alt.${locale}`,
          message: `Teks alternatif foto ${index + 1} wajib diisi (${locale.toUpperCase()})`,
        });
      }
      if (!filled(image.caption?.[locale])) {
        errors.push({
          field: `images.${index}.caption.${locale}`,
          message: `Caption foto ${index + 1} wajib diisi (${locale.toUpperCase()})`,
        });
      }
    });
  });

  return errors;
}
