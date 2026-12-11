import { GalleryShell } from "./GalleryShell";
import { getGalleryDictionary } from "@/lib/gallery/dictionary";
import type { Locale } from "@/lib/i18n/locale";

interface GalleryDisabledViewProps {
  readonly locale: Locale;
  readonly currentPath: string;
}

/** HP-05.5: tampil saat flag Galeri HP nonaktif (AC-05.4), tanpa tautan buntu. */
export function GalleryDisabledView({ locale, currentPath }: GalleryDisabledViewProps) {
  const dict = getGalleryDictionary(locale);

  return (
    <GalleryShell locale={locale} currentPath={currentPath} showHomeLink={false}>
      <section className="mx-auto my-12 max-w-md space-y-4 px-6 text-center">
        <div
          aria-hidden="true"
          className="mx-auto grid h-16 w-16 place-items-center rounded-full border border-[#C8D8EA] bg-white text-2xl font-bold text-[#00305E]"
        >
          —
        </div>
        <h1 className="text-xl font-bold text-[#00305E]">{dict.disabledTitle}</h1>
        <p className="text-sm leading-relaxed text-[#24334A]">{dict.disabledBody}</p>
        <p className="inline-block rounded-full bg-[#E6EEF7] px-4 py-2 text-xs font-semibold text-[#00305E]">
          {dict.campusBadge}
        </p>
      </section>
    </GalleryShell>
  );
}
