import { getContentRepository } from "@/lib/content/repository";
import type { Entry } from "@/lib/content/types";

/**
 * Satu-satunya fungsi visibilitas entri untuk kanal TV. Halaman detail dan endpoint
 * pengecekan izin wajib memakai fungsi ini agar keduanya selalu sepakat (AGENTS).
 * Entri yang dicabut atau diarsipkan tidak dikembalikan.
 */
export async function findKioskEntry(id: string): Promise<Entry | null> {
  return getContentRepository().getEntry(id);
}
