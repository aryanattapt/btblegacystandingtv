import { mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import { createFileCmsStore, createInitialCmsState, resolveCmsDataFile } from "@/lib/cms/store";
import { createDraft, updateChannelPermission } from "@/lib/cms/workflow";
import type { StaffUser } from "@/lib/cms/types";

const ORIGINAL_ENV = process.env.CMS_DATA_FILE;
const dirs: string[] = [];

afterEach(async () => {
  if (ORIGINAL_ENV === undefined) delete process.env.CMS_DATA_FILE;
  else process.env.CMS_DATA_FILE = ORIGINAL_ENV;
  await Promise.all(dirs.splice(0).map((dir) => rm(dir, { recursive: true, force: true })));
});

const editor: StaffUser = {
  id: "staff-editor",
  email: "editor@btb.sch.id",
  displayName: "Editor",
  role: "editor",
  active: true,
};
const publisher: StaffUser = {
  id: "staff-publisher",
  email: "publisher@btb.sch.id",
  displayName: "Publisher",
  role: "publisher",
  active: true,
};

const NOW = "2026-12-16T03:00:00.000Z";

function draftInput(id: string) {
  return {
    id,
    menuSlug: "our-history",
    collectionSlug: "milestones",
    kind: "article" as const,
    title: { en: "Title", id: "Judul" },
    shortSummary: { en: "Summary", id: "Ringkasan" },
    narrative: { en: "Narrative", id: "Narasi" },
    year: 2010,
  };
}

describe("I-01: CMS_DATA_FILE kosong memakai nilai bawaan", () => {
  it("mengabaikan string kosong atau spasi", () => {
    const cwd = join("E:", "project");
    expect(resolveCmsDataFile(undefined, cwd)).toBe(join(cwd, ".data", "cms.json"));
    expect(resolveCmsDataFile("", cwd)).toBe(join(cwd, ".data", "cms.json"));
    expect(resolveCmsDataFile("   ", cwd)).toBe(join(cwd, ".data", "cms.json"));
    expect(resolveCmsDataFile("E:\data\cms.json", cwd)).toBe("E:\data\cms.json");
  });
});

describe("B-02: update store mengantrekan read-modify-write", () => {
  it("pencabutan izin bersamaan dengan pembuatan draf tidak saling menimpa", async () => {
    const dir = await mkdtemp(join(tmpdir(), "btb-cms-b02-"));
    dirs.push(dir);
    const filePath = join(dir, "cms.json");
    const store = createFileCmsStore(filePath);

    // Siapkan satu entri tayang berizin kiosk.
    let seed = createInitialCmsState();
    const created = createDraft(seed, editor, draftInput("published-1"), NOW);
    if (!created.ok) throw new Error(created.message);
    seed = created.state;
    const published = updateChannelPermission(
      { ...seed, entries: seed.entries.map((entry) => ({ ...entry, status: "published" as const, permissions: { kiosk: { evidence: "bukti", grantedAt: NOW, grantedBy: publisher.id } } })) },
      publisher,
      { entryId: "published-1", channel: "gallery", action: "grant", evidence: "bukti galeri" },
      NOW,
    );
    if (!published.ok) throw new Error(published.message);
    await store.write(published.state);

    const rounds = 20;
    const results = await Promise.all(
      Array.from({ length: rounds }, async (_, index) => {
        const revoke = store.update((state) =>
          updateChannelPermission(
            state,
            publisher,
            { entryId: "published-1", channel: "kiosk", action: "revoke", reason: `alasan-${index}` },
            NOW,
          ),
        );
        const draft = store.update((state) => createDraft(state, editor, draftInput(`new-draft-${index}`), NOW));
        return Promise.all([revoke, draft]);
      }),
    );

    const revokeOk = results.filter(([revoke]) => revoke.ok).length;
    const draftOk = results.filter(([, draft]) => draft.ok).length;
    expect(revokeOk).toBe(1);
    expect(draftOk).toBe(rounds);

    const final = await store.read();
    const target = final.entries.find((entry) => entry.id === "published-1");
    expect(target?.status).toBe("archived");
    expect(target?.permissions).toEqual({});
    const createdIds = final.entries.filter((entry) => entry.id.startsWith("new-draft-")).map((entry) => entry.id);
    expect(createdIds).toHaveLength(rounds);
  });

  it("dua puluh draf bersamaan semuanya tersimpan tanpa ENOENT", async () => {
    const dir = await mkdtemp(join(tmpdir(), "btb-cms-b02b-"));
    dirs.push(dir);
    const store = createFileCmsStore(join(dir, "cms.json"));

    const results = await Promise.all(
      Array.from({ length: 20 }, (_, index) =>
        store.update((state) => createDraft(state, editor, draftInput(`concurrent-${index}`), NOW)),
      ),
    );
    expect(results.every((result) => result.ok)).toBe(true);
    const final = await store.read();
    expect(final.entries).toHaveLength(20);
  });

  it("mutasi yang gagal tidak menimpa perubahan mutasi lain yang sukses", async () => {
    const dir = await mkdtemp(join(tmpdir(), "btb-cms-b02c-"));
    dirs.push(dir);
    const store = createFileCmsStore(join(dir, "cms.json"));
    const [bad, good] = await Promise.all([
      store.update((state) => createDraft(state, editor, draftInput("DRAFT SALAH"), NOW)),
      store.update((state) => createDraft(state, editor, draftInput("draft-benar"), NOW)),
    ]);
    expect(bad.ok).toBe(false);
    expect(good.ok).toBe(true);
    const final = await store.read();
    expect(final.entries.map((entry) => entry.id)).toEqual(["draft-benar"]);
  });
});
