import Link from "next/link";

export default function NotFound() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center gap-6 bg-canvas px-10 text-center">
      <h1 className="font-display text-5xl text-navy">Page not found</h1>
      <p className="font-sans text-xl text-ink-muted">This part of the archive is not available.</p>
      <Link
        href="/kiosk"
        className="inline-flex min-h-[4rem] items-center justify-center rounded-[22px] bg-navy px-8 font-sans text-lg font-bold text-[color:#F7F3EA]"
      >
        Back to Home
      </Link>
    </main>
  );
}
