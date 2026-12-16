# Progres Implementasi Standing TV (Next.js)

Catatan progres kode Standing TV. Catatan desain Penpot ada di [docs/design/progress.md](../design/progress.md).

- **Tanggal:** 2026-12-15
- **Repo:** `E:\Client Projects\BTB Standing TV`, branch `main`
- **Status kode:** perubahan Change Request pembatasan QR (Spec v1.2) ada di working tree; perubahan `docs/specs/` dan `docs/design/` milik Tomoe & Shoko tidak ikut diubah.
- **Verifikasi terakhir:** `npm run typecheck`, `npm run lint`, `npm test` (**25 file / 185 test**), dan `npm run build` seluruhnya lulus. Layar yang disebut "terverifikasi" sudah dibuka di browser lokal; perbaikan code review 2026-12-16 diverifikasi lewat unit test dan browser lokal (lihat bagian perbaikan code review).

## Status layar (Penpot → kode)

| Layar Penpot | Status | Catatan |
| --- | --- | --- |
| TV-01 Idle | Selesai | Slideshow foto contoh, identitas (tagline 2 baris `Dancing Script` 700, goresan emas, sparkle), indikator slide, panel sentuh satu blok rata tengah selebar 920 px **tanpa QR** (Spec v1.2). Recheck playlist berkala tiap 30 detik (`/kiosk/api/playlist`, `Cache-Control: no-store`) + pemulihan otomatis tiap 60 detik (AC-01.3, AC-09.2). |
| TV-02 / TV-02b Home | Selesai | Hero navy dengan foto + scrim Penpot, enam kartu 3 × 2 dengan label pendek (`Memories` / `People of BTB`), active state tombol NavBar, CTA Find Your Year **selebar penuh 984 × 320 px satu kolom tanpa panel QR** (Spec v1.2). NavBar non-detail 4 tombol. |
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

- Home, Idle, dan Brand Screen memakai navy gelap, layar lain memakai krem editorial + ombak navy mengikuti artboard aktual Penpot (`01 Standing TV`). [docs/design/DESIGN.md](../design/DESIGN.md) (v1.2) dan [docs/specs/btb-legacy-p0.md](../specs/btb-legacy-p0.md) (v1.1) sudah diselaraskan pada 2026-12-15 (menunggu konfirmasi resmi Gate G2).
- Nama orang tidak dipakai di data contoh (BR-01). Penpot memakai nama "(contoh)".
- Foto contoh diekspor dari Penpot ke `public/samples/` (6,5 MB). Hak pakainya belum jelas. Ganti dengan konten D-04 sebelum produksi.
- Daftar koleksi memakai gulir vertikal (dengan pemulihan posisi scroll) alih-alih paginasi 4 kartu per halaman seperti di Penpot TV-06.

## CMS Staf (`/admin/*`) — 2026-12-15

Fondasi CMS P0 sudah berjalan, memakai store JSON lokal (`.data/cms.json`) sampai lapisan PostgreSQL dibuat. Login memakai mock OIDC lokal yang hanya aktif eksplisit (`ADMIN_MOCK_OIDC=true`) atau di luar produksi; penyedia OIDC asli menunggu D-02.

| Layar Penpot | Route | Status | Catatan |
| --- | --- | --- | --- |
| CMS-01 Login OIDC | `/admin/login` | Sebagian | Daftar akun mock (Editor, Publisher, akun nonaktif untuk uji 403). OIDC asli menunggu D-02. |
| CMS-02 / CMS-10 Daftar entri | `/admin` | Selesai | Tabel di layar lebar, kartu bertumpuk di layar sempit; ringkasan jumlah per status. |
| CMS-03 Draf dwibahasa | `/admin/entries/new`, `/admin/entries/[id]` | Sebagian | Kolom EN & ID berdampingan, batas ringkasan TV 120 karakter, tambah/lepas foto lewat alamat gambar + alt & caption dwibahasa. Unggah berkas fisik (≤12 MB) & storage privat belum ada. |
| CMS-04 Review & izin per kanal | `/admin/entries/[id]` | Selesai | Publisher wajib mengisi bukti izin kiosk; gallery opsional. Bukti privat tidak pernah ditulis ke audit atau ditampilkan ulang. |
| CMS-05 Playlist Standing TV | `/admin/playlist` | Selesai | Urutan + aktif/nonaktif, pratinjau urutan aktif, konflik versi 409. Entri tanpa foto tidak memenuhi syarat. |
| CMS-06 Tarik tayang / arsip | `/admin/entries/[id]` | Selesai | Cabut gallery ikut mencabut name_search; cabut kiosk mengarsipkan & menutup semua izin; alasan wajib. |
| CMS-07 Arsip & pulihkan | `/admin/archive` | Selesai | Pulihkan menjadi draf dengan `contentVersion` +1 tanpa izin lama. |
| CMS-08 Error OIDC 403 | `/admin/403` | Selesai | Akun nonaktif/tidak terdaftar ditolak saat login. |
| CMS-09 Konflik simpan 409 | `ActionForm` | Selesai | Balasan `CONFLICT` + `currentRevision`; tombol "Muat versi terbaru" tanpa menghapus isian lokal. |

- **Aturan bisnis di `lib/cms/workflow.ts` (fungsi murni, 23 unit test):** siklus `draft → in_review → published → archived → draft`, validasi BR-02/AC-07.3 (EN & ID wajib, ringkasan ≤120, angkatan untuk Class Photos & Graduation Memories, album ≥1 foto beralt dwibahasa), izin kanal BR-03/BR-04, audit tanpa bukti izin, dan playlist US-09.
- **Jembatan konten:** `CONTENT_SOURCE=cms` membuat `getContentRepository()` membaca entri CMS yang tayang berizin kiosk; `galleryAllowed` mengikuti izin `gallery`. Pencabutan langsung terlihat di endpoint status/playlist TV dan Galeri HP (tanpa cache).
- **Uji live di browser lokal (15 Des 2026):** login editor → buat draf → "Ajukan review" ditolak 422 saat album belum berfoto → tambah foto → ajukan review → login publisher → terbitkan dengan bukti kiosk + gallery → status TV & Galeri `available: true`, judul tampil di halaman koleksi keduanya, teks bukti tidak bocor ke audit → simpan playlist → `/kiosk/api/playlist` memuat slide baru dan `/kiosk/idle` menampilkannya → cabut izin kiosk → status `false`, judul hilang dari TV/Galeri, playlist kosong → arsip → pulihkan jadi draf `contentVersion` 2 tanpa izin.

## Change Request pembatasan QR (Spec v1.2, DESIGN.md v1.3) — 2026-12-15

Aturan baru: QR dan tombol *On your phone* / *Buka di HP* hanya ada di detail konten/album (`/kiosk/entry/[id]`) dan hanya bila Galeri HP aktif. Di Idle, Home, submenu, daftar koleksi, halaman angkatan, layar error/loading non-detail, keduanya tidak dirender.

- **Aturan murni baru:** `lib/kiosk/qr.ts` (`isEntryDetailPath`, `shouldShowPhoneAccess`, `navBarVariant`) dan `lib/kiosk/nav.ts` (`buildNavItems`: susunan Back, Home, Find Your Year, [On your phone], Language).
- **`IdleScreen.tsx` & `app/kiosk/idle/page.tsx`:** panel QR dibuang; area sentuh menjadi satu blok terpusat 920 px (ikon sentuh, judul, kalimat pendamping). Prop `galleryUrl` dihapus; layar idle sama untuk `GALLERY_ENABLED=true` maupun `false`.
- **`app/kiosk/page.tsx`:** panel QR "Continue on your phone" dihapus; CTA Find Your Year/Cari Angkatan satu kartu selebar penuh (`grid-cols-1`, 984×320 px). Impor galeri yang tidak terpakai dibuang.
- **`KioskNavBar.tsx` & `TvScreen.tsx`:** `showOnPhone` dihitung dari rute + `GALLERY_ENABLED` (opsional dimatikan lewat `allowPhoneAccess={false}` untuk layar status TV-12). Varian standard: 4 tombol, Language 177 px; varian detail: 5 tombol, Language 148 px. Tombol *On your phone* memakai placeholder nonaktif yang sama seperti sebelumnya (belum ada lembar TV-09 karena pustaka QR belum disetujui).
- **Detail (`entry/[id]`, `EntryDetailScreen.tsx`):** tidak diubah selain memakai aturan baru; `DetailPanel` tetap menampilkan kartu QR placeholder saat `qrUrl` ada dan menyembunyikannya saat galeri nonaktif atau entri tidak berizin `gallery` (fallback ke koleksi induk tetap dari `galleryUrlForEntry`).
- **Kamus:** kunci `idleScanHint`, `idleScanDisabled`, `homePhoneTitle` dihapus dari `lib/i18n/dictionary.ts` (tidak lagi terpakai).
- **Unit test baru:** `tests/kiosk-qr-policy.test.ts` (8 test aturan rute & susunan tombol) dan `tests/kiosk-qr-render.test.ts` (10 test render HTML untuk Idle, Home, Submenu, Daftar Koleksi, Find Your Year, detail, TV-12, dan `DetailPanel`).
- **Cek browser lokal 1080×1920 (15 Des 2026):** `GALLERY_ENABLED=true` — teks terlihat di DOM: Idle/Home/Submenu/Daftar Koleksi/Find Your Year tidak memuat "On your phone" maupun "QR"; detail memuat "On your phone", "Take this home", dan kotak QR. `GALLERY_ENABLED=false` — detail juga tidak memuat ketiganya. Tangkapan layar: Idle (panel tengah tanpa QR), Home (CTA penuh + 4 tombol), detail (panel QR + 5 tombol).

## Perbaikan code review ke-1 (B-01 s.d. B-04, I-01 s.d. I-09) — 2026-12-16

Seluruh temuan `docs/reviews/cms-and-qr-update.md` ditindaklanjuti di branch `feat/cms-and-qr-update`.

- **B-01 (blocking) login mock di produksi:** `lib/cms/oidc.ts` selalu mengembalikan `false` saat `NODE_ENV=production`, apa pun `ADMIN_MOCK_OIDC`; `.env.example` kini `ADMIN_MOCK_OIDC=false`. Test: `tests/cms-review-security.test.ts`.
- **B-02 (blocking) aksi bersamaan saling menimpa:** `CmsStore.update(fn)` mengantrekan baca-ubah-tulis dalam satu proses untuk store memori dan berkas; nama berkas sementara memakai UUID; semua server action di `app/admin/actions.ts` memakai `update`. Test: `tests/cms-store.test.ts` (20 putaran cabut izin bersamaan dengan buat draf, 20 draf bersamaan tanpa ENOENT, mutasi gagal tidak menimpa). Batas: antrean hanya satu proses, jalankan satu instance sampai adapter PostgreSQL ada.
- **B-03 (blocking) ketikan hilang saat simpan gagal:** `ActionForm` mengirim lewat `onSubmit` + `useTransition` (bukan `<form action>`), sehingga React tidak me-reset input tak-terkontrol. Diuji di browser lokal (production build) untuk konflik 409, galat validasi 422, dan sesi berakhir: sebelum perbaikan ketikan kembali ke nilai server, sesudah perbaikan nilai yang diketik tetap utuh.
- **B-04 (blocking) "Ajukan review" membuang perubahan:** fungsi murni `saveDraftAndSubmitForReview` menyimpan form (dengan `expectedRevision`) lalu mengajukan; bila validasi review gagal, draf yang diperbarui tetap tersimpan (status `draft`, revisi naik) dan kolom kurang dikembalikan. `draftAction` memakai jalur ini. Test: `tests/cms-draft-submit.test.ts`.
- **I-01:** `resolveCmsDataFile` memakai `?.trim() ||` sehingga `CMS_DATA_FILE` kosong jatuh ke `.data/cms.json`. Test di `tests/cms-store.test.ts`.
- **I-02:** `hasGalleryContent`/`isGalleryChannelAvailable` di `lib/kiosk/playlist.ts`; QR (`galleryUrlForEntry`) dan tombol *On your phone* (`allowPhoneAccess`) disembunyikan bila Galeri HP aktif tetapi nol entri berizin `gallery`. Test: `tests/idle.test.ts` dan render `tests/kiosk-qr-render.test.ts`.
- **I-03:** `isAllowedImageSrc` hanya menerima path lokal yang diawali satu `/` (tanpa `//`, tanpa `..`); diperiksa saat menambah foto (422) dan saat validasi review.
- **I-04:** `CmsEntry.privateReasons` menyimpan alasan pencabutan/arsip (aksi, alasan, waktu, staf) hanya di entri; ringkasan audit tidak memuat alasan. Test: `tests/cms-review-rules.test.ts`.
- **I-05:** `ActionForm` menerima `confirm` dan menampilkan dialog konfirmasi dampak per kanal (≤60 detik) sesuai mockup `CMS-06` untuk cabut izin galeri/pencarian nama/kiosk dan arsipkan; batal menutup dialog tanpa perubahan.
- **I-06:** `parseChannel`/`isChannel` di `lib/cms/validation.ts`; server action dan workflow menolak kanal di luar `kiosk|gallery|nameSearch`. Pemberian izin `nameSearch` ditolak saat `ALUMNI_NAME_SEARCH_ENABLED` tidak `true`; UI hanya menampilkan bagian Pencarian Nama saat flag aktif.
- **I-07:** `publishEntry` mewajibkan `expectedRevision` dan membalas `CONFLICT` bila entri berubah sejak halaman dibuka; formulir review mengirim revisi otomatis.
- **I-08:** `validateEntryForReview` mewajibkan teks alternatif dan caption dwibahasa EN/ID untuk semua foto (termasuk artikel), bukan hanya album.
- **I-09:** di produksi `createSessionToken` melempar galat jelas bila `ADMIN_SESSION_SECRET` kosong atau < 16 karakter.
- **Nit/suggestion:** komentar `lib/cms/content-repository.ts` dirapikan; `docs/COMMANDS.md` memuat rute CMS dan cara menjalankan CMS lokal; bagian Pencarian Nama mengikuti flag P1.
- **Verifikasi:** `npm run typecheck`, `npm run lint`, `npm test` (22 file / 170 test), `npm run build` lulus; uji browser lokal untuk B-03 (3 skenario), B-04, dan dialog CMS-06 (I-05).
- **Tetap di luar putaran ini (sudah disepakati):** QR asli AC-05.1 (pustaka QR) dan unggah berkas foto fisik AC-07.2.

## Perbaikan Review ke-2 (B-05, I-10, I-11, I-12 + suggestion/nit) — 2026-12-16

- **B-05 (blocking) isian privat berpotensi masuk URL tanpa JS:** `ActionForm` kini selalu memasang `method="post"` dan tombol kirim (utama, submit kedua, tombol dialog konfirmasi) nonaktif sampai hidrasi selesai. Status siap dihitung dengan `useSyncExternalStore` (snapshot server `false`, klien `true`) agar tidak memakai setState di effect. Test render `tests/action-form-render.test.ts` gagal 4/4 pada `ActionForm` lama dan lulus sesudah perbaikan.
- **I-10 form tambah foto diulang:** prop `resetOnSuccess` pada `ActionForm` memanggil `form.reset()` hanya setelah aksi sukses; field teks alternatif & caption pada form tambah foto kini wajib (EN & ID) sehingga klik kedua setelah form kosong dicegah validasi browser. Bukti browser: tambah foto pertama → field kosong dan hanya `img-1`; klik kedua → tetap 1 foto; kirim URL luar → pesan galat tampil dan ketikan tetap utuh.
- **I-11 rename gagal sementara di Windows:** `renameWithRetry` mencoba ulang `rename` hingga 5 percobaan (jeda 15/30/60/120 ms) khusus kode `EPERM`/`EBUSY`/`EACCES`, langsung meneruskan galat lain, dan `writeState` menghapus berkas `.tmp` bila rename tetap gagal. Opsi `renameFile`/`retryDelaysMs` pada `createFileCmsStore` untuk test deterministik; 3 test di `tests/cms-store.test.ts`.
- **I-12 galat server menghapus ketikan:** `handleSubmit` menangkap galat tak terduga dan menampilkan pesan umum "Terjadi galat di server. Isian Anda tetap utuh..." tanpa membocorkan pesan internal; sinyal navigasi Next.js (`NEXT_REDIRECT`/`NEXT_NOT_FOUND`/`NEXT_HTTP_ERROR_FALLBACK`) dilempar ulang (`lib/cms/action-errors.ts`, test `tests/cms-action-errors.test.ts`). Bukti browser: berkas store dirusak saat halaman terbuka → aksi gagal, pesan tampil di form dan judul/narasi ketikan tetap utuh tanpa halaman error penuh.
- **Suggestion/nit:** dialog konfirmasi memakai elemen `<dialog>` native + `showModal()` (fokus pindah ke input alasan, Escape menutup; terbukti di browser); `lib/cms/oidc.ts` di luar produksi hanya aktif bila `ADMIN_MOCK_OIDC === "true"`; `describeField` mengenali pola `images.<n>.alt|caption.<locale>` dan `images.<n>.src` (`tests/cms-review2-rules.test.ts`).
- **Uji ulang B-03 di browser (build produksi):** konflik 409, galat validasi 422, dan sesi berakhir tetap mempertahankan ketikan ("Typed Title Conflict R2", "Typed Title Validation R2", "Typed Title Session R2").
- **Verifikasi:** `npm run typecheck`, `npm run lint`, `npm test` (25 file / 185 test), `npm run build` lulus semua. Tidak ada dependency baru; `docs/reviews/`, `Requirement/`, `docs/specs/`, `docs/design/` tidak diubah.

## Belum dikerjakan atau diblokir

- Kode QR: menunggu persetujuan pustaka QR. Setelah CR pembatasan QR, yang menunggu hanya grafik QR di detail dan lembar `TV-09`; Idle dan Home tidak lagi memakai QR.
- CMS Staf lanjutan: login OIDC asli (D-02), unggah berkas foto fisik ≤12 MB ke storage privat, dan pengaturan akun staf.
- Lapisan database & media privat: adapter PostgreSQL (`CATALOG_SOURCE=postgres`, `CONTENT_SOURCE=postgres`) & storage media `no-store`.
- P1: Then & Now (`TV-11`), Search by Name (`TV-14`, `HP-06`), dan Video Memories.
- Logo untuk latar terang (Galeri HP dan CMS): menunggu D-04.
- Verifikasi browser: TV-13 layar merek, TV-15 loading, dan seluruh rute `/gallery/*` dengan `GALLERY_ENABLED=true`.
- Teks ID draf yang belum ada di Penpot: tagline idle `"Warga Kami. Perjalanan Kami."` dan status layar merek `"Sebentar lagi kami kembali"`.

## Catatan teknis

- `types/react-experimental.d.ts` mendeklarasikan `ViewTransition` karena `@types/react` 19.1 masih menamainya `unstable_ViewTransition`. Hapus saat `@types/react` diperbarui.
- Data contoh ada di `lib/content/entries.ts`. Sampul menu dan thumbnail koleksi ada di `lib/catalog/menus.ts`. Pemetaan template ada di `lib/catalog/detail-template.ts`.
- Gambar Penpot diekspor dengan `export_shape` mode `fill` untuk mendapatkan resolusi asli.
