"use client";

import { useCallback, useRef, useState, type PointerEvent } from "react";
import type { EntryImage } from "@/lib/content/types";
import type { GalleryDictionary } from "@/lib/gallery/dictionary";
import type { Locale } from "@/lib/i18n/locale";

interface GalleryAlbumViewerProps {
  readonly images: readonly EntryImage[];
  readonly locale: Locale;
  readonly dict: GalleryDictionary;
}

const SWIPE_THRESHOLD_PX = 40;

/**
 * Pemutar album mobile (Penpot HP-03): gambar responsif dengan tombol Previous/Next (>= 44×44 px,
 * disabled di ujung) dan gestur geser.
 */
export function GalleryAlbumViewer({ images, locale, dict }: GalleryAlbumViewerProps) {
  const [index, setIndex] = useState(0);
  const [failedIds, setFailedIds] = useState<ReadonlySet<string>>(() => new Set());
  const swipeStartX = useRef<number | null>(null);
  const total = images.length;

  const go = useCallback(
    (delta: -1 | 1) => {
      setIndex((current) => Math.min(total - 1, Math.max(0, current + delta)));
    },
    [total],
  );

  const active = images[index];
  if (!active) return null;

  const isFailed = !active.src || failedIds.has(active.id);
  const counterText = dict.photoCounter
    .replace("{current}", String(index + 1))
    .replace("{total}", String(total));

  const onPointerDown = (event: PointerEvent<HTMLDivElement>) => {
    swipeStartX.current = event.clientX;
  };

  const onPointerUp = (event: PointerEvent<HTMLDivElement>) => {
    const startX = swipeStartX.current;
    swipeStartX.current = null;
    if (startX === null || total < 2) return;
    const diff = event.clientX - startX;
    if (Math.abs(diff) < SWIPE_THRESHOLD_PX) return;
    go(diff < 0 ? 1 : -1);
  };

  return (
    <div
      className="space-y-3"
      onPointerDown={onPointerDown}
      onPointerUp={onPointerUp}
      onPointerCancel={() => {
        swipeStartX.current = null;
      }}
      style={{ touchAction: "pan-y" }}
    >
      <figure className="overflow-hidden rounded-2xl border border-[#C8D8EA] bg-white">
        {isFailed ? (
          <div className="grid min-h-[220px] place-items-center bg-gradient-to-br from-[#0A4373] to-[#001F3F] p-6 text-center text-white">
            <div className="space-y-1.5">
              <p className="text-xs font-bold uppercase tracking-widest text-[#F2B04A]">{dict.mediaUnavailable}</p>
              <p className="text-sm font-medium text-[#F7F3EA]">{active.alt[locale]}</p>
            </div>
          </div>
        ) : (
          /* eslint-disable-next-line @next/next/no-img-element */
          <img
            key={active.id}
            src={active.src ?? undefined}
            alt={active.alt[locale]}
            draggable={false}
            onError={() =>
              setFailedIds((prev) => {
                const next = new Set(prev);
                next.add(active.id);
                return next;
              })
            }
            className="max-h-[420px] w-full bg-[#0A4373]/10 object-contain"
          />
        )}
        <figcaption className="border-t border-[#E6EEF7] px-4 py-3 text-sm text-[#24334A]">
          {active.caption[locale]}
        </figcaption>
      </figure>

      {total > 1 && (
        <div className="flex items-center justify-between gap-2">
          <button
            type="button"
            onClick={() => go(-1)}
            disabled={index === 0}
            className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-xl border border-[#C8D8EA] bg-white px-4 text-xs font-bold text-[#00305E] disabled:opacity-40"
          >
            ← {dict.previousPhoto}
          </button>
          <span aria-live="polite" className="text-xs font-semibold text-[#526179]">
            {counterText}
          </span>
          <button
            type="button"
            onClick={() => go(1)}
            disabled={index >= total - 1}
            className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-xl bg-[#00305E] px-4 text-xs font-bold text-white disabled:opacity-40"
          >
            {dict.nextPhoto} →
          </button>
        </div>
      )}
    </div>
  );
}
