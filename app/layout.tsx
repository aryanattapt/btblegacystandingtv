import type { Metadata, Viewport } from "next";
import { DM_Serif_Display, Dancing_Script, Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";

const dmSerif = DM_Serif_Display({
  subsets: ["latin"],
  weight: "400",
  variable: "--font-dm-serif",
  display: "swap",
});

const jakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  variable: "--font-jakarta",
  display: "swap",
});

const dancing = Dancing_Script({
  subsets: ["latin"],
  weight: ["600", "700"],
  variable: "--font-dancing",
  display: "swap",
});

export const metadata: Metadata = {
  title: "BTB Legacy · Bina Tunas Bangsa School",
  description: "Museum digital Bina Tunas Bangsa School untuk Standing TV dan Galeri HP.",
};

export const viewport: Viewport = {
  themeColor: "#00305E",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${dmSerif.variable} ${jakarta.variable} ${dancing.variable}`}>
      <body className="min-h-screen">{children}</body>
    </html>
  );
}
