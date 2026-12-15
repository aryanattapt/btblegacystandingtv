import Image from "next/image";
import Link from "next/link";
import { ArrowRightIcon, CalendarIcon } from "./_components/KioskIcons";
import { BrushLine, Sparkle } from "./_components/KioskDecor";
import { MenuCard } from "./_components/MenuCard";
import { TvScreen } from "./_components/TvScreen";
import { getCatalogRepository } from "@/lib/catalog/repository";
import { getDictionary } from "@/lib/i18n/dictionary";
import { resolveLocale } from "@/lib/i18n/locale";
import { FORWARD_TRANSITION_TYPES } from "./_components/ScreenTransition";

export const dynamic = "force-dynamic";

interface KioskHomePageProps {
  readonly searchParams: Promise<{ lang?: string | string[] }>;
}

/** Home (Penpot TV-02): hero navy, enam kartu kategori 3 x 2, lalu CTA Find Your Year selebar penuh (tanpa panel QR, Spec v1.2). */
export default async function KioskHomePage({ searchParams }: KioskHomePageProps) {
  const params = await searchParams;
  const locale = resolveLocale(params.lang);
  const dictionary = getDictionary(locale);
  const menus = await getCatalogRepository().listMenus();
  const schoolName = process.env.SCHOOL_NAME ?? "Bina Tunas Bangsa School";

  return (
    <TvScreen
      locale={locale}
      dictionary={dictionary}
      schoolName={schoolName}
      currentPath="/kiosk"
      surface="night"
      backdrop={
        <div aria-hidden="true" className="absolute inset-x-0 top-[132px] h-[520px] overflow-hidden">
          <Image src="/samples/campus-sunset.png" alt="" fill preload sizes="1080px" className="object-cover" />
          <span className="absolute inset-0 bg-[linear-gradient(90deg,rgba(6,31,62,0.95)_0%,rgba(8,42,82,0.72)_44%,rgba(8,42,82,0.05)_100%)]" />
          <span className="absolute inset-x-0 top-0 h-14 bg-[linear-gradient(180deg,rgba(6,31,62,0.85)_0%,rgba(6,31,62,0)_100%)]" />
          <span className="absolute inset-x-0 bottom-0 h-[130px] bg-[linear-gradient(180deg,rgba(6,32,63,0)_0%,#072447_100%)]" />
        </div>
      }
      title={
        <div className="relative max-w-[640px]">
          <Sparkle size={28} className="absolute left-[345px] top-[58px]" />
          <h1 className="leading-none text-white">
            <span className="block font-sans text-[56px] font-bold">BTB</span>
            <span className="block font-display text-[96px] font-normal drop-shadow-[0_4px_12px_rgba(3,16,32,0.45)]">
              Legacy
            </span>
          </h1>
          <p className="mt-4 font-script text-4xl font-semibold text-gold-glow">{dictionary.homeSubtitle}</p>
          <BrushLine className="mt-3 h-[18px] w-[340px]" />
          <p className="mt-5 max-w-[520px] font-sans text-2xl leading-snug text-[#e4eef8]">{dictionary.homeIntro}</p>
        </div>
      }
    >
      <ul className="mt-7 grid grid-cols-3 gap-6">
        {menus.map((menu) => (
          <li key={menu.slug} className="flex">
            <MenuCard menu={menu} locale={locale} />
          </li>
        ))}
      </ul>

      {/* Penpot TV-02 & DESIGN.md v1.3: satu kartu CTA selebar penuh 984 x 320 px, tanpa panel QR. */}
      <div className="mt-6 grid grid-cols-1 gap-6">
        <Link
          href={`/kiosk/year?lang=${locale}`}
          data-kiosk-control="true"
          transitionTypes={FORWARD_TRANSITION_TYPES}
          className="group flex h-80 w-full flex-col justify-between rounded-[28px] border-[2.5px] border-gold-bright/90 bg-[linear-gradient(180deg,var(--color-cta-from),var(--color-cta-to))] p-10 shadow-[0_10px_24px_rgba(3,17,34,0.35)] transition-transform hover:-translate-y-1 focus-visible:-translate-y-1"
        >
          <CalendarIcon size={64} className="text-[#002449]" />
          <span className="flex items-end justify-between gap-6">
            <span>
              <span className="block font-display text-[44px] leading-tight text-[#092b4e]">
                {dictionary.navFindYear}
              </span>
              <span className="mt-2 block font-sans text-[23px] font-medium text-[#3d526b]">
                {dictionary.homeFindYearHint}
              </span>
            </span>
            <span
              aria-hidden="true"
              className="inline-flex h-[52px] w-[52px] shrink-0 items-center justify-center rounded-full bg-gold-bright text-[#082444]"
            >
              <ArrowRightIcon size={26} />
            </span>
          </span>
        </Link>
      </div>
    </TvScreen>
  );
}
