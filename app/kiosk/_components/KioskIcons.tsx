import type { ReactNode } from "react";

/*
 * Ikon diambil dari komponen Penpot `TV / TV NavBar` (kanvas 40 x 40, garis 2,25 px).
 * Ikon bersifat dekoratif; label teks selalu ada di sampingnya.
 */

interface StrokeIconProps {
  readonly children: ReactNode;
  readonly className?: string;
  readonly size?: number;
  /** Ukuran kanvas asli ikon. Penpot memakai 40 untuk navbar dan 36 untuk panah baris. */
  readonly viewBox?: number;
}

function StrokeIcon({ children, className, size = 40, viewBox = 40 }: StrokeIconProps) {
  return (
    <svg
      viewBox={`0 0 ${viewBox} ${viewBox}`}
      width={size}
      height={size}
      aria-hidden="true"
      focusable="false"
      fill="none"
      strokeWidth={2.25}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
    >
      {children}
    </svg>
  );
}

export function BackIcon({ className }: { readonly className?: string }) {
  return (
    <StrokeIcon className={className}>
      <path d="M25 30L15 20L25 10" stroke="currentColor" />
    </StrokeIcon>
  );
}

export function HomeIcon({ className }: { readonly className?: string }) {
  return (
    <StrokeIcon className={className}>
      <path d="M5 18.33L20 6.67L35 18.33" stroke="currentColor" />
      <path d="M8.33 16.67V33.33H31.67V16.67" stroke="currentColor" />
      <path d="M16.67 33.33V23.33H23.33V33.33" stroke="currentColor" />
    </StrokeIcon>
  );
}

export function CalendarIcon({ className, size }: { readonly className?: string; readonly size?: number }) {
  return (
    <StrokeIcon className={className} size={size}>
      <rect x="5" y="8" width="30" height="27" rx="2" stroke="currentColor" />
      <path d="M5 16.67H35M13.33 5V11.67M26.67 5V11.67" stroke="currentColor" />
    </StrokeIcon>
  );
}

export function PhoneIcon({ className }: { readonly className?: string }) {
  return (
    <StrokeIcon className={className}>
      <rect x="10" y="3" width="20" height="33" rx="2" stroke="currentColor" />
      <path d="M18.33 30H21.67" stroke="currentColor" />
    </StrokeIcon>
  );
}

/** Panah kanan pada baris koleksi dan kartu kategori (Penpot `icon / next`, kanvas 36). */
export function ChevronIcon({ className, size = 36 }: { readonly className?: string; readonly size?: number }) {
  return (
    <StrokeIcon className={className} size={size} viewBox={36}>
      <path d="M14 9L23 18L14 27" stroke="currentColor" />
    </StrokeIcon>
  );
}

/** Panah kiri untuk tombol Previous (Penpot `icon / arrowL`, kanvas 40). */
export function ArrowLeftIcon({ className, size = 32 }: { readonly className?: string; readonly size?: number }) {
  return (
    <StrokeIcon className={className} size={size}>
      <path d="M31 20H9M18 11L9 20L18 29" stroke="currentColor" strokeWidth={2.75} />
    </StrokeIcon>
  );
}

/** Panah kanan untuk tombol Next & CTA (Penpot `icon / arrowR`, kanvas 40). */
export function ArrowRightIcon({ className, size = 32 }: { readonly className?: string; readonly size?: number }) {
  return (
    <StrokeIcon className={className} size={size}>
      <path d="M9 20H31M22 11L31 20L22 29" stroke="currentColor" strokeWidth={2.75} />
    </StrokeIcon>
  );
}

/** Ikon sentuh untuk tombol Keep exploring (Penpot TV-10 `icon / touch`, kanvas 40). */
export function TouchHandIcon({ className, size = 36 }: { readonly className?: string; readonly size?: number }) {
  return (
    <StrokeIcon className={className} size={size}>
      <path d="M17 20V11C17 9.3 18.3 8 20 8C21.7 8 23 9.3 23 11V20" stroke="currentColor" />
      <path
        d="M23 18C23 16.5 24.2 15.5 25.5 15.5C26.8 15.5 28 16.5 28 18V19.5C28 18 29.2 17 30.5 17C31.8 17 33 18 33 19.5V25C33 29.5 29.5 33 25 33H21.5C18.2 33 15.5 31.2 14 28.8L9.8 22.5C9.2 21.5 9.6 20 10.7 19.4C11.7 18.9 13 19.2 13.7 20.1L17 24"
        stroke="currentColor"
      />
    </StrokeIcon>
  );
}

/** Ikon gembok untuk status entri dicabut (Penpot TV-12 `icon / lock`). */
export function LockIcon({ className, size = 80 }: { readonly className?: string; readonly size?: number }) {
  return (
    <svg
      viewBox="0 0 80 80"
      width={size}
      height={size}
      aria-hidden="true"
      focusable="false"
      fill="none"
      stroke="currentColor"
      strokeWidth={4}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
    >
      <rect x="16" y="36" width="48" height="32" rx="8" />
      <path d="M26 36V26C26 18.3 32.3 12 40 12C47.7 12 54 18.3 54 26V36" />
      <circle cx="40" cy="52" r="4" fill="currentColor" stroke="none" />
    </svg>
  );
}

/** Ikon muat ulang untuk status layar merek (Penpot TV-13 `icon / refresh`). */
export function RefreshIcon({ className, size = 32 }: { readonly className?: string; readonly size?: number }) {
  return (
    <StrokeIcon className={className} size={size} viewBox={32}>
      <path d="M26 16A10 10 0 1 1 23.1 8.9" stroke="currentColor" strokeWidth={2.5} />
      <path d="M26 6V12H20" stroke="currentColor" strokeWidth={2.5} />
    </StrokeIcon>
  );
}

/** Ikon 6 kategori utama pada kartu Home (Penpot `TV CategoryCard`, 36 x 36, garis 2 px). */
export function CategoryIcon({ slug, className }: { readonly slug: string; readonly className?: string }) {
  const paths = (() => {
    switch (slug) {
      case "our-history":
        return (
          <>
            <path d="M18 9.5V30" stroke="currentColor" strokeWidth={2} />
            <path
              d="M4.5 7.5C9.5 5 14 5 18 8.5C22 5 26.5 5 31.5 7.5V28.5C26.5 26 22 26 18 29.5C14 26 9.5 26 4.5 28.5V7.5Z"
              stroke="currentColor"
              strokeWidth={2}
            />
          </>
        );
      case "alumni-gallery":
        return (
          <>
            <path d="M4 15L18 8.5L32 15L18 21.5L4 15Z" stroke="currentColor" strokeWidth={2} />
            <path d="M10 18V25.5C10 28 13.6 30 18 30C22.4 30 26 28 26 25.5V18" stroke="currentColor" strokeWidth={2} />
            <path d="M32 15V24" stroke="currentColor" strokeWidth={2} />
          </>
        );
      case "memories":
        return (
          <>
            <path
              d="M5 11.5H10.5L13 7.5H23L25.5 11.5H31V28.5H5V11.5Z"
              stroke="currentColor"
              strokeWidth={2}
            />
            <circle cx="18" cy="19.5" r="4.5" stroke="currentColor" strokeWidth={2} />
          </>
        );
      case "alumni-stories":
        return (
          <>
            <rect x="13.5" y="4.5" width="9" height="16.5" rx="4.5" stroke="currentColor" strokeWidth={2} />
            <path d="M9 17.5C9 22.5 13 26.5 18 26.5C23 26.5 27 22.5 27 17.5" stroke="currentColor" strokeWidth={2} />
            <path d="M18 26.5V31.5M12.5 31.5H23.5" stroke="currentColor" strokeWidth={2} />
          </>
        );
      case "hall-of-fame":
        return (
          <>
            <path d="M10.5 6.5H25.5V15.5C25.5 19.6 22.1 23 18 23C13.9 23 10.5 19.6 10.5 15.5V6.5Z" stroke="currentColor" strokeWidth={2} />
            <path d="M10.5 9.5H5.5V12.5C5.5 15.3 7.7 17.5 10.5 17.5" stroke="currentColor" strokeWidth={2} />
            <path d="M25.5 9.5H30.5V12.5C30.5 15.3 28.3 17.5 25.5 17.5" stroke="currentColor" strokeWidth={2} />
            <path d="M18 23V29.5M12 29.5H24" stroke="currentColor" strokeWidth={2} />
          </>
        );
      default:
        return (
          <>
            <circle cx="14" cy="12" r="4.5" stroke="currentColor" strokeWidth={2} />
            <path d="M5.5 29.5C5.5 25 9.3 22 14 22C18.7 22 22.5 25 22.5 29.5" stroke="currentColor" strokeWidth={2} />
            <path d="M23.5 8C25.8 8.6 27.5 10.6 27.5 13C27.5 15.4 25.8 17.4 23.5 18" stroke="currentColor" strokeWidth={2} />
            <path d="M25.5 22.5C28.8 23.4 31 25.9 31 29.5" stroke="currentColor" strokeWidth={2} />
          </>
        );
    }
  })();

  return (
    <svg
      viewBox="0 0 36 36"
      width={36}
      height={36}
      aria-hidden="true"
      focusable="false"
      fill="none"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
    >
      {paths}
    </svg>
  );
}
