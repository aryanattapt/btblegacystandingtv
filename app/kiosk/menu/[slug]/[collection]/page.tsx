import Link from "next/link";
import { notFound } from "next/navigation";
import { EntryGrid, type EntryCard } from "../../../_components/EntryGrid";
import { EmptyIcon, KioskNotice } from "../../../_components/KioskNotice";
import { TiltedHeroPhoto } from "../../../_components/MediaFrame";
import { TvScreen } from "../../../_components/TvScreen";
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
  const supportsYearFilter = menu.slug === "alumni-gallery";
  const years = supportsYearFilter ? listYears(entries) : [];
  const year = supportsYearFilter ? parseYearParam(query.year, years) : null;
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
      imageUrl: entry.images[0]?.src ?? null,
      fallbackNotice: fallback ? formatTranslationFallback(locale, fallback) : null,
    };
  });

  return (
    <TvScreen
      locale={locale}
      dictionary={dictionary}
      schoolName={schoolName}
      currentPath={collectionPath}
      currentQuery={year === null ? undefined : { year: String(year) }}
      backHref={backHref}
      showSparkle={entries.length > 0}
      title={
        isTimeline && meta.thumbSrc ? (
          <div className="flex items-start justify-between gap-10">
            <div className="min-w-0 max-w-[600px]">
              <p className="inline-flex h-[42px] w-fit items-center rounded-full bg-gold-bright px-5 font-sans text-[20px] font-extrabold uppercase tracking-[0.04em] text-[#082444]">
                {menu.title[locale]}
              </p>
              <h1 className="mt-6 font-display text-[68px] leading-[1.08] text-navy-ink">{meta.title[locale]}</h1>
              <p className="mt-4 font-sans text-[26px] leading-[1.38] text-ink-muted">{meta.description[locale]}</p>
            </div>
            <TiltedHeroPhoto
              src={meta.thumbSrc}
              alt={meta.title[locale]}
              unavailableLabel={dictionary.mediaUnavailable}
              unavailableBody={dictionary.mediaUnavailableBody}
              retryLabel={dictionary.mediaRetry}
            />
          </div>
        ) : (
          <>
            <p className="inline-flex h-[42px] w-fit items-center rounded-full bg-gold-bright px-5 font-sans text-[20px] font-extrabold uppercase tracking-[0.04em] text-[#082444]">
              {menu.title[locale]}
            </p>
            <h1 className="mt-6 font-display text-[68px] leading-[1.08] text-navy-ink">{meta.title[locale]}</h1>
            <p className="mt-4 max-w-[640px] font-sans text-[26px] leading-[1.38] text-ink-muted">
              {meta.description[locale]}
            </p>
          </>
        )
      }
    >
        {entries.length === 0 ? (
          <KioskNotice
            className="mt-8"
            title={dictionary.menuEmpty}
            body={dictionary.menuEmptyHint}
            icon={<EmptyIcon />}
            action={{ href: backHref, label: dictionary.menuEmptyAction }}
          />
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
              <KioskNotice
                className="mt-6"
                title={dictionary.noItemsForYear}
                icon={<EmptyIcon />}
                action={{ href: `${collectionPath}?lang=${locale}`, label: dictionary.clearFilters }}
              />
            ) : (
              <EntryGrid
                entries={cards}
                scrollKey={scrollMemoryKey(collectionPath, year)}
                variant={isTimeline ? "timeline" : "grid"}
              />
            )}
          </>
        )}
    </TvScreen>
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
    `inline-flex h-24 items-center justify-center rounded-full px-6 font-sans text-[24px] font-bold ${
      active ? "bg-gold-bright text-[#082444]" : "border-2 border-[#dfd4be] bg-white text-navy-ink"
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
