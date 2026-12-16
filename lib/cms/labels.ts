import { MAIN_MENUS } from "@/lib/catalog/menus";
import type { StaffRole, Channel } from "./types";

export function roleLabel(role: StaffRole): string {
  return role === "publisher" ? "Publisher" : "Editor";
}

/** Nama koleksi untuk tabel CMS dalam bahasa Indonesia, mis. "Sejarah Kami · Tonggak Sejarah". */
export function describeCollection(menuSlug: string, collectionSlug: string): string {
  const menu = MAIN_MENUS.find((item) => item.slug === menuSlug);
  const collection = menu?.collections.find((item) => item.slug === collectionSlug);
  if (!menu || !collection) return `${menuSlug} / ${collectionSlug}`;
  return `${menu.title.id} · ${collection.title.id}`;
}

export function channelLabel(channel: Channel): string {
  if (channel === "kiosk") return "Standing TV";
  if (channel === "gallery") return "Galeri HP";
  return "Pencarian Nama (P1)";
}
