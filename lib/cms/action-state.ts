import type { FieldError } from "./types";

/** Bentuk balasan server action CMS agar dapat dipakai `useActionState` di klien. */
export interface ActionState {
  readonly status: "idle" | "ok" | "error";
  readonly code?: string;
  readonly message?: string;
  readonly fields?: readonly FieldError[];
  /** Revisi baru setelah aksi berhasil (untuk memperbarui optimistic lock di formulir). */
  readonly revision?: number;
  /** Revisi terbaru di server saat terjadi konflik. */
  readonly currentRevision?: number;
  /** Hanya untuk aksi yang mengalihkan halaman (mis. buat draf baru). */
  readonly redirectTo?: string;
}

export const IDLE_ACTION_STATE: ActionState = { status: "idle" };

export function okState(message: string, extra: Partial<ActionState> = {}): ActionState {
  return { status: "ok", message, ...extra };
}

export function errorState(
  code: string,
  message: string,
  extra: Partial<ActionState> = {},
): ActionState {
  return { status: "error", code, message, ...extra };
}
