import { redirect } from "next/navigation";
import { loginAction } from "../actions";
import { getCurrentStaff } from "@/lib/cms/auth";
import { roleLabel } from "@/lib/cms/labels";
import { isMockOidcEnabled } from "@/lib/cms/oidc";
import { getCmsStore } from "@/lib/cms/store";

export const dynamic = "force-dynamic";

interface LoginPageProps {
  readonly searchParams: Promise<{ oidc?: string }>;
}

/** CMS-01 · Login OIDC akun sekolah (memakai mock lokal sampai D-02 ditentukan). */
export default async function AdminLoginPage({ searchParams }: LoginPageProps) {
  const current = await getCurrentStaff();
  if (current) redirect("/admin");

  const { oidc } = await searchParams;
  const mockEnabled = isMockOidcEnabled();
  const state = await getCmsStore().read();
  const activeStaff = state.staff.filter((staff) => staff.active);
  const inactiveStaff = state.staff.filter((staff) => !staff.active);

  return (
    <div className="flex min-h-screen items-center justify-center px-6 py-12">
      <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-8 shadow-sm">
        <p className="font-display text-3xl text-[#00305E]">BTB Legacy</p>
        <h1 className="mt-1 text-lg font-semibold text-slate-900">Masuk ke CMS Staf</h1>
        <p className="mt-2 text-sm text-slate-600">
          Login tunggal akun resmi sekolah (OIDC) dari jaringan sekolah atau VPN. Hanya staf terdaftar
          yang dapat masuk.
        </p>

        {oidc === "unavailable" ? (
          <p
            role="alert"
            className="mt-4 rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900"
          >
            Penyedia OIDC belum dikonfigurasi. Untuk pengembangan lokal, aktifkan{" "}
            <code className="rounded bg-white px-1">ADMIN_MOCK_OIDC=true</code>.
          </p>
        ) : null}

        {mockEnabled ? (
          <div className="mt-6 space-y-4">
            <p className="rounded-lg border border-slate-200 bg-slate-50 px-4 py-3 text-xs text-slate-600">
              Mode pengembangan: login tiruan aktif karena penyedia OIDC resmi belum ditentukan (D-02).
              Tidak ada kata sandi yang disimpan.
            </p>

            <form action={loginAction} className="space-y-2">
              <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                Pilih akun staf
              </p>
              {activeStaff.map((staff) => (
                <button
                  key={staff.id}
                  type="submit"
                  name="staffId"
                  value={staff.id}
                  className="flex w-full items-center justify-between rounded-lg border border-slate-300 bg-white px-4 py-3 text-left text-sm transition-colors hover:border-[#00305E] hover:bg-slate-50"
                >
                  <span>
                    <span className="block font-semibold text-slate-900">{staff.displayName}</span>
                    <span className="block text-xs text-slate-500">{staff.email}</span>
                  </span>
                  <span className="rounded-full bg-[#00305E]/10 px-2 py-0.5 text-xs font-semibold uppercase tracking-wide text-[#00305E]">
                    {roleLabel(staff.role)}
                  </span>
                </button>
              ))}
            </form>

            {inactiveStaff.length > 0 ? (
              <form action={loginAction} className="border-t border-dashed border-slate-200 pt-3">
                <input type="hidden" name="staffId" value={inactiveStaff[0]?.id ?? ""} />
                <button
                  type="submit"
                  className="text-xs font-medium text-slate-500 underline decoration-dotted hover:text-slate-700"
                >
                  Coba akun nonaktif (harus ditolak 403)
                </button>
              </form>
            ) : null}
          </div>
        ) : (
          <div className="mt-6 rounded-lg border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-600">
            Penyedia OIDC resmi belum dikonfigurasi (D-02). Halaman login menunggu konfigurasi
            <code className="mx-1 rounded bg-white px-1">ADMIN_OIDC_*</code>.
          </div>
        )}
      </div>
    </div>
  );
}
