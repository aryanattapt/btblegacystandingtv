import Image from "next/image";

/** Ukuran asli berkas `public/brand/logo-btb-en.png` (rasio 5,28 : 1). */
const LOGO_SOURCE_WIDTH = 3279;
const LOGO_SOURCE_HEIGHT = 621;

interface BtbLogoProps {
  /** Nama sekolah untuk teks alternatif; logo sendiri sudah memuat tulisan "BTB School". */
  readonly alt: string;
  /** Lebar tampil dalam px. Diteruskan ke Image agar Next memilih varian gambar yang sesuai. */
  readonly width: number;
  readonly className?: string;
  /** Logo di header dimuat lebih dulu karena selalu terlihat di atas layar. */
  readonly preload?: boolean;
}

/**
 * Logo resmi BTB versi putih untuk latar gelap. Menggantikan lambang perisai buatan sementara.
 */
export function BtbLogo({ alt, width, className, preload = false }: BtbLogoProps) {
  return (
    <Image
      src="/brand/logo-btb-en.png"
      alt={alt}
      width={width}
      height={Math.round((width * LOGO_SOURCE_HEIGHT) / LOGO_SOURCE_WIDTH)}
      preload={preload}
      className={className}
    />
  );
}
