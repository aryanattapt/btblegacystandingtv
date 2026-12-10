import { describe, expect, it } from "vitest";
import { INITIAL_MEDIA_STATE, mediaReducer, mediaSourceForAttempt } from "@/lib/kiosk/media-state";
import { saveScrollPosition, scrollMemoryKey, takeScrollPosition, type KeyValueStore } from "@/lib/kiosk/scroll-memory";

function memoryStore(): KeyValueStore & { data: Map<string, string> } {
  const data = new Map<string, string>();
  return {
    data,
    getItem: (key) => data.get(key) ?? null,
    setItem: (key, value) => void data.set(key, value),
    removeItem: (key) => void data.delete(key),
  };
}

describe("posisi scroll daftar (AC-03.3)", () => {
  const path = "/kiosk/menu/alumni-gallery/class-photos";

  it("kunci berbeda untuk tiap filter tahun", () => {
    expect(scrollMemoryKey(path, 2006)).not.toBe(scrollMemoryKey(path, null));
    expect(scrollMemoryKey(path, null)).toBe(scrollMemoryKey(path, null));
  });

  it("menyimpan lalu memulihkan posisi yang sama", () => {
    const store = memoryStore();
    const key = scrollMemoryKey(path, 2006);
    saveScrollPosition(store, key, 642.4);
    expect(takeScrollPosition(store, key)).toBe(642);
  });

  it("membulatkan nilai negatif ke 0 saat menyimpan", () => {
    const store = memoryStore();
    saveScrollPosition(store, "k", -20);
    expect(takeScrollPosition(store, "k")).toBe(0);
  });

  it("menghapus posisi setelah dibaca supaya kunjungan baru tidak melompat", () => {
    const store = memoryStore();
    const key = scrollMemoryKey(path, null);
    saveScrollPosition(store, key, 300);
    expect(takeScrollPosition(store, key)).toBe(300);
    expect(takeScrollPosition(store, key)).toBeNull();
  });

  it("mengabaikan nilai rusak di storage", () => {
    const store = memoryStore();
    store.setItem("k", "abc");
    expect(takeScrollPosition(store, "k")).toBeNull();
  });

  it("tidak melempar error ketika storage ditolak browser", () => {
    const blocked: KeyValueStore = {
      getItem: () => {
        throw new Error("denied");
      },
      setItem: () => {
        throw new Error("denied");
      },
      removeItem: () => {
        throw new Error("denied");
      },
    };
    expect(() => saveScrollPosition(blocked, "k", 10)).not.toThrow();
    expect(takeScrollPosition(blocked, "k")).toBeNull();
  });
});

describe("state media foto (AC-02.5)", () => {
  it("mulai dari loading lalu ready setelah berhasil dimuat", () => {
    const ready = mediaReducer(INITIAL_MEDIA_STATE, { type: "loaded" });
    expect(ready.status).toBe("ready");
  });

  it("beralih ke failed ketika gambar gagal, dan kembali ke loading saat Coba lagi", () => {
    const failed = mediaReducer(INITIAL_MEDIA_STATE, { type: "failed" });
    expect(failed.status).toBe("failed");

    const retried = mediaReducer(failed, { type: "retry" });
    expect(retried).toEqual({ status: "loading", attempt: 1 });
  });

  it("mengabaikan event yang datang setelah status sudah final", () => {
    const ready = mediaReducer(INITIAL_MEDIA_STATE, { type: "loaded" });
    expect(mediaReducer(ready, { type: "failed" })).toBe(ready);

    const failed = mediaReducer(INITIAL_MEDIA_STATE, { type: "failed" });
    expect(mediaReducer(failed, { type: "loaded" })).toBe(failed);
  });

  it("alamat percobaan ulang berbeda dari alamat awal dan tetap valid", () => {
    expect(mediaSourceForAttempt("/media/a.jpg", 0)).toBe("/media/a.jpg");
    expect(mediaSourceForAttempt("/media/a.jpg", 2)).toBe("/media/a.jpg?retry=2");
    expect(mediaSourceForAttempt("/media/a.jpg?v=3", 1)).toBe("/media/a.jpg?v=3&retry=1");
  });
});
