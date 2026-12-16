/** Flag fitur CMS. Default mati untuk fitur P1 (Spec G1 §3 & BR-03). */

/** Pencarian Alumni berdasarkan Nama (P1). */
export function isNameSearchEnabled(): boolean {
  return process.env.ALUMNI_NAME_SEARCH_ENABLED === "true";
}
