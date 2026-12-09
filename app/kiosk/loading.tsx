import { getDictionary } from "@/lib/i18n/dictionary";
import { DEFAULT_LOCALE } from "@/lib/i18n/locale";

export default function KioskLoading() {
  const dictionary = getDictionary(DEFAULT_LOCALE);

  return (
    <main
      aria-busy="true"
      aria-live="polite"
      className="flex min-h-screen flex-col items-center justify-center gap-6 bg-canvas"
    >
      <div className="h-16 w-16 animate-pulse rounded-full bg-navy" aria-hidden="true" />
      <p className="font-display text-3xl text-navy">{dictionary.loading}</p>
    </main>
  );
}
