import { BtbMark } from "./BtbMark";
import type { Locale } from "@/lib/i18n/locale";

interface KioskHeaderProps {
  readonly locale: Locale;
  readonly eyebrow: string;
  readonly schoolName: string;
}

/** Header navy: identitas sekolah di kiri, status bahasa di kanan (bukan tombol). */
export function KioskHeader({ locale, eyebrow, schoolName }: KioskHeaderProps) {
  return (
    <header className="flex items-center justify-between gap-6 bg-navy px-10 py-6 text-[color:#F7F3EA]">
      <div className="flex items-center gap-5">
        <BtbMark className="h-16 w-auto" />
        <div className="leading-tight">
          <p className="font-display text-3xl">{schoolName}</p>
          <p className="font-sans text-sm uppercase tracking-[0.18em] text-[color:#C9D8E8]">
            {eyebrow}
          </p>
        </div>
      </div>
      <p
        aria-label={`Language: ${locale.toUpperCase()}`}
        className="rounded-full border border-[color:#F2B04A] px-6 py-2 font-sans text-xl font-bold tracking-[0.2em] text-[color:#F2B04A]"
      >
        {locale.toUpperCase()}
      </p>
    </header>
  );
}
