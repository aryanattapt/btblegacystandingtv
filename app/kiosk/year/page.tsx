import Link from "next/link";
import { TvScreen } from "../_components/TvScreen";
import { formatYearLabel, listYears } from "@/lib/content/filters";
import { getContentRepository } from "@/lib/content/repository";
import { getDictionary } from "@/lib/i18n/dictionary";
import { resolveLocale } from "@/lib/i18n/locale";

export const dynamic = "force-dynamic";

interface YearIndexPageProps {
  readonly searchParams: Promise<{ lang?: string | string[] }>;
}

/** AC-03.1: hanya angkatan yang punya entri aktif di kanal TV yang ditawarkan. */
export default async function YearIndexPage({ searchParams }: YearIndexPageProps) {
  const query = await searchParams;
  const locale = resolveLocale(query.lang);
  const dictionary = getDictionary(locale);
  const years = listYears(await getContentRepository().listAll());
  const schoolName = process.env.SCHOOL_NAME ?? "Bina Tunas Bangsa School";

  return (
    <TvScreen
      locale={locale}
      dictionary={dictionary}
      eyebrow={dictionary.navFindYear}
      schoolName={schoolName}
      currentPath="/kiosk/year"
      backHref={`/kiosk?lang=${locale}`}
      title={
        <>
          <p className="font-sans text-sm font-bold uppercase tracking-[0.22em] text-gold-ink">
            {dictionary.navFindYear}
          </p>
          <h1 className="mt-2 font-display text-5xl leading-tight text-navy">
            {dictionary.yearIndexTitle}
          </h1>
        </>
      }
    >
      {years.length === 0 ? (
        <p className="mt-6 font-sans text-xl text-ink-muted">{dictionary.yearIndexEmpty}</p>
      ) : (
        <ul className="mt-6 grid grid-cols-2 gap-4">
          {years.map((year) => (
            <li key={year} className="flex">
              <Link
                href={`/kiosk/year/${year}?lang=${locale}`}
                data-kiosk-control="true"
                className="flex min-h-24 w-full items-center justify-center rounded-[22px] bg-navy px-6 font-display text-3xl text-[color:#F7F3EA]"
              >
                {formatYearLabel(year)}
              </Link>
            </li>
          ))}
        </ul>
      )}
    </TvScreen>
  );
}
