/** Bagian Storage yang dipakai; memudahkan pengujian tanpa browser. */
export interface KeyValueStore {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
  removeItem(key: string): void;
}

const KEY_PREFIX = "btb-legacy:scroll:";

/**
 * Kunci posisi daftar koleksi. Memakai path dan tahun yang dipilih, sehingga
 * Back dari detail kembali ke daftar dengan filter yang sama (AC-03.3).
 */
export function scrollMemoryKey(collectionPath: string, year: number | null): string {
  return `${KEY_PREFIX}${collectionPath}?year=${year ?? "all"}`;
}

/** Menyimpan posisi scroll saat kartu dibuka. Gagal senyap bila storage ditolak browser. */
export function saveScrollPosition(store: KeyValueStore, key: string, scrollY: number): void {
  try {
    store.setItem(key, String(Math.max(0, Math.round(scrollY))));
  } catch {
    // Storage penuh atau diblokir: halaman tetap berjalan tanpa pemulihan posisi.
  }
}

/**
 * Membaca lalu menghapus posisi tersimpan, supaya kunjungan baru ke daftar
 * (lewat menu) tidak ikut melompat ke posisi lama.
 */
export function takeScrollPosition(store: KeyValueStore, key: string): number | null {
  try {
    const raw = store.getItem(key);
    store.removeItem(key);
    if (raw === null) return null;
    const value = Number(raw);
    return Number.isFinite(value) && value >= 0 ? value : null;
  } catch {
    return null;
  }
}
