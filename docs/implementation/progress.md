# Progres Implementasi Standing TV (Next.js)

Catatan progres kode Standing TV. Catatan desain Penpot ada di [docs/design/progress.md](../design/progress.md).

- **Tanggal:** 2026-12-11
- **Repo:** `E:\Client Projects\BTB Standing TV`, branch `feat/kiosk-task-01-tv-controls`
- **Status kode:** perubahan masih di working tree dan belum di-commit. `public/` dan beberapa berkas baru masih untracked.
- **Verifikasi terakhir:** `npm run typecheck`, `npm run lint`, `npm test` (**14 file / 97 test**), dan `npm run build` seluruhnya lulus. Layar yang disebut "terverifikasi" sudah dibuka di Chrome headless. Transisi diperiksa lewat pemanggilan View Transitions API, bukan dilihat bergerak.

## Status layar (Penpot → kode)

| Layar Penpot | Status | Catatan |
| --- | --- | --- |
| TV-01 Idle | Selesai | Slideshow foto contoh, identitas (tagline 2 baris `Dancing Script` 700, goresan emas, sparkle), indikator slide, panel sentuh. Recheck playlist berkala tiap 30 detik (`/kiosk/api/playlist`, `Cache-Control: no-store`) + pemulihan otomatis tiap 60 detik (AC-01.3, AC-09.2). Kartu QR hanya tampil bila galeri aktif (BR-07). |
| TV-02 / TV-02b Home | Selesai | Hero navy dengan foto + scrim Penpot, enam kartu 3 × 2 dengan label pendek (`Memories` / `People of BTB`), active state tombol NavBar, CTA Find Your Year. Panel QR disembunyikan saat `GALLERY_ENABLED=false` (BR-07); saat aktif belum berisi grafis QR. |
| TV-03 (dan a–e) menu | Selesai | Chip, judul serif, baris koleksi dengan thumbnail, deskripsi 2 baris, dan shadow. TV-03a (`Alumni Gallery`) memuat 2 pintasan angkatan (*Alumni by Graduation Year* & *Find Your Year*); TV-03b (`Memories`, 6 baris) memakai jarak rapat 20 px. |
| TV-04 School Timeline | Selesai | Baris berporos emas dengan thumbnail contoh untuk School Timeline dan Milestones, tanpa filter "Graduation year". Detail artikel non-template memakai kerangka `TvScreen` krem editorial. |
| TV-05 Album | Selesai | Foto berbingkai putih, pita kertas tidak terpotong (`pt-7`), nomor foto terlihat (`Photo 1 of N`), caption di dalam `MediaFrame`, tombol `Previous` / `Next` + ikon panah, panel bawah dengan fallback QR koleksi (BR-07 / AC-05.2). |
| TV-06 / TV-18 Grid koleksi | Sebagian | Kartu dua kolom + deskripsi koleksi + shadow sudah sesuai; filter tahun dibatasi hanya pada koleksi `alumni-gallery`. Paginasi Penpot ("Page 1 of 3") belum diterapkan; daftar tetap digulir agar AC-03.3 terpenuhi. |
| TV-07 Find Your Year | Selesai | Chip `Alumni Gallery`, judul `Find Your Year`, foto, filter dekade (sesuai Penpot TV-07), kartu angkatan tiga kolom berbayangan. Query `decade` dipertahankan saat ganti bahasa. |
| TV-08 Halaman angkatan | Sebagian | Chip `Alumni Gallery · Class of ...`, judul `Class of ...`, foto, dan kartu petunjuk sudah sesuai; pemulihan scroll tidak lagi ganda antar grup. Materi tetap dikelompokkan per koleksi dengan kartu entri (AC-03.2), belum berbentuk baris koleksi. |
| TV-09 Lembar QR | Diblokir | Menunggu persetujuan pustaka QR. |
| TV-10 Still exploring? | Selesai | Dialog dengan cincin hitung mundur + `TouchHandIcon`, dismiss instan saat disentuh/diklik (termasuk event `wheel`), dan cincin SVG dimatikan saat `prefers-reduced-motion: reduce`. Terlihat di browser. |
| TV-11 Then & Now, TV-14 / TV-14b pencarian nama | Belum (P1) | Di luar P0 sesuai keputusan G1. |
| TV-12 Entri dicabut | Selesai | Kartu pesan (`p-12`, shadow) dengan `LockIcon`, "This item is no longer available", dan tombol `Back to Home` berikon. |
| TV-13 Layar merek | Selesai, belum dicek di browser | Gradien navy 3-stop, judul uppercase `BTB LEGACY`, tagline, dan pil status dengan `RefreshIcon`. Butuh playlist kosong untuk memunculkan. |
| TV-15 Loading | Selesai, belum dicek di browser | Kerangka empat baris. |
| TV-16 Koleksi kosong | Selesai | Kartu pesan (`p-12`, shadow) dengan ikon bingkai foto dan tombol keluar berikon (`Back to category` di koleksi, `Back to Home` di menu kosong). |
| TV-17 Media gagal muat | Selesai, terverifikasi | Diuji dengan memblokir permintaan foto. Caption album tidak lagi menabrak panel error; tombol `Try again` memuat ulang. |
| TV-43 / TV-44 / TV-45 Template detail | Selesai | Profil Alumni (Alumni Stories), Prestasi (Hall of Fame), Tokoh (People Who Shaped BTB) dengan shadow kartu & fallback QR koleksi. Nama orang diganti peran (BR-01). |

## Status Galeri HP (`/gallery/*`)

Seluruh layar P0 Galeri HP (`HP-01`..`HP-05.5`, `HP-07`) sudah diimplementasikan mengikuti `docs/design/mockups/btb-legacy-gallery.html` & Spec G1 (US-03, US-04, US-05), dilindungi gerbang visibilitas `lib/gallery/visibility.ts`:

| Layar | Route / Komponen | Status | Catatan |
| --- | --- | --- | --- |
| HP-01 / HP-07 Home | `/gallery` (`app/gallery/page.tsx`) | Selesai | 1 kolom di 360–599 px, 2 kolom di `md:` (>= 768 px, max 960 px), target sentuh >= 44×44 px, tombol EN/ID. |
| HP-02 Kategori | `/gallery/[slug]` | Selesai | Daftar koleksi P0 per menu + jumlah entri berizin `gallery`; pintasan Find Your Year di *Alumni Gallery*. |
| Koleksi | `/gallery/[slug]/[collection]` | Selesai | Daftar entri berizin `gallery` + state kosong bila belum ada materi galeri. |
| HP-03 Detail | `/gallery/entry/[id]` | Selesai | Pemutar foto sentuh/swipe (`GalleryAlbumViewer`), narasi penuh, penerima/linimasa bila ada, recheck izin saat tab aktif kembali (`GalleryAvailabilityGuard` + `/gallery/api/entries/[id]/status`). |
| HP-04 & HP-05.2 Find Your Year | `/gallery/year` | Selesai | Filter kombinasi angkatan (`2005/2006`) + koleksi, *All years*, *Clear filters*, state kosong (`HP-05.2`), serta pemulihan filter saat Back dari detail (AC-03.3). |
| HP-05.1 Loading | `app/gallery/loading.tsx` | Selesai | 4 kartu skeleton, patuh `prefers-reduced-motion`. |
| HP-05.3 Network error | `app/gallery/error.tsx` | Selesai | Pesan *"The gallery is temporarily unavailable"* + *Try again*. |
| HP-05.4 Item removed | `/gallery/entry/[id]` | Selesai | Tampil bila entri tidak ada / `galleryAllowed=false`, dengan tombol *Back to gallery*. |
| HP-05.5 Gallery disabled | `GalleryDisabledView` | Selesai | Tampil pada semua rute `/gallery/*` saat `GALLERY_ENABLED !== "true"` (default). |

## Penyelarasan Penpot & perbaikan review (2026-12-11)

- **Recheck playlist idle (`AC-01.3`, `AC-09.2`):** endpoint `GET /kiosk/api/playlist` (`Cache-Control: no-store`) + polling 30 detik di `IdleScreen` (timeout 5 detik) yang otomatis beralih ke layar merek saat kosong/gangguan dan pulih otomatis tiap 60 detik.
- **Galeri HP (`/gallery/*`):** implementasi penuh rute P0 (`HP-01`..`HP-05.5`, `HP-07`), kamus EN/ID (`lib/gallery/dictionary.ts`), gerbang izin kanal `gallery` (`lib/gallery/visibility.ts`), dan endpoint `/gallery/api/entries/[id]/status`.

- **Navigasi & bahasa (`AC-04.1`):** `KioskNavBar` mempertahankan query aktif (`year`, `decade`, `from`) saat menukar EN ↔ ID lewat `buildLanguageSwitchHref` di `lib/i18n/locale.ts`, melokalisasi `aria-label`, dan menyorot tombol aktif (`Home`, `Find Your Year`).
- **QR & aturan galeri (`BR-07`, `AC-05.2`):** panel QR Home disembunyikan saat `GALLERY_ENABLED=false`; `galleryUrlForEntry` di `lib/kiosk/playlist.ts` menurunkan QR detail ke koleksi induk jika `galleryAllowed=false`.
- **Responsivitas & target sentuh:** `TvScreen` memakai `min(640px, 33.333vh)` (tepat 640 px di 1080×1920 dan tetap proporsional di pratinjau desktop); `globals.css` mengunci `min-block-size: 6rem` (96 px).
- **Detail & state:** merapikan detail artikel non-template ke `TvScreen` editorial, `app/not-found.tsx`, `KioskNotice`, `AlbumViewer` (nomor foto terlihat, pita foto tidak terpotong, caption aman dari TV-17), serta memuat `Dancing_Script` weight `600` & `700`.
- **Katalog & copy:** menambah `shortTitle` kartu Home, deskripsi 29 koleksi (EN & ID), 2 pintasan angkatan di `Alumni Gallery`, foto contoh timeline, serta menyelaraskan sapaan ID (`-mu`) dengan Penpot TV-02b.

## Transisi

- **Navigasi maju:** dissolve 250 ms, ease-out, lewat View Transitions (`transitionTypes`: `kiosk-forward`). Sesuai prototipe Penpot (206 interaksi dissolve).
- **Navigasi kembali** dan tombol bahasa tidak beranimasi (sesuai Penpot).
- **Slide idle, foto album, dialog:** fade 400 ms. Ini tambahan, bukan dari Penpot.
- Semua animasi dimatikan untuk `prefers-reduced-motion`.

## Keputusan yang sudah diambil (perlu konfirmasi)

- Home, Idle, dan Brand Screen memakai navy gelap, layar lain memakai krem editorial + ombak navy mengikuti artboard aktual Penpot (`01 Standing TV`). [docs/design/DESIGN.md](../design/DESIGN.md) dan [docs/specs/btb-legacy-p0.md](../specs/btb-legacy-p0.md) masih menyebut full navy untuk seluruh layar dan perlu diselaraskan sebelum Gate G2.
- Nama orang tidak dipakai di data contoh (BR-01). Penpot memakai nama "(contoh)".
- Foto contoh diekspor dari Penpot ke `public/samples/` (6,5 MB). Hak pakainya belum jelas. Ganti dengan konten D-04 sebelum produksi.
- Daftar koleksi memakai gulir vertikal (dengan pemulihan posisi scroll) alih-alih paginasi 4 kartu per halaman seperti di Penpot TV-06.

## Belum dikerjakan atau diblokir

- Kode QR: menunggu persetujuan pustaka QR (mencakup `TV-09` Lembar QR serta grafis QR di Idle, Home, dan detail).
- CMS Staf (`/admin/*`): login OIDC, draf dwibahasa, upload foto, review & izin per kanal, playlist idle, tarik tayang/arsip.
- Lapisan database & media privat: adapter PostgreSQL (`CATALOG_SOURCE=postgres`, `CONTENT_SOURCE=postgres`) & storage media `no-store`.
- P1: Then & Now (`TV-11`), Search by Name (`TV-14`, `HP-06`), dan Video Memories.
- Logo untuk latar terang (Galeri HP dan CMS): menunggu D-04.
- Verifikasi browser: TV-13 layar merek, TV-15 loading, dan seluruh rute `/gallery/*` dengan `GALLERY_ENABLED=true`.
- Teks ID draf yang belum ada di Penpot: tagline idle `"Warga Kami. Perjalanan Kami."` dan status layar merek `"Sebentar lagi kami kembali"`.

## Catatan teknis

- `types/react-experimental.d.ts` mendeklarasikan `ViewTransition` karena `@types/react` 19.1 masih menamainya `unstable_ViewTransition`. Hapus saat `@types/react` diperbarui.
- Data contoh ada di `lib/content/entries.ts`. Sampul menu dan thumbnail koleksi ada di `lib/catalog/menus.ts`. Pemetaan template ada di `lib/catalog/detail-template.ts`.
- Gambar Penpot diekspor dengan `export_shape` mode `fill` untuk mendapatkan resolusi asli.
