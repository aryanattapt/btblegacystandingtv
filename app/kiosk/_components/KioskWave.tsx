/**
 * Ombak editorial di belakang header (Penpot `Editorial Wave Header`, 1080 x 176 px):
 * lapisan navy dengan garis emas di bawahnya. Dipakai pada layar krem, bukan layar Home gelap.
 */
export function KioskWave() {
  return (
    <svg
      viewBox="0 0 1080 176"
      preserveAspectRatio="none"
      aria-hidden="true"
      focusable="false"
      className="pointer-events-none absolute inset-x-0 top-0 h-[176px] w-full"
    >
      <path
        className="fill-wave"
        d="M0 0L1080 0L1080 132C880 172 640 172 440 144C240 116 100 132 0 156L0 0Z"
      />
      <path
        className="fill-wave-gold"
        d="M0 156C100 132 240 116 440 144C640 172 880 172 1080 132L1080 141C880 181 640 181 440 153C240 125 100 141 0 165L0 156Z"
      />
    </svg>
  );
}
