"use client";

import { useEffect, useReducer, useRef } from "react";
import { INITIAL_MEDIA_STATE, mediaReducer, mediaSourceForAttempt } from "@/lib/kiosk/media-state";

interface MediaFrameProps {
  readonly src: string | null | undefined;
  readonly alt: string;
  readonly unavailableLabel: string;
  readonly retryLabel: string;
}

/**
 * Bingkai foto dengan panel "Media unavailable" dan tombol Coba lagi (AC-02.5).
 * Tanpa alamat foto, bingkai hanya menampilkan teks alt seperti sebelumnya.
 */
export function MediaFrame({ src, alt, unavailableLabel, retryLabel }: MediaFrameProps) {
  const [state, dispatch] = useReducer(mediaReducer, INITIAL_MEDIA_STATE);
  const imageRef = useRef<HTMLImageElement>(null);

  // Gambar bisa gagal sebelum React terpasang (SSR), jadi status awal dibaca dari elemen yang sudah ada.
  useEffect(() => {
    const image = imageRef.current;
    if (!image || !image.complete) return;
    dispatch({ type: image.naturalWidth > 0 ? "loaded" : "failed" });
  }, [state.attempt]);

  if (!src) {
    return (
      <div
        role="img"
        aria-label={alt}
        className="flex h-[38vh] items-center justify-center rounded-[22px] bg-canvas-edge"
      >
        <p className="px-8 text-center font-sans text-lg text-ink-muted">{alt}</p>
      </div>
    );
  }

  if (state.status === "failed") {
    return (
      <div
        role="alert"
        className="flex h-[38vh] flex-col items-center justify-center gap-5 rounded-[22px] bg-canvas-edge"
      >
        <p className="font-sans text-xl font-bold text-navy">{unavailableLabel}</p>
        <button
          type="button"
          onClick={() => dispatch({ type: "retry" })}
          data-kiosk-control="true"
          className="min-h-[5rem] rounded-[22px] bg-navy px-8 font-sans text-lg font-bold text-[color:#F7F3EA]"
        >
          {retryLabel}
        </button>
      </div>
    );
  }

  return (
    <div className="relative h-[38vh] overflow-hidden rounded-[22px] bg-canvas-edge">
      {/* Alamat foto berasal dari CMS dan tidak melewati optimasi Next Image; loader bawaan tidak dibutuhkan. */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        key={state.attempt}
        ref={imageRef}
        src={mediaSourceForAttempt(src, state.attempt)}
        alt={alt}
        draggable={false}
        onLoad={() => dispatch({ type: "loaded" })}
        onError={() => dispatch({ type: "failed" })}
        className="h-full w-full object-contain"
      />
    </div>
  );
}
