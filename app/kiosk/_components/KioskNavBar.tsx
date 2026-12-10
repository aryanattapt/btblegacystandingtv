import Link from "next/link";
import { nextLocale, type Dictionary } from "@/lib/i18n/dictionary";
import type { Locale } from "@/lib/i18n/locale";

interface KioskNavBarProps {
  readonly locale: Locale;
  readonly dictionary: Dictionary;
  /** Path halaman aktif tanpa query, dipakai untuk mempertahankan halaman saat ganti bahasa. */
  readonly currentPath: string;
  readonly backHref?: string;
}

interface NavItem {
  readonly key: string;
  readonly label: string;
  readonly href?: string;
  readonly disabledHint?: string;
}

/**
 * Bilah navigasi bawah: 5 tombol, masing-masing minimal 96 px (AC-02.1).
 * Bilah berada di dasar layar, sehingga seluruh kontrolnya berada di 2/3 bawah.
 */
export function KioskNavBar({ locale, dictionary, currentPath, backHref }: KioskNavBarProps) {
  const items: readonly NavItem[] = [
    {
      key: "back",
      label: dictionary.navBack,
      href: backHref,
      disabledHint: backHref ? undefined : dictionary.navBackDisabled,
    },
    { key: "home", label: dictionary.navHome, href: `/kiosk?lang=${locale}` },
    { key: "find-year", label: dictionary.navFindYear, href: `/kiosk/year?lang=${locale}` },
    { key: "on-phone", label: dictionary.navOnPhone, disabledHint: dictionary.comingSoon },
    {
      key: "language",
      label: dictionary.navLanguage,
      href: `${currentPath}?lang=${nextLocale(locale)}`,
    },
  ];

  return (
    <nav
      aria-label="Navigasi Standing TV"
      className="grid grid-cols-5 gap-3 border-t-4 border-[color:#F2B04A] bg-navy-deep px-6 py-5"
    >
      {items.map((item) => {
        const shared =
          "flex min-h-24 flex-col items-center justify-center rounded-[22px] px-2 text-center font-sans text-base font-bold uppercase tracking-[0.08em]";

        if (!item.href) {
          return (
            <span
              key={item.key}
              aria-disabled="true"
              title={item.disabledHint}
              className={`${shared} border border-[color:rgba(255,255,255,0.16)] text-[color:rgba(201,216,232,0.55)]`}
            >
              {item.label}
            </span>
          );
        }

        return (
          <Link
            key={item.key}
            href={item.href}
            data-kiosk-control="true"
            className={`${shared} border border-[color:#F2B04A] text-[color:#F2B04A] transition-colors hover:bg-navy-soft focus-visible:bg-navy-soft`}
          >
            {item.label}
          </Link>
        );
      })}
    </nav>
  );
}
