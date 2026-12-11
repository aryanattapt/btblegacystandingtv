import { IdleScreen } from "../_components/IdleScreen";
import { ScreenTransition } from "../_components/ScreenTransition";
import { getDictionary } from "@/lib/i18n/dictionary";
import { DEFAULT_LOCALE } from "@/lib/i18n/locale";
import { resolveIdleMode, type IdleSlide } from "@/lib/kiosk/idle";
import { galleryHomeUrl, isGalleryEnabled, loadIdleSlides } from "@/lib/kiosk/playlist";
import { PERMISSION_TIMEOUT_MS, withTimeout } from "@/lib/kiosk/permission";

export const dynamic = "force-dynamic";

export default async function KioskIdlePage() {
  const dictionary = getDictionary(DEFAULT_LOCALE);

  // AC-01.3: bila pengecekan playlist gagal atau melewati 5 detik, tampilkan layar merek.
  let slides: readonly IdleSlide[] = [];
  let serviceReachable = true;
  try {
    slides = await withTimeout(loadIdleSlides(), PERMISSION_TIMEOUT_MS);
  } catch {
    serviceReachable = false;
  }

  const mode = resolveIdleMode({ slides, serviceReachable });
  const galleryUrl = isGalleryEnabled() ? galleryHomeUrl() : null;
  const schoolName = process.env.SCHOOL_NAME ?? "Bina Tunas Bangsa School";

  return (
    <ScreenTransition>
      <IdleScreen
        mode={mode}
        slides={slides}
        dictionary={dictionary}
        schoolName={schoolName}
        galleryUrl={galleryUrl}
      />
    </ScreenTransition>
  );
}
