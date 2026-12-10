import { Suspense } from "react";
import { InactivityGuard } from "./_components/InactivityGuard";

/** Seluruh halaman Standing TV berada di bawah penjaga reset idle (BR-06). */
export default function KioskLayout({ children }: { readonly children: React.ReactNode }) {
  return (
    <>
      {children}
      <Suspense fallback={null}>
        <InactivityGuard />
      </Suspense>
    </>
  );
}
