"use client";

import { getGalleryDictionary } from "@/lib/gallery/dictionary";
import { DEFAULT_LOCALE } from "@/lib/i18n/locale";

interface GalleryErrorProps {
  readonly reset: () => void;
}

/** HP-05.3 State · Network error (AC-05.5): pesan gangguan + tombol Try again. */
export default function GalleryError({ reset }: GalleryErrorProps) {
  const dict = getGalleryDictionary(DEFAULT_LOCALE);

  return (
    <div className="min-h-screen bg-[#F3F6FA] text-[#24334A]">
      <header className="border-b border-white/15 bg-[#00305E] text-white">
        <div className="mx-auto flex min-h-14 max-w-[960px] items-center gap-2 px-4">
          <span
            aria-hidden="true"
            className="grid h-8 w-8 shrink-0 place-items-center rounded-lg bg-white text-xs font-extrabold text-[#00305E]"
          >
            BTB
          </span>
          <span className="text-base font-bold">
            {dict.brand} · {dict.galleryTag}
          </span>
        </div>
      </header>

      <main className="mx-auto my-10 max-w-md space-y-4 px-6 text-center">
        <div
          aria-hidden="true"
          className="mx-auto grid h-16 w-16 place-items-center rounded-full border border-[#B42318]/40 bg-[#FEE4E2] text-2xl font-extrabold text-[#B42318]"
        >
          !
        </div>
        <h1 className="text-xl font-bold text-[#00305E]">{dict.networkErrorTitle}</h1>
        <p className="text-sm text-[#24334A]">{dict.networkErrorBody}</p>
        <button
          type="button"
          onClick={reset}
          className="inline-flex min-h-[44px] w-full items-center justify-center rounded-xl bg-[#00305E] px-6 text-sm font-semibold text-white sm:w-auto"
        >
          {dict.tryAgain}
        </button>
      </main>
    </div>
  );
}
