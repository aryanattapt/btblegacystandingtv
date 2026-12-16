import Link from "next/link";
import { notFound } from "next/navigation";
import {
  addImageAction,
  archiveAction,
  draftAction,
  grantChannelAction,
  publishAction,
  removeImageAction,
  restoreAction,
  returnToDraftAction,
  revokeChannelAction,
} from "../../actions";
import { ActionForm } from "../../_components/ActionForm";
import { AdminShell, StatusBadge } from "../../_components/AdminShell";
import {
  BilingualField,
  CollectionSelect,
  KindSelect,
  YearField,
} from "../../_components/Fields";
import { cardClass, inputClass, labelClass } from "../../_components/ui";
import { requireStaffPage } from "@/lib/cms/auth";
import { isNameSearchEnabled } from "@/lib/cms/flags";
import { formatUtc } from "@/lib/cms/format";
import { channelLabel, describeCollection, roleLabel } from "@/lib/cms/labels";
import { getCmsStore } from "@/lib/cms/store";
import type { Channel, CmsEntry } from "@/lib/cms/types";

export const dynamic = "force-dynamic";

interface EntryPageProps {
  readonly params: Promise<{ id: string }>;
}

export default async function AdminEntryPage({ params }: EntryPageProps) {
  const staff = await requireStaffPage();
  const { id } = await params;
  const state = await getCmsStore().read();
  const entry = state.entries.find((item) => item.id === id);
  if (!entry) notFound();

  const isPublisher = staff.role === "publisher";
  const editable = entry.status === "draft";
  const nameSearchEnabled = isNameSearchEnabled();

  return (
    <AdminShell staffName={staff.displayName} roleLabel={roleLabel(staff.role)} active="entries">
      <div className="mb-4">
        <Link href="/admin" className="text-sm font-medium text-[#00305E] hover:underline">
          ← Kembali ke daftar entri
        </Link>
      </div>

      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold text-slate-900">{entry.title.en || "(tanpa judul)"}</h1>
          <p className="text-sm text-slate-600">{entry.title.id || "—"}</p>
          <p className="mt-1 text-xs text-slate-500">
            {entry.id} · {describeCollection(entry.menuSlug, entry.collectionSlug)} · rev {entry.revision}{" "}
            · konten v{entry.contentVersion} · diubah {formatUtc(entry.updatedAt)}
          </p>
        </div>
        <StatusBadge status={entry.status} />
      </div>

      {entry.reviewNote ? (
        <p
          role="note"
          className="mt-4 rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900"
        >
          <strong>Catatan Publisher:</strong> {entry.reviewNote}
        </p>
      ) : null}

      <div className="mt-6 grid gap-6 lg:grid-cols-[minmax(0,1fr)_320px]">
        <div className="space-y-6">
          {/* CMS-03 · Ruang kerja draf */}
          <section className={cardClass} aria-labelledby="workspace-heading">
            <div className="mb-4 flex items-center justify-between gap-3">
              <h2 id="workspace-heading" className="text-lg font-semibold text-slate-900">
                {editable ? "Ruang Kerja Draf" : "Isi Entri"}
              </h2>
              {!editable ? (
                <span className="text-xs font-medium text-slate-500">
                  Baca-saja ({entry.status === "in_review" ? "menunggu review" : entry.status === "published" ? "tayang" : "arsip"})
                </span>
              ) : null}
            </div>

            {editable ? (
              <ActionForm
                action={draftAction}
                revision={entry.revision}
                submitLabel="Simpan draf"
                extraSubmit={{ name: "intent", value: "submit", label: "Ajukan review" }}
              >
                <input type="hidden" name="entryId" value={entry.id} />
                <CollectionSelect defaultValue={entry.collectionSlug} />
                <KindSelect defaultValue={entry.kind} />
                <BilingualField name="title" label="Judul" defaultEn={entry.title.en} defaultId={entry.title.id} />
                <BilingualField
                  name="shortSummary"
                  label="Ringkasan pendek TV"
                  defaultEn={entry.shortSummary.en}
                  defaultId={entry.shortSummary.id}
                  maxLength={120}
                  hint="Maksimal 120 karakter untuk tiap bahasa."
                />
                <BilingualField name="narrative" label="Narasi" defaultEn={entry.narrative.en} defaultId={entry.narrative.id} multiline />
                <YearField defaultValue={entry.year} />
              </ActionForm>
            ) : (
              <div className="space-y-4">
                <CollectionSelect defaultValue={entry.collectionSlug} disabled />
                <KindSelect defaultValue={entry.kind} disabled />
                <BilingualField name="title" label="Judul" defaultEn={entry.title.en} defaultId={entry.title.id} disabled />
                <BilingualField name="shortSummary" label="Ringkasan pendek TV" defaultEn={entry.shortSummary.en} defaultId={entry.shortSummary.id} disabled />
                <BilingualField name="narrative" label="Narasi" defaultEn={entry.narrative.en} defaultId={entry.narrative.id} multiline disabled />
                <YearField defaultValue={entry.year} disabled />
              </div>
            )}
          </section>

          {/* Foto draf */}
          <section className={cardClass} aria-labelledby="images-heading">
            <h2 id="images-heading" className="text-lg font-semibold text-slate-900">
              Foto ({entry.images.length})
            </h2>
            <p className="mt-1 text-sm text-slate-600">
              Unggah berkas fisik belum tersedia di tahap ini; foto dirujuk lewat alamat gambar dengan
              teks alternatif &amp; caption EN dan ID. Album wajib punya minimal satu foto beralt lengkap
              sebelum diajukan review.
            </p>

            {entry.images.length === 0 ? (
              <p className="mt-4 rounded-lg border border-dashed border-slate-300 px-4 py-3 text-sm text-slate-500">
                Belum ada foto pada entri ini.
              </p>
            ) : (
              <ul className="mt-4 space-y-3">
                {entry.images.map((image) => (
                  <li key={image.id} className="rounded-lg border border-slate-200 p-4">
                    <div className="flex items-start justify-between gap-3">
                      <div className="text-sm">
                        <p className="font-semibold text-slate-900">{image.id}</p>
                        <p className="text-xs text-slate-500">Alamat: {image.src ?? "belum diisi"}</p>
                        <p className="mt-1 text-slate-700">
                          <span className="font-semibold">Alt EN:</span> {image.alt.en || "—"} ·{" "}
                          <span className="font-semibold">ID:</span> {image.alt.id || "—"}
                        </p>
                        <p className="text-slate-600">
                          <span className="font-semibold">Caption EN:</span> {image.caption.en || "—"} ·{" "}
                          <span className="font-semibold">ID:</span> {image.caption.id || "—"}
                        </p>
                      </div>
                      {editable ? (
                        <ActionForm
                          action={removeImageAction}
                          revision={entry.revision}
                          submitLabel="Lepas foto"
                          tone="danger"
                          className="shrink-0"
                        >
                          <input type="hidden" name="entryId" value={entry.id} />
                          <input type="hidden" name="imageId" value={image.id} />
                        </ActionForm>
                      ) : null}
                    </div>
                  </li>
                ))}
              </ul>
            )}

            {editable ? (
              <div className="mt-5 rounded-lg border border-slate-200 bg-slate-50 p-4">
                <h3 className="text-sm font-semibold text-slate-900">Tambah foto</h3>
                <ActionForm
                  action={addImageAction}
                  revision={entry.revision}
                  submitLabel="Tambahkan foto"
                  resetOnSuccess
                  className="mt-3 space-y-3"
                >
                  <input type="hidden" name="entryId" value={entry.id} />
                  <label className="block space-y-1">
                    <span className={labelClass}>Alamat gambar (opsional)</span>
                    <input type="text" name="src" placeholder="/samples/foto.jpg" className={inputClass} />
                  </label>
                  <BilingualField name="alt" label="Teks alternatif" required />
                  <BilingualField name="caption" label="Caption" required />
                </ActionForm>
              </div>
            ) : null}
          </section>
        </div>

        {/* Panel samping: review, izin, arsip */}
        <aside className="space-y-6">
          <SidePanel entry={entry} isPublisher={isPublisher} nameSearchEnabled={nameSearchEnabled} />
        </aside>
      </div>
    </AdminShell>
  );
}

function SidePanel({
  entry,
  isPublisher,
  nameSearchEnabled,
}: {
  entry: CmsEntry;
  isPublisher: boolean;
  nameSearchEnabled: boolean;
}) {
  if (entry.status === "draft") {
    return (
      <section className={cardClass}>
        <h2 className="text-base font-semibold text-slate-900">Langkah berikutnya</h2>
        <p className="mt-2 text-sm text-slate-600">
          Setelah semua kolom EN &amp; ID lengkap, tekan <strong>Ajukan review</strong>. Tampilan akan
          menjadi baca-saja sampai Publisher memeriksa.
        </p>
      </section>
    );
  }

  if (entry.status === "in_review") {
    if (!isPublisher) {
      return (
        <section className={cardClass}>
          <h2 className="text-base font-semibold text-slate-900">Menunggu review Publisher</h2>
          <p className="mt-2 text-sm text-slate-600">
            Entri sedang ditinjau Publisher. Editor belum dapat mengubahnya sampai dikembalikan ke draf.
          </p>
        </section>
      );
    }

    return (
      <>
        <section className={cardClass} aria-labelledby="review-heading">
          <h2 id="review-heading" className="text-base font-semibold text-slate-900">
            Review &amp; Izin Per Kanal
          </h2>
          <p className="mt-2 text-sm text-slate-600">
            Isi referensi bukti izin <strong>kiosk</strong> (wajib). Bukti <strong>gallery</strong> opsional.
            Referensi ini bersifat privat dan tidak ditampilkan ke publik.
          </p>
          <div className="mt-4">
            <ActionForm action={publishAction} submitLabel="Terbitkan" revision={entry.revision}>
              <input type="hidden" name="entryId" value={entry.id} />
              <label className="block space-y-1">
                <span className={labelClass}>Bukti izin kiosk (wajib)</span>
                <input type="text" name="kioskEvidence" required className={inputClass} />
              </label>
              <label className="block space-y-1">
                <span className={labelClass}>Bukti izin galeri (opsional)</span>
                <input type="text" name="galleryEvidence" className={inputClass} />
              </label>
            </ActionForm>
          </div>
        </section>

        <section className={cardClass}>
          <h2 className="text-base font-semibold text-slate-900">Kembalikan ke draf</h2>
          <p className="mt-2 text-sm text-slate-600">
            Tulis catatan revisi untuk Editor. Status kembali menjadi draf.
          </p>
          <div className="mt-4">
            <ActionForm action={returnToDraftAction} submitLabel="Kembalikan ke draf" tone="ghost">
              <input type="hidden" name="entryId" value={entry.id} />
              <label className="block space-y-1">
                <span className={labelClass}>Catatan revisi</span>
                <textarea name="note" rows={3} required className={inputClass} />
              </label>
            </ActionForm>
          </div>
        </section>
      </>
    );
  }

  if (entry.status === "archived") {
    return (
      <section className={cardClass}>
        <h2 className="text-base font-semibold text-slate-900">Arsip</h2>
        <p className="mt-2 text-sm text-slate-600">
          Entri diarsipkan dan seluruh izin kanalnya sudah ditutup.
          {isPublisher
            ? " Memulihkan akan membuat draf versi konten baru yang wajib direview ulang."
            : " Hanya Publisher yang dapat memulihkan arsip."}
        </p>
        {isPublisher ? (
          <div className="mt-4">
            <ActionForm action={restoreAction} submitLabel="Pulihkan sebagai draf">
              <input type="hidden" name="entryId" value={entry.id} />
            </ActionForm>
          </div>
        ) : null}
      </section>
    );
  }

  // published
  const activeChannels = (Object.keys(entry.permissions) as Channel[]).filter(
    (channel) => entry.permissions[channel],
  );

  return (
    <>
      <section className={cardClass}>
        <h2 className="text-base font-semibold text-slate-900">Izin Kanal Aktif</h2>
        <ul className="mt-3 space-y-2 text-sm text-slate-700">
          {activeChannels.length === 0 ? (
            <li className="text-slate-500">Belum ada izin aktif.</li>
          ) : (
            activeChannels.map((channel) => (
              <li key={channel} className="rounded-lg border border-slate-200 px-3 py-2">
                <span className="font-semibold">{channelLabel(channel)}</span>
                <span className="block text-xs text-slate-500">Bukti izin tersimpan (privat)</span>
              </li>
            ))
          )}
        </ul>
        {!isPublisher ? (
          <p className="mt-3 text-xs text-slate-500">
            Hanya Publisher yang dapat menambah atau mencabut izin kanal.
          </p>
        ) : null}
      </section>

      {isPublisher ? (
        <>
          {!entry.permissions.gallery ? (
            <section className={cardClass}>
              <h2 className="text-base font-semibold text-slate-900">Tambah izin Galeri HP</h2>
              <div className="mt-3">
                <ActionForm action={grantChannelAction} submitLabel="Tambah izin galeri" tone="ghost">
                  <input type="hidden" name="entryId" value={entry.id} />
                  <input type="hidden" name="channel" value="gallery" />
                  <label className="block space-y-1">
                    <span className={labelClass}>Bukti izin galeri</span>
                    <input type="text" name="evidence" required className={inputClass} />
                  </label>
                </ActionForm>
              </div>
            </section>
          ) : null}

          {nameSearchEnabled && !entry.permissions.nameSearch ? (
            <section className={cardClass}>
              <h2 className="text-base font-semibold text-slate-900">Tambah izin Pencarian Nama (P1)</h2>
              <div className="mt-3">
                <ActionForm action={grantChannelAction} submitLabel="Tambah izin pencarian nama" tone="ghost">
                  <input type="hidden" name="entryId" value={entry.id} />
                  <input type="hidden" name="channel" value="nameSearch" />
                  <label className="block space-y-1">
                    <span className={labelClass}>Bukti izin pencarian nama</span>
                    <input type="text" name="evidence" required className={inputClass} />
                  </label>
                </ActionForm>
              </div>
            </section>
          ) : null}

          <section className={cardClass}>
            <h2 className="text-base font-semibold text-slate-900">Tarik tayang &amp; arsip</h2>
            <p className="mt-2 text-sm text-slate-600">
              Perubahan berlaku ke layar aktif dalam waktu paling lama 60 detik.
            </p>

            {entry.permissions.gallery ? (
              <div className="mt-4">
                <ActionForm
                  action={revokeChannelAction}
                  submitLabel="Cabut izin galeri"
                  tone="danger"
                  confirm={{
                    title: "Cabut izin Galeri HP?",
                    description:
                      "Konten tetap tayang di Standing TV; hilang dari Galeri HP dalam ≤60 detik. Pencarian Nama (P1) ikut dicabut. Tindakan ini tidak dapat dibatalkan.",
                    confirmLabel: "Konfirmasi cabut izin galeri",
                    cancelLabel: "Batal",
                  }}
                >
                  <input type="hidden" name="entryId" value={entry.id} />
                  <input type="hidden" name="channel" value="gallery" />
                  <label className="block space-y-1">
                    <span className={labelClass}>Alasan pencabutan</span>
                    <input type="text" name="reason" required className={inputClass} />
                  </label>
                </ActionForm>
              </div>
            ) : null}

            {entry.permissions.nameSearch ? (
              <div className="mt-4">
                <ActionForm
                  action={revokeChannelAction}
                  submitLabel="Cabut izin pencarian nama"
                  tone="danger"
                  confirm={{
                    title: "Cabut izin Pencarian Nama (P1)?",
                    description:
                      "Hanya menonaktifkan penemuan lewat pencarian nama. Konten tetap tayang di Standing TV dan Galeri HP. Tindakan ini tidak dapat dibatalkan.",
                    confirmLabel: "Konfirmasi cabut izin",
                    cancelLabel: "Batal",
                  }}
                >
                  <input type="hidden" name="entryId" value={entry.id} />
                  <input type="hidden" name="channel" value="nameSearch" />
                  <label className="block space-y-1">
                    <span className={labelClass}>Alasan pencabutan</span>
                    <input type="text" name="reason" required className={inputClass} />
                  </label>
                </ActionForm>
              </div>
            ) : null}

            <div className="mt-4 rounded-lg border border-red-200 bg-red-50/60 p-4">
              <ActionForm
                action={revokeChannelAction}
                submitLabel="Cabut izin kiosk"
                tone="danger"
                confirm={{
                  title: "Tarik dari semua kanal & arsipkan?",
                  description:
                    "Seluruh izin (Standing TV, Galeri HP, Pencarian Nama) ditutup, entri keluar dari playlist, dan layar aktif bersih dalam ≤60 detik. Tindakan ini tidak dapat dibatalkan.",
                  confirmLabel: "Konfirmasi tarik tayang",
                  cancelLabel: "Batal",
                }}
              >
                <input type="hidden" name="entryId" value={entry.id} />
                <input type="hidden" name="channel" value="kiosk" />
                <label className="block space-y-1">
                  <span className={labelClass}>Alasan</span>
                  <input type="text" name="reason" required className={inputClass} />
                </label>
              </ActionForm>
            </div>

            <div className="mt-4 rounded-lg border border-slate-200 p-4">
              <ActionForm
                action={archiveAction}
                submitLabel="Arsipkan entri"
                tone="danger"
                confirm={{
                  title: "Arsipkan entri ini?",
                  description:
                    "Seluruh izin kanal ditutup dan konten keluar dari layar aktif dalam ≤60 detik. Entri tetap dapat dipulihkan sebagai draf versi baru.",
                  confirmLabel: "Konfirmasi arsipkan",
                  cancelLabel: "Batal",
                }}
              >
                <input type="hidden" name="entryId" value={entry.id} />
                <label className="block space-y-1">
                  <span className={labelClass}>Alasan pengarsipan</span>
                  <input type="text" name="reason" required className={inputClass} />
                </label>
              </ActionForm>
            </div>
          </section>
        </>
      ) : null}
    </>
  );
}
