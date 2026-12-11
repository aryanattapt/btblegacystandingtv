import Link from "next/link";
import type { ReactNode } from "react";
import { HomeIcon, LockIcon } from "./KioskIcons";

interface KioskNoticeProps {
  readonly title: string;
  readonly body?: string;
  /** Ikon lingkaran di atas kartu. Dekoratif; judul sudah menyampaikan maknanya. */
  readonly icon?: ReactNode;
  readonly action?: { readonly href: string; readonly label: string; readonly icon?: ReactNode } | null;
  /** Kartu pesan di dalam area kontrol (Penpot "Pesan"). */
  readonly className?: string;
}

/**
 * Kartu pesan untuk layar kosong, tidak tersedia, dan gagal (Penpot TV-12, TV-16).
 * Selalu punya jalan keluar: tombol emas yang besar, seperti aturan state di DESIGN.md.
 */
export function KioskNotice({ title, body, icon, action, className = "" }: KioskNoticeProps) {
  return (
    <section
      className={`flex flex-col items-center rounded-[32px] border-2 border-sand-line bg-white p-12 text-center shadow-[0_10px_28px_rgba(10,46,84,0.1)] ${className}`}
    >
      {icon && (
        <span
          aria-hidden="true"
          className="flex h-[200px] w-[200px] items-center justify-center rounded-full border-2 border-[#f6ae54]/65 bg-white/10 text-navy-ink"
        >
          {icon}
        </span>
      )}
      <h2 className="mt-8 font-display text-[52px] leading-tight text-navy-ink">{title}</h2>
      {body && <p className="mt-5 max-w-[760px] font-sans text-[26px] leading-snug text-ink-muted">{body}</p>}
      {action && (
        <Link
          href={action.href}
          data-kiosk-control="true"
          className="mt-10 inline-flex min-h-[112px] min-w-[480px] max-w-full items-center justify-center gap-4 rounded-full bg-gold-bright px-14 font-sans text-[28px] font-bold text-[#082444]"
        >
          {action.icon ?? <HomeIcon className="text-[#082444]" />}
          {action.label}
        </Link>
      )}
    </section>
  );
}

/** Ikon "kosong": bingkai foto dengan matahari (Penpot TV-16). */
export function EmptyIcon() {
  return (
    <svg viewBox="0 0 104 80" width="96" height="74" fill="none" strokeLinecap="round" strokeLinejoin="round">
      <rect x="4" y="4" width="96" height="72" rx="10" stroke="currentColor" strokeWidth="5.5" />
      <circle cx="28" cy="26" r="9" fill="#c9a24a" />
      <path d="M12 64L38 40L58 58L74 44L92 64" stroke="currentColor" strokeWidth="5" />
    </svg>
  );
}

/** Ikon "tidak tersedia": gembok (Penpot TV-12 `icon / lock`). */
export function UnavailableIcon() {
  return <LockIcon size={88} className="text-[#f6ae54]" />;
}
