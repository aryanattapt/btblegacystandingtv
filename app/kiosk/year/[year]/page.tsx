import { EntryGrid, type EntryCard } from "../../_components/EntryGrid";
import { KioskNotice, EmptyIcon } from "../../_components/KioskNotice";
import { CalendarIcon } from "../../_components/KioskIcons";
import { TiltedHeroPhoto } from "../../_components/MediaFrame";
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

/**
 * Halaman angkatan (Penpot TV-08): judul, foto kelas, lalu materi per koleksi.
 * AC-03.2: satu halaman angkatan yang mengumpulkan materi kelas tersebut per koleksi.
 */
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
        imageUrl: entry.images[0]?.src ?? null,
        fallbackNotice: fallback ? formatTranslationFallback(locale, fallback) : null,
      };
    });

  const displayYear = year === null ? rawYear : formatYearLabel(year);
  const classTitle = dictionary.classOfTitle.replace("{year}", displayYear);

  return (
    <TvScreen
      locale={locale}
      dictionary={dictionary}
      schoolName={schoolName}
      currentPath={`/kiosk/year/${yearText}`}
      backHref={`/kiosk/year?lang=${locale}`}
      showSparkle={groups.length > 0}
      title={
        <div className="flex items-start justify-between gap-10">
          <div className="min-w-0 max-w-[600px]">
            <p className="inline-flex h-[42px] w-fit items-center rounded-full bg-gold-bright px-5 font-sans text-[20px] font-extrabold uppercase tracking-[0.04em] text-[#082444]">
              {`${dictionary.alumniGalleryChip} · ${classTitle}`}
            </p>
            <h1 className="mt-6 font-display text-[68px] leading-[1.08] text-navy-ink">{classTitle}</h1>
            <p className="mt-4 font-sans text-[26px] leading-[1.38] text-ink-muted">{dictionary.yearPageSubtitle}</p>
          </div>
          <TiltedHeroPhoto
            src="/samples/students-plaza.png"
            alt={classTitle}
            unavailableLabel={dictionary.mediaUnavailable}
            unavailableBody={dictionary.mediaUnavailableBody}
            retryLabel={dictionary.mediaRetry}
          />
        </div>
      }
    >
      {groups.length === 0 ? (
        <KioskNotice
          className="mt-6"
          title={dictionary.noItemsForYear}
          icon={<EmptyIcon />}
          action={{ href: `/kiosk/year?lang=${locale}`, label: dictionary.yearBackToList }}
        />
      ) : (
        <>
          {groups.map((group, groupIndex) => (
            <section key={group.collectionSlug} className="mt-8">
              <h2 className="font-display text-[40px] leading-tight text-navy-ink">
                {collectionTitles.get(group.collectionSlug) ?? group.collectionSlug}
              </h2>
              <EntryGrid
                entries={cardsFor(group.entries)}
                scrollKey={scrollKey}
                restoreScroll={groupIndex === 0}
              />
            </section>
          ))}

          <aside className="mt-8 flex items-center gap-6 rounded-[20px] border-[1.5px] border-gold-bright/70 bg-[#fdf1d6] px-8 py-6">
            <CalendarIcon size={40} className="shrink-0 text-navy-ink" />
            <p className="font-sans text-[23px] leading-snug text-[#233b57]">{dictionary.yearPageHint}</p>
          </aside>
        </>
      )}
    </TvScreen>
  );
}
