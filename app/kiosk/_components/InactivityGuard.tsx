"use client";

import { usePathname, useSearchParams } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { TouchHandIcon } from "./KioskIcons";
import { getDictionary } from "@/lib/i18n/dictionary";
import { resolveLocale } from "@/lib/i18n/locale";
import { promptSecondsLeft, resolveInactivityPhase } from "@/lib/kiosk/inactivity";

/** Jeda pemeriksaan waktu. Tidak perlu cepat: dialog cukup diperbarui tiap seperempat detik. */
const TICK_MS = 250;

/** Sentuhan, tombol, scroll roda, dan keyboard dianggap aktivitas pengunjung. */
const ACTIVITY_EVENTS = ["pointerdown", "keydown", "touchstart", "wheel"] as const;

/** Durasi hitung mundur dialog (BR-06). Dipakai untuk mengisi cincin progres. */
const PROMPT_TOTAL_SECONDS = 10;

/** Keliling lingkaran cincin hitung mundur (r = 94). */
const RING_CIRCUMFERENCE = 2 * Math.PI * 94;

/**
 * BR-06 & AC-02.3: setelah 60 detik tanpa sentuhan, dialog "Still exploring?" muncul
 * dengan hitung mundur 10 detik. Tanpa respons, TV dikembalikan ke /kiosk/idle.
 * Pemuatan ulang halaman menghapus seluruh state di memori, termasuk bahasa dan filter.
 */
export function InactivityGuard() {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const locale = resolveLocale(searchParams.get("lang") ?? undefined);
  const dictionary = getDictionary(locale);
  const enabled = pathname.startsWith("/kiosk") && pathname !== "/kiosk/idle";

  const lastActivityRef = useRef(0);
  const [secondsLeft, setSecondsLeft] = useState(0);
  const [reducedMotion, setReducedMotion] = useState(false);

  useEffect(() => {
    const query = window.matchMedia("(prefers-reduced-motion: reduce)");
    const sync = () => setReducedMotion(query.matches);
    sync();
    query.addEventListener("change", sync);
    return () => query.removeEventListener("change", sync);
  }, []);

  useEffect(() => {
    if (!enabled) return;

    lastActivityRef.current = Date.now();

    const markActivity = () => {
      lastActivityRef.current = Date.now();
      setSecondsLeft((current) => (current === 0 ? 0 : 0));
    };
    for (const eventName of ACTIVITY_EVENTS) {
      window.addEventListener(eventName, markActivity, { capture: true, passive: true });
    }

    const timer = window.setInterval(() => {
      const elapsed = Date.now() - lastActivityRef.current;

      if (resolveInactivityPhase(elapsed) === "idle") {
        window.clearInterval(timer);
        window.location.replace("/kiosk/idle");
        return;
      }

      setSecondsLeft(promptSecondsLeft(elapsed));
    }, TICK_MS);

    return () => {
      window.clearInterval(timer);
      for (const eventName of ACTIVITY_EVENTS) {
        window.removeEventListener(eventName, markActivity, { capture: true });
      }
    };
  }, [enabled]);

  if (!enabled || secondsLeft <= 0) return null;

  const remaining = Math.min(1, Math.max(0, secondsLeft / PROMPT_TOTAL_SECONDS));

  return (
    <div
      role="alertdialog"
      aria-modal="true"
      aria-labelledby="still-exploring-title"
      aria-describedby="still-exploring-body"
      className="kiosk-fade-in fixed inset-0 z-50 flex items-center justify-center bg-[rgba(6,27,54,0.65)] px-10"
    >
      <div className="flex w-[920px] max-w-full flex-col items-center rounded-[36px] border-[3px] border-gold-bright/90 bg-[#faf6ed] p-14 text-center shadow-[0_12px_36px_rgba(0,48,94,0.12)]">
        {/* Penpot TV-10: cincin oranye berkurang; bila prefers-reduced-motion aktif, tampilkan angka saja tanpa animasi cincin. */}
        <div className="relative flex h-[200px] w-[200px] items-center justify-center rounded-full border-[12px] border-orange">
          {!reducedMotion && (
            <svg viewBox="0 0 200 200" aria-hidden="true" className="absolute -inset-[12px] h-[200px] w-[200px] -rotate-90">
              <circle cx="100" cy="100" r="94" fill="none" stroke="#eae1ce" strokeWidth="12" />
              <circle
                cx="100"
                cy="100"
                r="94"
                fill="none"
                stroke="#ee922e"
                strokeWidth="12"
                strokeLinecap="round"
                strokeDasharray={RING_CIRCUMFERENCE}
                strokeDashoffset={RING_CIRCUMFERENCE * (1 - remaining)}
              />
            </svg>
          )}
          <span aria-hidden="true" className="relative font-display text-[64px] leading-none text-[#082444]">
            {secondsLeft}
          </span>
        </div>

        <h2 id="still-exploring-title" className="mt-8 font-display text-[56px] leading-tight text-navy-ink">
          {dictionary.stillExploringTitle}
        </h2>
        <p id="still-exploring-body" className="mt-4 font-sans text-[24px] leading-[1.4] text-[#4a5d73]">
          {dictionary.stillExploringBody.replace("{seconds}", String(secondsLeft))}
        </p>
        <button
          type="button"
          onClick={() => {
            lastActivityRef.current = Date.now();
            setSecondsLeft(0);
          }}
          data-kiosk-control="true"
          className="mt-8 inline-flex min-h-[112px] w-full items-center justify-center gap-4 rounded-full bg-gold-bright px-10 font-sans text-[26px] font-bold text-[#082444]"
        >
          <TouchHandIcon size={40} className="text-[#082444]" />
          {dictionary.stillExploringContinue}
        </button>
      </div>
    </div>
  );
}
