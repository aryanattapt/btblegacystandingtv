import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ChevronIcon } from "../../_components/KioskIcons";
import { EmptyIcon, KioskNotice } from "../../_components/KioskNotice";
import { TiltedHeroPhoto } from "../../_components/MediaFrame";
import { FORWARD_TRANSITION_TYPES } from "../../_components/ScreenTransition";
import { TvScreen } from "../../_components/TvScreen";
import { getCatalogRepository } from "@/lib/catalog/repository";
import { getDictionary } from "@/lib/i18n/dictionary";
import { resolveLocale } from "@/lib/i18n/locale";

export const dynamic = "force-dynamic";

interface MenuPageProps {
  readonly params: Promise<{ slug: string }>;
  readonly searchParams: Promise<{ lang?: string | string[] }>;
}

/** Daftar koleksi satu menu (Penpot TV-03): chip nomor, judul serif, lalu baris koleksi putih. */
export default async function MenuPage({ params, searchParams }: MenuPageProps) {
  const [{ slug }, query] = await Promise.all([params, searchParams]);
  const locale = resolveLocale(query.lang);
  const dictionary = getDictionary(locale);
  const menu = await getCatalogRepository().getMenu(slug);

  if (!menu) {
    notFound();
  }

  const schoolName = process.env.SCHOOL_NAME ?? "Bina Tunas Bangsa School";
  const shortcuts = menu.shortcuts ?? [];
  const totalRows = menu.collections.length + shortcuts.length;
  // Penpot TV-03b: saat ada 6 baris (Memories), jarak dirapatkan ke 20px mulai lebih atas agar muat tanpa scroll.
  const listSpacing = totalRows >= 6 ? "mt-4 space-y-5" : "mt-[72px] space-y-6";

  return (
    <TvScreen
      locale={locale}
      dictionary={dictionary}
      schoolName={schoolName}
      currentPath={`/kiosk/menu/${menu.slug}`}
      backHref={`/kiosk?lang=${locale}`}
      showSparkle={totalRows > 0}
      title={
        <div className="flex items-start justify-between gap-10">
          <div className="min-w-0 max-w-[600px]">
            <span className="inline-flex h-[42px] w-fit items-center rounded-full bg-gold-bright px-5 font-sans text-[20px] font-extrabold uppercase tracking-[0.04em] text-[#082444]">
              {dictionary.menuLabel} {String(menu.order).padStart(2, "0")}
            </span>
            <h1 className="mt-6 font-display text-[68px] leading-[1.08] text-navy-ink">
              {menu.title[locale]}
            </h1>
            <p className="mt-4 font-sans text-[26px] leading-[1.38] text-ink-muted">
              {menu.tagline[locale]}
            </p>
          </div>
          {menu.coverSrc && (
            <TiltedHeroPhoto
              src={menu.coverSrc}
              alt={menu.title[locale]}
              unavailableLabel={dictionary.mediaUnavailable}
              unavailableBody={dictionary.mediaUnavailableBody}
              retryLabel={dictionary.mediaRetry}
            />
          )}
        </div>
      }
    >
      {totalRows === 0 ? (
        <KioskNotice
          className="mt-6"
          title={dictionary.menuEmpty}
          body={dictionary.menuEmptyHint}
          icon={<EmptyIcon />}
          action={{ href: `/kiosk?lang=${locale}`, label: dictionary.menuBack }}
        />
      ) : (
        <ul className={listSpacing}>
          {menu.collections.map((collection) => (
            <li key={collection.slug}>
              <Link
                href={`/kiosk/menu/${menu.slug}/${collection.slug}?lang=${locale}`}
                data-kiosk-control="true"
                transitionTypes={FORWARD_TRANSITION_TYPES}
                className="flex min-h-36 items-center gap-6 rounded-[24px] border-[1.5px] border-sand-line bg-card p-4 pr-6 shadow-[0_6px_18px_rgba(10,46,84,0.08)] transition-transform hover:-translate-y-1 focus-visible:-translate-y-1"
              >
                <span
                  aria-hidden="true"
                  className="relative h-28 w-[168px] shrink-0 overflow-hidden rounded-[16px] bg-[linear-gradient(160deg,#e8dfcb_0%,#cfc2a5_100%)]"
                >
                  {collection.thumbSrc && (
                    <Image src={collection.thumbSrc} alt="" fill sizes="168px" className="object-cover" />
                  )}
                </span>
                <span className="flex min-w-0 flex-1 flex-col items-start gap-1">
                  <span className="flex flex-wrap items-center gap-3">
                    <span className="font-sans text-[30px] font-bold leading-tight text-navy-ink">
                      {collection.title[locale]}
                    </span>
                    {collection.p1 && (
                      <span className="rounded-full border border-line px-3 py-0.5 font-sans text-sm font-bold uppercase tracking-[0.1em] text-ink-muted">
                        {dictionary.p1Badge}
                      </span>
                    )}
                  </span>
                  <span className="font-sans text-[22px] font-medium leading-[1.3] text-[#52647a]">
                    {collection.description[locale]}
                  </span>
                </span>
                <span
                  aria-hidden="true"
                  className="inline-flex h-[72px] w-[72px] shrink-0 items-center justify-center rounded-full bg-gold-bright"
                >
                  <ChevronIcon size={36} className="text-[#082444]" />
                </span>
              </Link>
            </li>
          ))}

          {shortcuts.map((shortcut) => (
            <li key={shortcut.slug}>
              <Link
                href={`${shortcut.href}?lang=${locale}`}
                data-kiosk-control="true"
                transitionTypes={FORWARD_TRANSITION_TYPES}
                className="flex min-h-36 items-center gap-6 rounded-[24px] border-[1.5px] border-sand-line bg-card p-4 pr-6 shadow-[0_6px_18px_rgba(10,46,84,0.08)] transition-transform hover:-translate-y-1 focus-visible:-translate-y-1"
              >
                <span
                  aria-hidden="true"
                  className="relative h-28 w-[168px] shrink-0 overflow-hidden rounded-[16px] bg-[linear-gradient(160deg,#e8dfcb_0%,#cfc2a5_100%)]"
                >
                  {shortcut.thumbSrc && (
                    <Image src={shortcut.thumbSrc} alt="" fill sizes="168px" className="object-cover" />
                  )}
                </span>
                <span className="flex min-w-0 flex-1 flex-col items-start gap-1">
                  <span className="font-sans text-[30px] font-bold leading-tight text-navy-ink">
                    {shortcut.title[locale]}
                  </span>
                  <span className="font-sans text-[22px] font-medium leading-[1.3] text-[#52647a]">
                    {shortcut.description[locale]}
                  </span>
                </span>
                <span
                  aria-hidden="true"
                  className="inline-flex h-[72px] w-[72px] shrink-0 items-center justify-center rounded-full bg-gold-bright"
                >
                  <ChevronIcon size={36} className="text-[#082444]" />
                </span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </TvScreen>
  );
}
