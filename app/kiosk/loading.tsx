import { TvScreen } from "./_components/TvScreen";
import { getDictionary } from "@/lib/i18n/dictionary";
import { DEFAULT_LOCALE } from "@/lib/i18n/locale";

/** Layar memuat (Penpot TV-15): judul, keterangan, dan empat baris kerangka. */
export default function KioskLoading() {
  const dictionary = getDictionary(DEFAULT_LOCALE);
  const schoolName = process.env.SCHOOL_NAME ?? "Bina Tunas Bangsa School";

  return (
    <TvScreen
      locale={DEFAULT_LOCALE}
      dictionary={dictionary}
      schoolName={schoolName}
      currentPath="/kiosk"
      topMinHeight={null}
      showSparkle={false}
      title={
        <>
          <h1 className="font-display text-[48px] leading-[1.2] text-navy-ink">{dictionary.loading}</h1>
          <p className="mt-4 font-sans text-[26px] leading-snug text-ink-muted">{dictionary.loadingBody}</p>
        </>
      }
    >
      <div aria-busy="true" aria-live="polite" className="mt-6 flex flex-col gap-6">
        {[620, 560, 500, 440].map((titleWidth) => (
          <div
            key={titleWidth}
            aria-hidden="true"
            className="flex h-[168px] flex-col justify-center gap-4 rounded-[22px] border border-white/[0.16] bg-[#eae1ce] px-8"
          >
            <span className="h-[26px] w-40 animate-pulse rounded-[22px] bg-[#dfd4be]" />
            <span className="h-8 animate-pulse rounded-[22px] bg-[#dfd4be]" style={{ width: titleWidth }} />
            <span className="h-5 w-[440px] max-w-full animate-pulse rounded-[22px] bg-[#dfd4be]" />
          </div>
        ))}
      </div>
    </TvScreen>
  );
}
