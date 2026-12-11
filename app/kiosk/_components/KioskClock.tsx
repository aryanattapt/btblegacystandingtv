"use client";

import { useSyncExternalStore } from "react";
import type { Locale } from "@/lib/i18n/locale";

/** Jam diperiksa ulang tiap 15 detik; cukup untuk menampilkan pergantian menit dengan galat kecil. */
const TICK_MS = 15_000;

function subscribe(onChange: () => void): () => void {
  const timer = window.setInterval(onChange, TICK_MS);
  return () => window.clearInterval(timer);
}

interface KioskClockProps {
  readonly locale: Locale;
}

/**
 * Jam dan tanggal di header (Penpot `TV Header`): jam 24 jam, tanggal sesuai bahasa layar.
 * Snapshot berupa nomor "ketukan", sehingga React hanya merender ulang saat ketukan berganti.
 * Di server belum ada waktu, jadi ruangnya dibiarkan kosong agar hidrasi tidak tidak cocok.
 */
export function KioskClock({ locale }: KioskClockProps) {
  const tick = useSyncExternalStore(
    subscribe,
    () => Math.floor(Date.now() / TICK_MS),
    () => null,
  );

  if (tick === null) {
    return <div aria-hidden="true" className="h-[69px] w-[162px]" />;
  }

  const now = new Date();
  const time = new Intl.DateTimeFormat("en-GB", { hour: "2-digit", minute: "2-digit", hour12: false }).format(now);
  const date = new Intl.DateTimeFormat(locale === "id" ? "id-ID" : "en-GB", {
    weekday: "short",
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(now);

  return (
    <div className="text-right leading-tight">
      <p className="font-sans text-[32px] font-bold tabular-nums text-white">{time}</p>
      <p className="mt-1 font-sans text-[19px] font-medium text-[#f5c16c]">{date}</p>
    </div>
  );
}
