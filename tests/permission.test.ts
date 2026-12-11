import { describe, expect, it } from "vitest";
import {
  PERMISSION_RECHECK_MS,
  PERMISSION_TIMEOUT_MS,
  resolvePermissionVerdict,
  withTimeout,
} from "@/lib/kiosk/permission";

describe("pengecekan izin berkala (AGENTS: 30 detik, timeout 5 detik)", () => {
  it("memakai jeda 30 detik dan timeout 5 detik", () => {
    expect(PERMISSION_RECHECK_MS).toBe(30_000);
    expect(PERMISSION_TIMEOUT_MS).toBe(5_000);
  });
});

describe("resolvePermissionVerdict (AC-02.5)", () => {
  it("menganggap entri berizin sebagai available", () => {
    expect(resolvePermissionVerdict(true, { available: true })).toBe("available");
  });

  it("menganggap available: false sebagai pencabutan", () => {
    expect(resolvePermissionVerdict(true, { available: false })).toBe("unavailable");
  });

  it("tidak menganggap galat jaringan atau timeout sebagai pencabutan", () => {
    expect(resolvePermissionVerdict(false, null)).toBe("unknown");
    expect(resolvePermissionVerdict(false, { available: false })).toBe("unknown");
  });

  it("tidak menganggap balasan tak dikenal sebagai pencabutan", () => {
    expect(resolvePermissionVerdict(true, null)).toBe("unknown");
    expect(resolvePermissionVerdict(true, "html")).toBe("unknown");
    expect(resolvePermissionVerdict(true, {})).toBe("unknown");
    expect(resolvePermissionVerdict(true, { available: "no" })).toBe("unknown");
  });
});

describe("withTimeout (AC-01.3)", () => {
  it("mengembalikan hasil bila pekerjaan selesai sebelum batas", async () => {
    await expect(withTimeout(Promise.resolve(42), 1_000)).resolves.toBe(42);
  });

  it("menolak bila pekerjaan melewati batas", async () => {
    const slow = new Promise<number>((resolve) => setTimeout(() => resolve(1), 200));
    await expect(withTimeout(slow, 20)).rejects.toThrow("Melewati batas 20 ms");
  });

  it("meneruskan galat asli dari pekerjaan", async () => {
    await expect(withTimeout(Promise.reject(new Error("db down")), 1_000)).rejects.toThrow("db down");
  });
});
