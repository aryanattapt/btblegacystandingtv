import Link from "next/link";
import { restoreAction } from "../actions";
import { ActionForm } from "../_components/ActionForm";
import { AdminShell, StatusBadge } from "../_components/AdminShell";
import { cardClass } from "../_components/ui";
import { requireStaffPage } from "@/lib/cms/auth";
import { formatUtc } from "@/lib/cms/format";
import { describeCollection, roleLabel } from "@/lib/cms/labels";
import { getCmsStore } from "@/lib/cms/store";

export const dynamic = "force-dynamic";

/** CMS-07 · Arsip & Pulihkan Draf (Publisher). */
export default async function AdminArchivePage() {
  const staff = await requireStaffPage();
  const state = await getCmsStore().read();
  const archived = state.entries
    .filter((entry) => entry.status === "archived")
    .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
  const isPublisher = staff.role === "publisher";

  return (
    <AdminShell staffName={staff.displayName} roleLabel={roleLabel(staff.role)} active="archive">
      <h1 className="text-2xl font-semibold text-slate-900">Arsip &amp; Pulihkan Draf</h1>
      <p className="mt-1 text-sm text-slate-600">
        Arsip tidak tayang di kanal mana pun. Memulihkan arsip membuat draf dengan versi konten baru; entri
        tidak otomatis tayang sebelum melewati review dan bukti izin baru.
      </p>

      {archived.length === 0 ? (
        <div className={`${cardClass} mt-6 text-center text-sm text-slate-600`}>
          Belum ada entri yang diarsipkan.
        </div>
      ) : (
        <ul className="mt-6 space-y-3">
          {archived.map((entry) => (
            <li key={entry.id} className={cardClass}>
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <p className="font-semibold text-slate-900">{entry.title.en || "(tanpa judul)"}</p>
                    <StatusBadge status={entry.status} />
                  </div>
                  <p className="text-sm text-slate-600">{entry.title.id || "—"}</p>
                  <p className="mt-1 text-xs text-slate-500">
                    {entry.id} · {describeCollection(entry.menuSlug, entry.collectionSlug)} · konten v
                    {entry.contentVersion} · diarsipkan {formatUtc(entry.updatedAt)}
                  </p>
                  <Link
                    href={`/admin/entries/${entry.id}`}
                    className="mt-2 inline-block text-sm font-medium text-[#00305E] hover:underline"
                  >
                    Lihat isi entri
                  </Link>
                </div>

                {isPublisher ? (
                  <ActionForm action={restoreAction} submitLabel="Pulihkan sebagai draf">
                    <input type="hidden" name="entryId" value={entry.id} />
                  </ActionForm>
                ) : (
                  <p className="text-xs text-slate-500">Hanya Publisher yang dapat memulihkan arsip.</p>
                )}
              </div>
            </li>
          ))}
        </ul>
      )}
    </AdminShell>
  );
}
