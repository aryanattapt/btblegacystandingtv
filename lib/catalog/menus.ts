import type { MainMenu } from "./types";

/**
 * Katalog P0 terkunci pada Gate G1 (Spec §3.1): 6 menu utama,
 * 28 koleksi P0 + Then & Now sebagai koleksi P1.
 * Slug tidak boleh berubah karena dipakai di URL TV dan QR galeri.
 */
export const MAIN_MENUS: readonly MainMenu[] = [
  {
    slug: "our-history",
    order: 1,
    title: { en: "Our History", id: "Sejarah Kami" },
    tagline: {
      en: "From one classroom to a school community",
      id: "Dari satu ruang kelas menjadi komunitas sekolah",
    },
    collections: [
      { slug: "the-beginning", title: { en: "The Beginning", id: "Awal Mula" } },
      { slug: "school-timeline", title: { en: "School Timeline", id: "Linimasa Sekolah" } },
      { slug: "our-campuses", title: { en: "Our Campuses", id: "Kampus Kami" } },
      { slug: "milestones", title: { en: "Milestones", id: "Tonggak Sejarah" } },
      { slug: "then-and-now", title: { en: "Then & Now", id: "Dahulu & Sekarang" }, p1: true },
    ],
  },
  {
    slug: "alumni-gallery",
    order: 2,
    title: { en: "Alumni Gallery", id: "Galeri Alumni" },
    tagline: {
      en: "Classes, graduations, and reunions",
      id: "Angkatan, kelulusan, dan reuni",
    },
    collections: [
      { slug: "class-photos", title: { en: "Class Photos", id: "Foto Kelas" } },
      { slug: "graduation-memories", title: { en: "Graduation Memories", id: "Kenangan Kelulusan" } },
      { slug: "alumni-reunions", title: { en: "Alumni Reunions", id: "Reuni Alumni" } },
    ],
  },
  {
    slug: "memories",
    order: 3,
    title: { en: "Memories Through the Years", id: "Kenangan Sepanjang Tahun" },
    tagline: {
      en: "Everyday school life and the days worth keeping",
      id: "Keseharian sekolah dan hari-hari yang layak dikenang",
    },
    collections: [
      { slug: "school-life", title: { en: "School Life", id: "Kehidupan Sekolah" } },
      { slug: "field-trips", title: { en: "Field Trips & Excursions", id: "Karyawisata & Kunjungan" } },
      { slug: "sports-competitions", title: { en: "Sports & Competitions", id: "Olahraga & Kompetisi" } },
      { slug: "arts-performances", title: { en: "Arts & Performances", id: "Seni & Pertunjukan" } },
      { slug: "school-events", title: { en: "School Events & Celebrations", id: "Acara & Perayaan Sekolah" } },
      { slug: "graduation-day", title: { en: "Graduation Day", id: "Hari Kelulusan" } },
    ],
  },
  {
    slug: "alumni-stories",
    order: 4,
    title: { en: "Alumni Stories", id: "Cerita Alumni" },
    tagline: {
      en: "Where life took them after BTB",
      id: "Ke mana kehidupan membawa mereka setelah BTB",
    },
    collections: [
      { slug: "where-are-they-now", title: { en: "Where Are They Now?", id: "Di Mana Mereka Sekarang?" } },
      { slug: "alumni-achievements", title: { en: "Alumni Achievements", id: "Prestasi Alumni" } },
      { slug: "alumni-at-universities", title: { en: "Alumni at Universities", id: "Alumni di Universitas" } },
      { slug: "career-success", title: { en: "Career & Success Stories", id: "Karier & Kisah Sukses" } },
      { slug: "messages-from-alumni", title: { en: "Messages from Alumni", id: "Pesan dari Alumni" } },
    ],
  },
  {
    slug: "hall-of-fame",
    order: 5,
    title: { en: "Hall of Fame", id: "Dinding Prestasi" },
    tagline: {
      en: "Trophies, stages, and records",
      id: "Piala, panggung, dan rekor",
    },
    collections: [
      { slug: "academic-achievements", title: { en: "Academic Achievements", id: "Prestasi Akademik" } },
      { slug: "sports-achievements", title: { en: "Sports Achievements", id: "Prestasi Olahraga" } },
      { slug: "arts-creativity", title: { en: "Arts & Creativity", id: "Seni & Kreativitas" } },
      { slug: "international-competitions", title: { en: "International Competitions", id: "Kompetisi Internasional" } },
      { slug: "outstanding-alumni", title: { en: "Outstanding Alumni", id: "Alumni Berprestasi" } },
    ],
  },
  {
    slug: "people-of-btb",
    order: 6,
    title: { en: "People Who Shaped BTB", id: "Tokoh BTB" },
    tagline: {
      en: "The people behind the school",
      id: "Orang-orang di balik sekolah ini",
    },
    collections: [
      { slug: "founders-leadership", title: { en: "Founders & Leadership", id: "Pendiri & Kepemimpinan" } },
      { slug: "principals", title: { en: "Principals Through the Years", id: "Kepala Sekolah dari Masa ke Masa" } },
      { slug: "teachers", title: { en: "Teachers Through the Years", id: "Guru dari Masa ke Masa" } },
      { slug: "staff-community", title: { en: "Staff & School Community", id: "Staf & Komunitas Sekolah" } },
      { slug: "appreciation-tributes", title: { en: "Appreciation & Tributes", id: "Penghargaan & Penghormatan" } },
    ],
  },
];
