import type { Entry } from "./types";

/**
 * Data contoh (sintetis) sampai paket konten pilot tersedia (D-04).
 * Nama orang sengaja tidak dipakai; judul memakai peristiwa dan tempat.
 * Tanggal dan jumlah foto adalah karangan untuk menguji tampilan.
 */
export const SAMPLE_ENTRIES: readonly Entry[] = [
  {
    id: "first-campus-1996",
    menuSlug: "our-history",
    collectionSlug: "the-beginning",
    kind: "album",
    title: { en: "The First Campus", id: "Kampus Pertama" },
    shortSummary: {
      en: "Four classrooms, one rented building, and the first school bell.",
      id: "Empat ruang kelas, satu gedung sewaan, dan bel sekolah pertama.",
    },
    narrative: {
      en: "BTB opened with four classrooms in a rented building. These photographs show the courtyard before the first renovation.",
      id: "BTB dibuka dengan empat ruang kelas di gedung sewaan. Foto-foto ini memperlihatkan halaman sebelum renovasi pertama.",
    },
    year: 1996,
    galleryAllowed: true,
    images: [
      {
        id: "first-campus-1",
        src: "/samples/building-heritage.png",
        alt: { en: "Front gate of the first campus", id: "Gerbang depan kampus pertama" },
        caption: { en: "The front gate, 1996", id: "Gerbang depan, 1996" },
      },
      {
        id: "first-campus-2",
        src: "/samples/students-plaza.png",
        alt: { en: "Students in the courtyard", id: "Siswa di halaman sekolah" },
        caption: { en: "Morning assembly in the courtyard", id: "Apel pagi di halaman" },
      },
      {
        id: "first-campus-3",
        src: "/samples/classroom-bw.png",
        alt: { en: "A classroom with wooden desks", id: "Ruang kelas dengan meja kayu" },
        caption: { en: "A classroom before the renovation", id: "Ruang kelas sebelum renovasi" },
      },
    ],
  },
  {
    id: "school-timeline-1999",
    menuSlug: "our-history",
    collectionSlug: "school-timeline",
    kind: "article",
    title: { en: "First Graduation Ceremony", id: "Upacara Kelulusan Pertama" },
    shortSummary: {
      en: "The first cohort graduated in 1999 with 28 students.",
      id: "Angkatan pertama lulus pada 1999 dengan 28 siswa.",
    },
    narrative: {
      en: "Twenty-eight students formed the first graduating cohort. The ceremony was held in the courtyard because the hall was still under construction.",
      id: "Dua puluh delapan siswa menjadi angkatan pertama yang lulus. Upacara digelar di halaman karena aula masih dibangun.",
    },
    year: 1999,
    galleryAllowed: true,
    images: [
      {
        id: "school-timeline-1999-photo",
        src: "/samples/graduation-caps.png",
        alt: { en: "First graduation ceremony", id: "Upacara kelulusan pertama" },
        caption: { en: "First graduation ceremony, 1999", id: "Upacara kelulusan pertama, 1999" },
      },
    ],
  },
  {
    id: "school-timeline-2010",
    menuSlug: "our-history",
    collectionSlug: "school-timeline",
    kind: "article",
    title: { en: "Science Wing Opens", id: "Sayap Sains Dibuka" },
    shortSummary: {
      en: "Three laboratories joined the campus in 2010.",
      id: "Tiga laboratorium bergabung ke kampus pada 2010.",
    },
    narrative: {
      en: "The science wing added physics, chemistry, and biology laboratories, allowing practical classes to move out of shared classrooms.",
      id: "Sayap sains menambah laboratorium fisika, kimia, dan biologi sehingga kelas praktik tidak lagi berbagi ruang.",
    },
    year: 2010,
    galleryAllowed: true,
    images: [
      {
        id: "school-timeline-2010-photo",
        src: "/samples/microscope-lab.png",
        alt: { en: "Science laboratory wing", id: "Laboratorium sayap sains" },
        caption: { en: "The new science laboratories, 2010", id: "Laboratorium sains baru, 2010" },
      },
    ],
  },
  {
    id: "milestones-2014",
    menuSlug: "our-history",
    collectionSlug: "milestones",
    kind: "article",
    title: { en: "First International Competition", id: "Kompetisi Internasional Pertama" },
    shortSummary: {
      en: "A science team travelled abroad for the first time.",
      id: "Tim sains pertama kali berangkat ke luar negeri.",
    },
    narrative: {
      en: "The school sent its first team to an international science competition. The trip set the pattern for later years.",
      id: "Sekolah mengirim tim pertama ke kompetisi sains internasional. Perjalanan ini menjadi pola untuk tahun-tahun berikutnya.",
    },
    year: 2014,
    galleryAllowed: true,
    images: [
      {
        id: "milestones-2014-photo",
        src: "/samples/trophy.png",
        alt: { en: "International science competition award", id: "Penghargaan kompetisi sains internasional" },
        caption: { en: "First international science delegation, 2014", id: "Delegasi sains internasional pertama, 2014" },
      },
    ],
  },
  {
    id: "campuses-main",
    menuSlug: "our-history",
    collectionSlug: "our-campuses",
    kind: "album",
    title: { en: "Main Campus Today", id: "Kampus Utama Hari Ini" },
    shortSummary: {
      en: "The current campus and its courtyard, photographed across seasons.",
      id: "Kampus saat ini dan halamannya, difoto lintas musim.",
    },
    narrative: {
      en: "A walk around the current campus: the gate, the courtyard, the library, and the hall.",
      id: "Menyusuri kampus saat ini: gerbang, halaman, perpustakaan, dan aula.",
    },
    year: null,
    galleryAllowed: true,
    images: [
      {
        id: "main-campus-1",
        src: "/samples/campus-sunset.png",
        alt: { en: "Main building at dusk", id: "Gedung utama saat senja" },
        caption: { en: "Main building at dusk", id: "Gedung utama saat senja" },
      },
      {
        id: "main-campus-2",
        alt: { en: "Library reading room", id: "Ruang baca perpustakaan" },
        caption: { en: "Library reading room", id: "Ruang baca perpustakaan" },
      },
    ],
  },
  {
    id: "class-photos-2005",
    menuSlug: "alumni-gallery",
    collectionSlug: "class-photos",
    kind: "album",
    title: { en: "Class of 2005", id: "Angkatan 2005" },
    shortSummary: {
      en: "Class photographs from the 2005 cohort.",
      id: "Foto kelas dari angkatan 2005.",
    },
    narrative: {
      en: "Class photographs collected from the 2005 cohort, taken in the courtyard and the hall.",
      id: "Foto kelas yang dihimpun dari angkatan 2005, diambil di halaman dan aula.",
    },
    year: 2006,
    galleryAllowed: true,
    images: [
      {
        id: "class-2005-1",
        src: "/samples/students-plaza.png",
        alt: { en: "Class photograph in the courtyard", id: "Foto kelas di halaman" },
        caption: { en: "Class photograph, courtyard", id: "Foto kelas, halaman" },
      },
      {
        id: "class-2005-2",
        alt: { en: "Class photograph on the stairs", id: "Foto kelas di tangga" },
        caption: { en: "Class photograph, front stairs", id: "Foto kelas, tangga depan" },
      },
    ],
  },
  {
    id: "class-photos-2018",
    menuSlug: "alumni-gallery",
    collectionSlug: "class-photos",
    kind: "album",
    title: { en: "Class of 2018", id: "Angkatan 2018" },
    shortSummary: {
      en: "Class photographs from the 2018 cohort.",
      id: "Foto kelas dari angkatan 2018.",
    },
    narrative: {
      en: "Photographs from the 2018 cohort, including the last day before graduation.",
      id: "Foto dari angkatan 2018, termasuk hari terakhir sebelum kelulusan.",
    },
    year: 2018,
    galleryAllowed: true,
    images: [
      {
        id: "class-2018-1",
        src: "/samples/graduation-gym.png",
        alt: { en: "Class photograph in the hall", id: "Foto kelas di aula" },
        caption: { en: "Class photograph, hall", id: "Foto kelas, aula" },
      },
    ],
  },
  {
    id: "reunion-2019",
    menuSlug: "alumni-gallery",
    collectionSlug: "alumni-reunions",
    kind: "album",
    title: { en: "Reunion Weekend 2019", id: "Akhir Pekan Reuni 2019" },
    shortSummary: {
      en: "Alumni from several cohorts returned to campus.",
      id: "Alumni dari beberapa angkatan kembali ke kampus.",
    },
    narrative: {
      en: "A weekend of campus tours, a shared lunch, and an evening gathering in the hall.",
      id: "Akhir pekan berisi tur kampus, makan siang bersama, dan pertemuan malam di aula.",
    },
    year: 2019,
    galleryAllowed: true,
    images: [
      {
        id: "reunion-1",
        src: "/samples/students-campus-hug.png",
        alt: { en: "Alumni walking through the courtyard", id: "Alumni berjalan di halaman" },
        caption: { en: "Campus tour", id: "Tur kampus" },
      },
    ],
  },
  {
    id: "school-life-daily",
    menuSlug: "memories",
    collectionSlug: "school-life",
    kind: "album",
    title: { en: "An Ordinary School Day", id: "Hari Sekolah Biasa" },
    shortSummary: {
      en: "Morning assembly, class, break time, and the walk home.",
      id: "Apel pagi, kelas, istirahat, dan perjalanan pulang.",
    },
    narrative: {
      en: "A full day from the gate to the last bell, recorded over one week.",
      id: "Satu hari penuh dari gerbang hingga bel terakhir, direkam selama sepekan.",
    },
    year: null,
    galleryAllowed: true,
    images: [
      {
        id: "school-life-1",
        src: "/samples/students-plaza.png",
        alt: { en: "Morning assembly", id: "Apel pagi" },
        caption: { en: "Morning assembly", id: "Apel pagi" },
      },
      {
        id: "school-life-2",
        src: "/samples/basketball.png",
        alt: { en: "Students at break time", id: "Siswa saat istirahat" },
        caption: { en: "Break time", id: "Waktu istirahat" },
      },
    ],
  },
  {
    id: "sports-2016",
    menuSlug: "memories",
    collectionSlug: "sports-competitions",
    kind: "article",
    title: { en: "Inter-School Athletics", id: "Atletik Antar Sekolah" },
    shortSummary: {
      en: "A first place finish in the relay at the district meet.",
      id: "Juara pertama lari estafet di kejuaraan kabupaten.",
    },
    narrative: {
      en: "The relay team finished first at the district meet, the school's best result in athletics at that time.",
      id: "Tim estafet finis pertama di kejuaraan kabupaten, hasil terbaik sekolah di cabang atletik saat itu.",
    },
    year: 2016,
    galleryAllowed: false,
    images: [],
  },
  {
    id: "arts-2021",
    menuSlug: "memories",
    collectionSlug: "arts-performances",
    kind: "album",
    title: { en: "Year-End Performance", id: "Pertunjukan Akhir Tahun" },
    shortSummary: {
      en: "Music, dance, and theatre on one stage.",
      id: "Musik, tari, dan teater di satu panggung.",
    },
    narrative: {
      en: "The year-end performance brought together the choir, the dance club, and the theatre group.",
      id: "Pertunjukan akhir tahun menyatukan paduan suara, klub tari, dan grup teater.",
    },
    year: 2021,
    galleryAllowed: true,
    images: [
      {
        id: "arts-1",
        src: "/samples/dance-traditional.png",
        alt: { en: "Choir on stage", id: "Paduan suara di panggung" },
        caption: { en: "Choir", id: "Paduan suara" },
      },
    ],
  },
  {
    id: "alumni-story-1",
    menuSlug: "alumni-stories",
    collectionSlug: "where-are-they-now",
    kind: "article",
    title: { en: "From the Courtyard to the Lab", id: "Dari Halaman ke Laboratorium" },
    shortSummary: {
      en: "An alumna now researches water quality in three cities.",
      id: "Seorang alumna kini meneliti kualitas air di tiga kota.",
    },
    narrative: {
      en: "She joined the science club in her second year. Today she researches water quality and returns each year to talk to students.",
      id: "Ia bergabung dengan klub sains di tahun kedua. Kini ia meneliti kualitas air dan kembali setiap tahun untuk berbicara dengan siswa.",
    },
    year: null,
    galleryAllowed: false,
    images: [
      {
        id: "alumni-story-1-photo",
        src: "/samples/microscope-lab.png",
        alt: { en: "A student at a microscope in the science lab", id: "Siswa di depan mikroskop di laboratorium sains" },
        caption: { en: "The science lab", id: "Laboratorium sains" },
      },
    ],
    details: {
      meta: { en: "Alumna · Water quality researcher", id: "Alumna · Peneliti kualitas air" },
      quote: {
        text: {
          en: "BTB taught me to ask better questions, and never stop asking.",
          id: "BTB mengajariku mengajukan pertanyaan yang lebih baik, dan tidak pernah berhenti bertanya.",
        },
        attribution: { en: "Alumna, science club", id: "Alumna, klub sains" },
      },
      tags: [
        { en: "Science club", id: "Klub sains" },
        { en: "Research", id: "Riset" },
        { en: "Three cities", id: "Tiga kota" },
      ],
    },
  },
  {
    id: "hall-of-fame-2019",
    menuSlug: "hall-of-fame",
    collectionSlug: "academic-achievements",
    kind: "article",
    title: { en: "National Olympiad Medal", id: "Medali Olimpiade Nasional" },
    shortSummary: {
      en: "A bronze medal in the national science olympiad.",
      id: "Medali perunggu di olimpiade sains nasional.",
    },
    narrative: {
      en: "Three students reached the national round, with one bronze medal in the final.",
      id: "Tiga siswa mencapai babak nasional, dengan satu medali perunggu di final.",
    },
    year: 2019,
    galleryAllowed: false,
    images: [
      {
        id: "hall-of-fame-2019-photo",
        src: "/samples/trophy.png",
        alt: { en: "The national olympiad trophy", id: "Piala olimpiade nasional" },
        caption: { en: "The trophy", id: "Piala" },
      },
    ],
    details: {
      meta: { en: "2019 · National level · 3 students", id: "2019 · Tingkat nasional · 3 siswa" },
      recipients: [
        { name: { en: "Student 1", id: "Siswa 1" }, role: { en: "Bronze medal, final round", id: "Medali perunggu, babak final" } },
        { name: { en: "Student 2", id: "Siswa 2" }, role: { en: "National round", id: "Babak nasional" } },
        { name: { en: "Student 3", id: "Siswa 3" }, role: { en: "National round", id: "Babak nasional" } },
      ],
    },
  },
  {
    id: "people-founders",
    menuSlug: "people-of-btb",
    collectionSlug: "founders-leadership",
    kind: "article",
    title: { en: "The Founding Committee", id: "Komite Pendiri" },
    shortSummary: {
      en: "The committee that signed the school's first charter.",
      id: "Komite yang menandatangani piagam pertama sekolah.",
    },
    narrative: {
      en: "A small committee of parents and teachers prepared the charter, the first budget, and the rented building.",
      id: "Komite kecil berisi orang tua dan guru menyiapkan piagam, anggaran pertama, dan gedung sewaan.",
    },
    year: 1995,
    galleryAllowed: false,
    images: [
      {
        id: "people-founders-photo",
        src: "/samples/building-heritage.png",
        alt: { en: "The first campus building", id: "Gedung kampus pertama" },
        caption: { en: "The rented building", id: "Gedung sewaan" },
      },
    ],
    details: {
      meta: { en: "Founding committee · 1995 – 1999", id: "Komite pendiri · 1995 – 1999" },
      facts: [
        { label: "role", value: { en: "Founding committee", id: "Komite pendiri" } },
        { label: "years", value: { en: "1995 – 1999", id: "1995 – 1999" } },
        {
          label: "knownFor",
          value: { en: "The school's first charter and budget", id: "Piagam dan anggaran pertama sekolah" },
        },
      ],
      timeline: [
        { year: "1995", event: { en: "The committee prepares the first charter", id: "Komite menyiapkan piagam pertama" } },
        { year: "1996", event: { en: "Four classrooms open in a rented building", id: "Empat ruang kelas dibuka di gedung sewaan" } },
        { year: "1999", event: { en: "The first 28 students graduate", id: "28 siswa pertama lulus" } },
      ],
    },
  },
];
