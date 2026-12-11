import Link from "next/link";
import { notFound } from "next/navigation";
import { GalleryDisabledView } from "../../_components/GalleryDisabledView";
import { GalleryShell } from "../../_components/GalleryShell";
import { getCatalogRepository } from "@/lib/catalog/repository";
import { pickText } from "@/lib/content/filters";
import { getGalleryDictionary } from "@/lib/gallery/dictionary";
import { isGalleryPublicActive, listGalleryByCollection } from "@/lib/gallery/visibility";
import { formatTranslationFallback } from "@/lib/i18n/dictionary";
import { resolveLocale } from "@/lib/i18n/locale";

export const dynamic = "force-dynamic";

interface GalleryCollectionPageProps {
  readonly params: Promise<{ slug: string; collection: string }>;
  readonly searchParams: Promise<{ lang?: string | string[] }>;
}

/** Daftar entri berizin `gallery` untuk satu koleksi. */
export default async function GalleryCollectionPage({ params, searchParams }: GalleryCollectionPageProps) {
  const [{ slug, collection }, query] = await Promise.all([params, searchParams]);
  const locale = resolveLocale(query.lang);
  const currentPath = `/gallery/${slug}/${collection}`;

  if (!isGalleryPublicActive()) {
    return <GalleryDisabledView locale={locale} currentPath={currentPath} />;
  }

  const menu = await getCatalogRepository().getMenu(slug);
  const meta = menu?.collections.find((item) => item.slug === collection);

  if (!menu || !meta) {
    notFound();
  }

  const dict = getGalleryDictionary(locale);
  const entries = await listGalleryByCollection(menu.slug, meta.slug);

  return (
    <GalleryShell
      locale={locale}
      currentPath={currentPath}
      backHref={`/gallery/${menu.slug}?lang=${locale}`}
    >
      <section className="space-y-4 p-4 md:p-8">
        <div>
          <p className="text-xs font-bold uppercase tracking-wider text-[#526179]">{menu.title[locale]}</p>
          <h1 className="mt-1 text-2xl font-extrabold text-[#00305E]">{meta.title[locale]}</h1>
          <p className="mt-1 text-sm text-[#24334A]">{meta.description[locale]}</p>
        </div>

        {entries.length === 0 ? (
          <div className="mx-auto my-6 max-w-md space-y-3 rounded-xl border border-[#C8D8EA] bg-white p-6 text-center">
            <h2 className="text-lg font-bold text-[#00305E]">{dict.emptyCollectionTitle}</h2>
            <p className="text-sm text-[#24334A]">{dict.emptyCollectionBody}</p>
            <Link
              href={`/gallery/${menu.slug}?lang=${locale}`}
              className="inline-flex min-h-[44px] w-full items-center justify-center rounded-xl bg-[#00305E] px-5 text-sm font-semibold text-white sm:w-auto"
            >
              {dict.back}
            </Link>
          </div>
        ) : (
          <ul className="grid grid-cols-1 gap-3 md:grid-cols-2 md:gap-4">
            {entries.map((entry) => {
              const title = pickText(entry.title, locale);
              const summary = pickText(entry.shortSummary, locale);
              const fallback = title.fallbackLocale ?? summary.fallbackLocale;
              const cover = entry.images[0]?.src;

              return (
                <li key={entry.id}>
                  <Link
                    href={`/gallery/entry/${entry.id}?lang=${locale}&from=${menu.slug}/${meta.slug}`}
                    className="flex min-h-[44px] flex-col overflow-hidden rounded-xl border border-[#C8D8EA] bg-white transition-colors hover:border-[#00305E]"
                  >
                    {cover && (
                      /* eslint-disable-next-line @next/next/no-img-element */
                      <img src={cover} alt="" className="h-44 w-full object-cover" />
                    )}
                    <div className="space-y-1 p-4">
                      {entry.year !== null && (
                        <span className="inline-block rounded bg-[#E8EFF7] px-2 py-0.5 text-[11px] font-bold text-[#00305E]">
                          {entry.year}
                        </span>
                      )}
                      <h2 className="text-base font-bold text-[#00305E]">{title.value}</h2>
                      <p className="text-xs leading-snug text-[#24334A]">{summary.value}</p>
                      {fallback && (
                        <p className="text-[11px] italic text-[#526179]">
                          {formatTranslationFallback(locale, fallback)}
                        </p>
                      )}
                    </div>
                  </Link>
                </li>
              );
            })}
          </ul>
        )}
      </section>
    </GalleryShell>
  );
}
