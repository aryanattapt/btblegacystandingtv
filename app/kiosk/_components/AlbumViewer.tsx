"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState, type PointerEvent } from "react";
import type { Dictionary } from "@/lib/i18n/dictionary";
import type { Entry, EntryImage } from "@/lib/content/types";
import { MediaFrame } from "./MediaFrame";

interface AlbumViewerProps {
  readonly entry: Entry;
  readonly images: readonly EntryImage[];
  readonly dictionary: Dictionary;
  readonly locale: "en" | "id";
  readonly backHref: string;
}

/** Jarak geser minimum (px) agar sentuhan kecil tidak dihitung sebagai pindah foto. */
const SWIPE_THRESHOLD_PX = 48;

/**
 * Pemutar album: Previous / Next, geser (AC-02.2), panah kiri-kanan, nomor foto, dan caption.
 * Tombol dibuat besar karena dipakai dari posisi berdiri (DESIGN.md §2).
 */
export function AlbumViewer({ entry, images, dictionary, locale, backHref }: AlbumViewerProps) {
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

  return (
    <div className="mt-6">
      <div
        role="group"
        aria-roledescription="carousel"
        aria-label={entry.title[locale]}
        className="rounded-[30px] border border-line bg-card p-8"
        onPointerDown={onPointerDown}
        onPointerUp={onPointerUp}
        onPointerCancel={() => {
          swipeStartX.current = null;
        }}
        style={{ touchAction: "pan-y" }}
      >
        <MediaFrame
          key={active.id}
          src={active.src}
          alt={active.alt[locale]}
          unavailableLabel={dictionary.mediaUnavailable}
          retryLabel={dictionary.mediaRetry}
        />

        <p className="mt-4 font-sans text-lg text-ink">{active.caption[locale]}</p>

        <div className="mt-5 flex items-center justify-between gap-4">
          <button
            type="button"
            onClick={() => go(-1)}
            data-kiosk-control="true"
            disabled={total < 2}
            className="min-h-[5rem] rounded-[22px] bg-navy px-8 font-sans text-lg font-bold text-[color:#F7F3EA] disabled:opacity-40"
          >
            ← {dictionary.previousPhoto}
          </button>

          <p aria-live="polite" className="font-sans text-xl font-bold text-navy">
            {index + 1} / {total} {dictionary.photosUnit}
          </p>

          <button
            type="button"
            onClick={() => go(1)}
            data-kiosk-control="true"
            disabled={total < 2}
            className="min-h-[5rem] rounded-[22px] bg-navy px-8 font-sans text-lg font-bold text-[color:#F7F3EA] disabled:opacity-40"
          >
            {dictionary.nextPhoto} →
          </button>
        </div>

        {total > 1 && (
          <p className="mt-4 text-center font-sans text-sm text-ink-muted">{dictionary.swipeHint}</p>
        )}
      </div>

      <Link
        href={backHref}
        data-kiosk-control="true"
        className="mt-4 inline-flex min-h-[4.5rem] items-center rounded-[22px] border border-navy px-8 font-sans text-lg font-bold text-navy"
      >
        {dictionary.entryBackToCollection}
      </Link>
    </div>
  );
}
