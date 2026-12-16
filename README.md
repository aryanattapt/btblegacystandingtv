# BTB Legacy — Standing TV, Galeri HP & CMS Staf

Museum digital **Bina Tunas Bangsa School** untuk Standing TV touchscreen portrait 1080×1920, terhubung ke Galeri Online HP lewat QR, dan dikelola lewat CMS staf.

| Atribut | Nilai |
| --- | --- |
| Acuan | `docs/specs/btb-legacy-p0.md` v1.1 (Gate G1 Approved) |
| Desain | Penpot `V1` + `docs/design/DESIGN.md` v1.2 (menunggu Gate G2) |
| Stack | Next.js App Router, TypeScript, Tailwind CSS, PostgreSQL (menyusul) |
| Status | Standing TV (`/kiosk/*`), Galeri HP (`/gallery/*`), & CI aktif di `main`; CMS Staf (`/admin/*`) dalam pengerjaan |

## Menjalankan

```bash
npm install
cp .env.example .env.local
npm run dev
```

Buka `http://localhost:3000/kiosk/idle`. Sentuh layar (klik di mana saja) untuk masuk Home.

Perintah lengkap ada di [docs/COMMANDS.md](docs/COMMANDS.md).

## Yang Sudah Jalan

- **Mode idle** (`/kiosk/idle`): slideshow 8 detik per slide, dan layar merek BTB bila playlist kosong (sesuai AC-01.3), dengan coba ulang otomatis tiap 60 detik.
- **Home 6 menu** (`/kiosk`): hero navy sesuai Penpot TV-02, enam kartu kategori 3 x 2 sesuai katalog P0, dua CTA (Find Your Year dan Lanjutkan di HP), bilah navigasi bawah.
- **Tampilan sesuai Penpot**: header 160 px dengan logo resmi dan jam, ombak editorial pada layar krem, bilah navigasi lima tombol dengan garis emas, dan daftar koleksi bergaya baris Penpot (TV-03).
- **Foto contoh** (`public/samples/`): diekspor dari Penpot dan dipakai sebagai pengganti sementara di hero dan kartu Home, thumbnail baris koleksi, slideshow idle, kartu koleksi, dan album entri contoh. Foto ini bukan arsip BTB dan belum memiliki persetujuan hak pakai; ganti dengan konten asli dari D-04 sebelum produksi.
- **Daftar koleksi** (`/kiosk/menu/[slug]`): baris koleksi per menu, termasuk penanda `P1` untuk Then & Now dan state kosong.
- **Dwibahasa EN/ID**: `?lang=id` menukar label antarmuka dan judul konten tanpa memindahkan halaman.
- **Find Your Year** (`/kiosk/year`): daftar angkatan yang punya entri tayang, lalu halaman angkatan (`/kiosk/year/2006`) yang mengelompokkan materi per koleksi.
- **Reset idle** (BR-06): 60 detik tanpa sentuhan memunculkan dialog "Still exploring?" dengan hitung mundur 10 detik. Tanpa respons, TV kembali ke `/kiosk/idle` dan seluruh state di memori dihapus.
- **Zona sentuh** (AC-02.1): header dan judul di sepertiga atas, kontrol di dua pertiga bawah, semua tombol minimal 96 px.
- **State layar**: loading, error dengan tombol coba lagi, entri tidak tersedia (kembali ke Home dalam 5 detik), dan halaman tidak ditemukan.
- **Pengecekan izin detail** (AC-02.5): detail entri memeriksa izinnya tiap 30 detik dengan timeout 5 detik lewat `/kiosk/api/entries/[id]/status`. Entri yang dicabut berpindah ke status tidak tersedia. Galat jaringan tidak dianggap pencabutan. Data contoh tidak pernah dicabut, jadi jalur ini baru teruji nyata saat CMS aktif.
- **Fallback idle** (AC-01.3): bila pengambilan playlist melewati 5 detik atau gagal, layar merek yang tampil dan dicoba ulang tiap 60 detik.
- **Layar idle sesuai TV-01**: logo di tengah atas, tagline di atas foto slide, caption slide, indikator slide, dan panel "Touch the screen to explore". Kartu QR hanya tampil bila galeri aktif (BR-07).
- **Layar status sesuai Penpot**: kartu pesan krem dengan tombol emas untuk koleksi kosong, entri tidak tersedia (TV-12), dan media gagal muat (TV-17); dialog "Still exploring?" dengan cincin hitung mundur (TV-10); layar merek saat layanan belum terjangkau (TV-13); dan layar memuat dengan kerangka baris (TV-15).
- **Find Your Year** (TV-07): foto, filter dekade, dan kartu angkatan tiga kolom. Filter dekade adalah tambahan dari desain agar daftar angkatan mudah dijelajahi.
- **Halaman angkatan** (TV-08): judul dan foto kelas, materi dikelompokkan per koleksi sesuai AC-03.2, serta kartu petunjuk ke Find Your Year.
- **Koleksi dan album** (TV-04, TV-05, TV-06, TV-18): kartu foto dua kolom, linimasa dengan poros emas untuk School Timeline dan Milestones, serta album berbingkai putih dengan pita kertas dan caption di atas foto. Penpot memakai paginasi di grid; daftar di sini tetap bisa digulir agar posisi daftar tetap dipulihkan saat Back (AC-03.3).
- **Elemen dekoratif**: bintang emas, sketsa gedung kampus di bagian bawah layar editorial, dan goresan emas di bawah judul. Semua bentuknya diambil dari berkas Penpot.
- **Transisi layar** (sesuai prototipe Penpot: dissolve 250 ms, ease-out): navigasi maju (navbar, kartu menu, koleksi, angkatan, entri, dan idle ke Home) memakai `<ViewTransition>` dari React 19.3 lewat `transitionTypes`. Navigasi kembali dan tombol bahasa tidak beranimasi. Slide idle, foto album, dan dialog "Still exploring?" muncul dengan fade 400 ms. Semua animasi dimatikan untuk `prefers-reduced-motion`.
- **Template detail** (TV-43 sampai TV-45): Profil Alumni untuk Alumni Stories, Prestasi untuk Hall of Fame, dan Tokoh untuk People Who Shaped BTB. Template dipilih dari menu induk, dan metadata khusus ada di EntryDetails. Nama orang tidak dipakai (BR-01), jadi penerima dan tokoh dikenali dari peran.
- **Galeri Online HP & Tablet** (/gallery/*): rute P0 lengkap (HP-01–HP-05.5, HP-07), responsif 1–2 kolom, filter angkatan & koleksi, gerbang izin kanal gallery, dwibahasa EN/ID, serta default nonaktif (GALLERY_ENABLED=false).
- **CI otomatis** (.github/workflows/ci.yml): menjalankan 	ypecheck, lint, 	est, uild, dan audit.

## Struktur

```
app/kiosk/            Halaman & API Standing TV (idle, home, menu, koleksi, detail, angkatan, API playlist & status)
app/gallery/          Halaman & API Galeri Online HP & tablet responsif (/gallery/*)
app/admin/            CMS Staf (/admin/*, sedang dalam pengerjaan)
lib/catalog/          Katalog P0 (6 menu, 29 koleksi) + CatalogRepository
lib/content/          Repository konten contoh & aturan urutan
lib/gallery/          Kamus EN/ID & visibilitas izin kanal Galeri HP
lib/i18n/             Kamus EN/ID dan penentu bahasa
lib/kiosk/            Aturan mode idle, playlist, dan URL QR
tests/                Unit test Vitest
docs/                 Spesifikasi, desain, alur, progress, dan perintah project
```

## Keputusan Teknis yang Perlu Diketahui

- **Data CMS sementara:** CMS menyimpan data di `.data/cms.json` (diabaikan git). Berkas ini bisa dihapus untuk memulai dari kosong. Adapter PostgreSQL belum dibuat.
- **Sumber katalog sementara:** katalog dibaca dari `CatalogRepository` dengan implementasi statis berisi data terkunci Gate G1. PostgreSQL belum terpasang di mesin pengembangan, jadi adapter database belum dibuat. UI tidak perlu diubah saat adapter ditambahkan.
- **Token warna:** nilai warna mengikuti Penpot `V1` dan dikumpulkan di `app/globals.css`. Penpot memakai dua latar: navy gradien untuk Home (TV-02) dan krem dengan ombak navy untuk layar lain (TV-03). `docs/design/DESIGN.md` (v1.2) dan `docs/specs/btb-legacy-p0.md` (v1.1) sudah diselaraskan dengan tema ini (menunggu approval resmi Gate G2).
- **Logo:** memakai logo resmi `public/brand/logo-btb-en.png` (versi putih, untuk latar gelap). Galeri HP dan CMS yang berlatar terang masih menunggu versi logo untuk latar terang (lihat `docs/design/progress.md`).
- **QR code:** panel QR di mode idle belum menampilkan gambar QR karena pustaka pembuat QR belum disetujui; teks penjelas dan flag galeri sudah disiapkan.

## CMS Staf (`/admin/*`)

Ruang kerja staf sekolah untuk mengelola konten, dengan store JSON lokal (`.data/cms.json`) sampai lapisan PostgreSQL siap.

- **Login staf** (`/admin/login`): mock OIDC lokal aktif bila `ADMIN_MOCK_OIDC=true` (atau di luar produksi). Akun nonaktif ditolak dengan halaman 403. Penyedia OIDC asli menunggu D-02. Sesi berupa cookie `HttpOnly` bertanda tangan HMAC.
- **Daftar entri** (`/admin`): tabel di layar lebar, kartu di layar sempit, ringkasan jumlah per status.
- **Ruang kerja draf** (`/admin/entries/[id]`): kolom EN & ID berdampingan, batas ringkasan TV 120 karakter, tambah/lepas foto (alamat gambar + teks alternatif & caption dwibahasa).
- **Ajukan review**: ditolak 422 dengan daftar kolom kurang bila ada yang belum lengkap; tampilan menjadi baca-saja.
- **Review Publisher**: wajib bukti izin kiosk, opsional gallery; kembalikan ke draf dengan catatan; tambah/cabut izin gallery & pencarian nama; cabut kiosk atau arsipkan (menutup semua izin); pulihkan arsip menjadi draf dengan versi konten +1.
- **Playlist Standing TV** (`/admin/playlist`): urutan & status aktif slide, pratinjau urutan aktif, konflik versi 409.
- **Konflik simpan 409**: tombol "Muat versi terbaru" tersedia tanpa menghapus isian lokal.
- **Bukti izin bersifat privat**: referensi bukti tidak pernah ditulis ke audit atau ditampilkan ulang di UI.

Untuk mencoba CMS lokal: `ADMIN_MOCK_OIDC=true ADMIN_INSECURE_COOKIES=true CONTENT_SOURCE=cms npm run dev`, lalu buka `/admin/login`. Login tiruan selalu mati di produksi dan `.env.example` bawaannya `ADMIN_MOCK_OIDC=false`; di produksi `ADMIN_SESSION_SECRET` (minimal 16 karakter) wajib diisi. Dengan `CONTENT_SOURCE=cms`, Standing TV dan Galeri HP membaca entri CMS yang sudah tayang berizin kiosk (entri yang dicabut hilang dari TV dan Galeri tanpa perlu restart).

Belum ada: unggah berkas foto fisik ke storage privat, login OIDC asli, dan adapter PostgreSQL.

## Belum Dikerjakan

CMS staf (`/admin/*`, sedang dikerjakan), playlist dari CMS, grafis QR code (menunggu persetujuan pustaka QR), foto asli & logo latar terang (menunggu D-04), fitur P1 (Then & Now, Video Memories, Search by Name), autentikasi OIDC produksi (D-02), dan adapter PostgreSQL + storage media privat. Detail progres terbaru tercatat di [docs/implementation/progress.md](docs/implementation/progress.md).
