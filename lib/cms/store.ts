import { mkdir, readFile, rename, writeFile } from "node:fs/promises";
import { dirname, join } from "node:path";
import type { CmsState, StaffUser } from "./types";

/** Staf yang diprovisikan IT sekolah. Password tidak disimpan di sini (autentikasi lewat OIDC / mock lokal). */
export const SEED_STAFF: readonly StaffUser[] = [
  {
    id: "staff-editor",
    email: "editor@btb.sch.id",
    displayName: "Tim Konten BTB",
    role: "editor",
    active: true,
  },
  {
    id: "staff-publisher",
    email: "publisher@btb.sch.id",
    displayName: "Penanggung Jawab Arsip",
    role: "publisher",
    active: true,
  },
  {
    id: "staff-nonaktif",
    email: "mantan-staf@btb.sch.id",
    displayName: "Akun Nonaktif",
    role: "editor",
    active: false,
  },
];

export function createInitialCmsState(): CmsState {
  return {
    staff: SEED_STAFF,
    entries: [],
    audit: [],
    playlist: { version: 0, items: [], updatedAt: "", updatedBy: "" },
  };
}

export interface CmsStore {
  read(): Promise<CmsState>;
  write(state: CmsState): Promise<void>;
}

/** Store di memori untuk unit test. */
export function createMemoryCmsStore(initial: CmsState = createInitialCmsState()): CmsStore {
  let current = initial;
  return {
    async read() {
      return current;
    },
    async write(next) {
      current = next;
    },
  };
}

/**
 * Store berkas JSON untuk pengembangan lokal tanpa PostgreSQL.
 * Penulisan atomik: tulis ke berkas sementara lalu ganti nama.
 */
export function createFileCmsStore(filePath: string): CmsStore {
  return {
    async read() {
      try {
        const raw = await readFile(filePath, "utf8");
        const parsed = JSON.parse(raw) as Partial<CmsState>;
        const base = createInitialCmsState();
        return {
          staff: parsed.staff && parsed.staff.length > 0 ? parsed.staff : base.staff,
          entries: parsed.entries ?? base.entries,
          audit: parsed.audit ?? base.audit,
          playlist: parsed.playlist ?? base.playlist,
        };
      } catch (error) {
        if ((error as NodeJS.ErrnoException).code === "ENOENT") return createInitialCmsState();
        throw error;
      }
    },
    async write(state) {
      await mkdir(dirname(filePath), { recursive: true });
      const temporary = `${filePath}.${process.pid}.tmp`;
      await writeFile(temporary, JSON.stringify(state, null, 2), "utf8");
      await rename(temporary, filePath);
    },
  };
}

let cachedPath: string | null = null;
let cachedStore: CmsStore | null = null;

/** Store aktif: berkas `.data/cms.json` (bisa diarahkan lewat env CMS_DATA_FILE). */
export function getCmsStore(): CmsStore {
  const filePath = process.env.CMS_DATA_FILE ?? join(process.cwd(), ".data", "cms.json");
  if (cachedStore && cachedPath === filePath) return cachedStore;
  cachedPath = filePath;
  cachedStore = createFileCmsStore(filePath);
  return cachedStore;
}
