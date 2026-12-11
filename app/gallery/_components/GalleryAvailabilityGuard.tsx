"use client";

import { useEffect } from "react";
import { PERMISSION_RECHECK_MS, PERMISSION_TIMEOUT_MS, resolvePermissionVerdict } from "@/lib/kiosk/permission";

interface GalleryAvailabilityGuardProps {
  readonly entryId: string;
}

/**
 * AC-05.4: memeriksa izin `gallery` saat tab dipulihkan (visibilitychange / focus) maupun berkala.
 * Bila izin dicabut atau Galeri HP dinonaktifkan, halaman dimuat ulang agar menampilkan HP-05.4 / HP-05.5.
 */
export function GalleryAvailabilityGuard({ entryId }: GalleryAvailabilityGuardProps) {
  useEffect(() => {
    let active = true;
    const endpoint = `/gallery/api/entries/${encodeURIComponent(entryId)}/status`;

    const check = async () => {
      const controller = new AbortController();
      const abortTimer = window.setTimeout(() => controller.abort(), PERMISSION_TIMEOUT_MS);

      try {
        const response = await fetch(endpoint, { cache: "no-store", signal: controller.signal });
        const body: unknown = response.ok ? await response.json() : null;
        if (active && resolvePermissionVerdict(response.ok, body) === "unavailable") {
          active = false;
          window.location.reload();
        }
      } catch {
        // Gangguan jaringan sementara tidak langsung menghapus layar yang sudah tampil.
      } finally {
        window.clearTimeout(abortTimer);
      }
    };

    const onVisibility = () => {
      if (document.visibilityState === "visible") {
        void check();
      }
    };

    const timer = window.setInterval(() => {
      if (document.visibilityState === "visible") {
        void check();
      }
    }, PERMISSION_RECHECK_MS);

    document.addEventListener("visibilitychange", onVisibility);
    window.addEventListener("focus", onVisibility);

    return () => {
      active = false;
      window.clearInterval(timer);
      document.removeEventListener("visibilitychange", onVisibility);
      window.removeEventListener("focus", onVisibility);
    };
  }, [entryId]);

  return null;
}
