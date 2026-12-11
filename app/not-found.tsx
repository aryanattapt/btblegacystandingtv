import Link from "next/link";
import { HomeIcon } from "./kiosk/_components/KioskIcons";

export default function NotFound() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-[linear-gradient(180deg,#fbf7ee_0%,#f6efe1_100%)] px-12 text-center">
      <section className="flex w-full max-w-[984px] flex-col items-center rounded-[32px] border-2 border-sand-line bg-white p-14 shadow-[0_10px_28px_rgba(10,46,84,0.1)]">
        <h1 className="font-display text-[52px] leading-tight text-navy-ink">Page not found</h1>
        <p className="mt-5 max-w-[760px] font-sans text-[26px] leading-snug text-ink-muted">
          This part of the archive is not available.
        </p>
        <Link
          href="/kiosk"
          data-kiosk-control="true"
          className="mt-10 inline-flex min-h-[112px] items-center justify-center gap-4 rounded-full bg-gold-bright px-14 font-sans text-[26px] font-bold text-[#082444]"
        >
          <HomeIcon className="text-[#082444]" />
          Back to Home
        </Link>
      </section>
    </main>
  );
}
