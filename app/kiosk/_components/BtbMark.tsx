interface BtbMarkProps {
  readonly className?: string;
}

/** Lambang perisai BTB pengganti logo resmi (logo asli menunggu D-04). */
export function BtbMark({ className }: BtbMarkProps) {
  return (
    <svg
      viewBox="0 0 64 72"
      role="img"
      aria-label="Lambang BTB School"
      className={className}
      focusable="false"
    >
      <path
        d="M32 2 60 11v28c0 15.5-11.7 26.4-28 31C15.7 65.4 4 54.5 4 39V11L32 2Z"
        fill="var(--color-navy)"
        stroke="var(--color-gold)"
        strokeWidth="3"
      />
      <text
        x="32"
        y="42"
        textAnchor="middle"
        fontFamily="var(--font-display)"
        fontSize="21"
        fill="var(--color-cream, #F7F3EA)"
      >
        BTB
      </text>
    </svg>
  );
}
