import Link from "next/link";
import { AdminShell, StatusBadge } from "./_components/AdminShell";
import { btnPrimary, cardClass } from "./_components/ui";
import { requireStaffPage } from "@/lib/cms/auth";
import { formatUtc } from "@/lib/cms/format";
import { describeCollection, roleLabel } from "@/lib/cms/labels";
import { getCmsStore } from "@/lib/cms/store";

export const dynamic = "force-dynamic";

/** CMS-02 · Daftar entri (tabel 1440 px; CMS-10 1024 px jadi kartu bertumpuk). */
export default async function AdminEntriesPage() {
  const staff = await requireStaffPage();
  const state = await getCmsStore().read();
  const entries = [...state.entries].sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));

  const count = (status: string) => entries.filter((entry) => entry.status === status).length;

  return (
    <AdminShell
      staffName={staff.displayName}
      roleLabel={roleLabel(staff.role)}
      active="entries"
    >
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold text-slate-900">Daftar Entri</h1>
          <p className="mt-1 text-sm text-slate-600">
            {entries.length} entri · {count("draft")} draf · {count("in_review")} menunggu review ·{" "}
            {count("published")} tayang · {count("archived")} arsip
          </p>
        </div>
        <Link href="/admin/entries/new" className={btnPrimary}>
          Buat draf baru
        </Link>
      </div>

      {entries.length === 0 ? (
        <div className={`${cardClass} mt-6 text-center`}>
          <h2 className="text-lg font-semibold text-slate-900">Belum ada entri</h2>
          <p className="mt-1 text-sm text-slate-600">
            Mulai dengan membuat draf baru. Draf ditulis dalam dua bahasa (EN &amp; ID).
          </p>
          <Link href="/admin/entries/new" className={`${btnPrimary} mt-4`}>
            Buat draf pertama
          </Link>
        </div>
      ) : (
        <>
          {/* Tabel (layar >= 1280 px) */}
          <div className={`${cardClass} mt-6 hidden overflow-x-auto p-0 xl:block`}>
            <table className="w-full min-w-[860px] text-left text-sm">
              <thead className="border-b border-slate-200 bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
                <tr>
                  <th className="px-4 py-3 font-semibold">Judul</th>
                  <th className="px-4 py-3 font-semibold">Koleksi</th>
                  <th className="px-4 py-3 font-semibold">Status</th>
                  <th className="px-4 py-3 font-semibold">Izin</th>
                  <th className="px-4 py-3 font-semibold">Versi</th>
                  <th className="px-4 py-3 font-semibold">Terakhir diubah</th>
                  <th className="px-4 py-3 font-semibold sr-only">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {entries.map((entry) => (
                  <tr key={entry.id} className="hover:bg-slate-50/60">
                    <td className="px-4 py-3">
                      <p className="font-semibold text-slate-900">{entry.title.en || "(tanpa judul)"}</p>
                      <p className="text-xs text-slate-500">{entry.title.id || "—"}</p>
                      <p className="text-xs text-slate-400">{entry.id}</p>
                    </td>
                    <td className="px-4 py-3 text-slate-700">
                      {describeCollection(entry.menuSlug, entry.collectionSlug)}
                    </td>
                    <td className="px-4 py-3">
                      <StatusBadge status={entry.status} />
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex flex-wrap gap-1">
                        {entry.permissions.kiosk ? (
                          <span className="rounded bg-emerald-50 px-1.5 py-0.5 text-xs font-semibold text-emerald-800">
                            TV
                          </span>
                        ) : null}
                        {entry.permissions.gallery ? (
                          <span className="rounded bg-sky-50 px-1.5 py-0.5 text-xs font-semibold text-sky-800">
                            HP
                          </span>
                        ) : null}
                        {Object.keys(entry.permissions).length === 0 ? (
                          <span className="text-xs text-slate-400">—</span>
                        ) : null}
                      </div>
                    </td>
                    <td className="px-4 py-3 text-xs text-slate-600">
                      rev {entry.revision} · konten v{entry.contentVersion}
                    </td>
                    <td className="px-4 py-3 text-xs text-slate-600">
                      {formatUtc(entry.updatedAt)}
                    </td>
                    <td className="px-4 py-3 text-right">
                      <Link
                        href={`/admin/entries/${entry.id}`}
                        className="font-semibold text-[#00305E] hover:underline"
                      >
                        Buka
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Mode kartu (CMS-10, layar 1024 px ke bawah) */}
          <ul className="mt-6 grid gap-3 xl:hidden">
            {entries.map((entry) => (
              <li key={entry.id}>
                <Link
                  href={`/admin/entries/${entry.id}`}
                  className={`${cardClass} block hover:border-[#00305E]/40`}
                >
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <p className="font-semibold text-slate-900">{entry.title.en || "(tanpa judul)"}</p>
                      <p className="text-xs text-slate-500">{entry.title.id || "—"}</p>
                    </div>
                    <StatusBadge status={entry.status} />
                  </div>
                  <p className="mt-2 text-sm text-slate-600">
                    {describeCollection(entry.menuSlug, entry.collectionSlug)}
                  </p>
                  <p className="mt-1 text-xs text-slate-500">
                    rev {entry.revision} · konten v{entry.contentVersion} · diubah{" "}
                    {formatUtc(entry.updatedAt)}
                  </p>
                </Link>
              </li>
            ))}
          </ul>
        </>
      )}
    </AdminShell>
  );
}
