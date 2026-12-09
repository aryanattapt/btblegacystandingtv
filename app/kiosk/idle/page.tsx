import { IdleScreen } from "../_components/IdleScreen";
import { getDictionary } from "@/lib/i18n/dictionary";
import { DEFAULT_LOCALE } from "@/lib/i18n/locale";
import { resolveIdleMode } from "@/lib/kiosk/idle";
import { galleryHomeUrl, isGalleryEnabled, loadIdleSlides } from "@/lib/kiosk/playlist";

export const dynamic = "force-dynamic";

export default async function KioskIdlePage() {
  const dictionary = getDictionary(DEFAULT_LOCALE);
  const slides = await loadIdleSlides();
  const mode = resolveIdleMode({ slides, serviceReachable: true });
  const galleryUrl = isGalleryEnabled() ? galleryHomeUrl() : null;
  const schoolName = process.env.SCHOOL_NAME ?? "Bina Tunas Bangsa School";

  return (
    <IdleScreen
      mode={mode}
      slides={slides}
      dictionary={dictionary}
      schoolName={schoolName}
      galleryUrl={galleryUrl}
    />
  );
}
