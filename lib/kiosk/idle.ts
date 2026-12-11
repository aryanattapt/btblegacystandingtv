/** Durasi tiap slide idle sesuai AC-01.1 (default 8 detik). */
export const IDLE_SLIDE_MS = 8_000;

/** Jeda coba ulang layar merek sesuai AC-01.3 (maksimal 60 detik). */
export const BRAND_RETRY_MS = 60_000;

export interface IdleSlide {
  readonly id: string;
  readonly title: string;
  readonly summary: string;
  readonly imageUrl: string | null;
}

export type IdleMode = "slideshow" | "brand-fallback";

/**
 * AC-01.3: playlist kosong, semua entri dicabut, atau server tidak terjangkau
 * berarti seluruh konten arsip disembunyikan dan layar merek yang tampil.
 */
export function resolveIdleMode(input: {
  readonly slides: readonly IdleSlide[];
  readonly serviceReachable: boolean;
}): IdleMode {
  if (!input.serviceReachable) return "brand-fallback";
  return input.slides.length > 0 ? "slideshow" : "brand-fallback";
}

/** Perpindahan slide selalu berputar, tidak pernah menghasilkan indeks negatif. */
export function nextSlideIndex(current: number, total: number): number {
  if (total <= 0) return 0;
  const safeCurrent = Number.isFinite(current) ? Math.trunc(current) : 0;
  const wrapped = ((safeCurrent % total) + total) % total;
  return (wrapped + 1) % total;
}

/** Menjaga indeks slide tetap valid bila panjang playlist menyusut setelah tarik tayang. */
export function clampSlideIndex(current: number, total: number): number {
  if (total <= 0) return 0;
  const safeCurrent = Number.isFinite(current) ? Math.trunc(current) : 0;
  return Math.min(Math.max(0, safeCurrent), total - 1);
}

function isIdleSlide(value: unknown): value is IdleSlide {
  if (typeof value !== "object" || value === null) return false;
  const item = value as Record<string, unknown>;
  return (
    typeof item.id === "string" &&
    typeof item.title === "string" &&
    typeof item.summary === "string" &&
    (item.imageUrl === null || typeof item.imageUrl === "string")
  );
}

/**
 * Menafsirkan balasan `GET /kiosk/api/playlist` (AC-01.3 & AC-09.2).
 * Mengembalikan null bila server gagal atau balasan tidak valid (memicu layar merek).
 */
export function parseIdleSlidesResponse(ok: boolean, body: unknown): readonly IdleSlide[] | null {
  if (!ok || typeof body !== "object" || body === null || !("slides" in body)) {
    return null;
  }
  const { slides } = body as { slides: unknown };
  if (!Array.isArray(slides)) return null;
  if (!slides.every(isIdleSlide)) return null;
  return slides;
}
