import { describe, expect, it } from "vitest";
import { createMemoryStore } from "@/lib/kiosk/memory-store";
import { saveScrollPosition, takeScrollPosition } from "@/lib/kiosk/scroll-memory";

describe("penyimpanan memori untuk kanal TV (AGENTS: tanpa browser storage)", () => {
  it("menyimpan dan membaca nilai dalam satu instans", () => {
    const store = createMemoryStore();
    store.setItem("k", "120");
    expect(store.getItem("k")).toBe("120");
    store.removeItem("k");
    expect(store.getItem("k")).toBeNull();
  });

  it("setiap instans terpisah sehingga reset tidak mewarisi state lama", () => {
    const first = createMemoryStore();
    first.setItem("k", "120");
    expect(createMemoryStore().getItem("k")).toBeNull();
  });

  it("posisi scroll tersimpan lalu dibaca sekali saja", () => {
    const store = createMemoryStore();
    saveScrollPosition(store, "key", 480);
    expect(takeScrollPosition(store, "key")).toBe(480);
    expect(takeScrollPosition(store, "key")).toBeNull();
  });
});
