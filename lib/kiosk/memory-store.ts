import type { KeyValueStore } from "./scroll-memory";

/**
 * Penyimpanan di memori JavaScript, tanpa sessionStorage atau localStorage.
 * Di kanal TV, reset idle memuat ulang halaman sehingga seluruh isinya ikut hilang
 * (AC-02.3). Aturan AGENTS melarang browser storage di kanal TV.
 */
export function createMemoryStore(): KeyValueStore {
  const data = new Map<string, string>();
  return {
    getItem: (key) => data.get(key) ?? null,
    setItem: (key, value) => {
      data.set(key, value);
    },
    removeItem: (key) => {
      data.delete(key);
    },
  };
}
