import Link from "next/link";
import { createEntryAction } from "../../actions";
import { ActionForm } from "../../_components/ActionForm";
import { AdminShell } from "../../_components/AdminShell";
import { BilingualField, CollectionSelect, KindSelect, YearField } from "../../_components/Fields";
import { cardClass, inputClass, labelClass } from "../../_components/ui";
import { requireStaffPage } from "@/lib/cms/auth";
import { roleLabel } from "@/lib/cms/labels";

export const dynamic = "force-dynamic";

/** CMS-03 · Buat draf baru (Editor / Publisher). */
export default async function NewEntryPage() {
  const staff = await requireStaffPage();

  return (
    <AdminShell staffName={staff.displayName} roleLabel={roleLabel(staff.role)} active="entries">
      <div className="mb-4">
        <Link href="/admin" className="text-sm font-medium text-[#00305E] hover:underline">
          ← Kembali ke daftar entri
        </Link>
      </div>

      <h1 className="text-2xl font-semibold text-slate-900">Buat Draf Baru</h1>
      <p className="mt-1 text-sm text-slate-600">
        Draf disimpan dengan status <strong>draft</strong>. Isian boleh dilengkapi bertahap; semua kolom
        EN &amp; ID wajib lengkap sebelum diajukan untuk review.
      </p>

      <div className={`${cardClass} mt-6`}>
        <ActionForm action={createEntryAction} submitLabel="Buat draf">
          <div className="grid gap-4 md:grid-cols-2">
            <label className="block space-y-1">
              <span className={labelClass}>Slug entri</span>
              <input
                type="text"
                name="id"
                required
                pattern="[a-z0-9]+(?:-[a-z0-9]+)*"
                maxLength={60}
                placeholder="mis. science-wing-2010"
                className={inputClass}
              />
              <span className="block text-xs text-slate-500">
                Huruf kecil, angka, tanda hubung. Jangan memakai nama orang (BR-01).
              </span>
            </label>

            <KindSelect />
          </div>

          <CollectionSelect />

          <BilingualField name="title" label="Judul" />
          <BilingualField
            name="shortSummary"
            label="Ringkasan pendek TV"
            maxLength={120}
            hint="Maksimal 120 karakter untuk tiap bahasa; tampil di layar Standing TV."
          />
          <BilingualField name="narrative" label="Narasi" multiline />
          <YearField />
        </ActionForm>
      </div>
    </AdminShell>
  );
}
