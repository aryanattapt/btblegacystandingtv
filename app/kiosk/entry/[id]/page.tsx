import { AlbumViewer } from "../../_components/AlbumViewer";
import { KioskNotice, UnavailableIcon } from "../../_components/KioskNotice";
import { MediaFrame } from "../../_components/MediaFrame";
import { ReturnHomeTimer } from "../../_components/ReturnHomeTimer";
import { TvScreen } from "../../_components/TvScreen";
import { EntryAvailabilityGuard } from "../../_components/EntryAvailabilityGuard";
import { DetailPanel, EntryDetailScreen } from "../../_components/EntryDetailScreen";
import { getCatalogRepository } from "@/lib/catalog/repository";
import { clampTvSummary } from "@/lib/content/ordering";
import { parseFromParam, parseYearOriginParam, pickText } from "@/lib/content/filters";
import { formatTranslationFallback, getDictionary } from "@/lib/i18n/dictionary";
import { resolveLocale } from "@/lib/i18n/locale";
import { detailTemplateFor } from "@/lib/catalog/detail-template";
import { galleryUrlForEntry, isGalleryChannelAvailable } from "@/lib/kiosk/playlist";
import { findKioskEntry } from "@/lib/kiosk/visibility";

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
  const entry = await findKioskEntry(id);

  const schoolName = process.env.SCHOOL_NAME ?? "Bina Tunas Bangsa School";

  if (!entry) {
    // TV-12: entri yang dicabut atau tidak ada tidak menampilkan 404, tetapi layar status yang kembali ke Home.
    const homeHref = `/kiosk?lang=${locale}`;
    return (
      <TvScreen
        locale={locale}
        dictionary={dictionary}
        schoolName={schoolName}
        currentPath={`/kiosk/entry/${id}`}
        showSparkle={false}
        allowPhoneAccess={false}
        title={null}
      >
        <KioskNotice
          className="mt-8"
          title={dictionary.entryUnavailableTitle}
          body={dictionary.entryUnavailableHint}
          icon={<UnavailableIcon />}
          action={{ href: homeHref, label: dictionary.menuBack }}
        />
        <ReturnHomeTimer homeHref={homeHref} />
      </TvScreen>
    );
  }

  const menu = await getCatalogRepository().getMenu(entry.menuSlug);
  const meta = menu?.collections.find((item) => item.slug === entry.collectionSlug);

  // AC-03.3: Back kembali ke koleksi asal dengan filter angkatan yang sedang dipilih.
  // Bila dibuka dari Find Your Year, Back kembali ke halaman angkatan tersebut.
  const yearOrigin = parseYearOriginParam(query.from);
  const from = parseFromParam(query.from) ?? `${entry.menuSlug}/${entry.collectionSlug}`;
  const fromRaw = Array.isArray(query.from) ? query.from[0] : query.from;
  const yearRaw = Array.isArray(query.year) ? query.year[0] : query.year;
  const validYear = yearRaw && /^\d{4}$/.test(yearRaw) ? yearRaw : undefined;
  const yearSuffix = validYear ? `&year=${validYear}` : "";
  const backHref =
    yearOrigin !== null
      ? `/kiosk/year/${yearOrigin}?lang=${locale}`
      : `/kiosk/menu/${from}?lang=${locale}${yearSuffix}`;

  const currentQuery = {
    from: yearOrigin !== null ? `year/${yearOrigin}` : parseFromParam(fromRaw) ?? undefined,
    year: validYear,
  };

  // BR-07 & AC-05.2 / I-02: QR hanya tampil bila Galeri HP aktif DAN ada konten berizin gallery.
  const galleryAvailable = await isGalleryChannelAvailable();
  const qrUrl = galleryUrlForEntry(entry, galleryAvailable);

  // TV-43 sampai TV-45: koleksi Alumni Stories, Hall of Fame, dan People Who Shaped BTB memakai template detailnya.
  const template = menu ? detailTemplateFor(menu.slug) : null;
  if (template) {
    return (
      <>
        <EntryDetailScreen
          entry={entry}
          template={template}
          locale={locale}
          dictionary={dictionary}
          schoolName={schoolName}
          menuTitle={menu?.title[locale] ?? ""}
          collectionTitle={meta?.title[locale] ?? ""}
          backHref={backHref}
          currentPath={`/kiosk/entry/${entry.id}`}
          currentQuery={currentQuery}
          qrUrl={qrUrl}
          allowPhoneAccess={galleryAvailable}
        />
        <EntryAvailabilityGuard entryId={entry.id} locale={locale} />
      </>
    );
  }

  const hasImages = entry.kind === "album" && entry.images.length > 0;
  const title = pickText(entry.title, locale);
  const summary = pickText(entry.shortSummary, locale);
  const narrative = pickText(entry.narrative, locale);
  const fallback = title.fallbackLocale ?? summary.fallbackLocale ?? narrative.fallbackLocale;
  const fallbackNotice = fallback ? formatTranslationFallback(locale, fallback) : null;
  const chip = [menu?.title[locale], meta?.title[locale]].filter(Boolean).join(" · ");
  const collectionName = meta?.title[locale] ?? menu?.title[locale] ?? "";

  // TV-05 (Penpot): album memakai layar TvScreen dengan foto di sepertiga atas, lalu ringkasan dan panel bawah.
  if (hasImages) {
    return (
      <>
        <TvScreen
          locale={locale}
          dictionary={dictionary}
          schoolName={schoolName}
          currentPath={`/kiosk/entry/${entry.id}`}
          currentQuery={currentQuery}
          backHref={backHref}
          topMinHeight={null}
          allowPhoneAccess={galleryAvailable}
          title={
            <>
              <p className="inline-flex h-[42px] w-fit items-center rounded-full bg-gold-bright px-5 font-sans text-[20px] font-extrabold uppercase tracking-[0.04em] text-[#082444]">
                {chip}
              </p>
              <h1 className="mt-6 font-display text-[68px] leading-[1.08] text-navy-ink">{title.value}</h1>
              <p className="mt-3 font-sans text-[26px] leading-snug text-ink-muted">
                {`${entry.year ?? dictionary.sampleBadge} · ${entry.images.length} ${dictionary.photosUnit}`}
              </p>
              {fallbackNotice && <p className="mt-2 font-sans text-base italic text-ink-muted">{fallbackNotice}</p>}
            </>
          }
        >
          <div className="flex flex-1 flex-col">
            <AlbumViewer entry={entry} images={entry.images} dictionary={dictionary} locale={locale} />
            <p className="mt-6 font-sans text-[28px] leading-snug text-[#233b57]">{clampTvSummary(summary.value)}</p>
            <DetailPanel
              backHref={backHref}
              relatedTitle={dictionary.entryBackToCollection}
              relatedText={dictionary.detailRelatedText.replace("{collection}", collectionName)}
              dictionary={dictionary}
              qrUrl={qrUrl}
            />
          </div>
        </TvScreen>
        <EntryAvailabilityGuard entryId={entry.id} locale={locale} />
      </>
    );
  }

  // Detail artikel editorial (mis. School Timeline, Milestones, Sports): memakai kerangka TvScreen krem yang sama.
  const leadImage = entry.images[0];
  return (
    <>
      <TvScreen
        locale={locale}
        dictionary={dictionary}
        schoolName={schoolName}
        currentPath={`/kiosk/entry/${entry.id}`}
        currentQuery={currentQuery}
        backHref={backHref}
        topMinHeight={null}
        allowPhoneAccess={galleryAvailable}
        title={
          <>
            <p className="inline-flex h-[42px] w-fit items-center rounded-full bg-gold-bright px-5 font-sans text-[20px] font-extrabold uppercase tracking-[0.04em] text-[#082444]">
              {chip}
            </p>
            <h1 className="mt-6 font-display text-[68px] leading-[1.08] text-navy-ink">{title.value}</h1>
            <p className="mt-3 font-sans text-[26px] leading-snug text-ink-muted">
              {entry.year ?? dictionary.sampleBadge}
            </p>
            {fallbackNotice && <p className="mt-2 font-sans text-base italic text-ink-muted">{fallbackNotice}</p>}
          </>
        }
      >
        <div className="flex flex-1 flex-col">
          {leadImage?.src && (
            <div className="mb-7 h-[420px] w-full overflow-hidden rounded-[24px] border-[18px] border-white bg-white shadow-[0_14px_32px_rgba(10,46,84,0.18)]">
              <MediaFrame
                src={leadImage.src}
                alt={leadImage.alt[locale]}
                caption={leadImage.caption[locale]}
                unavailableLabel={dictionary.mediaUnavailable}
                unavailableBody={dictionary.mediaUnavailableBody}
                retryLabel={dictionary.mediaRetry}
                frameClassName="h-full rounded-[6px]"
                fit="cover"
              />
            </div>
          )}

          <section className="rounded-[24px] border-2 border-sand-line bg-white p-10 shadow-[0_6px_18px_rgba(10,46,84,0.08)]">
            <p className="font-display text-[36px] leading-snug text-navy-ink">{clampTvSummary(summary.value)}</p>
            <p className="mt-5 font-sans text-[28px] leading-[1.4] text-[#233b57]">{narrative.value}</p>
            {!leadImage?.src && (
              <p className="mt-6 rounded-[18px] border border-dashed border-sand-line bg-canvas px-6 py-5 font-sans text-[22px] text-ink-muted">
                {dictionary.entryNoMedia}
              </p>
            )}
          </section>

          <DetailPanel
            backHref={backHref}
            relatedTitle={dictionary.entryBackToCollection}
            relatedText={dictionary.detailRelatedText.replace("{collection}", collectionName)}
            dictionary={dictionary}
            qrUrl={qrUrl}
          />
        </div>
      </TvScreen>
      <EntryAvailabilityGuard entryId={entry.id} locale={locale} />
    </>
  );
}
