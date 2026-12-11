import type { MainMenu } from "./types";

/**
 * Katalog P0 terkunci pada Gate G1 (Spec §3.1): 6 menu utama,
 * 28 koleksi P0 + Then & Now sebagai koleksi P1.
 * Slug tidak boleh berubah karena dipakai di URL TV dan QR galeri.
 */
export const MAIN_MENUS: readonly MainMenu[] = [
  {
    slug: "our-history",
    coverSrc: "/samples/building-heritage.png",
    order: 1,
    title: { en: "Our History", id: "Sejarah Kami" },
    tagline: {
      en: "The journey of BTB School from its first day to today.",
      id: "Perjalanan BTB School sejak hari pertama hingga hari ini.",
    },
    collections: [
      {
        slug: "the-beginning",
        thumbSrc: "/samples/building-heritage.png",
        title: { en: "The Beginning", id: "Awal Mula" },
        description: { en: "How BTB School started from its earliest days", id: "Awal berdirinya BTB School" },
      },
      {
        slug: "school-timeline",
        thumbSrc: "/samples/classroom-bw.png",
        title: { en: "School Timeline", id: "Linimasa Sekolah" },
        description: { en: "Key moments of BTB School, year by year", id: "Momen penting BTB School dari tahun ke tahun" },
      },
      {
        slug: "our-campuses",
        thumbSrc: "/samples/campus-sunset.png",
        title: { en: "Our Campuses", id: "Kampus Kami" },
        description: { en: "Every campus we have called home", id: "Setiap kampus yang pernah menjadi rumah kita" },
      },
      {
        slug: "milestones",
        thumbSrc: "/samples/trophy.png",
        title: { en: "Milestones", id: "Tonggak Sejarah" },
        description: { en: "Achievements and turning points that shaped us", id: "Pencapaian yang membentuk perjalanan kita" },
      },
      {
        slug: "then-and-now",
        thumbSrc: "/samples/building-heritage.png",
        title: { en: "Then & Now", id: "Dahulu & Sekarang" },
        description: { en: "The same places, decades apart", id: "Tempat yang sama lintas generasi" },
        p1: true,
      },
    ],
  },
  {
    slug: "alumni-gallery",
    coverSrc: "/samples/graduation-caps.png",
    order: 2,
    title: { en: "Alumni Gallery", id: "Galeri Alumni" },
    tagline: {
      en: "Classes, graduations, and reunions across every generation.",
      id: "Angkatan, kelulusan, dan reuni lintas generasi.",
    },
    collections: [
      {
        slug: "class-photos",
        thumbSrc: "/samples/students-plaza.png",
        title: { en: "Class Photos", id: "Foto Kelas" },
        description: { en: "Class portraits organised by school year", id: "Potret kelas berdasarkan tahun ajaran" },
      },
      {
        slug: "graduation-memories",
        thumbSrc: "/samples/graduation-caps.png",
        title: { en: "Graduation Memories", id: "Kenangan Kelulusan" },
        description: { en: "Ceremonies, caps, and proud farewells", id: "Upacara, toga, dan perpisahan penuh bangga" },
      },
      {
        slug: "alumni-reunions",
        thumbSrc: "/samples/classroom-bw.png",
        title: { en: "Alumni Reunions", id: "Reuni Alumni" },
        description: { en: "Returning to campus and reconnecting", id: "Kembali ke kampus dan menyambung silaturahmi" },
      },
    ],
    shortcuts: [
      {
        slug: "alumni-by-year",
        href: "/kiosk/year",
        thumbSrc: "/samples/graduation-gym.png",
        title: { en: "Alumni by Graduation Year", id: "Alumni per Tahun Kelulusan" },
        description: { en: "Browse every published graduating class", id: "Jelajahi setiap angkatan kelulusan yang terbit" },
      },
      {
        slug: "find-your-year",
        href: "/kiosk/year",
        thumbSrc: "/samples/graduation-caps.png",
        title: { en: "Find Your Year", id: "Cari Angkatan" },
        description: { en: "Jump straight to your graduation year", id: "Langsung menuju tahun kelulusanmu" },
      },
    ],
  },
  {
    slug: "memories",
    coverSrc: "/samples/students-plaza.png",
    order: 3,
    title: { en: "Memories Through the Years", id: "Kenangan Sepanjang Tahun" },
    shortTitle: { en: "Memories", id: "Kenangan" },
    tagline: {
      en: "Everyday school life and the days worth keeping.",
      id: "Keseharian sekolah dan hari-hari yang layak dikenang.",
    },
    collections: [
      {
        slug: "school-life",
        thumbSrc: "/samples/students-plaza.png",
        title: { en: "School Life", id: "Kehidupan Sekolah" },
        description: { en: "Everyday moments of learning, friendship and togetherness", id: "Momen keseharian belajar, persahabatan, dan kebersamaan" },
      },
      {
        slug: "field-trips",
        thumbSrc: "/samples/microscope-lab.png",
        title: { en: "Field Trips & Excursions", id: "Karyawisata & Kunjungan" },
        description: { en: "Learning adventures beyond the classroom", id: "Petualangan belajar di luar ruang kelas" },
      },
      {
        slug: "sports-competitions",
        thumbSrc: "/samples/basketball.png",
        title: { en: "Sports & Competitions", id: "Olahraga & Kompetisi" },
        description: { en: "Teamwork, matches, and school spirit", id: "Kerja sama tim, pertandingan, dan semangat sekolah" },
      },
      {
        slug: "arts-performances",
        thumbSrc: "/samples/dance-traditional.png",
        title: { en: "Arts & Performances", id: "Seni & Pertunjukan" },
        description: { en: "Music, dance, theatre, and creative showcases", id: "Musik, tari, teater, dan panggung kreativitas" },
      },
      {
        slug: "school-events",
        thumbSrc: "/samples/graduation-gym.png",
        title: { en: "School Events & Celebrations", id: "Acara & Perayaan Sekolah" },
        description: { en: "Festivals, assemblies, and shared milestones", id: "Festival, upacara, dan perayaan bersama" },
      },
      {
        slug: "graduation-day",
        thumbSrc: "/samples/graduation-caps.png",
        title: { en: "Graduation Day", id: "Hari Kelulusan" },
        description: { en: "Celebrating each cohort stepping into the future", id: "Merayakan setiap angkatan melangkah ke masa depan" },
      },
    ],
  },
  {
    slug: "alumni-stories",
    coverSrc: "/samples/graduation-gym.png",
    order: 4,
    title: { en: "Alumni Stories", id: "Cerita Alumni" },
    tagline: {
      en: "Where life took our graduates after BTB.",
      id: "Ke mana kehidupan membawa para lulusan setelah BTB.",
    },
    collections: [
      {
        slug: "where-are-they-now",
        thumbSrc: "/samples/graduation-gym.png",
        title: { en: "Where Are They Now?", id: "Di Mana Mereka Sekarang?" },
        description: { en: "Catching up with alumni across fields and cities", id: "Kabar terbaru para alumni di berbagai bidang dan kota" },
      },
      {
        slug: "alumni-achievements",
        thumbSrc: "/samples/trophy.png",
        title: { en: "Alumni Achievements", id: "Prestasi Alumni" },
        description: { en: "Notable impact and recognition after graduation", id: "Karya dan penghargaan membanggakan setelah lulus" },
      },
      {
        slug: "alumni-at-universities",
        thumbSrc: "/samples/graduation-caps.png",
        title: { en: "Alumni at Universities", id: "Alumni di Universitas" },
        description: { en: "Higher education journeys at home and abroad", id: "Perjalanan studi lanjut di dalam dan luar negeri" },
      },
      {
        slug: "career-success",
        thumbSrc: "/samples/graduation-gym.png",
        title: { en: "Career & Success Stories", id: "Karier & Kisah Sukses" },
        description: { en: "Building meaningful professions and ventures", id: "Membangun profesi dan karya bermakna" },
      },
      {
        slug: "messages-from-alumni",
        thumbSrc: "/samples/students-plaza.png",
        title: { en: "Messages from Alumni", id: "Pesan dari Alumni" },
        description: { en: "Words of encouragement for current students", id: "Pesan dan semangat bagi siswa masa kini" },
      },
    ],
  },
  {
    slug: "hall-of-fame",
    coverSrc: "/samples/trophy.png",
    order: 5,
    title: { en: "Hall of Fame", id: "Dinding Prestasi" },
    tagline: {
      en: "Trophies, stages, and records that make us proud.",
      id: "Piala, panggung, dan rekor yang membanggakan.",
    },
    collections: [
      {
        slug: "academic-achievements",
        thumbSrc: "/samples/trophy.png",
        title: { en: "Academic Achievements", id: "Prestasi Akademik" },
        description: { en: "Olympiads, honours, and scholarly excellence", id: "Olimpiade, penghargaan, dan keunggulan akademik" },
      },
      {
        slug: "sports-achievements",
        thumbSrc: "/samples/basketball.png",
        title: { en: "Sports Achievements", id: "Prestasi Olahraga" },
        description: { en: "Championships and medals on the field", id: "Kejuaraan dan medali di arena olahraga" },
      },
      {
        slug: "arts-creativity",
        thumbSrc: "/samples/dance-traditional.png",
        title: { en: "Arts & Creativity", id: "Seni & Kreativitas" },
        description: { en: "Award-winning performances and creative works", id: "Pertunjukan dan karya kreatif peraih penghargaan" },
      },
      {
        slug: "international-competitions",
        thumbSrc: "/samples/microscope-lab.png",
        title: { en: "International Competitions", id: "Kompetisi Internasional" },
        description: { en: "Representing BTB on the global stage", id: "Mewakili BTB di panggung dunia" },
      },
      {
        slug: "outstanding-alumni",
        thumbSrc: "/samples/trophy.png",
        title: { en: "Outstanding Alumni", id: "Alumni Berprestasi" },
        description: { en: "Graduates making a lasting difference", id: "Lulusan yang memberi dampak nyata" },
      },
    ],
  },
  {
    slug: "people-of-btb",
    coverSrc: "/samples/classroom-bw.png",
    order: 6,
    title: { en: "People Who Shaped BTB", id: "Tokoh BTB" },
    shortTitle: { en: "People of BTB", id: "Tokoh BTB" },
    tagline: {
      en: "Honouring the people behind our school community.",
      id: "Menghormati para tokoh di balik komunitas sekolah kita.",
    },
    collections: [
      {
        slug: "founders-leadership",
        thumbSrc: "/samples/building-heritage.png",
        title: { en: "Founders & Leadership", id: "Pendiri & Kepemimpinan" },
        description: { en: "The visionaries who laid the foundation", id: "Para perintis yang meletakkan dasar sekolah" },
      },
      {
        slug: "principals",
        thumbSrc: "/samples/classroom-bw.png",
        title: { en: "Principals Through the Years", id: "Kepala Sekolah dari Masa ke Masa" },
        description: { en: "Leaders who guided BTB across decades", id: "Para pemimpin yang membimbing BTB lintas dekade" },
      },
      {
        slug: "teachers",
        thumbSrc: "/samples/microscope-lab.png",
        title: { en: "Teachers Through the Years", id: "Guru dari Masa ke Masa" },
        description: { en: "Educators remembered by every generation", id: "Para pendidik yang dikenang setiap angkatan" },
      },
      {
        slug: "staff-community",
        thumbSrc: "/samples/students-plaza.png",
        title: { en: "Staff & School Community", id: "Staf & Komunitas Sekolah" },
        description: { en: "The dedicated people keeping BTB running", id: "Sosok berdedikasi yang menjaga BTB tetap berjalan" },
      },
      {
        slug: "appreciation-tributes",
        thumbSrc: "/samples/graduation-gym.png",
        title: { en: "Appreciation & Tributes", id: "Penghargaan & Penghormatan" },
        description: { en: "Gratitude for years of care and service", id: "Ucapan terima kasih atas dedikasi dan pengabdian" },
      },
    ],
  },
];
