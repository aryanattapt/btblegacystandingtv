"use client";

import Link from "next/link";
import { useEffect } from "react";
import { UNAVAILABLE_RETURN_MS } from "@/lib/kiosk/inactivity";

interface ReturnHomeTimerProps {
  readonly homeHref: string;
  readonly hint: string;
  readonly label: string;
}

/**
 * TV-12: layar konten tidak tersedia kembali ke Home sendiri setelah 5 detik.
 * Tombol Home tetap ada untuk pengunjung yang tidak mau menunggu.
 */
export function ReturnHomeTimer({ homeHref, hint, label }: ReturnHomeTimerProps) {
  useEffect(() => {
    const timer = window.setTimeout(() => window.location.replace(homeHref), UNAVAILABLE_RETURN_MS);
    return () => window.clearTimeout(timer);
  }, [homeHref]);

  return (
    <>
      <p className="font-sans text-xl text-ink-muted">{hint}</p>
      <Link
        href={homeHref}
        data-kiosk-control="true"
        className="inline-flex min-h-24 items-center justify-center rounded-[22px] bg-navy px-10 font-sans text-xl font-bold text-[color:#F7F3EA]"
      >
        {label}
      </Link>
    </>
  );
}
