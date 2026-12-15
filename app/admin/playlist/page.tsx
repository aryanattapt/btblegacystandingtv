import { savePlaylistAction } from "../actions";
import { ActionForm } from "../_components/ActionForm";
import { AdminShell } from "../_components/AdminShell";
import { cardClass, inputClass, labelClass } from "../_components/ui";
import { requireStaffPage } from "@/lib/cms/auth";
import { formatUtc } from "@/lib/cms/format";
import { describeCollection, roleLabel } from "@/lib/cms/labels";
import { getCmsStore } from "@/lib/cms/store";
import { listPlaylistCandidates, resolveActivePlaylist } from "@/lib/cms/workflow";

export const dynamic = "force-dynamic";

/** CMS-05 · Playlist Standing TV (Publisher). */
export default async function AdminPlaylistPage() {
  const staff = await requireStaffPage();
  const state = await getCmsStore().read();
  const isPublisher = staff.role === "publisher";
  const candidates = listPlaylistCandidates(state);
  const active = resolveActivePlaylist(state);
  const activeIds = new Set(active.map((entry) => entry.id));

  const savedPosition = new Map<string, { order: number; active: boolean }>();
  state.playlist.items.forEach((item, index) => {
    savedPosition.set(item.entryId, { order: index + 1, active: item.active });
  });

  return (
    <AdminShell staffName={staff.displayName} roleLabel={roleLabel(staff.role)} active="playlist">
      <h1 className="text-2xl font-semibold text-slate-900">Playlist Standing TV</h1>
      <p className="mt-1 text-sm text-slate-600">
        Mengatur urutan dan status aktif slide mode idle. Entri yang izin kiosk-nya dicabut atau diarsipkan
        otomatis dilewati tanpa membuat slideshow error.
      </p>
      <p className="mt-1 text-xs text-slate-500">
        Versi playlist: {state.playlist.version}
        {state.playlist.updatedAt ? ` · disimpan ${formatUtc(state.playlist.updatedAt)}` : ""}
      </p>

      <section className={`${cardClass} mt-6`} aria-labelledby="preview-heading">
        <h2 id="preview-heading" className="text-lg font-semibold text-slate-900">
          Pratinjau urutan aktif ({active.length} slide)
        </h2>
        {active.length === 0 ? (
          <p className="mt-2 text-sm text-slate-600">
            Belum ada slide aktif yang akan diputar di Standing TV.
          </p>
        ) : (
          <ol className="mt-3 space-y-2 text-sm text-slate-700">
            {active.map((entry, index) => (
              <li key={entry.id} className="flex items-center gap-3 rounded-lg border border-slate-200 px-3 py-2">
                <span className="flex h-6 w-6 items-center justify-center rounded-full bg-[#00305E] text-xs font-semibold text-white">
                  {index + 1}
                </span>
                <span className="font-semibold">{entry.title.en}</span>
                <span className="text-xs text-slate-500">{entry.title.id}</span>
              </li>
            ))}
          </ol>
        )}
      </section>

      <section className={`${cardClass} mt-6`} aria-labelledby="candidates-heading">
        <h2 id="candidates-heading" className="text-lg font-semibold text-slate-900">
          Entri yang memenuhi syarat ({candidates.length})
        </h2>
        <p className="mt-1 text-sm text-slate-600">
          Hanya entri tayang berizin kiosk yang memiliki foto. Isi nomor urut untuk memasukkannya ke playlist
          dan centang <em>Aktif</em> agar diputar.
        </p>

        {candidates.length === 0 ? (
          <p className="mt-4 rounded-lg border border-dashed border-slate-300 px-4 py-3 text-sm text-slate-500">
            Belum ada entri tayang berizin kiosk dengan foto. Terbitkan entri terlebih dahulu.
          </p>
        ) : !isPublisher ? (
          <p className="mt-4 rounded-lg border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-600">
            Hanya Publisher yang dapat mengubah playlist. Daftar di atas dapat dilihat sebagai referensi.
          </p>
        ) : (
          <div className="mt-4">
            <ActionForm
              action={savePlaylistAction}
              revision={state.playlist.version}
              revisionField="expectedVersion"
              submitLabel="Simpan playlist"
            >
              <ul className="space-y-3">
                {candidates.map((entry) => {
                  const saved = savedPosition.get(entry.id);
                  return (
                    <li
                      key={entry.id}
                      className="grid gap-3 rounded-lg border border-slate-200 p-4 md:grid-cols-[110px_1fr_auto] md:items-center"
                    >
                      <label className="block space-y-1">
                        <span className={labelClass}>Urutan</span>
                        <input
                          type="number"
                          name={`order.${entry.id}`}
                          min={1}
                          defaultValue={saved?.order ?? ""}
                          className={inputClass}
                        />
                      </label>
                      <div>
                        <p className="font-semibold text-slate-900">
                          {entry.title.en}{" "}
                          {activeIds.has(entry.id) ? (
                            <span className="ml-1 rounded bg-emerald-50 px-1.5 py-0.5 text-[11px] font-semibold text-emerald-800">
                              aktif
                            </span>
                          ) : null}
                        </p>
                        <p className="text-xs text-slate-500">
                          {describeCollection(entry.menuSlug, entry.collectionSlug)} · {entry.images.length}{" "}
                          foto · rev {entry.revision}
                        </p>
                      </div>
                      <label className="flex items-center gap-2 text-sm font-medium text-slate-700">
                        <input
                          type="checkbox"
                          name={`active.${entry.id}`}
                          defaultChecked={saved?.active ?? false}
                          className="h-4 w-4 rounded border-slate-300"
                        />
                        Aktif
                      </label>
                    </li>
                  );
                })}
              </ul>
            </ActionForm>
          </div>
        )}
      </section>
    </AdminShell>
  );
}
