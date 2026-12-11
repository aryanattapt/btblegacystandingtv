import { findKioskEntry } from "@/lib/kiosk/visibility";

export const dynamic = "force-dynamic";

/**
 * Pengecekan izin berkala dari layar detail TV (AC-02.5). Balasan selalu tanpa cache
 * agar entri yang dicabut tidak tampil lagi pada pemeriksaan berikutnya.
 */
export async function GET(_request: Request, context: { params: Promise<{ id: string }> }) {
  const { id } = await context.params;
  const entry = await findKioskEntry(id);

  return Response.json(
    { available: entry !== null },
    { headers: { "Cache-Control": "no-store" } },
  );
}
