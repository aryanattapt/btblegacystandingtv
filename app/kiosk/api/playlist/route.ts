import { loadIdleSlides } from "@/lib/kiosk/playlist";
import { PERMISSION_TIMEOUT_MS, withTimeout } from "@/lib/kiosk/permission";

export const dynamic = "force-dynamic";

/**
 * Pengecekan berkala playlist mode idle Standing TV (AC-01.3 & AC-09.2).
 * Selalu tanpa cache agar konten yang dicabut keluar dari slideshow dalam <= 60 detik.
 */
export async function GET() {
  try {
    const slides = await withTimeout(loadIdleSlides(), PERMISSION_TIMEOUT_MS);
    return Response.json(
      { slides },
      { headers: { "Cache-Control": "no-store" } },
    );
  } catch {
    return Response.json(
      { slides: [] },
      { status: 503, headers: { "Cache-Control": "no-store" } },
    );
  }
}
