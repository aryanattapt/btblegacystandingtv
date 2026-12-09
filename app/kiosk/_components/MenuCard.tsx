import Link from "next/link";
import type { Dictionary } from "@/lib/i18n/dictionary";
import type { Locale } from "@/lib/i18n/locale";
import type { MainMenu } from "@/lib/catalog/types";

interface MenuCardProps {
  readonly menu: MainMenu;
  readonly locale: Locale;
  readonly dictionary: Dictionary;
}

/** Kartu kategori Home: nomor urut, judul, tagline, jumlah koleksi, panah. */
export function MenuCard({ menu, locale, dictionary }: MenuCardProps) {
  const shownCollections = menu.collections.filter((collection) => !collection.p1);

  return (
    <Link
      href={`/kiosk/menu/${menu.slug}?lang=${locale}`}
      data-kiosk-control="true"
      className="group flex h-full w-full flex-col gap-3 rounded-[30px] border border-line bg-card p-7 shadow-[0_18px_40px_-32px_rgba(0,48,94,0.55)] transition-transform hover:-translate-y-1 focus-visible:-translate-y-1"
    >
      <div className="flex items-start justify-between gap-4">
        <span className="font-display text-2xl text-gold-ink">
          {String(menu.order).padStart(2, "0")}
        </span>
        <span className="rounded-full border border-line px-3 py-1 font-sans text-xs font-bold uppercase tracking-[0.12em] text-ink-muted">
          {shownCollections.length} {dictionary.homeCollectionUnit}
        </span>
      </div>

      <div className="space-y-2">
        <h2 className="font-display text-3xl leading-tight text-navy">{menu.title[locale]}</h2>
        <p className="font-sans text-base leading-snug text-ink-muted">{menu.tagline[locale]}</p>
      </div>

      <span
        aria-hidden="true"
        className="mt-auto inline-flex h-12 w-12 items-center justify-center rounded-full bg-navy text-xl text-gold transition-colors group-hover:bg-navy-soft"
      >
        →
      </span>
    </Link>
  );
}
