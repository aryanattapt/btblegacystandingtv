import Link from "next/link";
import { notFound } from "next/navigation";
import { GalleryDisabledView } from "../_components/GalleryDisabledView";
import { GalleryShell } from "../_components/GalleryShell";
import { getCatalogRepository } from "@/lib/catalog/repository";
import { getGalleryDictionary } from "@/lib/gallery/dictionary";
import { isGalleryPublicActive, listGalleryEntries } from "@/lib/gallery/visibility";
import { resolveLocale } from "@/lib/i18n/locale";

export const dynamic = "force-dynamic";

interface GalleryCategoryPageProps {
  readonly params: Promise<{ slug: string }>;
  readonly searchParams: Promise<{ lang?: string | string[] }>;
}

/** HP-02 Kategori: daftar koleksi editorial di bawah satu menu utama. */
export default async function GalleryCategoryPage({ params, searchParams }: GalleryCategoryPageProps) {
  const [{ slug }, query] = await Promise.all([params, searchParams]);
  const locale = resolveLocale(query.lang);

  if (!isGalleryPublicActive()) {
    return <GalleryDisabledView locale={locale} currentPath={`/gallery/${slug}`} />;
  }

  const [menu, galleryEntries] = await Promise.all([
    getCatalogRepository().getMenu(slug),
    listGalleryEntries(),
  ]);

  if (!menu) {
    notFound();
  }

  const dict = getGalleryDictionary(locale);
  const countsByCollection = new Map<string, number>();
  for (const entry of galleryEntries) {
    if (entry.menuSlug === menu.slug) {
      countsByCollection.set(entry.collectionSlug, (countsByCollection.get(entry.collectionSlug) ?? 0) + 1);
    }
  }

  const p0Collections = menu.collections.filter((item) => !item.p1);
  const hasP1 = menu.collections.some((item) => item.p1);

  return (
    <GalleryShell
      locale={locale}
      currentPath={`/gallery/${menu.slug}`}
      backHref={`/gallery?lang=${locale}`}
    >
      <section className="space-y-4 p-4 md:p-8">
        <div>
          <p className="text-xs font-bold uppercase tracking-wider text-[#526179]">
            {String(menu.order).padStart(2, "0")} · {menu.title[locale]}
          </p>
          <h1 className="mt-1 text-2xl font-extrabold text-[#00305E]">{menu.title[locale]}</h1>
          <p className="mt-1 text-sm text-[#24334A]">{menu.tagline[locale]}</p>
          {hasP1 && <p className="mt-1 text-xs text-[#526179]">{dict.p1Note}</p>}
        </div>

        <ul className="grid grid-cols-1 gap-3 md:grid-cols-2 md:gap-4">
          {p0Collections.map((collection) => {
            const count = countsByCollection.get(collection.slug) ?? 0;
            return (
              <li key={collection.slug}>
                <Link
                  href={`/gallery/${menu.slug}/${collection.slug}?lang=${locale}`}
                  className="flex min-h-[44px] items-center justify-between gap-3 rounded-xl border border-[#C8D8EA] bg-white p-4 text-left transition-colors hover:border-[#00305E]"
                >
                  <div className="min-w-0 space-y-1">
                    <h2 className="text-base font-bold text-[#00305E]">{collection.title[locale]}</h2>
                    <p className="text-xs text-[#24334A]">{collection.description[locale]}</p>
                    <span className="inline-block text-[11px] font-semibold text-[#526179]">
                      {count} {dict.entriesUnit}
                    </span>
                  </div>
                  <span aria-hidden="true" className="shrink-0 text-lg font-bold text-[#00305E]">
                    →
                  </span>
                </Link>
              </li>
            );
          })}

          {menu.slug === "alumni-gallery" && (
            <li>
              <Link
                href={`/gallery/year?lang=${locale}`}
                className="flex min-h-[44px] items-center justify-between gap-3 rounded-xl border border-[#F2B04A] bg-[#FFF8EB] p-4 text-left transition-colors hover:border-[#00305E]"
              >
                <div className="min-w-0 space-y-1">
                  <h2 className="text-base font-bold text-[#00305E]">{dict.findYourYear}</h2>
                  <p className="text-xs text-[#24334A]">{dict.heroSubtitle}</p>
                </div>
                <span aria-hidden="true" className="shrink-0 text-lg font-bold text-[#00305E]">
                  →
                </span>
              </Link>
            </li>
          )}
        </ul>
      </section>
    </GalleryShell>
  );
}
