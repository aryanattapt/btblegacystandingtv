"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { BtbMark } from "./BtbMark";
import type { Dictionary } from "@/lib/i18n/dictionary";
import { IDLE_SLIDE_MS, BRAND_RETRY_MS, nextSlideIndex, type IdleMode, type IdleSlide } from "@/lib/kiosk/idle";

interface IdleScreenProps {
  readonly mode: IdleMode;
  readonly slides: readonly IdleSlide[];
  readonly dictionary: Dictionary;
  readonly schoolName: string;
  readonly galleryUrl: string | null;
}

/**
 * Mode idle: slideshow otomatis, atau layar merek bila playlist kosong.
 * Sentuhan di area mana pun membuka Home (AC-01.2).
 */
export function IdleScreen({ mode, slides, dictionary, schoolName, galleryUrl }: IdleScreenProps) {
  const [index, setIndex] = useState(0);

  useEffect(() => {
    if (mode !== "slideshow" || slides.length === 0) return;
    const timer = window.setInterval(() => {
      setIndex((current) => nextSlideIndex(current, slides.length));
    }, IDLE_SLIDE_MS);
    return () => window.clearInterval(timer);
  }, [mode, slides.length]);

  useEffect(() => {
    if (mode !== "brand-fallback") return;
    const timer = window.setInterval(() => {
      window.location.reload();
    }, BRAND_RETRY_MS);
    return () => window.clearInterval(timer);
  }, [mode]);

  const activeSlide = slides[index];

  return (
    <div className="relative flex min-h-screen flex-col justify-between overflow-hidden bg-navy text-[color:#F7F3EA]">
      {mode === "slideshow" && activeSlide ? (
        <section className="flex flex-1 flex-col justify-end gap-4 p-10">
          <p className="font-sans text-sm font-bold uppercase tracking-[0.24em] text-[color:#F2B04A]">
            {dictionary.idleNowShowing}
          </p>
          <h1 className="font-display text-6xl leading-tight">{activeSlide.title}</h1>
          <p className="max-w-3xl font-sans text-2xl text-[color:#C9D8E8]">{activeSlide.summary}</p>
        </section>
      ) : (
        <section className="flex flex-1 flex-col items-center justify-center gap-8 px-10 text-center">
          <BtbMark className="h-40 w-auto" />
          <p className="font-display text-5xl">{schoolName}</p>
          <p className="font-script text-4xl text-[color:#F2B04A]">Our People. Our Journey.</p>
          <p className="max-w-2xl font-sans text-xl text-[color:#C9D8E8]">{dictionary.idlePreparing}</p>
        </section>
      )}

      <footer className="grid gap-4 border-t border-[color:rgba(255,255,255,0.16)] p-8">
        <p className="text-center font-sans text-2xl font-bold tracking-[0.06em]">
          {dictionary.idleTouch}
        </p>
        <p className="text-center font-sans text-sm uppercase tracking-[0.2em] text-[color:#C9D8E8]">
          {galleryUrl ? dictionary.idleScanHint : dictionary.idleScanDisabled}
        </p>
      </footer>

      <Link
        href="/kiosk"
        aria-label={dictionary.idleTouch}
        className="absolute inset-0 z-10 rounded-none focus-visible:outline-[6px] focus-visible:outline-offset-[-10px] focus-visible:outline-[color:#FFD79A]"
      />
    </div>
  );
}
