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
- **Home 6 menu** (`/kiosk`): kartu kategori urut sesuai katalog P0, jumlah koleksi, target sentuh besar, bilah navigasi bawah.
- **Daftar koleksi** (`/kiosk/menu/[slug]`): baris koleksi per menu, termasuk penanda `P1` untuk Then & Now dan state kosong.
- **Dwibahasa EN/ID**: `?lang=id` menukar label antarmuka dan judul konten tanpa memindahkan halaman.
- **Find Your Year** (`/kiosk/year`): daftar angkatan yang punya entri tayang, lalu halaman angkatan (`/kiosk/year/2006`) yang mengelompokkan materi per koleksi.
- **Reset idle** (BR-06): 60 detik tanpa sentuhan memunculkan dialog "Still exploring?" dengan hitung mundur 10 detik. Tanpa respons, TV kembali ke `/kiosk/idle` dan seluruh state di memori dihapus.
- **Zona sentuh** (AC-02.1): header dan judul di sepertiga atas, kontrol di dua pertiga bawah, semua tombol minimal 96 px.
- **State layar**: loading, error dengan tombol coba lagi, entri tidak tersedia (kembali ke Home dalam 5 detik), dan halaman tidak ditemukan.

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
- **Token warna:** nilai warna mengikuti tampilan Penpot `V1` (kanvas krem, header navy, aksen emas) dan dikumpulkan di `app/globals.css`. `docs/design/DESIGN.md` masih mencatat tema full navy, sehingga dokumen itu perlu diselaraskan sebelum Gate G2.
- **Logo:** memakai lambang perisai SVG sederhana sebagai pengganti sampai logo resmi tersedia (D-04).
- **QR code:** panel QR di mode idle belum menampilkan gambar QR karena pustaka pembuat QR belum disetujui; teks penjelas dan flag galeri sudah disiapkan.

## Belum Dikerjakan

Galeri HP (route `/gallery`), CMS staf, playlist dari CMS, QR (menunggu persetujuan pustaka QR), foto asli di idle dan detail (menunggu D-04), template Profil, Prestasi, dan Tokoh (TV-43 sampai TV-45), Then & Now dan pencarian nama (P1), autentikasi OIDC, dan lapisan PostgreSQL.

Catatan: halaman Galeri HP saat ini masih berada di `/kiosk/*`. Route `/gallery` belum dibuat.
