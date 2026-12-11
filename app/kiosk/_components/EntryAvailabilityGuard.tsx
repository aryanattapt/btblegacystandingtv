"use client";

import { useEffect } from "react";
import type { Locale } from "@/lib/i18n/locale";
import {
  PERMISSION_RECHECK_MS,
  PERMISSION_TIMEOUT_MS,
  resolvePermissionVerdict,
} from "@/lib/kiosk/permission";

interface EntryAvailabilityGuardProps {
  readonly entryId: string;
  readonly locale: Locale;
}

/**
 * AC-02.5: detail yang sedang terbuka memeriksa izin setiap 30 detik (timeout 5 detik).
 * Bila entri dicabut, halaman dimuat ulang ke status TV-12 yang kembali ke Home.
 * Gagal jaringan tidak dianggap pencabutan: konten tetap tampil dan diperiksa lagi.
 */
export function EntryAvailabilityGuard({ entryId, locale }: EntryAvailabilityGuardProps) {
  useEffect(() => {
    let active = true;
    const endpoint = `/kiosk/api/entries/${encodeURIComponent(entryId)}/status`;
    const unavailableHref = `/kiosk/entry/${encodeURIComponent(entryId)}?lang=${locale}`;

    const check = async () => {
      const controller = new AbortController();
      const abortTimer = window.setTimeout(() => controller.abort(), PERMISSION_TIMEOUT_MS);

      try {
        const response = await fetch(endpoint, { cache: "no-store", signal: controller.signal });
        const body: unknown = response.ok ? await response.json() : null;

        if (active && resolvePermissionVerdict(response.ok, body) === "unavailable") {
          active = false;
          window.location.replace(unavailableHref);
        }
      } catch {
        // Timeout atau jaringan putus: bukan pencabutan. Pemeriksaan berikutnya akan mencoba lagi.
      } finally {
        window.clearTimeout(abortTimer);
      }
    };

    const timer = window.setInterval(() => {
      void check();
    }, PERMISSION_RECHECK_MS);

    return () => {
      active = false;
      window.clearInterval(timer);
    };
  }, [entryId, locale]);

  return null;
}
