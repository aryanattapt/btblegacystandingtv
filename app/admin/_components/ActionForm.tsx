"use client";

import { useRouter } from "next/navigation";
import { useActionState, useEffect, useState, type ReactNode } from "react";
import { IDLE_ACTION_STATE, type ActionState } from "@/lib/cms/action-state";
import { describeField } from "@/lib/cms/validation";
import { btnDanger, btnGhost, btnPrimary } from "./ui";

type FormAction = (state: ActionState, formData: FormData) => Promise<ActionState>;

interface ActionFormProps {
  readonly action: FormAction;
  readonly submitLabel: string;
  readonly children?: ReactNode;
  /** Nilai optimistic lock awal; bila diisi, formulir mengirim `revisionField` otomatis. */
  readonly revision?: number;
  readonly revisionField?: string;
  readonly showSubmit?: boolean;
  readonly tone?: "primary" | "danger" | "ghost";
  readonly className?: string;
  readonly successLabel?: string;
  /** Tombol submit kedua, mis. "Ajukan review" di samping "Simpan draf". */
  readonly extraSubmit?: { readonly name: string; readonly value: string; readonly label: string };
}

/**
 * Formulir CMS dengan balasan server action:
 * - menampilkan pesan galat per kolom (422),
 * - menawarkan "Muat versi terbaru" saat konflik 409 tanpa menghapus input lokal,
 * - memperbarui nomor revisi sendiri setelah simpan berhasil.
 */
export function ActionForm({
  action,
  submitLabel,
  children,
  revision,
  revisionField = "expectedRevision",
  showSubmit = true,
  tone = "primary",
  className,
  successLabel,
  extraSubmit,
}: ActionFormProps) {
  const router = useRouter();
  const [state, formAction, pending] = useActionState(action, IDLE_ACTION_STATE);
  // Revisi manual hanya naik saat pengguna menekan "Muat versi terbaru" (409 CONFLICT).
  const [manualRevision, setManualRevision] = useState<number | null>(null);

  // Nomor revisi paling baru dari prop server, balasan aksi, atau pilihan pengguna.
  // Semua sumber monoton naik, jadi nilai terbesar selalu yang paling mutakhir.
  const revisions = [revision, manualRevision, state.revision].filter(
    (value): value is number => typeof value === "number",
  );
  const currentRevision = revisions.length > 0 ? Math.max(...revisions) : undefined;

  useEffect(() => {
    if (state.redirectTo) router.push(state.redirectTo);
  }, [state.redirectTo, router]);

  const buttonClass = tone === "danger" ? btnDanger : tone === "ghost" ? btnGhost : btnPrimary;

  return (
    <form action={formAction} className={className ?? "space-y-4"}>
      {children}
      {revision !== undefined ? (
        <input type="hidden" name={revisionField} value={currentRevision ?? revision} />
      ) : null}

      {showSubmit ? (
        <div className="flex flex-wrap items-center gap-3">
          <button type="submit" disabled={pending} className={buttonClass}>
            {pending ? "Memproses…" : submitLabel}
          </button>
          {extraSubmit ? (
            <button
              type="submit"
              name={extraSubmit.name}
              value={extraSubmit.value}
              disabled={pending}
              className={btnGhost}
            >
              {extraSubmit.label}
            </button>
          ) : null}
        </div>
      ) : null}

      {state.status === "error" ? (
        <div
          role="alert"
          className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800"
        >
          <p className="font-semibold">{state.message}</p>
          {state.fields && state.fields.length > 0 ? (
            <ul className="mt-2 list-disc space-y-1 pl-5">
              {state.fields.map((field) => (
                <li key={`${field.field}-${field.message}`}>
                  {describeField(field.field)}: {field.message}
                </li>
              ))}
            </ul>
          ) : null}
          {state.code === "CONFLICT" && typeof state.currentRevision === "number" ? (
            <div className="mt-3 flex flex-wrap items-center gap-3">
              <button
                type="button"
                className={btnGhost}
                onClick={() => {
                  if (typeof state.currentRevision === "number") setManualRevision(state.currentRevision);
                  router.refresh();
                }}
              >
                Muat versi terbaru
              </button>
              <span className="text-xs text-red-700">
                Isian Anda tetap utuh. Periksa lagi sebelum menyimpan ulang.
              </span>
            </div>
          ) : null}
        </div>
      ) : null}

      {state.status === "ok" ? (
        <p
          role="status"
          className="rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-800"
        >
          {successLabel ?? state.message}
        </p>
      ) : null}
    </form>
  );
}
