import Image from "next/image";
import Link from "next/link";
import type { Locale } from "@/lib/i18n/locale";
import type { MainMenu } from "@/lib/catalog/types";
import { ArrowRightIcon, CategoryIcon } from "./KioskIcons";
import { FORWARD_TRANSITION_TYPES } from "./ScreenTransition";

interface MenuCardProps {
  readonly menu: MainMenu;
  readonly locale: Locale;
}

/**
 * Kartu kategori Home (Penpot `TV CategoryCard`, 312 x 320 px): foto penuh dengan scrim gelap,
 * ikon kategori di kiri atas, nomor menu di kanan atas, lalu judul serif dan panah di bawah.
 */
export function MenuCard({ menu, locale }: MenuCardProps) {
  const cardLabel = (menu.shortTitle ?? menu.title)[locale];

  return (
    <Link
      href={`/kiosk/menu/${menu.slug}?lang=${locale}`}
      data-kiosk-control="true"
      transitionTypes={FORWARD_TRANSITION_TYPES}
      className="group relative flex h-80 w-full flex-col justify-between overflow-hidden rounded-[28px] border-2 border-white/[0.28] bg-[linear-gradient(160deg,#18497f_0%,#0c355f_100%)] p-[22px] shadow-[0_10px_24px_rgba(3,17,34,0.45)] transition-transform hover:-translate-y-1 focus-visible:-translate-y-1"
    >
      {menu.coverSrc && (
        <Image
          src={menu.coverSrc}
          alt=""
          fill
          sizes="312px"
          className="object-cover transition-transform duration-500 group-hover:scale-105"
        />
      )}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[linear-gradient(180deg,rgba(7,31,58,0.35)_0%,rgba(7,31,58,0.58)_52%,rgba(5,21,41,0.94)_100%)]"
      />

      <div className="relative z-[1] flex items-start justify-between">
        <span
          aria-hidden="true"
          className="inline-flex h-16 w-16 items-center justify-center rounded-[18px] border-[1.5px] border-gold-bright/65 bg-[#0a2c52]/[0.78] text-white"
        >
          <CategoryIcon slug={menu.slug} />
        </span>
        <span className="inline-flex h-9 w-16 items-center justify-center rounded-full bg-gold-bright/95 font-sans text-lg font-extrabold text-[#07203b]">
          {String(menu.order).padStart(2, "0")}
        </span>
      </div>

      <div className="relative z-[1] flex items-end justify-between gap-3">
        <h2 className="font-display text-[34px] leading-[1.12] text-white drop-shadow-[0_2px_8px_rgba(3,14,28,0.6)]">
          {cardLabel}
        </h2>
        <span
          aria-hidden="true"
          className="inline-flex h-[50px] w-[50px] shrink-0 items-center justify-center rounded-full bg-gold-bright text-[#082444] transition-colors group-hover:bg-gold"
        >
          <ArrowRightIcon size={24} />
        </span>
      </div>
    </Link>
  );
}
