import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "CMS Staf · BTB Legacy",
  description: "Ruang kerja staf BTB Legacy untuk draf, review, izin kanal, dan playlist Standing TV.",
};

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return <div className="min-h-screen bg-slate-100 font-sans text-slate-900">{children}</div>;
}
