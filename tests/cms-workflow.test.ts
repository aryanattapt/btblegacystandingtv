import { describe, expect, it } from "vitest";
import { SEED_STAFF, createInitialCmsState } from "@/lib/cms/store";
import type { CmsEntry, CmsState, DraftInput, StaffUser } from "@/lib/cms/types";
import {
  addEntryImage,
  archiveEntry,
  createDraft,
  publishEntry,
  removeEntryImage,
  resolveActivePlaylist,
  restoreArchived,
  returnToDraft,
  saveDraft,
  savePlaylist,
  submitForReview,
  updateChannelPermission,
} from "@/lib/cms/workflow";
import { createCmsContentRepository } from "@/lib/cms/content-repository";
import { createMemoryCmsStore } from "@/lib/cms/store";

const editor = SEED_STAFF.find((staff) => staff.id === "staff-editor") as StaffUser;
const publisher = SEED_STAFF.find((staff) => staff.id === "staff-publisher") as StaffUser;
const inactive = SEED_STAFF.find((staff) => staff.id === "staff-nonaktif") as StaffUser;

const NOW = "2026-12-12T08:00:00.000Z";
const LATER = "2026-12-12T09:00:00.000Z";

function draftInput(overrides: Partial<DraftInput> = {}): DraftInput {
  return {
    id: "science-wing-2010",
    menuSlug: "our-history",
    collectionSlug: "milestones",
    kind: "article",
    title: { en: "Science Wing Opens", id: "Sayap Sains Dibuka" },
    shortSummary: { en: "Three laboratories joined the campus.", id: "Tiga laboratorium bergabung." },
    narrative: { en: "Full narrative in English.", id: "Narasi lengkap dalam Bahasa Indonesia." },
    year: 2010,
    ...overrides,
  };
}

function stateWithDraft(input: Partial<DraftInput> = {}): { state: CmsState; entry: CmsEntry } {
  const result = createDraft(createInitialCmsState(), editor, draftInput(input), NOW);
  if (!result.ok) throw new Error(`createDraft gagal: ${result.message}`);
  return { state: result.state, entry: result.data.entry };
}

function stateWithReviewEntry(input: Partial<DraftInput> = {}): { state: CmsState; entry: CmsEntry } {
  const { state: afterDraft, entry } = stateWithDraft(input);
  const submitted = submitForReview(afterDraft, editor, entry.id, NOW);
  if (!submitted.ok) throw new Error(`submit gagal: ${JSON.stringify(submitted.fields)}`);
  return { state: submitted.state, entry: submitted.data.entry };
}

function stateWithPublishedEntry(input: Partial<DraftInput> = {}): { state: CmsState; entry: CmsEntry } {
  const { state: afterReview, entry } = stateWithReviewEntry(input);
  const published = publishEntry(
    afterReview,
    publisher,
    { entryId: entry.id, expectedRevision: entry.revision, evidence: { kiosk: "Surat izin 001/K/2026" } },
    NOW,
  );
  if (!published.ok) throw new Error(`publish gagal: ${published.message}`);
  return { state: published.state, entry: published.data.entry };
}

describe("draf CMS (AC-07.1, AC-07.5)", () => {
  it("menyimpan draf baru berstatus draft dengan revisi 1 dan audit", () => {
    const { state, entry } = stateWithDraft();
    expect(entry.status).toBe("draft");
    expect(entry.revision).toBe(1);
    expect(entry.contentVersion).toBe(1);
    expect(state.audit.at(-1)?.action).toBe("draft.created");
  });

  it("menolak slug yang salah, koleksi yang bukan milik menu, dan slug ganda", () => {
    const badSlug = createDraft(createInitialCmsState(), editor, draftInput({ id: "Ada Spasi" }), NOW);
    expect(badSlug.ok).toBe(false);
    if (!badSlug.ok) {
      expect(badSlug.code).toBe("VALIDATION_FAILED");
      expect(badSlug.fields?.some((error) => error.field === "id")).toBe(true);
    }

    const wrongCollection = createDraft(
      createInitialCmsState(),
      editor,
      draftInput({ menuSlug: "memories", collectionSlug: "milestones" }),
      NOW,
    );
    expect(wrongCollection.ok).toBe(false);
    if (!wrongCollection.ok) {
      expect(wrongCollection.fields?.some((error) => error.field === "collectionSlug")).toBe(true);
    }

    const { state } = stateWithDraft();
    const duplicate = createDraft(state, editor, draftInput(), LATER);
    expect(duplicate.ok).toBe(false);
    if (!duplicate.ok) {
      expect(duplicate.fields?.some((error) => error.field === "id")).toBe(true);
    }
  });

  it("menolak akun staf nonaktif", () => {
    const result = createDraft(createInitialCmsState(), inactive, draftInput(), NOW);
    expect(result.ok).toBe(false);
    if (!result.ok) expect(result.code).toBe("FORBIDDEN");
  });

  it("menyimpan ulang draf dan menaikkan revisi", () => {
    const { state, entry } = stateWithDraft();
    const saved = saveDraft(
      state,
      editor,
      { ...draftInput(), entryId: entry.id, expectedRevision: 1, title: { en: "Updated", id: "Diperbarui" } },
      LATER,
    );
    expect(saved.ok).toBe(true);
    if (saved.ok) {
      expect(saved.data.entry.revision).toBe(2);
      expect(saved.data.entry.title.en).toBe("Updated");
    }
  });

  it("menolak simpan dengan revisi lama (409 CONFLICT)", () => {
    const { state, entry } = stateWithDraft();
    const first = saveDraft(state, editor, { ...draftInput(), entryId: entry.id, expectedRevision: 1 }, LATER);
    expect(first.ok).toBe(true);
    if (!first.ok) return;

    const stale = saveDraft(
      first.state,
      editor,
      { ...draftInput(), entryId: entry.id, expectedRevision: 1 },
      LATER,
    );
    expect(stale.ok).toBe(false);
    if (!stale.ok) {
      expect(stale.code).toBe("CONFLICT");
      expect(stale.currentRevision).toBe(2);
    }
  });

  it("menolak ringkasan TV lebih dari 120 karakter", () => {
    const long = "a".repeat(121);
    const result = createDraft(
      createInitialCmsState(),
      editor,
      draftInput({ shortSummary: { en: long, id: "Pendek" } }),
      NOW,
    );
    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.fields?.some((error) => error.field === "shortSummary.en")).toBe(true);
    }
  });

  it("menolak menyunting entri yang sedang direview", () => {
    const { state, entry } = stateWithReviewEntry();
    const saved = saveDraft(state, editor, { ...draftInput(), entryId: entry.id, expectedRevision: entry.revision }, LATER);
    expect(saved.ok).toBe(false);
    if (!saved.ok) expect(saved.code).toBe("INVALID_STATE");
  });

  it("mengelola foto draf: tambah dan lepas", () => {
    const { state, entry } = stateWithDraft();
    const added = addEntryImage(
      state,
      editor,
      {
        entryId: entry.id,
        expectedRevision: 1,
        src: "/samples/a.jpg",
        alt: { en: "Lab", id: "Laboratorium" },
        caption: { en: "New lab", id: "Lab baru" },
      },
      LATER,
    );
    expect(added.ok).toBe(true);
    if (!added.ok) return;
    expect(added.data.entry.images).toHaveLength(1);

    const removed = removeEntryImage(
      added.state,
      editor,
      { entryId: entry.id, imageId: "img-1", expectedRevision: added.data.entry.revision },
      LATER,
    );
    expect(removed.ok).toBe(true);
    if (removed.ok) expect(removed.data.entry.images).toHaveLength(0);
  });
});

describe("ajukan review (AC-07.3)", () => {
  it("menolak dengan daftar kolom kurang bila EN/ID belum lengkap", () => {
    const { state, entry } = stateWithDraft({
      title: { en: "", id: "Hanya Indonesia" },
      shortSummary: { en: "Only English", id: "" },
    });
    const result = submitForReview(state, editor, entry.id, LATER);
    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.code).toBe("VALIDATION_FAILED");
      const fields = result.fields?.map((error) => error.field) ?? [];
      expect(fields).toContain("title.en");
      expect(fields).toContain("shortSummary.id");
    }
  });

  it("mewajibkan angkatan untuk class-photos dan graduation-memories", () => {
    const { state, entry } = stateWithDraft({
      menuSlug: "alumni-gallery",
      collectionSlug: "class-photos",
      year: null,
    });
    const result = submitForReview(state, editor, entry.id, LATER);
    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.fields?.some((error) => error.field === "year")).toBe(true);
    }
  });

  it("mewajibkan minimal satu foto beralt dwibahasa untuk album", () => {
    const { state, entry } = stateWithDraft({
      menuSlug: "alumni-gallery",
      collectionSlug: "class-photos",
      kind: "album",
      year: 2006,
    });
    const noImage = submitForReview(state, editor, entry.id, LATER);
    expect(noImage.ok).toBe(false);
    if (!noImage.ok) {
      expect(noImage.fields?.some((error) => error.field === "images")).toBe(true);
    }

    const added = addEntryImage(
      state,
      editor,
      {
        entryId: entry.id,
        expectedRevision: entry.revision,
        src: null,
        alt: { en: "Class photo", id: "" },
        caption: { en: "Courtyard", id: "Halaman" },
      },
      LATER,
    );
    expect(added.ok).toBe(true);
    if (!added.ok) return;
    const missingAlt = submitForReview(added.state, editor, entry.id, LATER);
    expect(missingAlt.ok).toBe(false);
    if (!missingAlt.ok) {
      expect(missingAlt.fields?.some((error) => error.field === "images.0.alt.id")).toBe(true);
    }
  });

  it("mengubah status ke in_review dan mencatat audit saat lengkap", () => {
    const { state, entry } = stateWithReviewEntry();
    expect(entry.status).toBe("in_review");
    expect(state.audit.at(-1)?.action).toBe("review.submitted");
  });
});

describe("review & publish (AC-08)", () => {
  it("menolak Editor yang mencoba menerbitkan (403 FORBIDDEN)", () => {
    const { state, entry } = stateWithReviewEntry();
    const result = publishEntry(state, editor, { entryId: entry.id, expectedRevision: entry.revision, evidence: { kiosk: "Surat" } }, LATER);
    expect(result.ok).toBe(false);
    if (!result.ok) expect(result.code).toBe("FORBIDDEN");
  });

  it("menolak publish tanpa bukti izin kiosk (422 PUBLISH_BLOCKED)", () => {
    const { state, entry } = stateWithReviewEntry();
    const result = publishEntry(state, publisher, { entryId: entry.id, expectedRevision: entry.revision, evidence: { kiosk: "   " } }, LATER);
    expect(result.ok).toBe(false);
    if (!result.ok) expect(result.code).toBe("PUBLISH_BLOCKED");
    expect(state.entries.find((item) => item.id === entry.id)?.status).toBe("in_review");
  });

  it("menerbitkan dengan izin kiosk dan gallery, tanpa menulis bukti izin ke audit", () => {
    const { state, entry } = stateWithReviewEntry();
    const evidenceText = "Surat izin 007/K/2026";
    const result = publishEntry(
      state,
      publisher,
      { entryId: entry.id, expectedRevision: entry.revision, evidence: { kiosk: evidenceText, gallery: "Formulir galeri 12/G" } },
      LATER,
    );
    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.data.entry.status).toBe("published");
    expect(result.data.entry.permissions.kiosk?.evidence).toBe(evidenceText);
    expect(result.data.entry.permissions.gallery).toBeDefined();
    const auditText = JSON.stringify(result.state.audit);
    expect(auditText).not.toContain(evidenceText);
    expect(auditText).not.toContain("Formulir galeri 12/G");
  });

  it("mengembalikan ke draf dengan catatan; Editor ditolak", () => {
    const { state, entry } = stateWithReviewEntry();
    const forbidden = returnToDraft(state, editor, { entryId: entry.id, note: "Perbaiki" }, LATER);
    expect(forbidden.ok).toBe(false);

    const noNote = returnToDraft(state, publisher, { entryId: entry.id, note: " " }, LATER);
    expect(noNote.ok).toBe(false);

    const returned = returnToDraft(state, publisher, { entryId: entry.id, note: "Lengkapi caption" }, LATER);
    expect(returned.ok).toBe(true);
    if (returned.ok) {
      expect(returned.data.entry.status).toBe("draft");
      expect(returned.data.entry.reviewNote).toBe("Lengkapi caption");
    }
  });

  it("mencabut izin gallery ikut mencabut nameSearch dan alasan wajib diisi", () => {
    process.env.ALUMNI_NAME_SEARCH_ENABLED = "true";
    const { state, entry } = stateWithPublishedEntry();
    const granted = updateChannelPermission(state, publisher, { entryId: entry.id, channel: "nameSearch", action: "grant", evidence: "Bukti NS" }, LATER);
    expect(granted.ok).toBe(true);
    if (!granted.ok) return;
    const grantedGallery = updateChannelPermission(granted.state, publisher, { entryId: entry.id, channel: "gallery", action: "grant", evidence: "Bukti G" }, LATER);
    expect(grantedGallery.ok).toBe(true);
    if (!grantedGallery.ok) return;

    const noReason = updateChannelPermission(grantedGallery.state, publisher, { entryId: entry.id, channel: "gallery", action: "revoke", reason: "" }, LATER);
    expect(noReason.ok).toBe(false);

    const revoked = updateChannelPermission(grantedGallery.state, publisher, { entryId: entry.id, channel: "gallery", action: "revoke", reason: "Permintaan keluarga" }, LATER);
    expect(revoked.ok).toBe(true);
    if (revoked.ok) {
      expect(revoked.data.entry.status).toBe("published");
      expect(revoked.data.entry.permissions.gallery).toBeUndefined();
      expect(revoked.data.entry.permissions.nameSearch).toBeUndefined();
      expect(revoked.data.entry.permissions.kiosk).toBeDefined();
    }
  });

  it("mencabut izin kiosk mengarsipkan entri dan menutup semua izin", () => {
    const { state, entry } = stateWithPublishedEntry();
    const withGallery = updateChannelPermission(state, publisher, { entryId: entry.id, channel: "gallery", action: "grant", evidence: "Bukti G" }, LATER);
    expect(withGallery.ok).toBe(true);
    if (!withGallery.ok) return;
    const revoked = updateChannelPermission(withGallery.state, publisher, { entryId: entry.id, channel: "kiosk", action: "revoke", reason: "Materi ditarik" }, LATER);
    expect(revoked.ok).toBe(true);
    if (revoked.ok) {
      expect(revoked.data.entry.status).toBe("archived");
      expect(revoked.data.entry.permissions).toEqual({});
    }
  });

  it("mengarsipkan entri dan memulihkannya sebagai draf dengan contentVersion +1 tanpa izin lama", () => {
    const { state, entry } = stateWithPublishedEntry();
    const archived = archiveEntry(state, publisher, { entryId: entry.id, reason: "Revisi besar" }, LATER);
    expect(archived.ok).toBe(true);
    if (!archived.ok) return;
    expect(archived.data.entry.status).toBe("archived");
    expect(archived.data.entry.permissions).toEqual({});

    const restored = restoreArchived(archived.state, publisher, entry.id, LATER);
    expect(restored.ok).toBe(true);
    if (restored.ok) {
      expect(restored.data.entry.status).toBe("draft");
      expect(restored.data.entry.contentVersion).toBe(2);
      expect(restored.data.entry.permissions).toEqual({});
    }
  });
});

describe("playlist mode idle (US-09)", () => {
  function publishedAlbumState(id: string): { state: CmsState; entry: CmsEntry } {
    const { state: afterDraft, entry } = stateWithDraft({
      id,
      menuSlug: "alumni-gallery",
      collectionSlug: "class-photos",
      kind: "album",
      year: 2006,
    });
    const withImage = addEntryImage(
      afterDraft,
      editor,
      {
        entryId: entry.id,
        expectedRevision: entry.revision,
        src: "/samples/class.jpg",
        alt: { en: "Class photo", id: "Foto kelas" },
        caption: { en: "Courtyard", id: "Halaman" },
      },
      NOW,
    );
    if (!withImage.ok) throw new Error("gagal menambah foto");
    const submitted = submitForReview(withImage.state, editor, entry.id, NOW);
    if (!submitted.ok) throw new Error("gagal submit");
    const published = publishEntry(
      submitted.state,
      publisher,
      { entryId: entry.id, expectedRevision: submitted.data.entry.revision, evidence: { kiosk: "Surat izin" } },
      NOW,
    );
    if (!published.ok) throw new Error("gagal publish");
    return { state: published.state, entry: published.data.entry };
  }

  it("menolak Editor dan menolak versi playlist yang tertinggal (409)", () => {
    const { state, entry } = publishedAlbumState("class-photos-2006");
    const byEditor = savePlaylist(state, editor, { items: [{ entryId: entry.id, active: true }], expectedVersion: 0 }, LATER);
    expect(byEditor.ok).toBe(false);
    if (!byEditor.ok) expect(byEditor.code).toBe("FORBIDDEN");

    const first = savePlaylist(state, publisher, { items: [{ entryId: entry.id, active: true }], expectedVersion: 0 }, LATER);
    expect(first.ok).toBe(true);
    if (!first.ok) return;
    const stale = savePlaylist(first.state, publisher, { items: [{ entryId: entry.id, active: true }], expectedVersion: 0 }, LATER);
    expect(stale.ok).toBe(false);
    if (!stale.ok) expect(stale.code).toBe("CONFLICT");
  });

  it("menolak entri ganda dan entri yang tidak memenuhi syarat", () => {
    const { state, entry } = publishedAlbumState("class-photos-2006");
    const duplicate = savePlaylist(
      state,
      publisher,
      { items: [{ entryId: entry.id, active: true }, { entryId: entry.id, active: false }], expectedVersion: 0 },
      LATER,
    );
    expect(duplicate.ok).toBe(false);

    const draftState = stateWithDraft();
    const ineligible = savePlaylist(draftState.state, publisher, { items: [{ entryId: draftState.entry.id, active: true }], expectedVersion: 0 }, LATER);
    expect(ineligible.ok).toBe(false);
  });

  it("otomatis melewatkan entri yang dicabut izin kiosk atau diarsipkan (AC-09.2)", () => {
    const { state, entry } = publishedAlbumState("class-photos-2006");
    const saved = savePlaylist(state, publisher, { items: [{ entryId: entry.id, active: true }], expectedVersion: 0 }, LATER);
    expect(saved.ok).toBe(true);
    if (!saved.ok) return;
    expect(resolveActivePlaylist(saved.state).map((item) => item.id)).toEqual([entry.id]);

    const revoked = updateChannelPermission(saved.state, publisher, { entryId: entry.id, channel: "kiosk", action: "revoke", reason: "Ditarik" }, LATER);
    expect(revoked.ok).toBe(true);
    if (revoked.ok) expect(resolveActivePlaylist(revoked.state)).toEqual([]);
  });
});

describe("konten CMS menjadi bahan TV & Galeri (BR-04)", () => {
  it("hanya entri published berizin kiosk yang muncul, galeri mengikuti izin gallery", async () => {
    const { state, entry } = stateWithPublishedEntry();
    const store = createMemoryCmsStore(state);
    const repository = createCmsContentRepository(store);

    const listed = await repository.getEntry(entry.id);
    expect(listed?.id).toBe(entry.id);
    expect(listed?.galleryAllowed).toBe(false);
    expect((await repository.listAll()).map((item) => item.id)).toEqual([entry.id]);

    const withGallery = updateChannelPermission(state, publisher, { entryId: entry.id, channel: "gallery", action: "grant", evidence: "Bukti G" }, LATER);
    expect(withGallery.ok).toBe(true);
    if (!withGallery.ok) return;
    await store.write(withGallery.state);
    expect((await repository.getEntry(entry.id))?.galleryAllowed).toBe(true);

    const archived = archiveEntry(withGallery.state, publisher, { entryId: entry.id, reason: "Tarik" }, LATER);
    expect(archived.ok).toBe(true);
    if (!archived.ok) return;
    await store.write(archived.state);
    await expect(repository.getEntry(entry.id)).resolves.toBeNull();
    await expect(repository.listAll()).resolves.toEqual([]);
  });
});
