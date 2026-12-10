import Link from "next/link";
import { EntryGrid, type EntryCard } from "../../_components/EntryGrid";
import { TvScreen } from "../../_components/TvScreen";
import { getCatalogRepository } from "@/lib/catalog/repository";
import { formatYearLabel, groupEntriesForYear, pickText } from "@/lib/content/filters";
import { getContentRepository } from "@/lib/content/repository";
import { formatTranslationFallback, getDictionary } from "@/lib/i18n/dictionary";
import { resolveLocale } from "@/lib/i18n/locale";
import { scrollMemoryKey } from "@/lib/kiosk/scroll-memory";

export const dynamic = "force-dynamic";

interface YearPageProps {
  readonly params: Promise<{ year: string }>;
  readonly searchParams: Promise<{ lang?: string | string[] }>;
}

/** AC-03.2: satu halaman angkatan yang mengumpulkan materi kelas tersebut per koleksi. */
export default async function YearPage({ params, searchParams }: YearPageProps) {
  const [{ year: rawYear }, query] = await Promise.all([params, searchParams]);
  const locale = resolveLocale(query.lang);
  const dictionary = getDictionary(locale);
  const schoolName = process.env.SCHOOL_NAME ?? "Bina Tunas Bangsa School";

  const year = /^[1-9]\d{3}$/.test(rawYear) ? Number(rawYear) : null;
  const yearText = year === null ? "" : String(year);
  const groups = year === null ? [] : groupEntriesForYear(await getContentRepository().listAll(), year);

  const collectionTitles = new Map(
    (await getCatalogRepository().listMenus()).flatMap((menu) =>
      menu.collections.map((collection) => [collection.slug, collection.title[locale]] as const),
    ),
  );

  // Back dari detail kembali ke halaman angkatan ini (lihat `from=year/YYYY` di entry page).
  const scrollKey = scrollMemoryKey(`/kiosk/year/${yearText}`, null);

  const cardsFor = (entries: (typeof groups)[number]["entries"]): EntryCard[] =>
    entries.map((entry) => {
      const title = pickText(entry.title, locale);
      const summary = pickText(entry.shortSummary, locale);
      const fallback = title.fallbackLocale ?? summary.fallbackLocale;

      return {
        id: entry.id,
        href: `/kiosk/entry/${entry.id}?lang=${locale}&from=year/${yearText}`,
        yearLabel: String(entry.year),
        badge:
          entry.images.length > 0
            ? `${entry.images.length} ${dictionary.photosUnit}`
            : entry.kind === "article"
              ? dictionary.timelineLabel
              : dictionary.entryNoMedia,
        title: title.value,
        summary: summary.value,
        fallbackNotice: fallback ? formatTranslationFallback(locale, fallback) : null,
      };
    });

  return (
    <TvScreen
      locale={locale}
      dictionary={dictionary}
      eyebrow={dictionary.navFindYear}
      schoolName={schoolName}
      currentPath={`/kiosk/year/${yearText}`}
      backHref={`/kiosk/year?lang=${locale}`}
      title={
        <>
          <p className="font-sans text-sm font-bold uppercase tracking-[0.22em] text-gold-ink">
            {dictionary.navFindYear}
          </p>
          <h1 className="mt-2 font-display text-5xl leading-tight text-navy">
            {year === null ? rawYear : formatYearLabel(year)}
          </h1>
        </>
      }
    >
        {groups.length === 0 ? (
          <div className="mt-6 rounded-[30px] border border-dashed border-line bg-card p-10 text-center">
            <p className="font-display text-3xl text-navy">{dictionary.noItemsForYear}</p>
            <Link
              href={`/kiosk/year?lang=${locale}`}
              data-kiosk-control="true"
              className="mt-6 inline-flex min-h-24 items-center justify-center rounded-[22px] bg-navy px-8 font-sans text-lg font-bold text-[color:#F7F3EA]"
            >
              {dictionary.yearBackToList}
            </Link>
          </div>
        ) : (
          groups.map((group) => (
            <section key={group.collectionSlug} className="mt-6">
              <h2 className="font-display text-3xl text-navy">
                {collectionTitles.get(group.collectionSlug) ?? group.collectionSlug}
              </h2>
              <EntryGrid entries={cardsFor(group.entries)} scrollKey={scrollKey} />
            </section>
          ))
        )}
    </TvScreen>
  );
}
