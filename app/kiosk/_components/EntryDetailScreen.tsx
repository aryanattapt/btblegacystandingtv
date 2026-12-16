import Link from "next/link";
import { MediaFrame } from "./MediaFrame";
import { TvScreen } from "./TvScreen";
import type { DetailTemplate } from "@/lib/catalog/detail-template";
import { pickText } from "@/lib/content/filters";
import { clampTvSummary } from "@/lib/content/ordering";
import type { Entry } from "@/lib/content/types";
import { formatTranslationFallback, type Dictionary } from "@/lib/i18n/dictionary";
import type { Locale } from "@/lib/i18n/locale";

interface EntryDetailScreenProps {
  readonly entry: Entry;
  readonly template: DetailTemplate;
  readonly locale: Locale;
  readonly dictionary: Dictionary;
  readonly schoolName: string;
  readonly menuTitle: string;
  readonly collectionTitle: string;
  readonly backHref: string;
  readonly currentPath: string;
  readonly currentQuery?: Readonly<Record<string, string | undefined>>;
  /** Alamat tujuan QR galeri (BR-07 & AC-05.2: detail atau fallback koleksi). Null bila galeri nonaktif. */
  readonly qrUrl: string | null;
  /** I-02: false bila Galeri HP nonaktif atau belum punya konten berizin gallery. */
  readonly allowPhoneAccess: boolean;
}

/**
 * Layar detail Standing TV (Penpot TV-43 Profil, TV-44 Prestasi, TV-45 Tokoh).
 * Judul dan foto berada di sepertiga atas; isi per template dan panel bawah di dua pertiga bawah.
 */
export function EntryDetailScreen({
  entry,
  template,
  locale,
  dictionary,
  schoolName,
  menuTitle,
  collectionTitle,
  backHref,
  currentPath,
  currentQuery,
  qrUrl,
  allowPhoneAccess,
}: EntryDetailScreenProps) {
  const title = pickText(entry.title, locale);
  const summary = clampTvSummary(pickText(entry.shortSummary, locale).value);
  const details = entry.details;
  const meta = details ? pickText(details.meta, locale) : null;
  const fallback = title.fallbackLocale ?? meta?.fallbackLocale ?? null;
  const fallbackNotice = fallback ? formatTranslationFallback(locale, fallback) : null;
  const image = entry.images[0];
  const chip = [menuTitle, collectionTitle].filter(Boolean).join(" · ");

  const photo = (frameClassName: string, compactError = false) => (
    <MediaFrame
      src={image?.src ?? null}
      alt={image ? image.alt[locale] : title.value}
      unavailableLabel={dictionary.mediaUnavailable}
      unavailableBody={dictionary.mediaUnavailableBody}
      retryLabel={dictionary.mediaRetry}
      frameClassName={frameClassName}
      fit="cover"
      compactError={compactError}
    />
  );

  const quote = details?.quote;
  const facts = details?.facts ?? [];
  const timeline = details?.timeline ?? [];
  const recipients = details?.recipients ?? [];
  const tags = details?.tags ?? [];

  const visual =
    template === "profile" ? (
      <div className="flex gap-6">
        <div className="h-[500px] w-[380px] shrink-0 overflow-hidden rounded-[24px] border-[18px] border-white bg-white shadow-[0_18px_40px_-30px_rgba(0,48,94,0.35)]">
          {photo("h-full rounded-[6px]", true)}
        </div>
        {quote && (
          <figure className="flex h-[500px] min-w-0 flex-1 flex-col justify-center rounded-[24px] border-2 border-sand-line bg-white p-12 shadow-[0_6px_18px_rgba(10,46,84,0.08)]">
            <span aria-hidden="true" className="font-display text-[120px] leading-none text-gold-bright">
              “
            </span>
            <blockquote className="mt-2 font-display text-[38px] leading-snug text-navy-ink">
              {pickText(quote.text, locale).value}
            </blockquote>
            <figcaption className="mt-6 font-sans text-[22px] text-[#52647a]">
              {pickText(quote.attribution, locale).value}
            </figcaption>
          </figure>
        )}
      </div>
    ) : template === "achievement" ? (
      <div className="h-[380px] w-full overflow-hidden rounded-[24px] border-[18px] border-white bg-white shadow-[0_14px_32px_rgba(10,46,84,0.18)]">
        {photo("h-full rounded-[6px]", true)}
      </div>
    ) : (
      <div className="flex gap-6">
        <div className="h-[460px] w-[380px] shrink-0 overflow-hidden rounded-[24px] border-[18px] border-white bg-white shadow-[0_14px_32px_rgba(10,46,84,0.18)]">
          {photo("h-full rounded-[6px]", true)}
        </div>
        {facts.length > 0 && (
          <dl className="flex h-[460px] min-w-0 flex-1 flex-col justify-center gap-7 rounded-[24px] border-2 border-sand-line bg-white p-12 shadow-[0_6px_18px_rgba(10,46,84,0.08)]">
            {facts.map((fact) => (
              <div key={fact.label}>
                <dt className="font-sans text-[20px] font-medium uppercase tracking-[0.08em] text-[#52647a]">
                  {factLabel(fact.label, dictionary)}
                </dt>
                <dd className="mt-2 font-display text-[36px] leading-tight text-navy-ink">
                  {pickText(fact.value, locale).value}
                </dd>
              </div>
            ))}
          </dl>
        )}
      </div>
    );

  const body =
    template === "profile" ? (
      <>
        <section className="mt-7 rounded-[24px] border-2 border-sand-line bg-white p-8 shadow-[0_6px_18px_rgba(10,46,84,0.08)]">
          <h2 className="font-display text-[34px] leading-tight text-navy-ink">{dictionary.detailStory}</h2>
          <p className="mt-4 font-sans text-[28px] leading-snug text-[#233b57]">{summary}</p>
        </section>
        {tags.length > 0 && (
          <ul className="mt-10 flex flex-wrap gap-4">
            {tags.map((tag) => (
              <li
                key={tag.en}
                className="rounded-full bg-gold-bright px-5 py-2 font-sans text-[20px] font-extrabold text-[#082444]"
              >
                {pickText(tag, locale).value}
              </li>
            ))}
          </ul>
        )}
      </>
    ) : template === "achievement" ? (
      <>
        <section className="mt-7 rounded-[24px] border-2 border-sand-line bg-white p-8 shadow-[0_6px_18px_rgba(10,46,84,0.08)]">
          <h2 className="font-display text-[34px] leading-tight text-navy-ink">
            {dictionary.detailAchievement}
          </h2>
          <p className="mt-4 font-sans text-[28px] leading-snug text-[#233b57]">{summary}</p>
        </section>
        {recipients.length > 0 && (
          <section className="mt-8 rounded-[24px] border-2 border-sand-line bg-white p-8 shadow-[0_6px_18px_rgba(10,46,84,0.08)]">
            <h2 className="font-display text-[34px] leading-tight text-navy-ink">
              {dictionary.detailRecipients}
            </h2>
            <ul className="mt-4 space-y-4">
              {recipients.map((person) => (
                <li key={person.name.en}>
                  <p className="font-display text-[28px] leading-tight text-navy-ink">
                    {pickText(person.name, locale).value}
                  </p>
                  <p className="font-sans text-[22px] text-[#52647a]">{pickText(person.role, locale).value}</p>
                </li>
              ))}
            </ul>
          </section>
        )}
      </>
    ) : (
      <>
        <section className="mt-7 rounded-[24px] border-2 border-sand-line bg-white p-8 shadow-[0_6px_18px_rgba(10,46,84,0.08)]">
          <h2 className="font-display text-[34px] leading-tight text-navy-ink">{dictionary.detailBiography}</h2>
          <p className="mt-4 font-sans text-[28px] leading-snug text-[#233b57]">{summary}</p>
        </section>
        {timeline.length > 0 && (
          <section className="mt-8 rounded-[24px] border-2 border-sand-line bg-white p-8 shadow-[0_6px_18px_rgba(10,46,84,0.08)]">
            <h2 className="font-display text-[34px] leading-tight text-navy-ink">{dictionary.detailTimeline}</h2>
            <ol className="mt-5 space-y-5">
              {timeline.map((item) => (
                <li key={item.year} className="flex items-center gap-6">
                  <span aria-hidden="true" className="h-5 w-5 shrink-0 rounded-full bg-gold-bright" />
                  <span className="w-[120px] shrink-0 font-display text-[30px] text-navy-ink">{item.year}</span>
                  <span className="font-sans text-[24px] leading-snug text-[#233b57]">
                    {pickText(item.event, locale).value}
                  </span>
                </li>
              ))}
            </ol>
          </section>
        )}
      </>
    );

  return (
    <TvScreen
      locale={locale}
      dictionary={dictionary}
      schoolName={schoolName}
      currentPath={currentPath}
      currentQuery={currentQuery}
      backHref={backHref}
      topMinHeight={null}
      allowPhoneAccess={allowPhoneAccess}
      title={
        <>
          <p className="inline-flex h-[42px] w-fit items-center rounded-full bg-gold-bright px-5 font-sans text-[20px] font-extrabold uppercase tracking-[0.02em] text-[#082444]">
            {chip}
          </p>
          <h1 className="mt-6 font-display text-[68px] leading-[1.08] text-navy-ink">{title.value}</h1>
          {meta && <p className="mt-3 font-sans text-[26px] leading-snug text-ink-muted">{meta.value}</p>}
          {fallbackNotice && <p className="mt-2 font-sans text-base italic text-ink-muted">{fallbackNotice}</p>}
        </>
      }
    >
      <div className="flex flex-1 flex-col">
        {visual}
        {body}
        <DetailPanel
          backHref={backHref}
          relatedTitle={relatedTitle(template, dictionary)}
          relatedText={dictionary.detailRelatedText.replace("{collection}", collectionTitle)}
          dictionary={dictionary}
          qrUrl={qrUrl}
        />
      </div>
    </TvScreen>
  );
}

function factLabel(label: "role" | "years" | "knownFor", dictionary: Dictionary): string {
  if (label === "role") return dictionary.detailFactRole;
  if (label === "years") return dictionary.detailFactYears;
  return dictionary.detailFactKnownFor;
}

function relatedTitle(template: DetailTemplate, dictionary: Dictionary): string {
  if (template === "profile") return dictionary.detailMoreProfile;
  if (template === "achievement") return dictionary.detailMoreAchievement;
  return dictionary.detailMoreFigure;
}

interface DetailPanelProps {
  readonly backHref: string;
  readonly relatedTitle: string;
  readonly relatedText: string;
  readonly dictionary: Dictionary;
  /** URL tujuan QR (detail atau fallback koleksi). Null menyembunyikan kartu QR. */
  readonly qrUrl: string | null;
}

/**
 * Panel bawah (Penpot "Panel bawah"): kartu QR bila galeri aktif, dan kartu kembali ke koleksi.
 * Kode QR belum digambar karena pustakanya menunggu persetujuan; kotak putus-putus menandai tempatnya.
 */
export function DetailPanel({ backHref, relatedTitle, relatedText, dictionary, qrUrl }: DetailPanelProps) {
  return (
    <div className="mt-auto flex gap-6 pt-8">
      {qrUrl && (
        <div className="flex h-[232px] w-[480px] shrink-0 items-center gap-6 rounded-[26px] border-2 border-sand-line bg-white p-6 shadow-[0_6px_18px_rgba(10,46,84,0.08)]">
          <div
            aria-hidden="true"
            className="flex h-[176px] w-[176px] shrink-0 items-center justify-center rounded-[18px] border-2 border-dashed border-line font-sans text-base font-bold text-ink-muted"
          >
            QR
          </div>
          <div className="min-w-0">
            <p className="font-display text-[32px] leading-tight text-navy-ink">{dictionary.detailTakeHome}</p>
            <p className="mt-2 font-sans text-[21px] leading-snug text-[#52647a]">{dictionary.detailScanHint}</p>
            <p className="mt-2 truncate font-sans text-sm font-semibold text-gold-ink">{qrUrl}</p>
          </div>
        </div>
      )}
      <Link
        href={backHref}
        data-kiosk-control="true"
        className="flex h-[232px] min-w-0 flex-1 flex-col justify-between rounded-[26px] border-2 border-sand-line bg-white p-8 shadow-[0_6px_18px_rgba(10,46,84,0.08)] transition-transform hover:-translate-y-1 focus-visible:-translate-y-1"
      >
        <span className="font-display text-[34px] leading-tight text-navy-ink">{relatedTitle}</span>
        <span className="font-sans text-[24px] leading-snug text-[#52647a]">{relatedText}</span>
      </Link>
    </div>
  );
}
