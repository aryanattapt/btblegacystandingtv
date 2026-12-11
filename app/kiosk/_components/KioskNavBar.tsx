import Link from "next/link";
import { nextLocale, type Dictionary } from "@/lib/i18n/dictionary";
import { buildLanguageSwitchHref, type Locale } from "@/lib/i18n/locale";
import { BackIcon, CalendarIcon, HomeIcon, PhoneIcon } from "./KioskIcons";
import { FORWARD_TRANSITION_TYPES } from "./ScreenTransition";

interface KioskNavBarProps {
  readonly locale: Locale;
  readonly dictionary: Dictionary;
  /** Path halaman aktif tanpa query, dipakai untuk mempertahankan halaman saat ganti bahasa. */
  readonly currentPath: string;
  /** Parameter query aktif selain `lang` (mis. `year`, `decade`, `from`) agar tidak hilang saat ganti bahasa (AC-04.1). */
  readonly currentQuery?: Readonly<Record<string, string | undefined>>;
  readonly backHref?: string;
}

/** Bentuk satu tombol navbar (Penpot `NavBtn`: 193 x 128 px, radius 22). Warna diberikan terpisah. */
const BUTTON =
  "flex h-32 min-w-0 flex-1 flex-col items-center justify-center gap-2 rounded-[22px] px-2 text-center font-sans text-[20px] font-bold transition-colors";

/** Warna tombol biasa (navy), tombol halaman aktif (Penpot TV-02), dan tombol emas (Find Your Year). */
const TONE_DEFAULT = "border-[1.5px] border-white/20 bg-nav-button text-white";
const TONE_CURRENT = "border-2 border-orange bg-white/[0.14] text-white";
const TONE_ACTIVE = "bg-gold-bright text-[#082444]";
const TONE_ACTIVE_CURRENT = "bg-gold-bright text-[#082444] ring-4 ring-inset ring-nav-deep";

/** Tombol yang tidak tersedia: tetap terlihat, tetapi redup dan tidak bisa ditekan. */
const BUTTON_DISABLED = `${BUTTON} ${TONE_DEFAULT} opacity-45`;

/**
 * Bilah navigasi bawah (Penpot `TV / TV NavBar`, 1080 x 200 px): empat tombol 193 px,
 * tombol bahasa 148 px. "Find Your Year" selalu berwarna emas sesuai komponen.
 * Seluruh kontrol berada di 2/3 bawah layar dan minimal 96 px (AC-02.1).
 */
export function KioskNavBar({ locale, dictionary, currentPath, currentQuery, backHref }: KioskNavBarProps) {
  const otherLocale = nextLocale(locale);
  const isHome = currentPath === "/kiosk";
  const isYear = currentPath === "/kiosk/year";
  const langHref = buildLanguageSwitchHref(currentPath, otherLocale, currentQuery);

  return (
    <nav
      aria-label={dictionary.navAriaLabel}
      className="relative z-[1] flex h-[200px] shrink-0 items-start gap-4 border-t-[3px] border-wave-gold bg-nav px-12 pt-8"
    >
      {backHref ? (
        <Link href={backHref} data-kiosk-control="true" className={`${BUTTON} ${TONE_DEFAULT}`}>
          <BackIcon className="text-white" />
          {dictionary.navBack}
        </Link>
      ) : (
        <span aria-disabled="true" title={dictionary.navBackDisabled} className={BUTTON_DISABLED}>
          <BackIcon className="text-white" />
          {dictionary.navBack}
        </span>
      )}

      <Link
        href={`/kiosk?lang=${locale}`}
        data-kiosk-control="true"
        aria-current={isHome ? "page" : undefined}
        transitionTypes={isHome ? undefined : FORWARD_TRANSITION_TYPES}
        className={`${BUTTON} ${isHome ? TONE_CURRENT : TONE_DEFAULT}`}
      >
        <HomeIcon className="text-white" />
        {dictionary.navHome}
      </Link>

      <Link
        href={`/kiosk/year?lang=${locale}`}
        data-kiosk-control="true"
        aria-current={isYear ? "page" : undefined}
        transitionTypes={isYear ? undefined : FORWARD_TRANSITION_TYPES}
        className={`${BUTTON} ${isYear ? TONE_ACTIVE_CURRENT : TONE_ACTIVE}`}
      >
        <CalendarIcon className="text-[#002449]" />
        {dictionary.navFindYear}
      </Link>

      <span
        aria-disabled="true"
        title={dictionary.comingSoon}
        className={BUTTON_DISABLED}
      >
        <PhoneIcon className="text-[#f6ae54]" />
        {dictionary.navOnPhone}
      </span>

      <Link
        href={langHref}
        data-kiosk-control="true"
        className="flex h-32 w-[148px] shrink-0 flex-col items-center justify-center gap-2 rounded-[22px] border-[1.5px] border-white/20 bg-nav-button font-sans text-[20px] font-bold text-white"
      >
        <span
          aria-hidden="true"
          className="flex h-10 w-[116px] items-center gap-1 rounded-[20px] border border-white/20 bg-nav-deep/90 p-1"
        >
          <LanguageSegment active={locale === "en"}>EN</LanguageSegment>
          <LanguageSegment active={locale === "id"}>ID</LanguageSegment>
        </span>
        {dictionary.navLanguage}
      </Link>
    </nav>
  );
}

function LanguageSegment({ active, children }: { readonly active: boolean; readonly children: string }) {
  return (
    <span
      className={`flex h-8 flex-1 items-center justify-center rounded-[16px] text-[18px] leading-none ${
        active ? "bg-orange font-bold text-nav-deep" : "font-semibold text-[#b8cbe0]"
      }`}
    >
      {children}
    </span>
  );
}
