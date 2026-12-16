"use client";

import { useRouter } from "next/navigation";
import { useEffect, useId, useState, useTransition, type FormEvent, type ReactNode } from "react";
import { IDLE_ACTION_STATE, type ActionState } from "@/lib/cms/action-state";
import { describeField } from "@/lib/cms/validation";
import { btnDanger, btnGhost, btnPrimary } from "./ui";

type FormAction = (state: ActionState, formData: FormData) => Promise<ActionState>;

export interface ConfirmDialogConfig {
  readonly title: string;
  readonly description: string;
  readonly confirmLabel: string;
  readonly cancelLabel?: string;
}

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
  /** Dialog konfirmasi wajib untuk aksi yang tidak bisa dibatalkan (CMS-06, BR-04/AC-08.5). */
  readonly confirm?: ConfirmDialogConfig;
}

/**
 * Formulir CMS dengan balasan server action:
 * - menampilkan pesan galat per kolom (422),
 * - mempertahankan ketikan lokal saat aksi gagal (409 konflik, 422 validasi, sesi berakhir):
 *   formulir dikirim manual lewat onSubmit + transition, bukan `<form action>`, sehingga
 *   React tidak me-reset input tak-terkontrol setelah aksi selesai (B-03),
 * - menawarkan "Muat versi terbaru" saat konflik 409,
 * - memperbarui nomor revisi sendiri setelah simpan berhasil,
 * - kerangka dialog konfirmasi dampak per kanal untuk tarik tayang/arsip (I-05).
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
  confirm,
}: ActionFormProps) {
  const router = useRouter();
  const [state, setState] = useState<ActionState>(IDLE_ACTION_STATE);
  const [pending, startTransition] = useTransition();
  // Revisi manual hanya naik saat pengguna menekan "Muat versi terbaru" (409 CONFLICT).
  const [manualRevision, setManualRevision] = useState<number | null>(null);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const dialogTitleId = useId();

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

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = event.currentTarget;
    const formData = new FormData(form);
    const submitter = (event.nativeEvent as SubmitEvent).submitter as HTMLButtonElement | null;
    if (submitter?.name) formData.set(submitter.name, submitter.value);

    startTransition(async () => {
      const next = await action(state, formData);
      setState(next);
      if (next.status === "ok") setConfirmOpen(false);
    });
  };

  const feedback =
    state.status === "idle" ? null : state.status === "error" ? (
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
    ) : (
      <p
        role="status"
        className="rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-800"
      >
        {successLabel ?? state.message}
      </p>
    );

  const submitButtons = showSubmit ? (
    <div className="flex flex-wrap items-center gap-3">
      <button
        type={confirm ? "button" : "submit"}
        disabled={pending}
        className={buttonClass}
        onClick={confirm ? () => setConfirmOpen(true) : undefined}
      >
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
  ) : null;

  return (
    <form onSubmit={handleSubmit} className={className ?? "space-y-4"}>
      {revision !== undefined ? (
        <input type="hidden" name={revisionField} value={currentRevision ?? revision} />
      ) : null}

      {confirm ? (
        <>
          {submitButtons}
          {confirmOpen ? (
            <div
              className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4"
              role="presentation"
            >
              <div
                role="dialog"
                aria-modal="true"
                aria-labelledby={dialogTitleId}
                className="w-full max-w-lg rounded-2xl border border-slate-200 bg-white p-6 shadow-xl"
              >
                <h3 id={dialogTitleId} className="text-lg font-semibold text-slate-900">
                  {confirm.title}
                </h3>
                <p className="mt-2 text-sm text-slate-600">{confirm.description}</p>
                <div className="mt-4 space-y-4">{children}</div>
                <div className="mt-4">{feedback}</div>
                <div className="mt-5 flex flex-wrap justify-end gap-3">
                  <button
                    type="button"
                    className={btnGhost}
                    disabled={pending}
                    onClick={() => setConfirmOpen(false)}
                  >
                    {confirm.cancelLabel ?? "Batal"}
                  </button>
                  <button type="submit" disabled={pending} className={buttonClass}>
                    {pending ? "Memproses…" : confirm.confirmLabel}
                  </button>
                </div>
              </div>
            </div>
          ) : (
            feedback
          )}
        </>
      ) : (
        <>
          {children}
          {submitButtons}
          {feedback}
        </>
      )}
    </form>
  );
}
