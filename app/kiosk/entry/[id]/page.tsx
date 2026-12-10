import Link from "next/link";
import { AlbumViewer } from "../../_components/AlbumViewer";
import { KioskHeader } from "../../_components/KioskHeader";
import { KioskNavBar } from "../../_components/KioskNavBar";
import { ReturnHomeTimer } from "../../_components/ReturnHomeTimer";
import { getCatalogRepository } from "@/lib/catalog/repository";
import { getContentRepository } from "@/lib/content/repository";
import { clampTvSummary } from "@/lib/content/ordering";
import { parseFromParam, parseYearOriginParam, pickText } from "@/lib/content/filters";
import { formatTranslationFallback, getDictionary } from "@/lib/i18n/dictionary";
import { resolveLocale } from "@/lib/i18n/locale";

export const dynamic = "force-dynamic";

interface EntryPageProps {
  readonly params: Promise<{ id: string }>;
  readonly searchParams: Promise<{
    lang?: string | string[];
    from?: string | string[];
    year?: string | string[];
  }>;
}

export default async function EntryPage({ params, searchParams }: EntryPageProps) {
  const [{ id }, query] = await Promise.all([params, searchParams]);
  const locale = resolveLocale(query.lang);
  const dictionary = getDictionary(locale);
  const entry = await getContentRepository().getEntry(id);

  const schoolName = process.env.SCHOOL_NAME ?? "Bina Tunas Bangsa School";

  if (!entry) {
    // TV-12: entri yang dicabut atau tidak ada tidak menampilkan 404, tetapi layar status yang kembali ke Home.
    return (
      <div className="flex min-h-screen flex-col bg-canvas">
        <KioskHeader locale={locale} eyebrow="BTB Legacy" schoolName={schoolName} />
        <main className="flex flex-1 flex-col items-center justify-center gap-6 px-10 py-8 text-center">
          <h1 className="font-display text-5xl leading-tight text-navy">
            {dictionary.entryUnavailableTitle}
          </h1>
          <ReturnHomeTimer
            homeHref={`/kiosk?lang=${locale}`}
            hint={dictionary.entryUnavailableHint}
            label={dictionary.navHome}
          />
        </main>
        <KioskNavBar locale={locale} dictionary={dictionary} currentPath={`/kiosk/entry/${id}`} />
      </div>
    );
  }

  const menu = await getCatalogRepository().getMenu(entry.menuSlug);
  const meta = menu?.collections.find((item) => item.slug === entry.collectionSlug);

  // AC-03.3: Back kembali ke koleksi asal dengan filter angkatan yang sedang dipilih.
  // Bila dibuka dari Find Your Year, Back kembali ke halaman angkatan tersebut.
  const yearOrigin = parseYearOriginParam(query.from);
  const from = parseFromParam(query.from) ?? `${entry.menuSlug}/${entry.collectionSlug}`;
  const yearRaw = Array.isArray(query.year) ? query.year[0] : query.year;
  const yearSuffix = yearRaw && /^\d{4}$/.test(yearRaw) ? `&year=${yearRaw}` : "";
  const backHref =
    yearOrigin !== null
      ? `/kiosk/year/${yearOrigin}?lang=${locale}`
      : `/kiosk/menu/${from}?lang=${locale}${yearSuffix}`;

  const hasImages = entry.kind === "album" && entry.images.length > 0;
  const title = pickText(entry.title, locale);
  const summary = pickText(entry.shortSummary, locale);
  const narrative = pickText(entry.narrative, locale);
  const fallback = title.fallbackLocale ?? summary.fallbackLocale ?? narrative.fallbackLocale;
  const fallbackNotice = fallback ? formatTranslationFallback(locale, fallback) : null;

  return (
    <div className="flex min-h-screen flex-col bg-canvas">
      <KioskHeader locale={locale} eyebrow={meta?.title[locale] ?? menu?.title[locale] ?? ""} schoolName={schoolName} />

      <main className="flex flex-1 flex-col px-10 py-8">
        <div className="flex items-center gap-3 font-sans text-sm font-bold uppercase tracking-[0.2em] text-gold-ink">
          <span>{meta?.title[locale] ?? menu?.title[locale] ?? ""}</span>
          <span aria-hidden="true">·</span>
          <span>{entry.year ?? dictionary.sampleBadge}</span>
        </div>

        <h1 className="mt-2 font-display text-5xl leading-tight text-navy">{title.value}</h1>
        <p className="mt-3 max-w-4xl font-sans text-xl text-ink-muted">
          {clampTvSummary(summary.value)}
        </p>
        {fallbackNotice && (
          <p className="mt-2 font-sans text-base italic text-ink-muted">{fallbackNotice}</p>
        )}

        {hasImages ? (
          <AlbumViewer
            entry={entry}
            images={entry.images}
            dictionary={dictionary}
            locale={locale}
            backHref={backHref}
          />
        ) : (
          <div className="mt-6 rounded-[30px] border border-line bg-card p-8">
            <p className="font-display text-3xl text-navy">{narrative.value}</p>
            <p className="mt-5 rounded-[18px] border border-dashed border-line px-6 py-5 font-sans text-base text-ink-muted">
              {dictionary.entryNoMedia}
            </p>
            <Link
              href={backHref}
              data-kiosk-control="true"
              className="mt-6 inline-flex min-h-24 items-center rounded-[22px] border border-navy px-8 font-sans text-lg font-bold text-navy"
            >
              {dictionary.entryBackToCollection}
            </Link>
          </div>
        )}
      </main>

      <KioskNavBar
        locale={locale}
        dictionary={dictionary}
        currentPath={`/kiosk/entry/${entry.id}`}
        backHref={backHref}
      />
    </div>
  );
}
