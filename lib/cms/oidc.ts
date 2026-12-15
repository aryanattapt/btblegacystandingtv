/**
 * Autentikasi staf CMS.
 * Penyedia OIDC resmi belum ditentukan (D-02), jadi untuk pengembangan lokal
 * tersedia login mock yang hanya aktif bila diizinkan eksplisit.
 */
export function isMockOidcEnabled(): boolean {
  const flag = process.env.ADMIN_MOCK_OIDC;
  if (flag === "true") return true;
  if (flag === "false") return false;
  return process.env.NODE_ENV !== "production";
}
