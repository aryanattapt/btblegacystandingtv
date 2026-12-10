import type { ReactNode } from "react";
import type { Dictionary } from "@/lib/i18n/dictionary";
import type { Locale } from "@/lib/i18n/locale";
import { KioskHeader } from "./KioskHeader";
import { KioskNavBar } from "./KioskNavBar";

interface TvScreenProps {
  readonly locale: Locale;
  readonly dictionary: Dictionary;
  readonly eyebrow: string;
  readonly schoolName: string;
  readonly currentPath: string;
  readonly backHref?: string;
  /** Identitas dan judul halaman. Hanya boleh berada di sepertiga atas layar. */
  readonly title: ReactNode;
  /** Kontrol sentuh. Selalu dimulai di garis 2/3 bawah dan bisa digulir di dalam area ini. */
  readonly children: ReactNode;
}

/** Tinggi sepertiga atas pada artboard 1920 px (AC-02.1: kontrol mulai di y ≥ 640). */
const TOP_THIRD_PX = 640;

/**
 * Kerangka layar Standing TV. Header dan judul dikunci di sepertiga atas, lalu
 * daftar kontrol berada di dua pertiga bawah. Bilah navigasi tetap di dasar layar.
 */
export function TvScreen({
  locale,
  dictionary,
  eyebrow,
  schoolName,
  currentPath,
  backHref,
  title,
  children,
}: TvScreenProps) {
  return (
    <div className="flex h-screen flex-col bg-canvas">
      <div className="flex flex-col" style={{ minHeight: TOP_THIRD_PX }}>
        <KioskHeader locale={locale} eyebrow={eyebrow} schoolName={schoolName} />
        <div className="flex flex-1 flex-col justify-end px-10 pb-6">{title}</div>
      </div>

      <main className="flex min-h-0 flex-1 flex-col overflow-y-auto px-10 pb-6">{children}</main>

      <KioskNavBar
        locale={locale}
        dictionary={dictionary}
        currentPath={currentPath}
        backHref={backHref}
      />
    </div>
  );
}
