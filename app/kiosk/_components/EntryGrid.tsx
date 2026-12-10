"use client";

import Link from "next/link";
import { useEffect } from "react";
import { createMemoryStore } from "@/lib/kiosk/memory-store";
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
}

interface EntryGridProps {
  readonly entries: readonly EntryCard[];
  /** Kunci posisi daftar; sama untuk daftar dan tujuan Back (AC-03.3). */
  readonly scrollKey: string;
}

/**
 * Daftar kartu koleksi. Posisi scroll disimpan saat kartu dibuka dan dipulihkan
 * ketika pengunjung kembali dengan Back, sehingga tidak perlu mencari ulang kartu.
 */
export function EntryGrid({ entries, scrollKey }: EntryGridProps) {
  useEffect(() => {
    const scrollY = takeScrollPosition(scrollStore, scrollKey);
    if (scrollY !== null) {
      window.scrollTo(0, scrollY);
    }
  }, [scrollKey]);

  return (
    <ul className="mt-6 grid flex-1 auto-rows-min grid-cols-2 gap-4">
      {entries.map((entry) => (
        <li key={entry.id} className="flex">
          <Link
            href={entry.href}
            data-kiosk-control="true"
            onClick={() => saveScrollPosition(scrollStore, scrollKey, window.scrollY)}
            className="flex w-full flex-col gap-2 rounded-[26px] border border-line bg-card p-6 transition-transform hover:-translate-y-1 focus-visible:-translate-y-1"
          >
            <div className="flex items-center justify-between gap-3">
              <span className="font-display text-2xl text-gold-ink">{entry.yearLabel}</span>
              <span className="rounded-full border border-line px-3 py-1 font-sans text-xs font-bold uppercase tracking-[0.1em] text-ink-muted">
                {entry.badge}
              </span>
            </div>
            <p className="font-display text-2xl leading-tight text-navy">{entry.title}</p>
            <p className="font-sans text-base leading-snug text-ink-muted">{entry.summary}</p>
            {entry.fallbackNotice && (
              <p className="font-sans text-sm italic text-ink-muted">{entry.fallbackNotice}</p>
            )}
          </Link>
        </li>
      ))}
    </ul>
  );
}
