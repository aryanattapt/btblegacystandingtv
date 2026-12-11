import { describe, expect, it } from "vitest";
import { detailTemplateFor } from "@/lib/catalog/detail-template";
import { MAIN_MENUS } from "@/lib/catalog/menus";
import { SAMPLE_ENTRIES } from "@/lib/content/entries";

describe("template detail", () => {
  it("memetakan tiga menu ke template sesuai flow TV-43 sampai TV-45", () => {
    expect(detailTemplateFor("alumni-stories")).toBe("profile");
    expect(detailTemplateFor("hall-of-fame")).toBe("achievement");
    expect(detailTemplateFor("people-of-btb")).toBe("figure");
  });

  it("menu lain tetap memakai layar album atau artikel", () => {
    for (const menu of MAIN_MENUS) {
      if (["alumni-stories", "hall-of-fame", "people-of-btb"].includes(menu.slug)) continue;
      expect(detailTemplateFor(menu.slug)).toBeNull();
    }
  });

  it("setiap menu bertemplate memiliki lima koleksi, seperti di flow", () => {
    for (const slug of ["alumni-stories", "hall-of-fame", "people-of-btb"]) {
      const menu = MAIN_MENUS.find((item) => item.slug === slug);
      expect(menu?.collections).toHaveLength(5);
    }
  });

  it("entri contoh di menu bertemplate membawa metadata detail dua bahasa", () => {
    const templated = SAMPLE_ENTRIES.filter((entry) => detailTemplateFor(entry.menuSlug) !== null);
    expect(templated.length).toBeGreaterThan(0);

    for (const entry of templated) {
      expect(entry.details?.meta.en).toBeTruthy();
      expect(entry.details?.meta.id).toBeTruthy();
    }
  });
});
