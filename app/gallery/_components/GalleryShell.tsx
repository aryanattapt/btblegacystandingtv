import Link from "next/link";
import type { ReactNode } from "react";
import { getGalleryDictionary } from "@/lib/gallery/dictionary";
import { nextLocale } from "@/lib/i18n/dictionary";
import { buildLanguageSwitchHref, type Locale } from "@/lib/i18n/locale";

interface GalleryShellProps {
  readonly locale: Locale;
  readonly currentPath: string;
  readonly currentQuery?: Readonly<Record<string, string | undefined>>;
  readonly backHref?: string;
  readonly showHomeLink?: boolean;
  readonly children: ReactNode;
}

/**
 * Kerangka responsif Galeri HP & Tablet/Desktop (Penpot HP-01..HP-07).
 * - 360–599 px: 1 kolom tanpa scroll horizontal, seluruh target sentuh >= 44×44 CSS px (AC-05.3).
 * - >= 600 px / 960 px: terpusat dengan grid 2 kolom (HP-07).
 */
export function GalleryShell({
  locale,
  currentPath,
  currentQuery,
  backHref,
  showHomeLink = Boolean(backHref),
  children,
}: GalleryShellProps) {
  const dict = getGalleryDictionary(locale);
  const otherLocale = nextLocale(locale);
  const langHref = buildLanguageSwitchHref(currentPath, otherLocale, currentQuery);

  return (
    <div className="min-h-screen overflow-x-clip bg-[#F3F6FA] text-[#24334A]">
      <header className="sticky top-0 z-20 border-b border-white/15 bg-[#00305E] text-white">
        <nav
          aria-label={dict.navAriaLabel}
          className="mx-auto flex min-h-14 max-w-[960px] items-center justify-between gap-2 px-3 py-1.5 sm:px-6"
        >
          <div className="flex min-w-0 items-center gap-2">
            {backHref ? (
              <Link
                href={backHref}
                aria-label={dict.back}
                className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center gap-1 rounded-lg bg-white/10 px-2.5 text-sm font-semibold text-white transition-colors hover:bg-white/20"
              >
                <span aria-hidden="true">←</span>
                <span className="hidden sm:inline">{dict.back}</span>
              </Link>
            ) : (
              <span
                aria-hidden="true"
                className="grid h-8 w-8 shrink-0 place-items-center rounded-lg bg-white text-xs font-extrabold text-[#00305E]"
              >
                BTB
              </span>
            )}
            <Link href={`/gallery?lang=${locale}`} className="truncate text-base font-bold text-white">
              {dict.brand} · {dict.galleryTag}
            </Link>
          </div>

          <div className="flex shrink-0 items-center gap-1.5">
            <Link
              href={langHref}
              aria-label={dict.switchLanguageAria}
              className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-full border border-white/25 bg-[#001F3F] px-3 text-xs font-bold text-[#F7F3EA]"
            >
              {locale === "en" ? "EN | id" : "en | ID"}
            </Link>
            {showHomeLink && (
              <Link
                href={`/gallery?lang=${locale}`}
                className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-lg bg-white/10 px-2.5 text-xs font-semibold text-white transition-colors hover:bg-white/20"
              >
                {dict.home}
              </Link>
            )}
          </div>
        </nav>
      </header>

      <main className="mx-auto max-w-[960px]">{children}</main>
    </div>
  );
}
