import { BtbLogo } from "./BtbLogo";
import { KioskClock } from "./KioskClock";
import { KioskWave } from "./KioskWave";
import type { Locale } from "@/lib/i18n/locale";

/**
 * - `editorial`: latar krem dengan ombak navy dan garis emas (TV-03 dan halaman turunannya).
 * - `night`: latar navy gradien tanpa ombak (Home TV-02).
 */
export type KioskSurface = "editorial" | "night";

interface KioskHeaderProps {
  readonly locale: Locale;
  readonly schoolName: string;
  readonly surface?: KioskSurface;
}

/**
 * TV Header (Penpot, 1080 x 160 px): logo resmi di kiri, jam dan tanggal di kanan.
 * Ombak hanya ikut pada layar editorial; header sendiri tidak punya latar.
 */
export function KioskHeader({ locale, schoolName, surface = "editorial" }: KioskHeaderProps) {
  return (
    <header
      className={`relative z-[1] flex h-40 shrink-0 items-center justify-between px-12 ${
        surface === "night" ? "border-b border-white/[0.12]" : ""
      }`}
    >
      {surface === "editorial" && <KioskWave />}
      <BtbLogo alt={schoolName} width={380} preload className="relative h-auto max-w-full" />
      <div className="relative">
        <KioskClock locale={locale} />
      </div>
    </header>
  );
}
