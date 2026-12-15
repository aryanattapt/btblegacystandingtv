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
import type { Channel, DraftInput, StaffUser } from "@/lib/cms/types";
import { findMenuSlugForCollection } from "@/lib/cms/validation";
import {
  addEntryImage,
  archiveEntry,
  createDraft,
  publishEntry,
  removeEntryImage,
  restoreArchived,
  returnToDraft,
  saveDraft,
  savePlaylist,
  submitForReview,
  updateChannelPermission,
  type CmsFailure,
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
/* Login / logout (CMS-01, mock OIDC sampai D-02 selesai)              */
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

  const state = await getCmsStore().read();
  const result = createDraft(state, actor, input, new Date().toISOString());
  if (!result.ok) return failureToState(result);

  await getCmsStore().write(result.state);
  revalidateAdminEntry(result.data.entry.id);
  return okState("Draf dibuat.", { redirectTo: `/admin/entries/${result.data.entry.id}` });
}

export async function draftAction(
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const actor = await actorOrNull();
  if (!actor) return errorState("UNAUTHENTICATED", "Sesi berakhir. Silakan masuk lagi.");

  const entryId = text(formData, "entryId");
  const expectedRevision = Number(text(formData, "expectedRevision"));
  const intent = text(formData, "intent");
  const now = new Date().toISOString();
  const store = getCmsStore();
  const state = await store.read();

  if (intent === "submit") {
    const submitted = submitForReview(state, actor, entryId, now);
    if (!submitted.ok) return failureToState(submitted);
    await store.write(submitted.state);
    revalidateAdminEntry(entryId);
    return okState("Draf diajukan untuk review Publisher.", {
      revision: submitted.data.entry.revision,
    });
  }

  const collectionSlug = text(formData, "collectionSlug");
  const saved = saveDraft(
    state,
    actor,
    {
      entryId,
      expectedRevision,
      menuSlug: findMenuSlugForCollection(collectionSlug) ?? "",
      collectionSlug,
      kind: text(formData, "kind") === "album" ? "album" : "article",
      title: bilingual(formData, "title"),
      shortSummary: bilingual(formData, "shortSummary"),
      narrative: bilingual(formData, "narrative"),
      year: numberOrNull(text(formData, "year")),
    },
    now,
  );
  if (!saved.ok) return failureToState(saved);

  await store.write(saved.state);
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
  const store = getCmsStore();
  const state = await store.read();
  const result = addEntryImage(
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
  );
  if (!result.ok) return failureToState(result);

  await store.write(result.state);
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
  const store = getCmsStore();
  const state = await store.read();
  const result = removeEntryImage(
    state,
    actor,
    {
      entryId,
      imageId: text(formData, "imageId"),
      expectedRevision: Number(text(formData, "expectedRevision")),
    },
    new Date().toISOString(),
  );
  if (!result.ok) return failureToState(result);

  await store.write(result.state);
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
  const store = getCmsStore();
  const state = await store.read();
  const result = publishEntry(
    state,
    actor,
    {
      entryId,
      evidence: {
        kiosk: text(formData, "kioskEvidence"),
        gallery: text(formData, "galleryEvidence") || null,
      },
    },
    new Date().toISOString(),
  );
  if (!result.ok) return failureToState(result);

  await store.write(result.state);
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
  const store = getCmsStore();
  const state = await store.read();
  const result = returnToDraft(
    state,
    actor,
    { entryId, note: text(formData, "note") },
    new Date().toISOString(),
  );
  if (!result.ok) return failureToState(result);

  await store.write(result.state);
  revalidateAdminEntry(entryId);
  return okState("Dikembalikan ke draf.");
}

export async function grantChannelAction(
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const actor = await actorOrNull();
  if (!actor) return errorState("UNAUTHENTICATED", "Sesi berakhir. Silakan masuk lagi.");

  const entryId = text(formData, "entryId");
  const channel = text(formData, "channel") as Channel;
  const store = getCmsStore();
  const state = await store.read();
  const result = updateChannelPermission(
    state,
    actor,
    { entryId, channel, action: "grant", evidence: text(formData, "evidence") },
    new Date().toISOString(),
  );
  if (!result.ok) return failureToState(result);

  await store.write(result.state);
  revalidateAdminEntry(entryId);
  return okState(`Izin kanal ${channel} ditambahkan.`);
}

export async function revokeChannelAction(
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const actor = await actorOrNull();
  if (!actor) return errorState("UNAUTHENTICATED", "Sesi berakhir. Silakan masuk lagi.");

  const entryId = text(formData, "entryId");
  const channel = text(formData, "channel") as Channel;
  const store = getCmsStore();
  const state = await store.read();
  const result = updateChannelPermission(
    state,
    actor,
    { entryId, channel, action: "revoke", reason: text(formData, "reason") },
    new Date().toISOString(),
  );
  if (!result.ok) return failureToState(result);

  await store.write(result.state);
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
  const store = getCmsStore();
  const state = await store.read();
  const result = archiveEntry(
    state,
    actor,
    { entryId, reason: text(formData, "reason") },
    new Date().toISOString(),
  );
  if (!result.ok) return failureToState(result);

  await store.write(result.state);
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
  const store = getCmsStore();
  const state = await store.read();
  const result = restoreArchived(state, actor, entryId, new Date().toISOString());
  if (!result.ok) return failureToState(result);

  await store.write(result.state);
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

  const store = getCmsStore();
  const state = await store.read();
  const entryIds = new Set(state.entries.map((entry) => entry.id));

  const items: { entryId: string; order: number; active: boolean }[] = [];
  for (const entryId of entryIds) {
    const orderRaw = text(formData, `order.${entryId}`);
    if (!orderRaw) continue;
    const order = Number(orderRaw);
    if (!Number.isFinite(order)) continue;
    items.push({
      entryId,
      order,
      active: formData.get(`active.${entryId}`) === "on",
    });
  }
  items.sort((a, b) => a.order - b.order || a.entryId.localeCompare(b.entryId));

  const result = savePlaylist(
    state,
    actor,
    {
      items: items.map((item) => ({ entryId: item.entryId, active: item.active })),
      expectedVersion: Number(text(formData, "expectedVersion")),
    },
    new Date().toISOString(),
  );
  if (!result.ok) return failureToState(result);

  await store.write(result.state);
  revalidateAdminEntry();
  return okState(`Playlist disimpan (versi ${result.data.version}).`, { revision: result.data.version });
}
