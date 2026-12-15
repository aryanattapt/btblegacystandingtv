import Link from "next/link";

/** CMS-08 · Error OIDC 403 (akun tidak terdaftar / nonaktif). */
export default function AdminForbiddenPage() {
  return (
    <div className="flex min-h-screen items-center justify-center px-6 py-12">
      <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-8 text-center shadow-sm">
        <p className="text-xs font-semibold uppercase tracking-wide text-red-600">Error 403</p>
        <h1 className="mt-2 text-2xl font-semibold text-slate-900">Akses ditolak</h1>
        <p className="mt-2 text-sm text-slate-600">
          Akun Anda tidak terdaftar sebagai staf BTB Legacy atau sudah dinonaktifkan. Hubungi tim IT
          sekolah untuk pendaftaran atau pengaktifan akun.
        </p>
        <Link
          href="/admin/login"
          className="mt-6 inline-flex items-center justify-center rounded-lg bg-[#00305E] px-4 py-2 text-sm font-semibold text-white hover:bg-[#0A4373]"
        >
          Kembali ke halaman masuk
        </Link>
      </div>
    </div>
  );
}
