import { ViewTransition, type ReactNode } from "react";

/**
 * Jenis transisi untuk navigasi maju (Penpot: tombol navbar, kartu menu, kartu koleksi, dan angkatan
 * memakai dissolve). Setiap Link maju memberi jenis ini lewat `transitionTypes`.
 * Kembali, muat ulang, dan tombol Back tidak membawa jenis ini, sehingga tidak beranimasi
 * (Penpot: previous-screen tanpa animasi).
 */
export const FORWARD_TRANSITION_TYPES: string[] = ["kiosk-forward"];

const DISSOLVE = {
  "kiosk-forward": "kiosk-dissolve",
  default: "none",
} as const;

/**
 * Membungkus isi layar agar React menganimasikan layar lama dan baru saat navigasi maju.
 * Tanpa dukungan browser, navigasi tetap berjalan tanpa animasi.
 */
export function ScreenTransition({ children }: { readonly children: ReactNode }) {
  return (
    <ViewTransition enter={DISSOLVE} exit={DISSOLVE} default="none">
      {children}
    </ViewTransition>
  );
}
