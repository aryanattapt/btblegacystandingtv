import Link from "next/link";
import { notFound } from "next/navigation";
import { EntryGrid, type EntryCard } from "../../../_components/EntryGrid";
import { KioskHeader } from "../../../_components/KioskHeader";
import { KioskNavBar } from "../../../_components/KioskNavBar";
import { getCatalogRepository } from "@/lib/catalog/repository";
import { getContentRepository } from "@/lib/content/repository";
import { filterByYear, listYears, parseYearParam, pickText } from "@/lib/content/filters";
import { formatTranslationFallback, getDictionary } from "@/lib/i18n/dictionary";
import { resolveLocale, type Locale } from "@/lib/i18n/locale";
import { scrollMemoryKey } from "@/lib/kiosk/scroll-memory";

export const dynamic = "force-dynamic";

interface CollectionPageProps {
  readonly params: Promise<{ slug: string; collection: string }>;
  readonly searchParams: Promise<{ lang?: string | string[]; year?: string | string[] }>;
}

export default async function CollectionPage({ params, searchParams }: CollectionPageProps) {
  const [{ slug, collection }, query] = await Promise.all([params, searchParams]);
  const locale = resolveLocale(query.lang);
  const dictionary = getDictionary(locale);
  const catalog = getCatalogRepository();
  const menu = await catalog.getMenu(slug);
  const meta = menu?.collections.find((item) => item.slug === collection);

  if (!menu || !meta) {
    notFound();
  }

  const entries = await getContentRepository().listByCollection(menu.slug, meta.slug);
  const years = listYears(entries);
  const year = parseYearParam(query.year, years);
  const visible = filterByYear(entries, year);
  const schoolName = process.env.SCHOOL_NAME ?? "Bina Tunas Bangsa School";
  const isTimeline = meta.slug === "school-timeline" || meta.slug === "milestones";
  const collectionPath = `/kiosk/menu/${menu.slug}/${meta.slug}`;
  const backHref = `/kiosk/menu/${menu.slug}?lang=${locale}`;

  const cards: EntryCard[] = visible.map((entry) => {
    const title = pickText(entry.title, locale);
    const summary = pickText(entry.shortSummary, locale);
    const fallback = title.fallbackLocale ?? summary.fallbackLocale;
    const yearSuffix = year === null ? "" : `&year=${year}`;

    return {
      id: entry.id,
      href: `/kiosk/entry/${entry.id}?lang=${locale}&from=${menu.slug}/${meta.slug}${yearSuffix}`,
      yearLabel: entry.year === null ? "—" : String(entry.year),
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
    <div className="flex min-h-screen flex-col bg-canvas">
      <KioskHeader locale={locale} eyebrow={menu.title[locale]} schoolName={schoolName} />

      <main className="flex flex-1 flex-col px-10 py-8">
        <p className="font-sans text-sm font-bold uppercase tracking-[0.22em] text-gold-ink">
          {isTimeline ? dictionary.timelineLabel : menu.title[locale]}
        </p>
        <h1 className="mt-2 font-display text-5xl leading-tight text-navy">{meta.title[locale]}</h1>

        {entries.length === 0 ? (
          <div className="mt-8 rounded-[30px] border border-dashed border-line bg-card p-10 text-center">
            <p className="font-display text-3xl text-navy">{dictionary.menuEmpty}</p>
            <p className="mt-3 font-sans text-lg text-ink-muted">{dictionary.menuEmptyHint}</p>
            <Link
              href={backHref}
              data-kiosk-control="true"
              className="mt-6 inline-flex min-h-[4.5rem] items-center justify-center rounded-[22px] bg-navy px-8 font-sans text-lg font-bold text-[color:#F7F3EA]"
            >
              {dictionary.navBack}
            </Link>
          </div>
        ) : (
          <>
            {years.length > 0 && (
              <YearFilter
                dictionary={dictionary}
                locale={locale}
                years={years}
                selected={year}
                basePath={collectionPath}
              />
            )}

            {visible.length === 0 ? (
              <div className="mt-6 rounded-[30px] border border-dashed border-line bg-card p-10 text-center">
                <p className="font-display text-3xl text-navy">{dictionary.noItemsForYear}</p>
                <Link
                  href={`${collectionPath}?lang=${locale}`}
                  data-kiosk-control="true"
                  className="mt-6 inline-flex min-h-[4.5rem] items-center justify-center rounded-[22px] bg-navy px-8 font-sans text-lg font-bold text-[color:#F7F3EA]"
                >
                  {dictionary.clearFilters}
                </Link>
              </div>
            ) : (
              <EntryGrid entries={cards} scrollKey={scrollMemoryKey(collectionPath, year)} />
            )}
          </>
        )}
      </main>

      <KioskNavBar
        locale={locale}
        dictionary={dictionary}
        currentPath={collectionPath}
        backHref={backHref}
      />
    </div>
  );
}

interface YearFilterProps {
  readonly dictionary: ReturnType<typeof getDictionary>;
  readonly locale: Locale;
  readonly years: readonly number[];
  readonly selected: number | null;
  readonly basePath: string;
}

/** AC-03.1 dan AC-03.2: satu pemilih angkatan; "All years" melepas filter tahun. */
function YearFilter({ dictionary, locale, years, selected, basePath }: YearFilterProps) {
  const chipClass = (active: boolean) =>
    `inline-flex min-h-[4.5rem] items-center rounded-[22px] px-6 font-sans text-lg font-bold ${
      active ? "bg-navy text-[color:#F7F3EA]" : "border border-navy text-navy"
    }`;

  return (
    <nav aria-label={dictionary.yearFilterLabel} className="mt-6">
      <p className="mb-3 font-sans text-sm font-bold uppercase tracking-[0.18em] text-gold-ink">
        {dictionary.yearFilterLabel}
      </p>
      <ul className="flex flex-wrap gap-3">
        <li>
          <Link
            href={`${basePath}?lang=${locale}`}
            data-kiosk-control="true"
            aria-current={selected === null ? "true" : undefined}
            className={chipClass(selected === null)}
          >
            {dictionary.allYears}
          </Link>
        </li>
        {years.map((year) => (
          <li key={year}>
            <Link
              href={`${basePath}?lang=${locale}&year=${year}`}
              data-kiosk-control="true"
              aria-current={selected === year ? "true" : undefined}
              className={chipClass(selected === year)}
            >
              {year}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
