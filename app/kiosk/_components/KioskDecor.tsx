/*
 * Elemen dekoratif Penpot. Semua path diambil langsung dari berkas desain (koordinat lokal),
 * sehingga bentuknya sama dengan desain. Elemen ini tidak membawa makna dan disembunyikan dari pembaca layar.
 */

/** Bintang kecil emas di dekat judul (Penpot "Header Sparkle", 30 x 30 px). */
export function Sparkle({ size = 30, className }: { readonly size?: number; readonly className?: string }) {
  return (
    <svg viewBox="0 0 30 30" width={size} height={size} aria-hidden="true" focusable="false" className={className}>
      <path
        d="M15 1.36L17.59 12.41L28.64 15L17.59 17.59L15 28.64L12.41 17.59L1.36 15L12.41 12.41Z"
        fill="#f3b249"
      />
    </svg>
  );
}

/** Garis sketsa gedung kampus di bagian bawah layar editorial (Penpot "Campus Sketch Watermark", 1080 x 240). */
export function CampusSketch() {
  return (
    <svg
      viewBox="0 0 1080 240"
      preserveAspectRatio="xMidYMax meet"
      aria-hidden="true"
      focusable="false"
      className="pointer-events-none absolute inset-x-0 bottom-[192px] h-[240px] w-full"
    >
      <g fill="none" stroke="#cbbfa6" strokeLinecap="round" strokeLinejoin="round">
        <path
          strokeWidth="3"
          d="M80 230L1000 230M160 230L160 135L360 135L360 230L360 95L720 95L720 230L720 135L920 135L920 230M340 95L540 35L740 95M145 135L260 95L360 135M720 135L820 95L935 135"
        />
        <path
          strokeWidth="2.5"
          d="M495 230L495 165C495 142 585 142 585 165L585 230M410 135L445 135L445 175L410 175L410 135M635 135L670 135L670 175L635 175L635 135M210 165L245 165L245 200L210 200L210 165M275 165L310 165L310 200L275 200L275 165M770 165L805 165L805 200L770 200L770 165M835 165L870 165L870 200L835 200L835 165"
        />
        <circle cx="540" cy="82" r="14" strokeWidth="2.5" />
      </g>
    </svg>
  );
}

/** Goresan emas di bawah judul (Penpot "gold brush underline", 380 x 24 px). */
export function BrushLine({ className }: { readonly className?: string }) {
  return (
    <svg viewBox="0 0 380 24" aria-hidden="true" focusable="false" className={className}>
      <path d="M8.44 15.27C97.11 4.36 221.67 3.27 371.56 13.09" fill="none" stroke="#f3b249" strokeWidth="6" strokeLinecap="round" />
      <path d="M42.22 20.73C142.5 13.09 258.61 12 342 18.55" fill="none" stroke="#ffd68a" strokeWidth="2.5" strokeLinecap="round" />
    </svg>
  );
}
