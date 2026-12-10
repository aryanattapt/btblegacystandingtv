import { describe, expect, it } from "vitest";
import {
  INACTIVITY_MS,
  PROMPT_MS,
  promptSecondsLeft,
  resolveInactivityPhase,
} from "@/lib/kiosk/inactivity";

describe("reset idle Standing TV (BR-06 & AC-02.3)", () => {
  it("tetap aktif selama kurang dari 60 detik tanpa sentuhan", () => {
    expect(resolveInactivityPhase(0)).toBe("active");
    expect(resolveInactivityPhase(INACTIVITY_MS - 1)).toBe("active");
  });

  it("menampilkan dialog Still exploring tepat pada detik ke-60", () => {
    expect(resolveInactivityPhase(INACTIVITY_MS)).toBe("prompt");
    expect(resolveInactivityPhase(INACTIVITY_MS + PROMPT_MS - 1)).toBe("prompt");
  });

  it("kembali ke idle setelah 10 detik hitung mundur habis", () => {
    expect(resolveInactivityPhase(INACTIVITY_MS + PROMPT_MS)).toBe("idle");
    expect(resolveInactivityPhase(10 * 60_000)).toBe("idle");
  });

  it("menghitung mundur 10 sampai 1 detik di dialog", () => {
    expect(promptSecondsLeft(INACTIVITY_MS)).toBe(10);
    expect(promptSecondsLeft(INACTIVITY_MS + 4_500)).toBe(6);
    expect(promptSecondsLeft(INACTIVITY_MS + PROMPT_MS - 1)).toBe(1);
  });

  it("hitung mundur nol di luar dialog dan untuk nilai tidak wajar", () => {
    expect(promptSecondsLeft(0)).toBe(0);
    expect(promptSecondsLeft(INACTIVITY_MS + PROMPT_MS)).toBe(0);
    expect(resolveInactivityPhase(Number.NaN)).toBe("active");
    expect(resolveInactivityPhase(-5)).toBe("active");
  });
});
