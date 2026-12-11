import { GalleryShell } from "./_components/GalleryShell";
import { getGalleryDictionary } from "@/lib/gallery/dictionary";
import { DEFAULT_LOCALE } from "@/lib/i18n/locale";

/** HP-05.1 State · Loading (4 kartu skeleton, patuh prefers-reduced-motion). */
export default function GalleryLoading() {
  const dict = getGalleryDictionary(DEFAULT_LOCALE);

  return (
    <GalleryShell locale={DEFAULT_LOCALE} currentPath="/gallery" showHomeLink={false}>
      <section aria-busy="true" aria-live="polite" className="space-y-4 p-4 md:p-8">
        <div>
          <h1 className="text-xl font-extrabold text-[#00305E]">{dict.loadingTitle}</h1>
          <p className="mt-1 text-sm text-[#526179]">{dict.loadingBody}</p>
        </div>

        <div className="grid grid-cols-1 gap-3 md:grid-cols-2 md:gap-4">
          {[1, 2, 3, 4].map((row) => (
            <div
              key={row}
              aria-hidden="true"
              className="space-y-2.5 rounded-xl border border-[#C8D8EA] bg-white p-4"
            >
              <div className="h-4 w-24 animate-pulse rounded-full bg-[#dbe5f1]" />
              <div className="h-5 w-4/5 animate-pulse rounded bg-[#dbe5f1]" />
              <div className="h-3.5 w-3/5 animate-pulse rounded bg-[#dbe5f1]" />
            </div>
          ))}
        </div>
      </section>
    </GalleryShell>
  );
}
