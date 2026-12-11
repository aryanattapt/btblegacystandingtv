"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect } from "react";
import { createMemoryStore } from "@/lib/kiosk/memory-store";
import { FORWARD_TRANSITION_TYPES } from "./ScreenTransition";
import { saveScrollPosition, takeScrollPosition } from "@/lib/kiosk/scroll-memory";

/**
 * Posisi scroll disimpan di memori tab, bukan sessionStorage: kanal TV tidak boleh
 * menyimpan state di browser (AC-02.3). Reset idle memuat ulang halaman dan menghapusnya.
 */
const scrollStore = createMemoryStore();

export interface EntryCard {
  readonly id: string;
  readonly href: string;
  readonly yearLabel: string;
  readonly badge: string;
  readonly title: string;
  readonly summary: string;
  readonly fallbackNotice: string | null;
  /** Foto pertama entri (jalur di `public/`); null bila entri belum punya foto. */
  readonly imageUrl: string | null;
}

interface EntryGridProps {
  readonly entries: readonly EntryCard[];
  /** Kunci posisi daftar; sama untuk daftar dan tujuan Back (AC-03.3). */
  readonly scrollKey: string;
  /** Nonaktifkan pada grup ke-2 dst. bila satu halaman punya beberapa EntryGrid agar tidak memulihkan scroll berulang. */
  readonly restoreScroll?: boolean;
  /**
   * grid: kartu dua kolom dengan foto penuh (Penpot TV-06, TV-18).
   * timeline: baris berporos emas dengan tahun di kiri (Penpot TV-04).
   */
  readonly variant?: "grid" | "timeline";
}

/** Mengambil elemen kontainer gulir Standing TV (`<main data-kiosk-scroll="true">`). */
function findScrollContainer(): HTMLElement | null {
  return document.querySelector<HTMLElement>('[data-kiosk-scroll="true"]');
}

/**
 * Daftar kartu koleksi. Posisi scroll disimpan saat kartu dibuka dan dipulihkan
 * ketika pengunjung kembali dengan Back, sehingga tidak perlu mencari ulang kartu.
 */
export function EntryGrid({ entries, scrollKey, restoreScroll = true, variant = "grid" }: EntryGridProps) {
  useEffect(() => {
    if (!restoreScroll) return;
    const scrollY = takeScrollPosition(scrollStore, scrollKey);
    if (scrollY === null) return;
    const container = findScrollContainer();
    if (container) {
      container.scrollTop = scrollY;
    } else {
      window.scrollTo(0, scrollY);
    }
  }, [scrollKey, restoreScroll]);

  const linkProps = (entry: EntryCard) => ({
    href: entry.href,
    "data-kiosk-control": "true" as const,
    transitionTypes: FORWARD_TRANSITION_TYPES,
    onClick: () => {
      const container = findScrollContainer();
      saveScrollPosition(scrollStore, scrollKey, container ? container.scrollTop : window.scrollY);
    },
  });

  if (variant === "timeline") {
    return (
      <div className="relative mt-8">
        {/* Poros waktu (Penpot "Timeline Spine"): garis emas di bawah baris, tepat di belakang tahun. */}
        <span aria-hidden="true" className="absolute bottom-0 left-[76px] top-0 w-[5px] rounded-full bg-wave-gold/70" />
        <ul className="relative flex flex-col gap-4">
          {entries.map((entry) => (
            <li key={entry.id} className="relative z-[1]">
              <Link
                {...linkProps(entry)}
                className="flex h-[176px] items-center gap-6 rounded-[24px] border-[1.5px] border-sand-line bg-white py-4 pl-6 pr-6 shadow-[0_6px_18px_rgba(10,46,84,0.08)] transition-transform hover:-translate-y-1 focus-visible:-translate-y-1"
              >
                <span className="inline-flex h-[72px] w-[132px] shrink-0 items-center justify-center rounded-full bg-[#0b335e] font-sans text-[26px] font-extrabold text-white">
                  {entry.yearLabel}
                </span>
                {entry.imageUrl && (
                  <span aria-hidden="true" className="relative block h-[128px] w-[176px] shrink-0 overflow-hidden rounded-[16px]">
                    <Image src={entry.imageUrl} alt="" fill sizes="176px" className="object-cover" />
                  </span>
                )}
                <span className="flex min-w-0 flex-1 flex-col gap-2">
                  <span className="line-clamp-1 font-display text-[30px] leading-tight text-navy-ink">{entry.title}</span>
                  <span className="line-clamp-2 font-sans text-[24px] leading-snug text-[#143356]">{entry.summary}</span>
                  {entry.fallbackNotice && (
                    <span className="font-sans text-sm italic text-ink-muted">{entry.fallbackNotice}</span>
                  )}
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    );
  }

  return (
    <ul className="mt-8 grid auto-rows-min grid-cols-2 gap-6">
      {entries.map((entry) => (
        <li key={entry.id} className="flex">
          <Link
            {...linkProps(entry)}
            className="flex h-[422px] w-full flex-col overflow-hidden rounded-[26px] border-[1.5px] border-sand-line bg-white shadow-[0_8px_22px_rgba(10,46,84,0.1)] transition-transform hover:-translate-y-1 focus-visible:-translate-y-1"
          >
            <span
              aria-hidden="true"
              className="relative block h-[300px] shrink-0 bg-[linear-gradient(160deg,#e8dfcb_0%,#cfc2a5_100%)]"
            >
              {entry.imageUrl && <Image src={entry.imageUrl} alt="" fill sizes="480px" className="object-cover" />}
            </span>
            <span className="flex flex-1 flex-col justify-center gap-2 px-6 py-5">
              <span className="line-clamp-2 font-display text-[34px] leading-tight text-navy-ink">{entry.title}</span>
              <span className="font-sans text-[22px] font-medium text-[#52647a]">
                {entry.yearLabel} · {entry.badge}
              </span>
              {entry.fallbackNotice && (
                <span className="font-sans text-sm italic text-ink-muted">{entry.fallbackNotice}</span>
              )}
            </span>
          </Link>
        </li>
      ))}
    </ul>
  );
}
