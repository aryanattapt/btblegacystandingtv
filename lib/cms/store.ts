import { randomUUID } from "node:crypto";
import { mkdir, readFile, rename, writeFile } from "node:fs/promises";
import { dirname, join } from "node:path";
import type { CmsState, StaffUser } from "./types";

/** Hasil mutasi yang boleh dikembalikan ke `update`: sukses membawa state baru, gagal tidak. */
type StoreMutationResult = { readonly ok: boolean; readonly state?: CmsState };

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
  /**
   * Baca, ubah, dan tulis state secara berantai dalam satu proses (B-02).
   * Mutasi dijalankan berurutan sehingga aksi bersamaan tidak saling menimpa;
   * state hanya ditulis bila mutasi berhasil.
   */
  update<R extends StoreMutationResult>(mutate: (state: CmsState) => R): Promise<R>;
}

/** Antrean promise berurutan; tugas yang gagal tidak memutus antrean berikutnya. */
function createSerialQueue() {
  let tail: Promise<unknown> = Promise.resolve();
  return function enqueue<T>(task: () => Promise<T> | T): Promise<T> {
    const run = tail.then(task, task);
    tail = run.then(
      () => undefined,
      () => undefined,
    );
    return run;
  };
}

/** Store di memori untuk unit test. */
export function createMemoryCmsStore(initial: CmsState = createInitialCmsState()): CmsStore {
  let current = initial;
  const enqueue = createSerialQueue();

  return {
    async read() {
      return current;
    },
    async write(next) {
      current = next;
    },
    update(mutate) {
      return enqueue(() => {
        const result = mutate(current);
        const nextState = result.ok ? result.state : undefined;
        if (nextState) current = nextState;
        return result;
      });
    },
  };
}

/**
 * Store berkas JSON untuk pengembangan lokal tanpa PostgreSQL.
 * Penulisan atomik dengan nama berkas sementara unik per penulisan, dan seluruh
 * mutasi melewati antrean baca-ubah-tulis (B-02).
 * Batas: antrean hanya berlaku dalam satu proses; sampai adapter PostgreSQL ada,
 * jalankan CMS pada satu instance server.
 */
export function createFileCmsStore(filePath: string): CmsStore {
  const enqueue = createSerialQueue();

  async function readState(): Promise<CmsState> {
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
  }

  async function writeState(state: CmsState): Promise<void> {
    await mkdir(dirname(filePath), { recursive: true });
    const temporary = `${filePath}.${process.pid}.${randomUUID()}.tmp`;
    await writeFile(temporary, JSON.stringify(state, null, 2), "utf8");
    await rename(temporary, filePath);
  }

  return {
    read: readState,
    write: writeState,
    update(mutate) {
      return enqueue(async () => {
        const state = await readState();
        const result = mutate(state);
        const nextState = result.ok ? result.state : undefined;
        if (nextState) await writeState(nextState);
        return result;
      });
    },
  };
}

/** Path berkas store CMS; nilai env kosong/spasi jatuh ke `.data/cms.json` (I-01). */
export function resolveCmsDataFile(envValue: string | undefined, cwd: string): string {
  const trimmed = envValue?.trim();
  return trimmed ? trimmed : join(cwd, ".data", "cms.json");
}

let cachedPath: string | null = null;
let cachedStore: CmsStore | null = null;

/** Store aktif: berkas `.data/cms.json` (bisa diarahkan lewat env CMS_DATA_FILE). */
export function getCmsStore(): CmsStore {
  const filePath = resolveCmsDataFile(process.env.CMS_DATA_FILE, process.cwd());
  if (cachedStore && cachedPath === filePath) return cachedStore;
  cachedPath = filePath;
  cachedStore = createFileCmsStore(filePath);
  return cachedStore;
}
