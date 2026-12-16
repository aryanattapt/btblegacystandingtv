/** Format waktu UTC yang deterministik untuk tabel CMS (tanpa bergantung zona waktu peramban). */
export function formatUtc(iso: string): string {
  if (!iso) return "—";
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return iso;
  return `${date.toISOString().replace("T", " ").slice(0, 16)} UTC`;
}
