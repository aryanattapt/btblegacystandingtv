import Link from "next/link";
import { logoutAction } from "../actions";
import type { EntryStatus } from "@/lib/cms/types";

const STATUS_STYLE: Record<EntryStatus, { label: string; className: string }> = {
  draft: { label: "Draf", className: "bg-slate-100 text-slate-700 border-slate-300" },
  in_review: { label: "Menunggu review", className: "bg-amber-50 text-amber-800 border-amber-300" },
  published: { label: "Tayang", className: "bg-emerald-50 text-emerald-800 border-emerald-300" },
  archived: { label: "Arsip", className: "bg-rose-50 text-rose-800 border-rose-300" },
};

export function StatusBadge({ status }: { readonly status: EntryStatus }) {
  const style = STATUS_STYLE[status];
  return (
    <span
      className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold ${style.className}`}
    >
      {style.label}
    </span>
  );
}

interface AdminShellProps {
  readonly children: React.ReactNode;
  readonly staffName?: string;
  readonly roleLabel?: string;
  readonly active?: "entries" | "playlist" | "archive";
}

/** Kerangka halaman CMS: bilah atas navy + navigasi ringkas. */
export function AdminShell({ children, staffName, roleLabel, active }: AdminShellProps) {
  const nav = [
    { key: "entries", href: "/admin", label: "Daftar Entri" },
    { key: "playlist", href: "/admin/playlist", label: "Playlist Standing TV" },
    { key: "archive", href: "/admin/archive", label: "Arsip" },
  ] as const;

  return (
    <div className="min-h-screen bg-slate-100">
      <header className="bg-[#00305E] text-white">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-6 py-4">
          <div className="flex items-center gap-3">
            <span className="font-display text-xl leading-none">BTB Legacy</span>
            <span className="rounded-full border border-white/30 px-2 py-0.5 text-[11px] font-semibold uppercase tracking-wide text-white/80">
              CMS Staf
            </span>
          </div>
          {staffName ? (
            <div className="flex items-center gap-3 text-sm">
              <span className="text-white/90">{staffName}</span>
              <span className="rounded-full bg-white/15 px-2 py-0.5 text-xs font-semibold uppercase tracking-wide">
                {roleLabel}
              </span>
              {staffName ? (
                <form action={logoutAction}>
                  <button
                    type="submit"
                    className="rounded-lg border border-white/40 px-3 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-white/10"
                  >
                    Keluar
                  </button>
                </form>
              ) : null}
            </div>
          ) : null}
        </div>
        {staffName ? (
          <nav aria-label="Navigasi CMS" className="border-t border-white/10">
            <div className="mx-auto flex max-w-6xl flex-wrap gap-1 px-4 py-1">
              {nav.map((item) => (
                <Link
                  key={item.key}
                  href={item.href}
                  aria-current={active === item.key ? "page" : undefined}
                  className={`rounded-md px-3 py-2 text-sm font-medium transition-colors ${
                    active === item.key
                      ? "bg-white/15 text-white"
                      : "text-white/75 hover:bg-white/10 hover:text-white"
                  }`}
                >
                  {item.label}
                </Link>
              ))}
            </div>
          </nav>
        ) : null}
      </header>

      <main className="mx-auto max-w-6xl px-6 py-8">{children}</main>
    </div>
  );
}
