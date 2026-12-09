"use client";

import { useEffect } from "react";

interface KioskErrorProps {
  readonly reset: () => void;
}

/** Layar gagal untuk TV: tanpa stack trace, selalu ada tombol coba lagi. */
export default function KioskError({ reset }: KioskErrorProps) {
  useEffect(() => {
    const timer = window.setTimeout(() => reset(), 15_000);
    return () => window.clearTimeout(timer);
  }, [reset]);

  return (
    <main className="flex min-h-screen flex-col items-center justify-center gap-6 bg-navy px-10 text-center text-[color:#F7F3EA]">
      <h1 className="font-display text-5xl">The archive could not be loaded</h1>
      <p className="max-w-2xl font-sans text-xl text-[color:#C9D8E8]">
        Please wait a moment. The screen will try again shortly.
      </p>
      <button
        type="button"
        onClick={reset}
        data-kiosk-control="true"
        className="min-h-[5rem] rounded-[22px] bg-[color:#F2B04A] px-10 font-sans text-xl font-bold text-navy"
      >
        Try again
      </button>
    </main>
  );
}
