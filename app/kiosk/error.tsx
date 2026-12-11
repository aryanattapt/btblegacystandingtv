"use client";

import { useEffect } from "react";
import { getDictionary } from "@/lib/i18n/dictionary";
import { DEFAULT_LOCALE } from "@/lib/i18n/locale";

interface KioskErrorProps {
  readonly reset: () => void;
}

/** Layar gagal untuk TV: tanpa stack trace, selalu ada tombol coba lagi. */
export default function KioskError({ reset }: KioskErrorProps) {
  const dictionary = getDictionary(DEFAULT_LOCALE);

  useEffect(() => {
    const timer = window.setTimeout(() => reset(), 15_000);
    return () => window.clearTimeout(timer);
  }, [reset]);

  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-[linear-gradient(180deg,#fbf7ee_0%,#f6efe1_100%)] px-12">
      <section className="flex w-full max-w-[984px] flex-col items-center rounded-[32px] border-2 border-sand-line bg-white px-12 py-14 text-center shadow-[0_10px_28px_rgba(10,46,84,0.1)]">
        <h1 className="font-display text-[52px] leading-tight text-navy-ink">{dictionary.errorTitle}</h1>
        <p className="mt-5 max-w-[760px] font-sans text-[26px] leading-snug text-ink-muted">{dictionary.errorHint}</p>
        <button
          type="button"
          onClick={reset}
          data-kiosk-control="true"
          className="mt-10 min-h-[112px] rounded-full bg-gold-bright px-14 font-sans text-[26px] font-bold text-[#082444]"
        >
          {dictionary.mediaRetry}
        </button>
      </section>
    </main>
  );
}
