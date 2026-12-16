import { describe, expect, it } from "vitest";
import { SEED_STAFF, createInitialCmsState } from "@/lib/cms/store";
import type { CmsState, StaffUser } from "@/lib/cms/types";
import { createDraft, saveDraftAndSubmitForReview } from "@/lib/cms/workflow";

const editor = SEED_STAFF.find((staff) => staff.id === "staff-editor") as StaffUser;
const NOW = "2026-12-16T04:00:00.000Z";

function stateWithDraft(): CmsState {
  const result = createDraft(
    createInitialCmsState(),
    editor,
    {
      id: "draft-1",
      menuSlug: "our-history",
      collectionSlug: "milestones",
      kind: "article",
      title: { en: "Old Title", id: "Judul Lama" },
      shortSummary: { en: "Short summary", id: "Ringkasan" },
      narrative: { en: "Narrative", id: "Narasi" },
      year: 2010,
    },
    NOW,
  );
  if (!result.ok) throw new Error(result.message);
  return result.state;
}

function validInput(entryId: string, expectedRevision: number) {
  return {
    entryId,
    expectedRevision,
    menuSlug: "our-history",
    collectionSlug: "milestones",
    kind: "article" as const,
    title: { en: "NEW TITLE", id: "Judul Baru" },
    shortSummary: { en: "Short summary", id: "Ringkasan" },
    narrative: { en: "Narrative", id: "Narasi" },
    year: 2010,
  };
}

describe("B-04: Ajukan review menyimpan perubahan yang diketik lalu mengajukan", () => {
  it("menyimpan judul baru dan mengajukan review dalam satu operasi", () => {
    const state = stateWithDraft();
    const result = saveDraftAndSubmitForReview(state, editor, validInput("draft-1", 1), NOW);

    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.submitted).toBe(true);
    const entry = result.state.entries.find((item) => item.id === "draft-1");
    expect(entry?.status).toBe("in_review");
    expect(entry?.title.en).toBe("NEW TITLE");
    expect(entry?.revision).toBeGreaterThan(1);
  });

  it("bila validasi review gagal, ketikan tetap tersimpan sebagai draf", () => {
    const state = stateWithDraft();
    const result = saveDraftAndSubmitForReview(
      state,
      editor,
      {
        ...validInput("draft-1", 1),
        title: { en: "TITLE KEPT", id: "" },
        shortSummary: { en: "Short summary", id: "Ringkasan" },
      },
      NOW,
    );

    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.submitted).toBe(false);
    if (result.submitted) return;
    expect(result.fields.some((field) => field.field === "title.id")).toBe(true);
    const entry = result.state.entries.find((item) => item.id === "draft-1");
    expect(entry?.status).toBe("draft");
    expect(entry?.title.en).toBe("TITLE KEPT");
    expect(entry?.revision).toBe(2);
  });

  it("menolak revisi lama dengan CONFLICT tanpa mengubah state", () => {
    const state = stateWithDraft();
    const result = saveDraftAndSubmitForReview(state, editor, validInput("draft-1", 0), NOW);
    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.code).toBe("CONFLICT");
      expect(result.currentRevision).toBe(1);
    }
  });
});
