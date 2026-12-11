/**
 * Pengecekan izin berkala di Standing TV (AGENTS: 30 detik, timeout 5 detik).
 * Modul ini tidak mengimpor data konten, sehingga aman dipakai di server maupun Client Component.
 */

/** Jeda antarpemeriksaan izin saat layar detail atau idle sedang terbuka. */
export const PERMISSION_RECHECK_MS = 30_000;

/** Batas waktu satu pemeriksaan. Lewat dari ini dianggap tidak terjangkau. */
export const PERMISSION_TIMEOUT_MS = 5_000;

/**
 * - `available`: server menyatakan entri masih berizin tayang.
 * - `unavailable`: server menyatakan entri dicabut atau diarsipkan (AC-02.5).
 * - `unknown`: gagal jaringan, timeout, atau balasan tak dikenal. Bukan pencabutan.
 */
export type PermissionVerdict = "available" | "unavailable" | "unknown";

/**
 * Menafsirkan balasan `GET /kiosk/api/entries/[id]/status`. Hanya `{ available: false }`
 * yang berarti dicabut. Galat sementara tidak boleh mengosongkan layar pengunjung.
 */
export function resolvePermissionVerdict(ok: boolean, body: unknown): PermissionVerdict {
  if (!ok || typeof body !== "object" || body === null || !("available" in body)) {
    return "unknown";
  }

  const { available } = body as { available: unknown };
  if (available === true) return "available";
  if (available === false) return "unavailable";
  return "unknown";
}

/**
 * Membatasi waktu satu pekerjaan asinkron. Bila melewati `ms`, promise ditolak
 * sehingga pemanggil dapat memakai jalur cadangan (AC-01.3).
 */
export async function withTimeout<T>(task: Promise<T>, ms: number): Promise<T> {
  let timer: ReturnType<typeof setTimeout> | undefined;
  const limit = new Promise<never>((_, reject) => {
    timer = setTimeout(() => reject(new Error(`Melewati batas ${ms} ms`)), ms);
  });

  try {
    return await Promise.race([task, limit]);
  } finally {
    clearTimeout(timer);
  }
}
