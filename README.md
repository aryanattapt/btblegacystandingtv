# BTB Legacy — Standing TV, Galeri HP & CMS Staf

Museum digital **Bina Tunas Bangsa School** untuk Standing TV touchscreen portrait 1080×1920, terhubung ke Galeri Online HP lewat QR, dan dikelola lewat CMS staf.

| Atribut | Nilai |
| --- | --- |
| Acuan | `docs/specs/btb-legacy-p0.md` v1.0 (Gate G1 Approved) |
| Desain | Penpot `V1` + `docs/design/DESIGN.md` (menunggu Gate G2) |
| Stack | Next.js App Router, TypeScript, Tailwind CSS, PostgreSQL (menyusul) |
| Status | Fitur pertama: Standing TV mode idle + Home 6 menu |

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
- **Template detail** (TV-43 sampai TV-45): Profil Alumni untuk Alumni Stories, Prestasi untuk Hall of Fame, dan Tokoh untuk People Who Shaped BTB. Template dipilih dari menu induk, dan metadata khusus ada di `EntryDetails`. Nama orang tidak dipakai (BR-01), jadi penerima dan tokoh dikenali dari peran.

## Struktur

```
app/kiosk/            Halaman Standing TV (idle, home, daftar koleksi)
app/kiosk/_components Komponen TV: header, kartu menu, bilah navigasi, layar idle
lib/catalog/           Katalog P0 (6 menu, 29 koleksi) + CatalogRepository
lib/i18n/              Kamus EN/ID dan penentu bahasa
lib/kiosk/             Aturan mode idle dan playlist
tests/                 Unit test Vitest (katalog, bahasa, mode idle)
docs/                  Spesifikasi, desain, alur, dan perintah project
```

## Keputusan Teknis yang Perlu Diketahui

- **Sumber katalog sementara:** katalog dibaca dari `CatalogRepository` dengan implementasi statis berisi data terkunci Gate G1. PostgreSQL belum terpasang di mesin pengembangan, jadi adapter database belum dibuat. UI tidak perlu diubah saat adapter ditambahkan.
- **Token warna:** nilai warna mengikuti Penpot `V1` dan dikumpulkan di `app/globals.css`. Penpot memakai dua latar: navy gradien untuk Home (TV-02) dan krem dengan ombak navy untuk layar lain (TV-03). `docs/design/DESIGN.md` masih mencatat tema full navy, sehingga dokumen itu perlu diselaraskan sebelum Gate G2.
- **Logo:** memakai logo resmi `public/brand/logo-btb-en.png` (versi putih, untuk latar gelap). Galeri HP dan CMS yang berlatar terang masih menunggu versi logo untuk latar terang (lihat `docs/design/progress.md`).
- **QR code:** panel QR di mode idle belum menampilkan gambar QR karena pustaka pembuat QR belum disetujui; teks penjelas dan flag galeri sudah disiapkan.

## Belum Dikerjakan

Galeri HP (route `/gallery`), CMS staf, playlist dari CMS, pengecekan izin untuk slide idle (AC-09.2, saat ini hanya detail yang dicek), QR (menunggu persetujuan pustaka QR), foto asli di idle dan detail (menunggu D-04), Then & Now dan pencarian nama (P1), autentikasi OIDC, dan lapisan PostgreSQL.

Catatan: halaman Galeri HP saat ini masih berada di `/kiosk/*`. Route `/gallery` belum dibuat.
