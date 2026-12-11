"use client";

import { useEffect, useReducer, useRef } from "react";
import { INITIAL_MEDIA_STATE, mediaReducer, mediaSourceForAttempt } from "@/lib/kiosk/media-state";

interface MediaFrameProps {
  readonly src: string | null | undefined;
  readonly alt: string;
  readonly unavailableLabel: string;
  readonly retryLabel: string;
  /** Penjelasan di panel gagal muat (TV-17). */
  readonly unavailableBody?: string;
  /** Keterangan foto yang tampil di dasar foto (hanya saat foto tidak gagal muat agar tidak menabrak panel TV-17). */
  readonly caption?: string;
  /** Tinggi bingkai. Album memakai 38vh; template detail mengatur ukurannya sendiri. */
  readonly frameClassName?: string;
  /** contain menjaga seluruh foto terlihat; cover mengisi bingkai dan memotong tepinya. */
  readonly fit?: "contain" | "cover";
  /** Varian ringkas untuk bingkai foto ≤ 400 px agar panel gagal muat tidak terpotong. */
  readonly compactError?: boolean;
}

/**
 * Bingkai foto dengan panel "Media unavailable" dan tombol Coba lagi (AC-02.5).
 * Tanpa alamat foto, bingkai hanya menampilkan teks alt seperti sebelumnya.
 */
export function MediaFrame({
  src,
  alt,
  unavailableLabel,
  retryLabel,
  unavailableBody,
  caption,
  frameClassName = "h-[38vh]",
  fit = "contain",
  compactError = false,
}: MediaFrameProps) {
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
        className={`flex ${frameClassName} items-center justify-center rounded-[22px] bg-canvas-edge`}
      >
        <p className="px-8 text-center font-sans text-lg text-ink-muted">{alt}</p>
      </div>
    );
  }

  if (state.status === "failed") {
    return (
      <div
        role="alert"
        className={`flex ${frameClassName} flex-col items-center justify-center rounded-[28px] border-2 border-sand-line bg-white text-center shadow-[0_10px_28px_rgba(10,46,84,0.1)] ${
          compactError ? "gap-3 px-6 py-4" : "gap-5 px-10 py-8"
        }`}
      >
        <span
          aria-hidden="true"
          className={`flex items-center justify-center rounded-full border-2 border-[#ff9c8a]/80 bg-[#ff9c8a]/[0.18] font-display leading-none text-navy-ink ${
            compactError ? "h-16 w-16 text-[36px]" : "h-[120px] w-[120px] text-[46px]"
          }`}
        >
          !
        </span>
        <p className={`font-display leading-tight text-navy-ink ${compactError ? "text-[30px]" : "text-[46px]"}`}>
          {unavailableLabel}
        </p>
        {!compactError && unavailableBody && (
          <p className="max-w-[760px] font-sans text-2xl leading-snug text-ink-muted">{unavailableBody}</p>
        )}
        <button
          type="button"
          onClick={() => dispatch({ type: "retry" })}
          data-kiosk-control="true"
          className={`rounded-full bg-gold-bright font-sans font-bold text-[#082444] ${
            compactError ? "min-h-24 px-10 text-[22px]" : "min-h-[112px] w-[360px] max-w-full px-10 text-[26px]"
          }`}
        >
          {retryLabel}
        </button>
      </div>
    );
  }

  return (
    <div className={`relative ${frameClassName} overflow-hidden rounded-[22px] bg-canvas-edge`}>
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
        className={`kiosk-fade-in h-full w-full ${fit === "cover" ? "object-cover" : "object-contain"}`}
      />
      {caption && (
        <p className="pointer-events-none absolute inset-x-0 bottom-0 bg-[linear-gradient(0deg,rgba(0,36,73,0.85)_0%,rgba(0,36,73,0)_100%)] px-6 pb-5 pt-16 font-sans text-[22px] text-white">
          {caption}
        </p>
      )}
    </div>
  );
}

interface TiltedHeroPhotoProps {
  readonly src: string | null | undefined;
  readonly alt: string;
  readonly unavailableLabel: string;
  readonly retryLabel: string;
  readonly unavailableBody?: string;
}

/**
 * Foto hero berbingkai putih miring 3,5° (Penpot TV-03, TV-04, TV-07, TV-08: 360 x 400 px, bingkai 14 px).
 */
export function TiltedHeroPhoto({
  src,
  alt,
  unavailableLabel,
  retryLabel,
  unavailableBody,
}: TiltedHeroPhotoProps) {
  return (
    <div className="h-[400px] w-[360px] shrink-0 rotate-[3.5deg] overflow-hidden rounded-[18px] border-[14px] border-white bg-white shadow-[0_18px_40px_-24px_rgba(0,48,94,0.45)]">
      <MediaFrame
        src={src}
        alt={alt}
        unavailableLabel={unavailableLabel}
        unavailableBody={unavailableBody}
        retryLabel={retryLabel}
        frameClassName="h-full rounded-[4px]"
        fit="cover"
        compactError
      />
    </div>
  );
}
