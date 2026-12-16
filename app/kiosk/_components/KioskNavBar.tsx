import type { ReactElement } from "react";
import Link from "next/link";
import type { Dictionary } from "@/lib/i18n/dictionary";
import type { Locale } from "@/lib/i18n/locale";
import { buildNavItems, type NavItemKey } from "@/lib/kiosk/nav";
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
  /**
   * Tampilkan tombol "On your phone" / "Buka di HP". Hanya true di detail konten/album
   * saat Galeri HP aktif; di luar itu tombol tidak dirender (Spec v1.2 BR-07, DESIGN.md v1.3 §4a).
   */
  readonly showOnPhone: boolean;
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

const ICONS: Record<Exclude<NavItemKey, "language">, (props: { readonly className?: string }) => ReactElement> = {
  back: BackIcon,
  home: HomeIcon,
  findYear: CalendarIcon,
  onPhone: PhoneIcon,
};

/**
 * Bilah navigasi bawah (Penpot `TV / TV NavBar`, 1080 x 200 px).
 * Dua varian (DESIGN.md v1.3 §4a):
 * - detail: 5 tombol (Back, Home, Find Your Year, On your phone, Language 148 px),
 * - non-detail: "On your phone" disembunyikan, tombol lain memenuhi lebar (Language 177 px).
 * Seluruh kontrol berada di 2/3 bawah layar dan minimal 96 px (AC-02.1).
 */
export function KioskNavBar({
  locale,
  dictionary,
  currentPath,
  currentQuery,
  backHref,
  showOnPhone,
}: KioskNavBarProps) {
  const items = buildNavItems({ locale, currentPath, currentQuery, backHref, showOnPhone });
  const languageWidth = showOnPhone ? "w-[148px]" : "w-[177px]";

  const labels: Record<Exclude<NavItemKey, "language">, string> = {
    back: dictionary.navBack,
    home: dictionary.navHome,
    findYear: dictionary.navFindYear,
    onPhone: dictionary.navOnPhone,
  };

  return (
    <nav
      aria-label={dictionary.navAriaLabel}
      className="relative z-[1] flex h-[200px] shrink-0 items-start gap-4 border-t-[3px] border-wave-gold bg-nav px-12 pt-8"
    >
      {items.map((item) => {
        if (item.key === "language") {
          return (
            <Link
              key={item.key}
              href={item.href ?? "#"}
              data-kiosk-control="true"
              className={`flex h-32 ${languageWidth} shrink-0 flex-col items-center justify-center gap-2 rounded-[22px] border-[1.5px] border-white/20 bg-nav-button font-sans text-[20px] font-bold text-white`}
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
          );
        }

        const Icon = ICONS[item.key];
        const label = labels[item.key];

        if (!item.href) {
          return (
            <span
              key={item.key}
              aria-disabled="true"
              title={item.key === "back" ? dictionary.navBackDisabled : dictionary.comingSoon}
              className={BUTTON_DISABLED}
            >
              <Icon className={item.key === "onPhone" ? "text-[#f6ae54]" : "text-white"} />
              {label}
            </span>
          );
        }

        const tone = item.emphasis === "gold" ? TONE_ACTIVE : TONE_DEFAULT;
        const currentTone = item.emphasis === "gold" ? TONE_ACTIVE_CURRENT : TONE_CURRENT;
        const isForward = item.key === "home" || item.key === "findYear";

        return (
          <Link
            key={item.key}
            href={item.href}
            data-kiosk-control="true"
            aria-current={item.current ? "page" : undefined}
            transitionTypes={isForward && !item.current ? FORWARD_TRANSITION_TYPES : undefined}
            className={`${BUTTON} ${item.current ? currentTone : tone}`}
          >
            <Icon className={item.emphasis === "gold" ? "text-[#002449]" : "text-white"} />
            {label}
          </Link>
        );
      })}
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
