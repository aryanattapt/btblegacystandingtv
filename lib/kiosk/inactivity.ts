/** Tanpa sentuhan selama ini, dialog "Still exploring?" muncul (BR-06). */
export const INACTIVITY_MS = 60_000;

/** Lama hitung mundur di dialog sebelum TV kembali ke idle. */
export const PROMPT_MS = 10_000;

/** Layar entri yang tidak tersedia kembali ke Home setelah jeda ini (TV-12). */
export const UNAVAILABLE_RETURN_MS = 5_000;

export type InactivityPhase = "active" | "prompt" | "idle";

/**
 * Menentukan fase dari waktu sejak sentuhan terakhir.
 * Nilai tidak wajar dianggap aktif supaya TV tidak reset tanpa alasan.
 */
export function resolveInactivityPhase(elapsedMs: number): InactivityPhase {
  if (!Number.isFinite(elapsedMs) || elapsedMs < INACTIVITY_MS) return "active";
  if (elapsedMs < INACTIVITY_MS + PROMPT_MS) return "prompt";
  return "idle";
}

/** Sisa detik yang ditampilkan di dialog: 10 sampai 1, lalu 0 di luar dialog. */
export function promptSecondsLeft(elapsedMs: number): number {
  if (resolveInactivityPhase(elapsedMs) !== "prompt") return 0;
  return Math.ceil((INACTIVITY_MS + PROMPT_MS - elapsedMs) / 1_000);
}
