"use client";

import { useEffect } from "react";
import { UNAVAILABLE_RETURN_MS } from "@/lib/kiosk/inactivity";

interface ReturnHomeTimerProps {
  readonly homeHref: string;
}

/**
 * TV-12: layar konten tidak tersedia kembali ke Home sendiri setelah 5 detik.
 * Hanya menjalankan timer; tampilan dan tombol Home berada di kartu pesan (KioskNotice).
 */
export function ReturnHomeTimer({ homeHref }: ReturnHomeTimerProps) {
  useEffect(() => {
    const timer = window.setTimeout(() => window.location.replace(homeHref), UNAVAILABLE_RETURN_MS);
    return () => window.clearTimeout(timer);
  }, [homeHref]);

  return null;
}
