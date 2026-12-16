"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { errorState, okState, type ActionState } from "@/lib/cms/action-state";
import { getCurrentStaff, sessionCookieOptions } from "@/lib/cms/auth";
import { isMockOidcEnabled } from "@/lib/cms/oidc";
import { SESSION_COOKIE, createSessionToken } from "@/lib/cms/session";
import { getCmsStore } from "@/lib/cms/store";
import type { LocalizedText } from "@/lib/catalog/types";
import type { DraftInput, StaffUser } from "@/lib/cms/types";
import { findMenuSlugForCollection, parseChannel } from "@/lib/cms/validation";
import {
  addEntryImage,
  archiveEntry,
  createDraft,
  publishEntry,
  removeEntryImage,
  restoreArchived,
  returnToDraft,
  saveDraft,
  saveDraftAndSubmitForReview,
  savePlaylist,
  updateChannelPermission,
  type CmsFailure,
  type SaveDraftInput,
} from "@/lib/cms/workflow";

function text(formData: FormData, key: string): string {
  const value = formData.get(key);
  return typeof value === "string" ? value.trim() : "";
}

function bilingual(formData: FormData, key: string): LocalizedText {
  return { en: text(formData, `${key}.en`), id: text(formData, `${key}.id`) };
}

function numberOrNull(raw: string): number | null {
  if (!raw) return null;
  const parsed = Number(raw);
  return Number.isFinite(parsed) ? parsed : null;
}

function failureToState(failure: CmsFailure): ActionState {
  return errorState(failure.code, failure.message, {
    fields: failure.fields,
    currentRevision: failure.currentRevision,
  });
}

async function actorOrNull(): Promise<StaffUser | null> {
  return getCurrentStaff();
}

function revalidateAdminEntry(entryId?: string): void {
  revalidatePath("/admin");
  revalidatePath("/admin/archive");
  revalidatePath("/admin/playlist");
  if (entryId) revalidatePath(`/admin/entries/${entryId}`);
}

/* ------------------------------------------------------------------ */
/* Login / logout (CMS-01, mock OIDC lokal sampai D-02 selesai)        */
/* ------------------------------------------------------------------ */

export async function loginAction(formData: FormData): Promise<void> {
  if (!isMockOidcEnabled()) redirect("/admin/login?oidc=unavailable");

  const staffId = text(formData, "staffId");
  const state = await getCmsStore().read();
  const staff = state.staff.find((user) => user.id === staffId);

  if (!staff || !staff.active) {
    redirect("/admin/403");
  }

  const jar = await cookies();
  jar.set(SESSION_COOKIE, createSessionToken(staff.id, Date.now()), sessionCookieOptions());
  redirect("/admin");
}

export async function logoutAction(): Promise<void> {
  const jar = await cookies();
  jar.set(SESSION_COOKIE, "", { ...sessionCookieOptions(), maxAge: 0 });
  redirect("/admin/login");
}

/* ------------------------------------------------------------------ */
/* Draf (CMS-03)                                                       */
/* ------------------------------------------------------------------ */

export async function createEntryAction(
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const actor = await actorOrNull();
  if (!actor) return errorState("UNAUTHENTICATED", "Sesi berakhir. Silakan masuk lagi.");

  const collectionSlug = text(formData, "collectionSlug");
  const input: DraftInput = {
    id: text(formData, "id"),
    menuSlug: findMenuSlugForCollection(collectionSlug) ?? "",
    collectionSlug,
    kind: text(formData, "kind") === "album" ? "album" : "article",
    title: bilingual(formData, "title"),
    shortSummary: bilingual(formData, "shortSummary"),
    narrative: bilingual(formData, "narrative"),
    year: numberOrNull(text(formData, "year")),
  };

  const result = await getCmsStore().update((state) =>
    createDraft(state, actor, input, new Date().toISOString()),
  );
  if (!result.ok) return failureToState(result);

  revalidateAdminEntry(result.data.entry.id);
  return okState("Draf dibuat.", { redirectTo: `/admin/entries/${result.data.entry.id}` });
}

function draftInputFromForm(formData: FormData, entryId: string): SaveDraftInput {
  const collectionSlug = text(formData, "collectionSlug");
  return {
    entryId,
    expectedRevision: Number(text(formData, "expectedRevision")),
    menuSlug: findMenuSlugForCollection(collectionSlug) ?? "",
    collectionSlug,
    kind: text(formData, "kind") === "album" ? "album" : "article",
    title: bilingual(formData, "title"),
    shortSummary: bilingual(formData, "shortSummary"),
    narrative: bilingual(formData, "narrative"),
    year: numberOrNull(text(formData, "year")),
  };
}

export async function draftAction(
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const actor = await actorOrNull();
  if (!actor) return errorState("UNAUTHENTICATED", "Sesi berakhir. Silakan masuk lagi.");

  const entryId = text(formData, "entryId");
  const intent = text(formData, "intent");
  const input = draftInputFromForm(formData, entryId);
  const now = new Date().toISOString();
  const store = getCmsStore();

  if (intent === "submit") {
    // B-04: simpan perubahan form lalu ajukan review dalam satu operasi.
    const result = await store.update((state) =>
      saveDraftAndSubmitForReview(state, actor, input, now),
    );
    if (!result.ok) return failureToState(result);
    revalidateAdminEntry(entryId);
    if (!result.submitted) {
      return errorState("VALIDATION_FAILED", result.message, {
        fields: result.fields,
        revision: result.entry.revision,
      });
    }
    return okState("Draf disimpan dan diajukan untuk review Publisher.", {
      revision: result.entry.revision,
    });
  }

  const saved = await store.update((state) => saveDraft(state, actor, input, now));
  if (!saved.ok) return failureToState(saved);

  revalidateAdminEntry(entryId);
  return okState(`Draf disimpan (revisi ${saved.data.entry.revision}).`, {
    revision: saved.data.entry.revision,
  });
}

export async function addImageAction(
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const actor = await actorOrNull();
  if (!actor) return errorState("UNAUTHENTICATED", "Sesi berakhir. Silakan masuk lagi.");

  const entryId = text(formData, "entryId");
  const result = await getCmsStore().update((state) =>
    addEntryImage(
      state,
      actor,
      {
        entryId,
        expectedRevision: Number(text(formData, "expectedRevision")),
        src: text(formData, "src") || null,
        alt: bilingual(formData, "alt"),
        caption: bilingual(formData, "caption"),
      },
      new Date().toISOString(),
    ),
  );
  if (!result.ok) return failureToState(result);

  revalidateAdminEntry(entryId);
  return okState("Foto ditambahkan ke draf.", { revision: result.data.entry.revision });
}

export async function removeImageAction(
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const actor = await actorOrNull();
  if (!actor) return errorState("UNAUTHENTICATED", "Sesi berakhir. Silakan masuk lagi.");

  const entryId = text(formData, "entryId");
  const result = await getCmsStore().update((state) =>
    removeEntryImage(
      state,
      actor,
      {
        entryId,
        imageId: text(formData, "imageId"),
        expectedRevision: Number(text(formData, "expectedRevision")),
      },
      new Date().toISOString(),
    ),
  );
  if (!result.ok) return failureToState(result);

  revalidateAdminEntry(entryId);
  return okState("Foto dilepas dari draf.", { revision: result.data.entry.revision });
}

/* ------------------------------------------------------------------ */
/* Review & publish (CMS-04, CMS-06)                                   */
/* ------------------------------------------------------------------ */

export async function publishAction(
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const actor = await actorOrNull();
  if (!actor) return errorState("UNAUTHENTICATED", "Sesi berakhir. Silakan masuk lagi.");

  const entryId = text(formData, "entryId");
  const result = await getCmsStore().update((state) =>
    publishEntry(
      state,
      actor,
      {
        entryId,
        expectedRevision: Number(text(formData, "expectedRevision")),
        evidence: {
          kiosk: text(formData, "kioskEvidence"),
          gallery: text(formData, "galleryEvidence") || null,
        },
      },
      new Date().toISOString(),
    ),
  );
  if (!result.ok) return failureToState(result);

  revalidateAdminEntry(entryId);
  return okState("Entri diterbitkan.");
}

export async function returnToDraftAction(
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const actor = await actorOrNull();
  if (!actor) return errorState("UNAUTHENTICATED", "Sesi berakhir. Silakan masuk lagi.");

  const entryId = text(formData, "entryId");
  const result = await getCmsStore().update((state) =>
    returnToDraft(
      state,
      actor,
      { entryId, note: text(formData, "note") },
      new Date().toISOString(),
    ),
  );
  if (!result.ok) return failureToState(result);

  revalidateAdminEntry(entryId);
  return okState("Dikembalikan ke draf.");
}

export async function grantChannelAction(
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const actor = await actorOrNull();
  if (!actor) return errorState("UNAUTHENTICATED", "Sesi berakhir. Silakan masuk lagi.");

  // I-06: nilai kanal dari form diperiksa terhadap daftar putih.
  const channel = parseChannel(text(formData, "channel"));
  if (!channel) return errorState("INVALID_INPUT", "Kanal izin tidak dikenal.");

  const entryId = text(formData, "entryId");
  const result = await getCmsStore().update((state) =>
    updateChannelPermission(
      state,
      actor,
      { entryId, channel, action: "grant", evidence: text(formData, "evidence") },
      new Date().toISOString(),
    ),
  );
  if (!result.ok) return failureToState(result);

  revalidateAdminEntry(entryId);
  return okState(`Izin kanal ${channel} ditambahkan.`);
}

export async function revokeChannelAction(
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const actor = await actorOrNull();
  if (!actor) return errorState("UNAUTHENTICATED", "Sesi berakhir. Silakan masuk lagi.");

  const channel = parseChannel(text(formData, "channel"));
  if (!channel) return errorState("INVALID_INPUT", "Kanal izin tidak dikenal.");

  const entryId = text(formData, "entryId");
  const result = await getCmsStore().update((state) =>
    updateChannelPermission(
      state,
      actor,
      { entryId, channel, action: "revoke", reason: text(formData, "reason") },
      new Date().toISOString(),
    ),
  );
  if (!result.ok) return failureToState(result);

  revalidateAdminEntry(entryId);
  return okState(
    channel === "kiosk"
      ? "Izin kiosk dicabut; entri diarsipkan."
      : `Izin kanal ${channel} dicabut.`,
  );
}

export async function archiveAction(
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const actor = await actorOrNull();
  if (!actor) return errorState("UNAUTHENTICATED", "Sesi berakhir. Silakan masuk lagi.");

  const entryId = text(formData, "entryId");
  const result = await getCmsStore().update((state) =>
    archiveEntry(
      state,
      actor,
      { entryId, reason: text(formData, "reason") },
      new Date().toISOString(),
    ),
  );
  if (!result.ok) return failureToState(result);

  revalidateAdminEntry(entryId);
  return okState("Entri diarsipkan; seluruh izin kanal ditutup.");
}

export async function restoreAction(
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const actor = await actorOrNull();
  if (!actor) return errorState("UNAUTHENTICATED", "Sesi berakhir. Silakan masuk lagi.");

  const entryId = text(formData, "entryId");
  const result = await getCmsStore().update((state) =>
    restoreArchived(state, actor, entryId, new Date().toISOString()),
  );
  if (!result.ok) return failureToState(result);

  revalidateAdminEntry(entryId);
  return okState(
    `Dipulihkan sebagai draf versi konten ${result.data.entry.contentVersion}. Silakan ajukan review ulang.`,
    { revision: result.data.entry.revision },
  );
}

/* ------------------------------------------------------------------ */
/* Playlist (CMS-05)                                                   */
/* ------------------------------------------------------------------ */

export async function savePlaylistAction(
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const actor = await actorOrNull();
  if (!actor) return errorState("UNAUTHENTICATED", "Sesi berakhir. Silakan masuk lagi.");

  const ordered: { entryId: string; order: number; active: boolean }[] = [];
  for (const key of formData.keys()) {
    if (!key.startsWith("order.")) continue;
    const entryId = key.slice("order.".length);
    const orderRaw = text(formData, key);
    const order = Number(orderRaw);
    if (!entryId || !orderRaw || !Number.isFinite(order)) continue;
    ordered.push({ entryId, order, active: formData.get(`active.${entryId}`) === "on" });
  }
  ordered.sort((a, b) => a.order - b.order || a.entryId.localeCompare(b.entryId));

  const result = await getCmsStore().update((state) =>
    savePlaylist(
      state,
      actor,
      {
        items: ordered.map((item) => ({ entryId: item.entryId, active: item.active })),
        expectedVersion: Number(text(formData, "expectedVersion")),
      },
      new Date().toISOString(),
    ),
  );
  if (!result.ok) return failureToState(result);

  revalidateAdminEntry();
  return okState(`Playlist disimpan (versi ${result.data.version}).`, {
    revision: result.data.version,
  });
}
