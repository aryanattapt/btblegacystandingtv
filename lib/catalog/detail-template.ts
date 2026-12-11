/**
 * Template layar detail Standing TV (Penpot TV-43 sampai TV-45).
 * Template dipilih dari menu induk: satu template untuk banyak koleksi (docs/design/flows/btb-legacy-p0.md, bagian Template detail).
 */
export type DetailTemplate = "profile" | "achievement" | "figure";

/** Alumni Stories → Profil Alumni (TV-43), Hall of Fame → Prestasi (TV-44), People Who Shaped BTB → Tokoh (TV-45). */
const DETAIL_TEMPLATE_BY_MENU: Readonly<Record<string, DetailTemplate>> = {
  "alumni-stories": "profile",
  "hall-of-fame": "achievement",
  "people-of-btb": "figure",
};

/** Mengembalikan template detail untuk menu tersebut, atau null bila detail memakai layar album/artikel biasa. */
export function detailTemplateFor(menuSlug: string): DetailTemplate | null {
  return DETAIL_TEMPLATE_BY_MENU[menuSlug] ?? null;
}
