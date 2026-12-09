import { MAIN_MENUS } from "./menus";
import type { MainMenu } from "./types";

/**
 * Satu-satunya pintu baca katalog untuk lapisan UI.
 * Implementasi Postgres ditambahkan saat DATABASE_URL tersedia;
 * sampai itu, katalog dilayani dari data terkunci Gate G1.
 */
export interface CatalogRepository {
  listMenus(): Promise<readonly MainMenu[]>;
  getMenu(slug: string): Promise<MainMenu | null>;
}

const byOrder = (a: MainMenu, b: MainMenu): number => a.order - b.order;

export function createStaticCatalogRepository(
  menus: readonly MainMenu[] = MAIN_MENUS,
): CatalogRepository {
  const ordered = [...menus].sort(byOrder);

  return {
    async listMenus() {
      return ordered;
    },
    async getMenu(slug) {
      return ordered.find((menu) => menu.slug === slug) ?? null;
    },
  };
}

/** Pilihan sumber data katalog, dikendalikan env CATALOG_SOURCE. */
export function getCatalogRepository(): CatalogRepository {
  const source = process.env.CATALOG_SOURCE ?? "static";

  if (source === "postgres") {
    throw new Error(
      "CATALOG_SOURCE=postgres belum siap: lapisan Postgres menunggu adapter data dari Tech Lead. Gunakan CATALOG_SOURCE=static.",
    );
  }

  return createStaticCatalogRepository();
}
