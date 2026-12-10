/**
 * State satu bingkai foto (AC-02.5). Judul dan caption dirender di luar bingkai,
 * sehingga tetap tampil ketika gambar gagal.
 */
export type MediaStatus = "loading" | "ready" | "failed";

export interface MediaState {
  readonly status: MediaStatus;
  /** Naik setiap kali pengunjung menekan Coba lagi; dipakai untuk memaksa muat ulang. */
  readonly attempt: number;
}

export type MediaEvent = { readonly type: "loaded" } | { readonly type: "failed" } | { readonly type: "retry" };

export const INITIAL_MEDIA_STATE: MediaState = { status: "loading", attempt: 0 };

export function mediaReducer(state: MediaState, event: MediaEvent): MediaState {
  switch (event.type) {
    case "loaded":
      return state.status === "loading" ? { ...state, status: "ready" } : state;
    case "failed":
      return state.status === "loading" ? { ...state, status: "failed" } : state;
    case "retry":
      return { status: "loading", attempt: state.attempt + 1 };
  }
}

/** Alamat dengan penanda percobaan agar peramban tidak memakai ulang respons gagal dari cache. */
export function mediaSourceForAttempt(src: string, attempt: number): string {
  if (attempt === 0) return src;
  const separator = src.includes("?") ? "&" : "?";
  return `${src}${separator}retry=${attempt}`;
}
