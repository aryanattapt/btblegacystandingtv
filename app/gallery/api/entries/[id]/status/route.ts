import { findGalleryEntry } from "@/lib/gallery/visibility";

export const dynamic = "force-dynamic";

/**
 * Pengecekan izin kanal `gallery` untuk tab Galeri HP yang dipulihkan (AC-05.4).
 * Selalu tanpa cache agar pencabutan izin galeri segera terdeteksi.
 */
export async function GET(_request: Request, context: { params: Promise<{ id: string }> }) {
  const { id } = await context.params;
  const entry = await findGalleryEntry(id);

  return Response.json(
    { available: entry !== null },
    { headers: { "Cache-Control": "no-store" } },
  );
}
