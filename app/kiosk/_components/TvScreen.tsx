import type { ReactNode } from "react";
import type { Dictionary } from "@/lib/i18n/dictionary";
import type { Locale } from "@/lib/i18n/locale";
import { CampusSketch, Sparkle } from "./KioskDecor";
import { ScreenTransition } from "./ScreenTransition";
import { KioskHeader, type KioskSurface } from "./KioskHeader";
import { KioskNavBar } from "./KioskNavBar";
import { isGalleryEnabled } from "@/lib/kiosk/playlist";
import { shouldShowPhoneAccess } from "@/lib/kiosk/qr";

interface TvScreenProps {
  readonly locale: Locale;
  readonly dictionary: Dictionary;
  readonly schoolName: string;
  readonly currentPath: string;
  /** Parameter query halaman aktif selain `lang` (mis. `year`, `decade`, `from`) agar dipertahankan saat ganti bahasa. */
  readonly currentQuery?: Readonly<Record<string, string | undefined>>;
  readonly backHref?: string;
  /** editorial (krem, default) atau night (navy gradien, untuk Home). */
  readonly surface?: KioskSurface;
  /** Tinggi minimum area header + judul (default 640 px pada TV 1920 px agar kontrol mulai di 2/3 bawah; set null pada detail berfoto besar). */
  readonly topMinHeight?: number | null;
  /** Tampilkan ornamen bintang kecil di dekat judul pada layar editorial. */
  readonly showSparkle?: boolean;
  /**
   * Izinkan tombol "On your phone" di layar ini. Default true: tombol tetap hanya dirender
   * di rute detail konten/album saat Galeri HP aktif (Spec v1.2 BR-07). Layar status non-detail
   * yang memakai rute detail (mis. TV-12 entri dicabut) mengisi false.
   */
  readonly allowPhoneAccess?: boolean;
  /** Lapisan di belakang header dan judul, misalnya foto hero. Harus memakai posisi absolut. */
  readonly backdrop?: ReactNode;
  /** Identitas dan judul halaman. Hanya boleh berada di sepertiga atas layar. */
  readonly title: ReactNode;
  /** Kontrol sentuh. Selalu dimulai di garis 2/3 bawah dan bisa digulir di dalam area ini. */
  readonly children: ReactNode;
}

/** Tinggi sepertiga atas pada artboard 1920 px (AC-02.1: kontrol mulai di y ≥ 640). */
const TOP_THIRD_PX = 640;

/** Latar Penpot: krem editorial (TV-03) dan navy gradien (TV-02). */
const SURFACE_BACKGROUND: Record<KioskSurface, string> = {
  editorial: "bg-[linear-gradient(180deg,#fbf7ee_0%,#f6efe1_100%)]",
  night:
    "bg-[linear-gradient(180deg,var(--color-night-top)_0%,var(--color-night-mid)_55%,var(--color-night-bottom)_100%)]",
};

/** Judul mulai di bawah header (Penpot: chip judul di y 216 pada editorial, y 176 pada Home). */
const TITLE_OFFSET: Record<KioskSurface, string> = {
  editorial: "pt-14",
  night: "pt-4",
};

/**
 * Kerangka layar Standing TV. Header dan judul dikunci di atas, lalu
 * daftar kontrol dan konten dapat digulir di dalam area utama. Bilah navigasi tetap di dasar layar.
 */
export function TvScreen({
  locale,
  dictionary,
  schoolName,
  currentPath,
  currentQuery,
  backHref,
  surface = "editorial",
  topMinHeight = TOP_THIRD_PX,
  showSparkle = true,
  allowPhoneAccess = true,
  backdrop,
  title,
  children,
}: TvScreenProps) {
  // Pada Standing TV 1080×1920, 33.333vh = tepat 640px (AC-02.1).
  // Pada pratinjau layar pendek (desktop landscape), min() mencegah header menelan seluruh viewport.
  const topStyle = topMinHeight ? { minHeight: `min(${topMinHeight}px, 33.333vh)` } : undefined;
  // Tombol "On your phone" hanya di detail konten/album saat Galeri HP aktif (Spec v1.2 BR-07, DESIGN.md v1.3 §4a).
  const showOnPhone = allowPhoneAccess && shouldShowPhoneAccess(currentPath, isGalleryEnabled());

  return (
    <ScreenTransition>
    <div className={`relative flex h-screen flex-col ${SURFACE_BACKGROUND[surface]}`}>
      {surface === "editorial" && <CampusSketch />}
      <div className="relative flex shrink-0 flex-col" style={topStyle}>
        {backdrop}
        <KioskHeader locale={locale} schoolName={schoolName} surface={surface} />
        <div className={`relative z-[1] flex flex-1 flex-col px-12 pb-6 ${TITLE_OFFSET[surface]}`}>{title}</div>
        {surface === "editorial" && showSparkle && (
          <Sparkle className="absolute left-[595px] top-[224px] z-[1]" />
        )}
      </div>

      <main
        data-kiosk-scroll="true"
        className="relative z-[1] flex min-h-0 flex-1 flex-col overflow-y-auto px-12 pb-6"
      >
        {children}
      </main>

      <KioskNavBar
        locale={locale}
        dictionary={dictionary}
        currentPath={currentPath}
        currentQuery={currentQuery}
        backHref={backHref}
        showOnPhone={showOnPhone}
      />
    </div>
    </ScreenTransition>
  );
}
