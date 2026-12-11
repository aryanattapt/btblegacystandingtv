import Link from "next/link";
import { GalleryAlbumViewer } from "../../_components/GalleryAlbumViewer";
import { GalleryAvailabilityGuard } from "../../_components/GalleryAvailabilityGuard";
import { GalleryDisabledView } from "../../_components/GalleryDisabledView";
import { GalleryShell } from "../../_components/GalleryShell";
import { getCatalogRepository } from "@/lib/catalog/repository";
import { parseFromParam, pickText } from "@/lib/content/filters";
import { getGalleryDictionary } from "@/lib/gallery/dictionary";
import { findGalleryEntry, isGalleryPublicActive } from "@/lib/gallery/visibility";
import { formatTranslationFallback } from "@/lib/i18n/dictionary";
import { resolveLocale } from "@/lib/i18n/locale";

export const dynamic = "force-dynamic";

interface GalleryEntryPageProps {
  readonly params: Promise<{ id: string }>;
  readonly searchParams: Promise<{
    lang?: string | string[];
    from?: string | string[];
    year?: string | string[];
    collection?: string | string[];
  }>;
}

/**
 * HP-03 Detail (album / narasi) & HP-05.4 Item removed (AC-05.4).
 * Mempertahankan bahasa dan filter saat Back (AC-03.3 & AC-04.3).
 */
export default async function GalleryEntryPage({ params, searchParams }: GalleryEntryPageProps) {
  const [{ id }, query] = await Promise.all([params, searchParams]);
  const locale = resolveLocale(query.lang);
  const currentPath = `/gallery/entry/${id}`;

  if (!isGalleryPublicActive()) {
    return <GalleryDisabledView locale={locale} currentPath={currentPath} />;
  }

  const dict = getGalleryDictionary(locale);
  const entry = await findGalleryEntry(id);

  // HP-05.4 State · Item removed (AC-05.4)
  if (!entry) {
    return (
      <GalleryShell locale={locale} currentPath={currentPath} backHref={`/gallery?lang=${locale}`}>
        <section className="mx-auto my-10 max-w-md space-y-4 px-6 text-center">
          <div
            aria-hidden="true"
            className="mx-auto grid h-16 w-16 place-items-center rounded-full border border-[#C8D8EA] bg-white text-xl font-bold text-[#B42318]"
          >
            ×
          </div>
          <h1 className="text-xl font-bold text-[#00305E]">{dict.removedTitle}</h1>
          <p className="text-sm text-[#24334A]">{dict.removedBody}</p>
          <Link
            href={`/gallery?lang=${locale}`}
            className="inline-flex min-h-[44px] w-full items-center justify-center rounded-xl bg-[#00305E] px-6 text-sm font-semibold text-white sm:w-auto"
          >
            {dict.backToGallery}
          </Link>
        </section>
      </GalleryShell>
    );
  }

  const menu = await getCatalogRepository().getMenu(entry.menuSlug);
  const meta = menu?.collections.find((item) => item.slug === entry.collectionSlug);

  const fromRaw = Array.isArray(query.from) ? query.from[0] : query.from;
  const yearRaw = Array.isArray(query.year) ? query.year[0] : query.year;
  const colRaw = Array.isArray(query.collection) ? query.collection[0] : query.collection;
  const validYear = yearRaw && /^\d{4}$/.test(yearRaw) ? yearRaw : undefined;
  const validCol = colRaw && /^[a-z0-9-]+$/.test(colRaw) ? colRaw : undefined;

  let backHref = `/gallery/${entry.menuSlug}/${entry.collectionSlug}?lang=${locale}`;
  if (fromRaw === "year") {
    const backParams = new URLSearchParams();
    backParams.set("lang", locale);
    if (validYear) backParams.set("year", validYear);
    if (validCol) backParams.set("collection", validCol);
    backHref = `/gallery/year?${backParams.toString()}`;
  } else {
    const safeFrom = parseFromParam(fromRaw);
    if (safeFrom) {
      backHref = `/gallery/${safeFrom}?lang=${locale}`;
    }
  }

  const currentQuery = {
    from: fromRaw === "year" ? "year" : parseFromParam(fromRaw) ?? undefined,
    year: validYear,
    collection: validCol,
  };

  const title = pickText(entry.title, locale);
  const narrative = pickText(entry.narrative, locale);
  const fallback = title.fallbackLocale ?? narrative.fallbackLocale;
  const breadcrumb = [menu?.title[locale], meta?.title[locale], entry.year ? String(entry.year) : null]
    .filter(Boolean)
    .join(" · ");

  return (
    <GalleryShell
      locale={locale}
      currentPath={currentPath}
      currentQuery={currentQuery}
      backHref={backHref}
    >
      <article className="space-y-4 p-4 md:p-8">
        <div className="space-y-1">
          <p className="text-xs font-bold uppercase tracking-wider text-[#526179]">{breadcrumb}</p>
          <h1 className="text-2xl font-extrabold text-[#00305E]">{title.value}</h1>
          {fallback && (
            <p className="text-xs italic text-[#526179]">{formatTranslationFallback(locale, fallback)}</p>
          )}
        </div>

        <div className="space-y-4 md:grid md:grid-cols-2 md:items-start md:gap-6 md:space-y-0">
          {entry.images.length > 0 ? (
            <GalleryAlbumViewer images={entry.images} locale={locale} dict={dict} />
          ) : (
            <div className="rounded-xl border border-dashed border-[#C8D8EA] bg-white p-6 text-center text-sm text-[#526179]">
              {dict.noMediaNote}
            </div>
          )}

          <div className="space-y-4">
            <section className="space-y-2 rounded-xl border border-[#C8D8EA] bg-white p-4">
              <h2 className="text-sm font-bold text-[#00305E]">{dict.storyHeading}</h2>
              <p className="text-sm leading-relaxed text-[#24334A]">{narrative.value}</p>
            </section>

            {entry.details?.recipients && entry.details.recipients.length > 0 && (
              <section className="space-y-2 rounded-xl border border-[#C8D8EA] bg-white p-4">
                <h2 className="text-sm font-bold text-[#00305E]">{dict.recipientsHeading}</h2>
                <ul className="space-y-2">
                  {entry.details.recipients.map((person) => (
                    <li key={person.name.en} className="text-sm">
                      <p className="font-semibold text-[#00305E]">{pickText(person.name, locale).value}</p>
                      <p className="text-xs text-[#526179]">{pickText(person.role, locale).value}</p>
                    </li>
                  ))}
                </ul>
              </section>
            )}

            {entry.details?.timeline && entry.details.timeline.length > 0 && (
              <section className="space-y-2 rounded-xl border border-[#C8D8EA] bg-white p-4">
                <h2 className="text-sm font-bold text-[#00305E]">{dict.timelineHeading}</h2>
                <ol className="space-y-2">
                  {entry.details.timeline.map((item) => (
                    <li key={item.year} className="flex gap-3 text-sm">
                      <span className="shrink-0 font-bold text-[#00305E]">{item.year}</span>
                      <span className="text-[#24334A]">{pickText(item.event, locale).value}</span>
                    </li>
                  ))}
                </ol>
              </section>
            )}
          </div>
        </div>
      </article>

      <GalleryAvailabilityGuard entryId={entry.id} />
    </GalleryShell>
  );
}
