import { describe, expect, it } from "vitest";
import { nextSlideIndex, resolveIdleMode, type IdleSlide } from "@/lib/kiosk/idle";

const slide: IdleSlide = {
  id: "slide-1",
  title: "The Beginning",
  summary: "Where it started",
  imageUrl: null,
};

describe("mode idle (AC-01)", () => {
  it("memutar slideshow bila playlist berisi", () => {
    expect(resolveIdleMode({ slides: [slide], serviceReachable: true })).toBe("slideshow");
  });

  it("jatuh ke layar merek bila playlist kosong", () => {
    expect(resolveIdleMode({ slides: [], serviceReachable: true })).toBe("brand-fallback");
  });

  it("jatuh ke layar merek bila server tidak terjangkau walau ada slide", () => {
    expect(resolveIdleMode({ slides: [slide], serviceReachable: false })).toBe("brand-fallback");
  });

  it("memutar indeks slide dan kembali ke awal", () => {
    expect(nextSlideIndex(0, 3)).toBe(1);
    expect(nextSlideIndex(2, 3)).toBe(0);
    expect(nextSlideIndex(7, 3)).toBe(2);
  });

  it("aman untuk playlist kosong dan indeks tidak wajar", () => {
    expect(nextSlideIndex(0, 0)).toBe(0);
    expect(nextSlideIndex(-2, 3)).toBe(2);
    expect(nextSlideIndex(Number.NaN, 3)).toBe(1);
  });
});
