import Link from "next/link";
import { TiltedHeroPhoto } from "../_components/MediaFrame";
import { TvScreen } from "../_components/TvScreen";
import { FORWARD_TRANSITION_TYPES } from "../_components/ScreenTransition";
import { formatYearLabel, listYears } from "@/lib/content/filters";
import { getContentRepository } from "@/lib/content/repository";
import { getDictionary } from "@/lib/i18n/dictionary";
import { resolveLocale } from "@/lib/i18n/locale";

export const dynamic = "force-dynamic";

interface YearIndexPageProps {
  readonly searchParams: Promise<{ lang?: string | string[]; decade?: string | string[] }>;
}

/** Angka dekade dari tahun kelulusan, mis. 2005 menjadi 2000. */
function decadeOf(year: number): number {
  return Math.floor(year / 10) * 10;
}

/**
 * Find Your Year (Penpot TV-07): judul dan foto, filter dekade, lalu kartu angkatan tiga kolom.
 * AC-03.1: hanya angkatan yang punya entri aktif di kanal TV yang ditawarkan.
 */
export default async function YearIndexPage({ searchParams }: YearIndexPageProps) {
  const query = await searchParams;
  const locale = resolveLocale(query.lang);
  const dictionary = getDictionary(locale);
  const allEntries = await getContentRepository().listAll();
  const years = listYears(allEntries);
  const schoolName = process.env.SCHOOL_NAME ?? "Bina Tunas Bangsa School";

  const yearCounts = new Map<number, number>();
  for (const entry of allEntries) {
    if (entry.year !== null) {
      yearCounts.set(entry.year, (yearCounts.get(entry.year) ?? 0) + 1);
    }
  }

  const decades = [...new Set(years.map(decadeOf))].sort((a, b) => a - b);
  const decadeRaw = Array.isArray(query.decade) ? query.decade[0] : query.decade;
  const requestedDecade = decadeRaw ? Number(decadeRaw) : null;
  const selectedDecade =
    requestedDecade !== null && decades.includes(requestedDecade) ? requestedDecade : null;
  const visibleYears =
    selectedDecade === null ? years : years.filter((year) => decadeOf(year) === selectedDecade);

  const chipClass = (active: boolean) =>
    `inline-flex h-24 min-w-[184px] items-center justify-center rounded-full px-6 font-sans text-[24px] font-bold ${
      active ? "bg-gold-bright text-[#082444]" : "border-2 border-[#dfd4be] bg-white text-navy-ink"
    }`;

  return (
    <TvScreen
      locale={locale}
      dictionary={dictionary}
      schoolName={schoolName}
      currentPath="/kiosk/year"
      currentQuery={selectedDecade === null ? undefined : { decade: String(selectedDecade) }}
      backHref={`/kiosk?lang=${locale}`}
      title={
        <div className="flex items-start justify-between gap-10">
          <div className="min-w-0 max-w-[600px]">
            <p className="inline-flex h-[42px] w-fit items-center rounded-full bg-gold-bright px-5 font-sans text-[20px] font-extrabold uppercase tracking-[0.04em] text-[#082444]">
              {dictionary.alumniGalleryChip}
            </p>
            <h1 className="mt-6 font-display text-[68px] leading-[1.08] text-navy-ink">
              {dictionary.yearIndexTitle}
            </h1>
            <p className="mt-4 font-sans text-[26px] leading-[1.38] text-ink-muted">{dictionary.yearIndexSubtitle}</p>
          </div>
          <TiltedHeroPhoto
            src="/samples/graduation-caps.png"
            alt={dictionary.yearIndexTitle}
            unavailableLabel={dictionary.mediaUnavailable}
            unavailableBody={dictionary.mediaUnavailableBody}
            retryLabel={dictionary.mediaRetry}
          />
        </div>
      }
    >
      {years.length === 0 ? (
        <p className="mt-6 font-sans text-xl text-ink-muted">{dictionary.yearIndexEmpty}</p>
      ) : (
        <>
          <nav aria-label={dictionary.yearFilterLabel} className="mt-2">
            <ul className="flex flex-wrap gap-4">
              <li>
                <Link
                  href={`/kiosk/year?lang=${locale}`}
                  data-kiosk-control="true"
                  aria-current={selectedDecade === null ? "true" : undefined}
                  className={chipClass(selectedDecade === null)}
                >
                  {dictionary.allYears}
                </Link>
              </li>
              {decades.map((decade) => (
                <li key={decade}>
                  <Link
                    href={`/kiosk/year?lang=${locale}&decade=${decade}`}
                    data-kiosk-control="true"
                    aria-current={selectedDecade === decade ? "true" : undefined}
                    className={chipClass(selectedDecade === decade)}
                  >
                    {dictionary.decadeLabel.replace("{decade}", String(decade))}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          <ul className="mt-8 grid grid-cols-3 gap-6">
            {visibleYears.map((year) => {
              const count = yearCounts.get(year) ?? 0;
              const countUnit = count === 1 ? dictionary.albumSingular : dictionary.albumPlural;
              return (
                <li key={year} className="flex">
                  <Link
                    href={`/kiosk/year/${year}?lang=${locale}`}
                    data-kiosk-control="true"
                    transitionTypes={FORWARD_TRANSITION_TYPES}
                    className="flex h-[168px] w-full flex-col items-center justify-center gap-1 rounded-[24px] border-[1.5px] border-sand-line bg-white shadow-[0_6px_16px_rgba(10,46,84,0.07)] transition-transform hover:-translate-y-1 focus-visible:-translate-y-1"
                  >
                    <span className="font-display text-[48px] leading-tight text-navy-ink">
                      {formatYearLabel(year)}
                    </span>
                    <span className="font-sans text-[22px] font-medium text-[#52647a]">
                      {count} {countUnit}
                    </span>
                  </Link>
                </li>
              );
            })}
          </ul>
        </>
      )}
    </TvScreen>
  );
}
