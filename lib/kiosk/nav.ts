import { nextLocale } from "@/lib/i18n/dictionary";
import { buildLanguageSwitchHref, type Locale } from "@/lib/i18n/locale";

export type NavItemKey = "back" | "home" | "findYear" | "onPhone" | "language";

export interface NavItemModel {
  readonly key: NavItemKey;
  /** null untuk tombol yang tidak bisa ditekan (Back di Home, On your phone placeholder). */
  readonly href: string | null;
  readonly current: boolean;
  readonly emphasis: "normal" | "gold";
  readonly disabled: boolean;
}

export interface BuildNavItemsInput {
  readonly locale: Locale;
  readonly currentPath: string;
  readonly currentQuery?: Readonly<Record<string, string | undefined>>;
  readonly backHref?: string;
  /** true hanya di detail konten/album saat Galeri HP aktif (Spec v1.2 BR-07). */
  readonly showOnPhone: boolean;
}

/**
 * Susunan tombol bilah navigasi bawah Standing TV.
 * Di luar detail konten/album, "On your phone" tidak disertakan sama sekali sehingga
 * empat tombol tersisa memenuhi lebar bilah (DESIGN.md v1.3 §4a).
 */
export function buildNavItems({
  locale,
  currentPath,
  currentQuery,
  backHref,
  showOnPhone,
}: BuildNavItemsInput): readonly NavItemModel[] {
  const items: NavItemModel[] = [
    {
      key: "back",
      href: backHref ?? null,
      current: false,
      emphasis: "normal",
      disabled: !backHref,
    },
    {
      key: "home",
      href: `/kiosk?lang=${locale}`,
      current: currentPath === "/kiosk",
      emphasis: "normal",
      disabled: false,
    },
    {
      key: "findYear",
      href: `/kiosk/year?lang=${locale}`,
      current: currentPath === "/kiosk/year",
      emphasis: "gold",
      disabled: false,
    },
  ];

  if (showOnPhone) {
    items.push({
      key: "onPhone",
      href: null,
      current: false,
      emphasis: "normal",
      disabled: true,
    });
  }

  items.push({
    key: "language",
    href: buildLanguageSwitchHref(currentPath, nextLocale(locale), currentQuery),
    current: false,
    emphasis: "normal",
    disabled: false,
  });

  return items;
}
