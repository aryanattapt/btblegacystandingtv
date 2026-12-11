"use client";

import { useCallback, useEffect, useRef, useState, type PointerEvent } from "react";
import type { Dictionary } from "@/lib/i18n/dictionary";
import type { Entry, EntryImage } from "@/lib/content/types";
import { ArrowLeftIcon, ArrowRightIcon } from "./KioskIcons";
import { MediaFrame } from "./MediaFrame";

interface AlbumViewerProps {
  readonly entry: Entry;
  readonly images: readonly EntryImage[];
  readonly dictionary: Dictionary;
  readonly locale: "en" | "id";
}

/** Jarak geser minimum (px) agar sentuhan kecil tidak dihitung sebagai pindah foto. */
const SWIPE_THRESHOLD_PX = 48;

/**
 * Pemutar album (Penpot TV-05): foto berbingkai putih dengan pita kertas, caption di bawah foto,
 * lalu Previous / Next yang besar. Geser (AC-02.2) dan panah kiri-kanan tetap didukung.
 */
export function AlbumViewer({ entry, images, dictionary, locale }: AlbumViewerProps) {
  const [index, setIndex] = useState(0);
  const total = images.length;
  const swipeStartX = useRef<number | null>(null);

  const go = useCallback(
    (direction: 1 | -1) => {
      setIndex((current) => (current + direction + total) % total);
    },
    [total],
  );

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "ArrowRight") go(1);
      if (event.key === "ArrowLeft") go(-1);
    };

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [go]);

  const active = images[index];
  if (!active) return null;

  const onPointerDown = (event: PointerEvent<HTMLDivElement>) => {
    swipeStartX.current = event.clientX;
  };

  const onPointerUp = (event: PointerEvent<HTMLDivElement>) => {
    const startX = swipeStartX.current;
    swipeStartX.current = null;
    if (startX === null || total < 2) return;

    const delta = event.clientX - startX;
    if (Math.abs(delta) < SWIPE_THRESHOLD_PX) return;
    go(delta < 0 ? 1 : -1);
  };

  const photoCounter = dictionary.photoOf
    .replace("{current}", String(index + 1))
    .replace("{total}", String(total));

  return (
    <div
      role="group"
      aria-roledescription="carousel"
      aria-label={entry.title[locale]}
      onPointerDown={onPointerDown}
      onPointerUp={onPointerUp}
      onPointerCancel={() => {
        swipeStartX.current = null;
      }}
      style={{ touchAction: "pan-y" }}
      className="pt-7"
    >
      <div className="relative h-[600px] rounded-[24px] border-[18px] border-white bg-white shadow-[0_14px_32px_rgba(10,46,84,0.18)]">
        <MediaFrame
          key={active.id}
          src={active.src}
          alt={active.alt[locale]}
          caption={active.caption[locale]}
          unavailableLabel={dictionary.mediaUnavailable}
          unavailableBody={dictionary.mediaUnavailableBody}
          retryLabel={dictionary.mediaRetry}
          frameClassName="h-full rounded-[6px]"
          fit="contain"
        />

        {/* Pita kertas di tengah atas foto (Penpot "Foto Tape"). */}
        <svg
          viewBox="0 0 120 32"
          aria-hidden="true"
          focusable="false"
          className="pointer-events-none absolute -top-[27px] left-1/2 h-8 w-[120px] -translate-x-1/2"
        >
          <polygon points="6,3.8 114,1.9 110,28.2 2,30.1" fill="#f2dca9" stroke="#dec285" strokeWidth="1" />
        </svg>
      </div>

      <div className="mt-6 flex items-center justify-between gap-4">
        <button
          type="button"
          onClick={() => go(-1)}
          data-kiosk-control="true"
          disabled={total < 2}
          className="inline-flex min-h-[112px] w-[300px] items-center justify-center gap-4 rounded-full border-2 border-[#d8ceba] bg-white px-8 font-sans text-[26px] font-bold text-[#082444] shadow-[0_4px_12px_rgba(10,46,84,0.08)] disabled:opacity-40"
        >
          <ArrowLeftIcon size={36} className="text-[#082444]" />
          {dictionary.previousPhoto}
        </button>

        <div aria-live="polite" className="flex flex-col items-center gap-3">
          <span className="font-sans text-[22px] font-semibold text-[#4a5d73]">{photoCounter}</span>
          <div aria-hidden="true" className="flex items-center gap-3">
            {images.map((img, position) => (
              <span
                key={img.id}
                className={`h-4 rounded-full transition-all ${
                  position === index ? "w-10 bg-[#0b335e]" : "w-4 bg-[#c9bfa9]"
                }`}
              />
            ))}
          </div>
        </div>

        <button
          type="button"
          onClick={() => go(1)}
          data-kiosk-control="true"
          disabled={total < 2}
          className="inline-flex min-h-[112px] w-[300px] items-center justify-center gap-4 rounded-full bg-gold-bright px-8 font-sans text-[26px] font-bold text-[#082444] shadow-[0_4px_12px_rgba(10,46,84,0.08)] disabled:opacity-40"
        >
          {dictionary.nextPhoto}
          <ArrowRightIcon size={36} className="text-[#082444]" />
        </button>
      </div>

      {total > 1 && (
        <p className="mt-3 text-center font-sans text-sm text-ink-muted">{dictionary.swipeHint}</p>
      )}
    </div>
  );
}
