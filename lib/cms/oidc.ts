/**
 * Autentikasi staf CMS.
 * Penyedia OIDC resmi belum ditentukan (D-02), jadi untuk pengembangan lokal
 * tersedia login mock. Login mock SELALU mati di produksi, apa pun nilai env.
 */
export function isMockOidcEnabled(): boolean {
  if (process.env.NODE_ENV === "production") return false;
  return process.env.ADMIN_MOCK_OIDC !== "false";
}
