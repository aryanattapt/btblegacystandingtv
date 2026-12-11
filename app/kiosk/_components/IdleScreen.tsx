"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import { BtbLogo } from "./BtbLogo";
import { BrushLine, Sparkle } from "./KioskDecor";
import { RefreshIcon } from "./KioskIcons";
import { FORWARD_TRANSITION_TYPES } from "./ScreenTransition";
import type { Dictionary } from "@/lib/i18n/dictionary";
import {
  BRAND_RETRY_MS,
  clampSlideIndex,
  IDLE_SLIDE_MS,
  nextSlideIndex,
  parseIdleSlidesResponse,
  resolveIdleMode,
  type IdleMode,
  type IdleSlide,
} from "@/lib/kiosk/idle";
import { PERMISSION_RECHECK_MS, PERMISSION_TIMEOUT_MS } from "@/lib/kiosk/permission";

/** Foto standar layar idle (Penpot TV-01) untuk slide tanpa foto sendiri. */
const IDLE_DEFAULT_PHOTO = "/samples/students-campus-hug.png";

interface IdleScreenProps {
  readonly mode: IdleMode;
  readonly slides: readonly IdleSlide[];
  readonly dictionary: Dictionary;
  readonly schoolName: string;
  readonly galleryUrl: string | null;
}

/**
 * Mode idle: slideshow otomatis (Penpot TV-01), atau layar merek bila playlist kosong/gangguan.
 * Playlist diperiksa ulang berkala setiap 30 detik (AC-01.3 & AC-09.2), dan dicoba pulih tiap 60 detik.
 * Sentuhan di area mana pun membuka Home (AC-01.2).
 */
export function IdleScreen({ mode, slides, dictionary, schoolName, galleryUrl }: IdleScreenProps) {
  const [liveMode, setLiveMode] = useState<IdleMode>(mode);
  const [liveSlides, setLiveSlides] = useState<readonly IdleSlide[]>(slides);
  const [index, setIndex] = useState(0);

  useEffect(() => {
    if (liveMode !== "slideshow" || liveSlides.length === 0) return;
    const timer = window.setInterval(() => {
      setIndex((current) => nextSlideIndex(current, liveSlides.length));
    }, IDLE_SLIDE_MS);
    return () => window.clearInterval(timer);
  }, [liveMode, liveSlides.length]);

  useEffect(() => {
    let active = true;
    const intervalMs = liveMode === "slideshow" ? PERMISSION_RECHECK_MS : BRAND_RETRY_MS;

    const refreshPlaylist = async () => {
      const controller = new AbortController();
      const abortTimer = window.setTimeout(() => controller.abort(), PERMISSION_TIMEOUT_MS);

      try {
        const response = await fetch("/kiosk/api/playlist", {
          cache: "no-store",
          signal: controller.signal,
        });
        const body: unknown = response.ok ? await response.json() : null;
        if (!active) return;

        const parsed = parseIdleSlidesResponse(response.ok, body);
        const nextMode = resolveIdleMode({
          slides: parsed ?? [],
          serviceReachable: parsed !== null,
        });

        if (nextMode === "brand-fallback") {
          setLiveMode("brand-fallback");
          setLiveSlides([]);
          setIndex(0);
          return;
        }

        const nextSlides = parsed ?? [];
        setLiveMode("slideshow");
        setLiveSlides(nextSlides);
        setIndex((current) => clampSlideIndex(current, nextSlides.length));
      } catch {
        // AC-01.3: pengecekan izin gagal atau melewati timeout -> sembunyikan arsip dan tampilkan layar merek.
        if (!active) return;
        setLiveMode("brand-fallback");
        setLiveSlides([]);
        setIndex(0);
      } finally {
        window.clearTimeout(abortTimer);
      }
    };

    const timer = window.setInterval(() => {
      void refreshPlaylist();
    }, intervalMs);

    return () => {
      active = false;
      window.clearInterval(timer);
    };
  }, [liveMode]);

  const activeSlide = liveSlides[clampSlideIndex(index, liveSlides.length)];

  if (liveMode === "slideshow" && activeSlide) {
    return (
      <div className="relative flex min-h-screen flex-col overflow-hidden bg-[#002449] text-[color:#F7F3EA]">
        <div aria-hidden="true" className="absolute inset-0 z-0">
          <Image
            key={activeSlide.id}
            src={activeSlide.imageUrl ?? IDLE_DEFAULT_PHOTO}
            alt=""
            fill
            sizes="100vw"
            className="object-cover kiosk-fade-in"
          />
          <span className="absolute inset-x-0 top-0 h-[48%] bg-[linear-gradient(180deg,rgba(6,26,51,0.92)_0%,rgba(8,35,66,0.58)_45%,rgba(8,35,66,0)_100%)]" />
          <span className="absolute inset-x-0 bottom-0 h-[34%] bg-[linear-gradient(180deg,rgba(6,26,51,0)_0%,rgba(6,26,51,0.72)_55%,rgba(5,21,42,0.96)_100%)]" />
        </div>

        <header className="relative z-[1] px-[60px] pt-[94px] text-center">
          <div className="flex justify-center">
            <BtbLogo alt={schoolName} width={440} preload className="h-auto max-w-full" />
          </div>
          <div className="mt-4">
            <p className="font-sans text-[22px] font-bold uppercase tracking-[0.2em] text-[#f5c16c]">
              {dictionary.homeTitle}
            </p>
            <h1 className="mt-3 whitespace-pre-line font-script text-[108px] font-bold leading-[1.08] text-white drop-shadow-[0_6px_18px_rgba(4,18,36,0.55)]">
              {dictionary.idleTagline}
            </h1>
            <BrushLine className="mx-auto mt-3 h-6 w-[380px]" />
          </div>
          <Sparkle size={34} className="absolute left-[135px] top-[195px]" />
          <Sparkle size={28} className="absolute left-[785px] top-[295px]" />
        </header>

        <p className="sr-only" aria-live="polite">
          {dictionary.idleNowShowing}: {activeSlide.title} — {activeSlide.summary}
        </p>

        <div aria-hidden="true" className="relative z-[1] mt-auto flex justify-center gap-4 pb-9">
          {liveSlides.map((slide, position) => (
            <span
              key={slide.id}
              className={`h-4 rounded-full ${position === index ? "w-12 bg-gold-bright" : "w-4 bg-white/[0.48]"}`}
            />
          ))}
        </div>

        <div className="relative z-[1] mx-10 mb-12 flex items-center gap-12 rounded-[32px] border-2 border-[#f3b249]/45 bg-[#071f3a]/90 py-6 pl-8 pr-7 shadow-[0_12px_32px_rgba(2,11,23,0.45)]">
          <div className="flex min-w-0 flex-1 flex-col items-start">
            <TouchIcon className="h-[120px] w-[120px] shrink-0" />
            <p className="mt-6 font-display text-[44px] leading-[1.15] text-white">{dictionary.idleTouch}</p>
            <p className="mt-2 font-sans text-[24px] font-medium text-[#d3e1f0]">{dictionary.idleTouchHint}</p>
          </div>
          {galleryUrl && (
            <div className="flex w-[300px] shrink-0 flex-col items-center rounded-[22px] border-[3px] border-[#f3b249] bg-white p-5 text-center">
              {/* Kode QR belum digambar: pustakanya menunggu persetujuan. Kotak ini menandai tempatnya. */}
              <div
                aria-hidden="true"
                className="flex h-[220px] w-[220px] items-center justify-center rounded-[16px] border-2 border-dashed border-[#c9d8e8] font-sans text-lg font-bold text-[#4a5d73]"
              >
                QR
              </div>
              <p className="mt-3 font-sans text-[20px] font-bold text-[#082444]">{dictionary.homePhoneTitle}</p>
              <p className="mt-1 break-all font-sans text-[18px] font-medium text-[#4a5d73]">{galleryUrl}</p>
            </div>
          )}
        </div>

        <Link
          href="/kiosk"
          transitionTypes={FORWARD_TRANSITION_TYPES}
          aria-label={dictionary.idleTouch}
          className="absolute inset-0 z-10 rounded-none focus-visible:outline-[6px] focus-visible:outline-offset-[-10px] focus-visible:outline-[color:#FFD79A]"
        />
      </div>
    );
  }

  // Layar merek (Penpot TV-13): gradien navy, logo, BTB LEGACY, tagline, dan pil status.
  return (
    <div className="relative flex min-h-screen flex-col items-center justify-center overflow-hidden bg-[linear-gradient(180deg,#061f3e_0%,#0b345f_55%,#05172e_100%)] px-12 text-center text-[color:#F7F3EA]">
      <section className="flex flex-col items-center gap-8">
        <BtbLogo alt={schoolName} width={640} preload className="h-auto max-w-full" />
        <h1 className="font-display text-[92px] uppercase leading-none text-white">{dictionary.homeTitle}</h1>
        <p className="font-script text-[42px] font-semibold text-[#f5c16c]">{dictionary.homeSubtitle}</p>
      </section>

      <p
        aria-live="polite"
        className="absolute bottom-[248px] left-1/2 flex -translate-x-1/2 items-center gap-4 whitespace-nowrap rounded-full border-[1.5px] border-gold-bright/50 bg-[#133e6f] px-8 py-5 font-sans text-[22px] font-semibold text-[#f5c16c]"
      >
        <RefreshIcon size={32} className="text-[#f5c16c]" />
        {dictionary.brandStatus}
      </p>
    </div>
  );
}

/** Ikon sentuh (Penpot TV-01 "touch icon"): lingkaran emas dengan garis tangan navy. */
function TouchIcon({ className }: { readonly className?: string }) {
  return (
    <svg viewBox="72 1567 120 120" aria-hidden="true" focusable="false" className={className}>
      <circle cx="132" cy="1627" r="60" fill="#ee922e" />
      <g fill="none" stroke="#002449" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M124,1624L124,1608C124,1605,126,1603,129,1603C132,1603,135,1605,135,1608L135,1624" />
        <path d="M135,1621C135,1618,137,1616,140,1616C143,1616,145,1618,145,1621L145,1624C145,1621,148,1619,151,1619C154,1619,156,1621,156,1624L156,1635C156,1643,149,1651,140,1651L135,1651C129,1650,124,1647,121,1643L113,1629C113,1627,114,1625,116,1624C117,1623,120,1623,121,1624L124,1627" />
      </g>
    </svg>
  );
}
