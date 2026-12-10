"use client";

import { usePathname, useSearchParams } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { getDictionary } from "@/lib/i18n/dictionary";
import { resolveLocale } from "@/lib/i18n/locale";
import { promptSecondsLeft, resolveInactivityPhase } from "@/lib/kiosk/inactivity";

/** Jeda pemeriksaan waktu. Tidak perlu cepat: dialog cukup diperbarui tiap seperempat detik. */
const TICK_MS = 250;

/** Sentuhan, tombol, dan keyboard dianggap aktivitas pengunjung. */
const ACTIVITY_EVENTS = ["pointerdown", "keydown", "touchstart"] as const;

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

  useEffect(() => {
    if (!enabled) return;

    lastActivityRef.current = Date.now();

    const markActivity = () => {
      lastActivityRef.current = Date.now();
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

  return (
    <div
      role="alertdialog"
      aria-modal="true"
      aria-labelledby="still-exploring-title"
      aria-describedby="still-exploring-body"
      className="fixed inset-0 z-50 flex flex-col justify-end bg-[color:rgba(0,36,73,0.82)] px-10 pb-12"
    >
      <div className="rounded-[30px] bg-navy p-10 text-center text-[color:#F7F3EA] shadow-[0_24px_60px_-30px_rgba(0,0,0,0.7)]">
        <h2 id="still-exploring-title" className="font-display text-5xl leading-tight">
          {dictionary.stillExploringTitle}
        </h2>
        <p id="still-exploring-body" className="mt-4 font-sans text-2xl text-[color:#C9D8E8]">
          {dictionary.stillExploringBody.replace("{seconds}", String(secondsLeft))}
        </p>
        <button
          type="button"
          onClick={() => {
            lastActivityRef.current = Date.now();
          }}
          data-kiosk-control="true"
          className="mt-8 min-h-24 w-full rounded-[22px] bg-[color:#F2B04A] px-10 font-sans text-2xl font-bold text-navy"
        >
          {dictionary.stillExploringContinue}
        </button>
      </div>
    </div>
  );
}
