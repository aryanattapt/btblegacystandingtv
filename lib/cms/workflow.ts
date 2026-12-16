import type { LocalizedText } from "@/lib/catalog/types";
import { isNameSearchEnabled } from "./flags";
import { isAllowedImageSrc, isChannel, validateDraftInput, validateEntryForReview } from "./validation";
import type {
  AuditEvent,
  Channel,
  ChannelGrant,
  CmsEntry,
  CmsImage,
  CmsState,
  DraftInput,
  FieldError,
  PlaylistItem,
  PrivateReason,
  StaffUser,
} from "./types";

export type CmsErrorCode =
  | "FORBIDDEN"
  | "NOT_FOUND"
  | "CONFLICT"
  | "VALIDATION_FAILED"
  | "PUBLISH_BLOCKED"
  | "INVALID_STATE"
  | "INVALID_INPUT";

export interface CmsFailure {
  readonly ok: false;
  readonly code: CmsErrorCode;
  readonly message: string;
  readonly fields?: readonly FieldError[];
  /** Nilai revisi/versi terbaru di server saat terjadi konflik. */
  readonly currentRevision?: number;
}

export interface CmsSuccess<T> {
  readonly ok: true;
  readonly state: CmsState;
  readonly data: T;
}

export type CmsResult<T> = CmsSuccess<T> | CmsFailure;

function fail(
  code: CmsErrorCode,
  message: string,
  extra: Pick<CmsFailure, "fields" | "currentRevision"> = {},
): CmsFailure {
  return { ok: false, code, message, ...extra };
}

function isPublisher(actor: StaffUser): boolean {
  return actor.active && actor.role === "publisher";
}

function isActiveStaff(actor: StaffUser): boolean {
  return actor.active;
}

function withAudit(
  state: CmsState,
  actor: StaffUser,
  action: string,
  entryId: string | null,
  summary: string,
  now: string,
): CmsState {
  const event: AuditEvent = {
    id: `audit-${state.audit.length + 1}`,
    at: now,
    actorId: actor.id,
    action,
    entryId,
    summary,
  };
  return { ...state, audit: [...state.audit, event] };
}

function replaceEntry(state: CmsState, next: CmsEntry): CmsState {
  return { ...state, entries: state.entries.map((entry) => (entry.id === next.id ? next : entry)) };
}

function findEntry(state: CmsState, entryId: string): CmsEntry | undefined {
  return state.entries.find((entry) => entry.id === entryId);
}

export function canEditEntry(actor: StaffUser, entry: CmsEntry): boolean {
  return isActiveStaff(actor) && entry.status === "draft";
}

function grant(channel: Channel, evidence: string, actor: StaffUser, now: string): ChannelGrant {
  return { evidence: evidence.trim(), grantedAt: now, grantedBy: actor.id };
}

/* ------------------------------------------------------------------ */
/* Draf (AC-07.1, AC-07.5)                                             */
/* ------------------------------------------------------------------ */

export function createDraft(
  state: CmsState,
  actor: StaffUser,
  input: DraftInput,
  now: string,
): CmsResult<{ entry: CmsEntry }> {
  if (!isActiveStaff(actor)) return fail("FORBIDDEN", "Akun staf tidak aktif");

  const errors = validateDraftInput(input);
  if (findEntry(state, input.id)) {
    errors.push({ field: "id", message: "Slug sudah dipakai entri lain" });
  }
  if (errors.length > 0) {
    return fail("VALIDATION_FAILED", "Periksa kembali isian draf", { fields: errors });
  }

  const entry: CmsEntry = {
    id: input.id,
    contentVersion: 1,
    revision: 1,
    status: "draft",
    menuSlug: input.menuSlug,
    collectionSlug: input.collectionSlug,
    kind: input.kind,
    title: input.title,
    shortSummary: input.shortSummary,
    narrative: input.narrative,
    year: input.year,
    images: [],
    permissions: {},
    reviewNote: null,
    createdAt: now,
    createdBy: actor.id,
    updatedAt: now,
    updatedBy: actor.id,
  };

  const next = withAudit(
    { ...state, entries: [...state.entries, entry] },
    actor,
    "draft.created",
    entry.id,
    `Draf dibuat pada koleksi ${entry.menuSlug}/${entry.collectionSlug}.`,
    now,
  );

  return { ok: true, state: next, data: { entry } };
}

export interface SaveDraftInput {
  readonly entryId: string;
  readonly expectedRevision: number;
  readonly menuSlug: string;
  readonly collectionSlug: string;
  readonly kind: DraftInput["kind"];
  readonly title: LocalizedText;
  readonly shortSummary: LocalizedText;
  readonly narrative: LocalizedText;
  readonly year: number | null;
}

export function saveDraft(
  state: CmsState,
  actor: StaffUser,
  input: SaveDraftInput,
  now: string,
): CmsResult<{ entry: CmsEntry }> {
  if (!isActiveStaff(actor)) return fail("FORBIDDEN", "Akun staf tidak aktif");

  const existing = findEntry(state, input.entryId);
  if (!existing) return fail("NOT_FOUND", "Entri tidak ditemukan");
  if (existing.status !== "draft") {
    return fail("INVALID_STATE", "Hanya draf yang dapat disunting. Entri ini sedang direview atau sudah tayang.");
  }
  if (input.expectedRevision !== existing.revision) {
    return fail("CONFLICT", "Draf sudah diubah staf lain. Muat versi terbaru sebelum menyimpan.", {
      currentRevision: existing.revision,
    });
  }

  const errors = validateDraftInput({ ...input, id: existing.id });
  if (errors.length > 0) {
    return fail("VALIDATION_FAILED", "Periksa kembali isian draf", { fields: errors });
  }

  const next: CmsEntry = {
    ...existing,
    menuSlug: input.menuSlug,
    collectionSlug: input.collectionSlug,
    kind: input.kind,
    title: input.title,
    shortSummary: input.shortSummary,
    narrative: input.narrative,
    year: input.year,
    revision: existing.revision + 1,
    updatedAt: now,
    updatedBy: actor.id,
  };

  const nextState = withAudit(
    replaceEntry(state, next),
    actor,
    "draft.saved",
    next.id,
    `Draf disimpan (revisi ${next.revision}).`,
    now,
  );

  return { ok: true, state: nextState, data: { entry: next } };
}

export type DraftSubmitResult =
  | {
      readonly ok: true;
      readonly state: CmsState;
      readonly submitted: true;
      readonly entry: CmsEntry;
    }
  | {
      readonly ok: true;
      readonly state: CmsState;
      readonly submitted: false;
      readonly entry: CmsEntry;
      readonly fields: readonly FieldError[];
      readonly message: string;
    }
  | CmsFailure;

/**
 * B-04: "Ajukan review" menyimpan seluruh isian form lebih dulu (dengan cek revisi),
 * lalu mengajukan review dalam operasi yang sama. Bila validasi review gagal, draf
 * yang sudah diperbarui tetap tersimpan dan status tetap draft.
 */
export function saveDraftAndSubmitForReview(
  state: CmsState,
  actor: StaffUser,
  input: SaveDraftInput,
  now: string,
): DraftSubmitResult {
  const saved = saveDraft(state, actor, input, now);
  if (!saved.ok) return saved;

  const entry = saved.data.entry;
  const errors = validateEntryForReview(entry);
  if (errors.length > 0) {
    return {
      ok: true,
      state: saved.state,
      submitted: false,
      entry,
      fields: errors,
      message: "Draf tersimpan, tetapi masih ada isian yang belum lengkap untuk diajukan review.",
    };
  }

  const submitted = submitForReview(saved.state, actor, entry.id, now);
  if (!submitted.ok) return submitted;
  return { ok: true, state: submitted.state, submitted: true, entry: submitted.data.entry };
}

export function addEntryImage(
  state: CmsState,
  actor: StaffUser,
  input: {
    readonly entryId: string;
    readonly expectedRevision: number;
    readonly src: string | null;
    readonly alt: LocalizedText;
    readonly caption: LocalizedText;
  },
  now: string,
): CmsResult<{ entry: CmsEntry }> {
  if (!isActiveStaff(actor)) return fail("FORBIDDEN", "Akun staf tidak aktif");
  const existing = findEntry(state, input.entryId);
  if (!existing) return fail("NOT_FOUND", "Entri tidak ditemukan");
  if (existing.status !== "draft") {
    return fail("INVALID_STATE", "Foto hanya dapat diubah saat entri berstatus draf.");
  }
  if (input.expectedRevision !== existing.revision) {
    return fail("CONFLICT", "Draf sudah diubah staf lain. Muat versi terbaru sebelum menyimpan.", {
      currentRevision: existing.revision,
    });
  }

  const src = input.src?.trim() ? input.src.trim() : null;
  if (src !== null && !isAllowedImageSrc(src)) {
    return fail("VALIDATION_FAILED", "Alamat foto harus berupa path lokal yang diawali '/'", {
      fields: [{ field: "src", message: "Gunakan path lokal, mis. /samples/foto.jpg" }],
    });
  }

  let nextId = `img-${existing.images.length + 1}`;
  while (existing.images.some((image) => image.id === nextId)) nextId = `${nextId}-b`;

  const image: CmsImage = {
    id: nextId,
    src,
    alt: input.alt,
    caption: input.caption,
  };
  const next: CmsEntry = {
    ...existing,
    images: [...existing.images, image],
    revision: existing.revision + 1,
    updatedAt: now,
    updatedBy: actor.id,
  };

  const nextState = withAudit(
    replaceEntry(state, next),
    actor,
    "image.added",
    next.id,
    `Foto ${image.id} ditambahkan.`,
    now,
  );
  return { ok: true, state: nextState, data: { entry: next } };
}

export function removeEntryImage(
  state: CmsState,
  actor: StaffUser,
  input: { readonly entryId: string; readonly imageId: string; readonly expectedRevision: number },
  now: string,
): CmsResult<{ entry: CmsEntry }> {
  if (!isActiveStaff(actor)) return fail("FORBIDDEN", "Akun staf tidak aktif");
  const existing = findEntry(state, input.entryId);
  if (!existing) return fail("NOT_FOUND", "Entri tidak ditemukan");
  if (existing.status !== "draft") {
    return fail("INVALID_STATE", "Foto hanya dapat diubah saat entri berstatus draf.");
  }
  if (input.expectedRevision !== existing.revision) {
    return fail("CONFLICT", "Draf sudah diubah staf lain. Muat versi terbaru sebelum menyimpan.", {
      currentRevision: existing.revision,
    });
  }
  if (!existing.images.some((image) => image.id === input.imageId)) {
    return fail("NOT_FOUND", "Foto tidak ditemukan pada entri ini");
  }

  const next: CmsEntry = {
    ...existing,
    images: existing.images.filter((image) => image.id !== input.imageId),
    revision: existing.revision + 1,
    updatedAt: now,
    updatedBy: actor.id,
  };

  const nextState = withAudit(
    replaceEntry(state, next),
    actor,
    "image.removed",
    next.id,
    `Foto ${input.imageId} dilepas.`,
    now,
  );
  return { ok: true, state: nextState, data: { entry: next } };
}

/* ------------------------------------------------------------------ */
/* Review & publish (AC-07.3, AC-08.1 sampai AC-08.6, AC-06.3)         */
/* ------------------------------------------------------------------ */

export function submitForReview(
  state: CmsState,
  actor: StaffUser,
  entryId: string,
  now: string,
): CmsResult<{ entry: CmsEntry }> {
  if (!isActiveStaff(actor)) return fail("FORBIDDEN", "Akun staf tidak aktif");
  const existing = findEntry(state, entryId);
  if (!existing) return fail("NOT_FOUND", "Entri tidak ditemukan");
  if (existing.status !== "draft") {
    return fail("INVALID_STATE", "Hanya draf yang dapat diajukan untuk review.");
  }

  const errors = validateEntryForReview(existing);
  if (errors.length > 0) {
    return fail("VALIDATION_FAILED", "Masih ada isian yang belum lengkap.", { fields: errors });
  }

  const next: CmsEntry = {
    ...existing,
    status: "in_review",
    reviewNote: null,
    revision: existing.revision + 1,
    updatedAt: now,
    updatedBy: actor.id,
  };
  const nextState = withAudit(
    replaceEntry(state, next),
    actor,
    "review.submitted",
    next.id,
    "Draf diajukan untuk review Publisher.",
    now,
  );
  return { ok: true, state: nextState, data: { entry: next } };
}

export function returnToDraft(
  state: CmsState,
  actor: StaffUser,
  input: { readonly entryId: string; readonly note: string },
  now: string,
): CmsResult<{ entry: CmsEntry }> {
  if (!isPublisher(actor)) return fail("FORBIDDEN", "Hanya Publisher yang dapat mengembalikan draf.");
  const existing = findEntry(state, input.entryId);
  if (!existing) return fail("NOT_FOUND", "Entri tidak ditemukan");
  if (existing.status !== "in_review") {
    return fail("INVALID_STATE", "Hanya entri berstatus in_review yang dapat dikembalikan.");
  }
  const note = input.note.trim();
  if (!note) return fail("INVALID_INPUT", "Catatan revisi wajib diisi.");

  const next: CmsEntry = {
    ...existing,
    status: "draft",
    reviewNote: note,
    revision: existing.revision + 1,
    updatedAt: now,
    updatedBy: actor.id,
  };
  const nextState = withAudit(
    replaceEntry(state, next),
    actor,
    "review.returned",
    next.id,
    "Dikembalikan ke draf dengan catatan revisi.",
    now,
  );
  return { ok: true, state: nextState, data: { entry: next } };
}

export interface PublishEvidence {
  readonly kiosk: string;
  readonly gallery?: string | null;
}

export function publishEntry(
  state: CmsState,
  actor: StaffUser,
  input: { readonly entryId: string; readonly expectedRevision: number; readonly evidence: PublishEvidence },
  now: string,
): CmsResult<{ entry: CmsEntry }> {
  if (!isPublisher(actor)) return fail("FORBIDDEN", "Hanya Publisher yang dapat menerbitkan konten.");
  const existing = findEntry(state, input.entryId);
  if (!existing) return fail("NOT_FOUND", "Entri tidak ditemukan");
  if (existing.status !== "in_review") {
    return fail("INVALID_STATE", "Hanya entri berstatus in_review yang dapat diterbitkan.");
  }
  // I-07: Publisher hanya boleh menerbitkan revisi yang benar-benar ia tinjau.
  if (input.expectedRevision !== existing.revision) {
    return fail("CONFLICT", "Entri sudah berubah sejak halaman dibuka. Muat versi terbaru sebelum menerbitkan.", {
      currentRevision: existing.revision,
    });
  }

  const kioskEvidence = input.evidence.kiosk.trim();
  if (!kioskEvidence) {
    return fail("PUBLISH_BLOCKED", "Bukti izin kanal kiosk wajib diisi sebelum menerbitkan.");
  }

  const permissions: Partial<Record<Channel, ChannelGrant>> = {
    kiosk: grant("kiosk", kioskEvidence, actor, now),
  };
  const galleryEvidence = input.evidence.gallery?.trim();
  if (galleryEvidence) {
    permissions.gallery = grant("gallery", galleryEvidence, actor, now);
  }

  const next: CmsEntry = {
    ...existing,
    status: "published",
    permissions,
    reviewNote: null,
    revision: existing.revision + 1,
    updatedAt: now,
    updatedBy: actor.id,
  };
  const channels = galleryEvidence ? "kiosk dan gallery" : "kiosk";
  const nextState = withAudit(
    replaceEntry(state, next),
    actor,
    "entry.published",
    next.id,
    `Diterbitkan untuk kanal ${channels}.`,
    now,
  );
  return { ok: true, state: nextState, data: { entry: next } };
}

export function updateChannelPermission(
  state: CmsState,
  actor: StaffUser,
  input: {
    readonly entryId: string;
    readonly channel: Channel;
    readonly action: "grant" | "revoke";
    readonly evidence?: string;
    readonly reason?: string;
  },
  now: string,
): CmsResult<{ entry: CmsEntry }> {
  if (!isPublisher(actor)) return fail("FORBIDDEN", "Hanya Publisher yang dapat mengubah izin kanal.");
  if (!isChannel(input.channel)) {
    return fail("INVALID_INPUT", "Kanal izin tidak dikenal.");
  }
  const existing = findEntry(state, input.entryId);
  if (!existing) return fail("NOT_FOUND", "Entri tidak ditemukan");
  if (existing.status !== "published") {
    return fail("INVALID_STATE", "Izin kanal hanya dapat diubah pada entri yang sudah tayang.");
  }

  if (input.action === "grant") {
    if (input.channel === "kiosk") {
      return fail("INVALID_INPUT", "Izin kiosk diberikan saat penerbitan.");
    }
    if (input.channel === "nameSearch" && !isNameSearchEnabled()) {
      return fail("INVALID_INPUT", "Pencarian Nama (P1) sedang nonaktif.");
    }
    const evidence = input.evidence?.trim() ?? "";
    if (!evidence) return fail("INVALID_INPUT", "Bukti izin wajib diisi.");

    const permissions = { ...existing.permissions, [input.channel]: grant(input.channel, evidence, actor, now) };
    const next: CmsEntry = {
      ...existing,
      permissions,
      revision: existing.revision + 1,
      updatedAt: now,
      updatedBy: actor.id,
    };
    const nextState = withAudit(
      replaceEntry(state, next),
      actor,
      "permission.granted",
      next.id,
      `Izin kanal ${input.channel} ditambahkan.`,
      now,
    );
    return { ok: true, state: nextState, data: { entry: next } };
  }

  const reason = input.reason?.trim() ?? "";
  if (!reason) return fail("INVALID_INPUT", "Alasan pencabutan wajib diisi.");
  if (!existing.permissions[input.channel]) {
    return fail("INVALID_STATE", "Izin kanal tersebut memang belum aktif.");
  }

  const permissions = { ...existing.permissions };
  delete permissions[input.channel];
  if (input.channel === "gallery") {
    // BR-04: mencabut gallery otomatis mencabut name_search.
    delete permissions.nameSearch;
  }

  const reasonAction: PrivateReason["action"] =
    input.channel === "kiosk"
      ? "revoke-kiosk"
      : input.channel === "gallery"
        ? "revoke-gallery"
        : "revoke-nameSearch";
  const privateReasons: readonly PrivateReason[] = [
    ...(existing.privateReasons ?? []),
    { action: reasonAction, reason, at: now, by: actor.id },
  ];

  let next: CmsEntry = {
    ...existing,
    permissions,
    privateReasons,
    revision: existing.revision + 1,
    updatedAt: now,
    updatedBy: actor.id,
  };
  let action = "permission.revoked";
  let summary = `Izin kanal ${input.channel} dicabut.`;

  if (input.channel === "kiosk") {
    // BR-04 / AC-08.5: mencabut izin kiosk menutup semua kanal dan mengarsipkan entri.
    next = { ...next, permissions: {}, status: "archived" };
    action = "entry.archived";
    summary = "Izin kiosk dicabut; entri diarsipkan dan seluruh izin ditutup.";
  }

  const nextState = withAudit(replaceEntry(state, next), actor, action, next.id, summary, now);
  return { ok: true, state: nextState, data: { entry: next } };
}

export function archiveEntry(
  state: CmsState,
  actor: StaffUser,
  input: { readonly entryId: string; readonly reason: string },
  now: string,
): CmsResult<{ entry: CmsEntry }> {
  if (!isPublisher(actor)) return fail("FORBIDDEN", "Hanya Publisher yang dapat mengarsipkan entri.");
  const existing = findEntry(state, input.entryId);
  if (!existing) return fail("NOT_FOUND", "Entri tidak ditemukan");
  if (existing.status !== "published") {
    return fail("INVALID_STATE", "Hanya entri tayang yang dapat diarsipkan.");
  }
  const reason = input.reason.trim();
  if (!reason) return fail("INVALID_INPUT", "Alasan pengarsipan wajib diisi.");

  const next: CmsEntry = {
    ...existing,
    status: "archived",
    permissions: {},
    privateReasons: [
      ...(existing.privateReasons ?? []),
      { action: "archive", reason, at: now, by: actor.id },
    ],
    revision: existing.revision + 1,
    updatedAt: now,
    updatedBy: actor.id,
  };
  const nextState = withAudit(
    replaceEntry(state, next),
    actor,
    "entry.archived",
    next.id,
    "Entri diarsipkan; seluruh izin kanal ditutup.",
    now,
  );
  return { ok: true, state: nextState, data: { entry: next } };
}

export function restoreArchived(
  state: CmsState,
  actor: StaffUser,
  entryId: string,
  now: string,
): CmsResult<{ entry: CmsEntry }> {
  if (!isPublisher(actor)) return fail("FORBIDDEN", "Hanya Publisher yang dapat memulihkan arsip.");
  const existing = findEntry(state, entryId);
  if (!existing) return fail("NOT_FOUND", "Entri tidak ditemukan");
  if (existing.status !== "archived") {
    return fail("INVALID_STATE", "Hanya entri arsip yang dapat dipulihkan menjadi draf.");
  }

  const next: CmsEntry = {
    ...existing,
    status: "draft",
    contentVersion: existing.contentVersion + 1,
    permissions: {},
    reviewNote: null,
    revision: existing.revision + 1,
    updatedAt: now,
    updatedBy: actor.id,
  };
  const nextState = withAudit(
    replaceEntry(state, next),
    actor,
    "archive.restored",
    next.id,
    `Arsip dipulihkan sebagai draf versi konten ${next.contentVersion}.`,
    now,
  );
  return { ok: true, state: nextState, data: { entry: next } };
}

/* ------------------------------------------------------------------ */
/* Playlist (US-09)                                                    */
/* ------------------------------------------------------------------ */

export function isPlaylistEligible(entry: CmsEntry): boolean {
  return entry.status === "published" && Boolean(entry.permissions.kiosk) && entry.images.length > 0;
}

export function listPlaylistCandidates(state: CmsState): readonly CmsEntry[] {
  return state.entries.filter(isPlaylistEligible);
}

/** Urutan slide aktif yang aman dikirim ke Standing TV (AC-09.2). */
export function resolveActivePlaylist(state: CmsState): readonly CmsEntry[] {
  const byId = new Map(state.entries.map((entry) => [entry.id, entry]));
  const result: CmsEntry[] = [];
  for (const item of state.playlist.items) {
    if (!item.active) continue;
    const entry = byId.get(item.entryId);
    if (entry && isPlaylistEligible(entry)) result.push(entry);
  }
  return result;
}

export function savePlaylist(
  state: CmsState,
  actor: StaffUser,
  input: { readonly items: readonly PlaylistItem[]; readonly expectedVersion: number },
  now: string,
): CmsResult<{ version: number }> {
  if (!isPublisher(actor)) return fail("FORBIDDEN", "Hanya Publisher yang dapat mengatur playlist.");
  if (input.expectedVersion !== state.playlist.version) {
    return fail("CONFLICT", "Playlist sudah diubah Publisher lain. Muat versi terbaru.", {
      currentRevision: state.playlist.version,
    });
  }

  const seen = new Set<string>();
  for (const item of input.items) {
    if (seen.has(item.entryId)) {
      return fail("INVALID_INPUT", `Entri ${item.entryId} tercantum lebih dari sekali.`);
    }
    seen.add(item.entryId);
    const entry = findEntry(state, item.entryId);
    if (!entry || !isPlaylistEligible(entry)) {
      return fail("INVALID_INPUT", `Entri ${item.entryId} tidak memenuhi syarat playlist.`);
    }
  }

  const nextVersion = state.playlist.version + 1;
  const nextState = withAudit(
    {
      ...state,
      playlist: {
        version: nextVersion,
        items: input.items.map((item) => ({ entryId: item.entryId, active: item.active })),
        updatedAt: now,
        updatedBy: actor.id,
      },
    },
    actor,
    "playlist.saved",
    null,
    `Playlist disimpan (versi ${nextVersion}, ${input.items.filter((item) => item.active).length} slide aktif).`,
    now,
  );

  return { ok: true, state: nextState, data: { version: nextVersion } };
}
