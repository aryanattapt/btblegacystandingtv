/**
 * Penanganan galat server action di sisi klien CMS (I-12).
 * Next.js memakai error khusus ber-digest `NEXT_REDIRECT`/`NEXT_NOT_FOUND`/
 * `NEXT_HTTP_ERROR_FALLBACK` untuk redirect()/notFound(); sinyal itu wajib
 * dilempar ulang, bukan ditampilkan sebagai galat biasa.
 */

export function isNextNavigationSignal(error: unknown): boolean {
  if (typeof error !== "object" || error === null) return false;
  const digest = (error as { digest?: unknown }).digest;
  if (typeof digest !== "string") return false;
  return (
    digest.startsWith("NEXT_REDIRECT") ||
    digest.startsWith("NEXT_NOT_FOUND") ||
    digest.startsWith("NEXT_HTTP_ERROR_FALLBACK")
  );
}

/** Pesan umum untuk staf; tidak pernah memuat pesan internal/stack trace server. */
export function unexpectedActionErrorMessage(error: unknown): string {
  // `error` sengaja tidak pernah disisipkan ke pesan yang tampil ke staf.
  void error;
  return "Terjadi galat di server. Isian Anda tetap utuh; silakan coba lagi beberapa saat lagi.";
}
