import { afterEach, describe, expect, it } from "vitest";
import { SEED_STAFF, createInitialCmsState } from "@/lib/cms/store";
import type { Channel, CmsEntry, CmsState, StaffUser } from "@/lib/cms/types";
import {
  addEntryImage,
  archiveEntry,
  createDraft,
  publishEntry,
  submitForReview,
  updateChannelPermission,
} from "@/lib/cms/workflow";
import { validateEntryForReview } from "@/lib/cms/validation";
import type { Entry as ContentEntry } from "@/lib/content/types";

const editor = SEED_STAFF.find((staff) => staff.id === "staff-editor") as StaffUser;
const publisher = SEED_STAFF.find((staff) => staff.id === "staff-publisher") as StaffUser;
const NOW = "2026-12-16T05:00:00.000Z";
const ORIGINAL_NAME_SEARCH = process.env.ALUMNI_NAME_SEARCH_ENABLED;

afterEach(() => {
  if (ORIGINAL_NAME_SEARCH === undefined) delete process.env.ALUMNI_NAME_SEARCH_ENABLED;
  else process.env.ALUMNI_NAME_SEARCH_ENABLED = ORIGINAL_NAME_SEARCH;
});

function draftState(overrides: Record<string, unknown> = {}): CmsState {
  const result = createDraft(
    createInitialCmsState(),
    editor,
    {
      id: "entry-1",
      menuSlug: "our-history",
      collectionSlug: "milestones",
      kind: "article",
      title: { en: "Title", id: "Judul" },
      shortSummary: { en: "Summary", id: "Ringkasan" },
      narrative: { en: "Narrative", id: "Narasi" },
      year: 2010,
      ...overrides,
    },
    NOW,
  );
  if (!result.ok) throw new Error(result.message);
  return result.state;
}

function reviewState(overrides: Record<string, unknown> = {}): { state: CmsState; entry: CmsEntry } {
  const state = draftState(overrides);
  const submitted = submitForReview(state, editor, "entry-1", NOW);
  if (!submitted.ok) throw new Error(JSON.stringify(submitted.fields));
  return { state: submitted.state, entry: submitted.data.entry };
}

function publishedState(): { state: CmsState; entry: CmsEntry } {
  const { state, entry } = reviewState();
  const published = publishEntry(
    state,
    publisher,
    { entryId: "entry-1", expectedRevision: entry.revision, evidence: { kiosk: "Surat 1" } },
    NOW,
  );
  if (!published.ok) throw new Error(published.message);
  return { state: published.state, entry: published.data.entry };
}

describe("I-03: alamat foto hanya path lokal", () => {
  it("menolak URL luar saat menambah foto", () => {
    const state = draftState();
    const result = addEntryImage(
      state,
      editor,
      {
        entryId: "entry-1",
        expectedRevision: 1,
        src: "https://evil.example/foto.png",
        alt: { en: "Alt", id: "Alt" },
        caption: { en: "Cap", id: "Cap" },
      },
      NOW,
    );
    expect(result.ok).toBe(false);
  });

  it("menerima path lokal yang diawali satu slash dan menolak double slash", () => {
    const state = draftState();
    const local = addEntryImage(
      state,
      editor,
      {
        entryId: "entry-1",
        expectedRevision: 1,
        src: "/samples/foto.jpg",
        alt: { en: "Alt", id: "Alt" },
        caption: { en: "Cap", id: "Cap" },
      },
      NOW,
    );
    expect(local.ok).toBe(true);

    const protocolRelative = addEntryImage(
      state,
      editor,
      {
        entryId: "entry-1",
        expectedRevision: 1,
        src: "//evil.example/foto.jpg",
        alt: { en: "Alt", id: "Alt" },
        caption: { en: "Cap", id: "Cap" },
      },
      NOW,
    );
    expect(protocolRelative.ok).toBe(false);
  });

  it("menolak URL luar yang sudah tersimpan saat validasi review", () => {
    const { entry } = reviewState();
    const errors = validateEntryForReview({
      ...entry,
      images: [
        {
          id: "img-1",
          src: "https://evil.example/foto.png",
          alt: { en: "Alt", id: "Alt" },
          caption: { en: "Cap", id: "Cap" },
        },
      ],
    });
    expect(errors.some((error) => error.field === "images.0.src")).toBe(true);
  });
});

describe("I-04: alasan pencabutan dan arsip disimpan privat di entri", () => {
  it("menyimpan alasan pencabutan galeri tanpa menulisnya ke audit", () => {
    const { state } = publishedState();
    const reason = "Permintaan keluarga alumni nomor 77";
    const granted = updateChannelPermission(
      state,
      publisher,
      { entryId: "entry-1", channel: "gallery", action: "grant", evidence: "Izin galeri" },
      NOW,
    );
    if (!granted.ok) throw new Error(granted.message);
    const result = updateChannelPermission(
      granted.state,
      publisher,
      { entryId: "entry-1", channel: "gallery", action: "revoke", reason },
      NOW,
    );
    expect(result.ok).toBe(true);
    if (!result.ok) return;
    const entry = result.state.entries.find((item) => item.id === "entry-1");
    expect(JSON.stringify(entry?.privateReasons ?? [])).toContain(reason);
    expect(JSON.stringify(result.state.audit)).not.toContain(reason);
  });

  it("menyimpan alasan pengarsipan dan pencabutan kiosk di entri", () => {
    const { state } = publishedState();
    const reason = "Materi ditarik karena revisi pribadi";
    const result = updateChannelPermission(
      state,
      publisher,
      { entryId: "entry-1", channel: "kiosk", action: "revoke", reason },
      NOW,
    );
    expect(result.ok).toBe(true);
    if (!result.ok) return;
    const entry = result.state.entries.find((item) => item.id === "entry-1");
    expect(entry?.status).toBe("archived");
    expect(JSON.stringify(entry?.privateReasons ?? [])).toContain(reason);
    expect(JSON.stringify(result.state.audit)).not.toContain(reason);
  });

  it("archiveEntry juga menyimpan alasan di entri, bukan audit", () => {
    const { state } = publishedState();
    const reason = "Alasan arsip rahasia 88";
    const result = archiveEntry(state, publisher, { entryId: "entry-1", reason }, NOW);
    expect(result.ok).toBe(true);
    if (!result.ok) return;
    const entry = result.state.entries.find((item) => item.id === "entry-1");
    expect(JSON.stringify(entry?.privateReasons ?? [])).toContain(reason);
    expect(JSON.stringify(result.state.audit)).not.toContain(reason);
  });
});

describe("I-06: kanal dari form divalidasi terhadap daftar", () => {
  it("menolak kanal yang tidak dikenal", () => {
    const { state } = publishedState();
    const result = updateChannelPermission(
      state,
      publisher,
      { entryId: "entry-1", channel: "foo" as Channel, action: "grant", evidence: "bukti" },
      NOW,
    );
    expect(result.ok).toBe(false);
  });

  it("menolak pemberian izin Pencarian Nama saat flag P1 mati", () => {
    delete process.env.ALUMNI_NAME_SEARCH_ENABLED;
    const { state } = publishedState();
    const result = updateChannelPermission(
      state,
      publisher,
      { entryId: "entry-1", channel: "nameSearch", action: "grant", evidence: "bukti" },
      NOW,
    );
    expect(result.ok).toBe(false);
  });
});

describe("I-07: publish memeriksa revisi yang dilihat Publisher", () => {
  it("menolak publish bila revisi sudah berubah (CONFLICT)", () => {
    const { state, entry } = reviewState();
    const result = publishEntry(
      state,
      publisher,
      { entryId: "entry-1", expectedRevision: entry.revision - 1, evidence: { kiosk: "Surat 1" } },
      NOW,
    );
    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.code).toBe("CONFLICT");
      expect(result.currentRevision).toBe(entry.revision);
    }
  });

  it("menerbitkan bila revisi cocok", () => {
    const { state, entry } = reviewState();
    const result = publishEntry(
      state,
      publisher,
      { entryId: "entry-1", expectedRevision: entry.revision, evidence: { kiosk: "Surat 1" } },
      NOW,
    );
    expect(result.ok).toBe(true);
  });
});

describe("I-08: alt dan caption dwibahasa wajib untuk semua foto (BR-02)", () => {
  const base: Pick<
    ContentEntry,
    "id" | "menuSlug" | "collectionSlug" | "kind" | "title" | "shortSummary" | "narrative" | "year" | "images"
  > = {
    id: "entry-1",
    menuSlug: "our-history",
    collectionSlug: "milestones",
    kind: "article",
    title: { en: "Title", id: "Judul" },
    shortSummary: { en: "Summary", id: "Ringkasan" },
    narrative: { en: "Narrative", id: "Narasi" },
    year: 2010,
    images: [],
  };

  it("artikel berfoto tanpa alt ID ditolak", () => {
    const errors = validateEntryForReview({
      ...base,
      images: [
        {
          id: "img-1",
          src: "/samples/a.jpg",
          alt: { en: "Alt", id: "" },
          caption: { en: "Cap", id: "Cap" },
        },
      ],
    });
    expect(errors.some((error) => error.field === "images.0.alt.id")).toBe(true);
  });

  it("foto dengan caption ID kosong ditolak walau alt lengkap", () => {
    const errors = validateEntryForReview({
      ...base,
      images: [
        {
          id: "img-1",
          src: "/samples/a.jpg",
          alt: { en: "Alt", id: "Alt" },
          caption: { en: "Cap", id: "" },
        },
      ],
    });
    expect(errors.some((error) => error.field === "images.0.caption.id")).toBe(true);
  });

  it("artikel berfoto lengkap alt dan caption EN/ID lolos", () => {
    const errors = validateEntryForReview({
      ...base,
      images: [
        {
          id: "img-1",
          src: "/samples/a.jpg",
          alt: { en: "Alt", id: "Alt" },
          caption: { en: "Cap", id: "Cap" },
        },
      ],
    });
    expect(errors).toEqual([]);
  });
});
