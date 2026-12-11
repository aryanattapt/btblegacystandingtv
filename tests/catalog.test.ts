import { describe, expect, it } from "vitest";
import { MAIN_MENUS } from "@/lib/catalog/menus";
import { createStaticCatalogRepository } from "@/lib/catalog/repository";

const EXPECTED_MENU_SLUGS = [
  "our-history",
  "alumni-gallery",
  "memories",
  "alumni-stories",
  "hall-of-fame",
  "people-of-btb",
];

describe("katalog P0 (Spec G1 §3.1)", () => {
  it("memuat 6 menu utama dengan urutan 1 sampai 6", () => {
    expect(MAIN_MENUS).toHaveLength(6);
    expect([...MAIN_MENUS].map((menu) => menu.order)).toEqual([1, 2, 3, 4, 5, 6]);
  });

  it("memakai slug menu yang terkunci", () => {
    expect([...MAIN_MENUS].map((menu) => menu.slug)).toEqual(EXPECTED_MENU_SLUGS);
  });

  it("punya 29 koleksi editorial: 28 P0 dan Then & Now sebagai P1", () => {
    const collections = MAIN_MENUS.flatMap((menu) => menu.collections);
    expect(collections).toHaveLength(29);
    expect(collections.filter((collection) => collection.p1 === true)).toHaveLength(1);
    expect(collections.find((collection) => collection.p1)?.slug).toBe("then-and-now");
  });

  it("mengisi judul, deskripsi koleksi, dan tagline pada kedua bahasa tanpa string kosong", () => {
    for (const menu of MAIN_MENUS) {
      expect(menu.title.en.trim()).not.toBe("");
      expect(menu.title.id.trim()).not.toBe("");
      expect(menu.tagline.en.trim()).not.toBe("");
      expect(menu.tagline.id.trim()).not.toBe("");
      for (const collection of menu.collections) {
        expect(collection.title.en.trim()).not.toBe("");
        expect(collection.title.id.trim()).not.toBe("");
        expect(collection.description.en.trim()).not.toBe("");
        expect(collection.description.id.trim()).not.toBe("");
      }
      for (const shortcut of menu.shortcuts ?? []) {
        expect(shortcut.title.en.trim()).not.toBe("");
        expect(shortcut.title.id.trim()).not.toBe("");
        expect(shortcut.description.en.trim()).not.toBe("");
        expect(shortcut.description.id.trim()).not.toBe("");
      }
    }
  });

  it("menyediakan label pendek untuk kartu Home dan pintasan angkatan pada Alumni Gallery", () => {
    const memories = MAIN_MENUS.find((menu) => menu.slug === "memories");
    const people = MAIN_MENUS.find((menu) => menu.slug === "people-of-btb");
    const alumniGallery = MAIN_MENUS.find((menu) => menu.slug === "alumni-gallery");

    expect(memories?.shortTitle).toEqual({ en: "Memories", id: "Kenangan" });
    expect(people?.shortTitle).toEqual({ en: "People of BTB", id: "Tokoh BTB" });
    expect(alumniGallery?.shortcuts?.map((shortcut) => shortcut.slug)).toEqual([
      "alumni-by-year",
      "find-your-year",
    ]);
  });

  it("tidak punya slug koleksi ganda di seluruh katalog", () => {
    const slugs = MAIN_MENUS.flatMap((menu) => menu.collections.map((collection) => collection.slug));
    expect(new Set(slugs).size).toBe(slugs.length);
  });
});

describe("repository katalog", () => {
  const repository = createStaticCatalogRepository();

  it("mengembalikan menu terurut walau data masukan diacak", async () => {
    const shuffled = createStaticCatalogRepository([...MAIN_MENUS].reverse());
    const menus = await shuffled.listMenus();
    expect(menus.map((menu) => menu.order)).toEqual([1, 2, 3, 4, 5, 6]);
  });

  it("mengambil satu menu berdasarkan slug", async () => {
    const menu = await repository.getMenu("hall-of-fame");
    expect(menu?.title.en).toBe("Hall of Fame");
    expect(menu?.collections).toHaveLength(5);
  });

  it("mengembalikan null untuk slug yang tidak dikenal", async () => {
    await expect(repository.getMenu("tidak-ada")).resolves.toBeNull();
  });
});
