# Code Review: CMS Staf & Pembatasan QR Standing TV

| | |
|---|---|
| Reviewer | Rio Futaba (Tech Lead) |
| Tanggal | 2026-12-16 |
| Branch | `feat/cms-and-qr-update` @ `5b81b95` terhadap `origin/main` |
| Ukuran | 48 file, +4300 / -271 |
| Review ke- | 3 (lihat [Review ke-2](#review-ke-2) dan [Review ke-3](#review-ke-3) di bawah) |
| Hasil Review ke-1 | CHANGES REQUESTED (4 `blocking`, semuanya sudah ditutup) |
| Hasil Review ke-2 | CHANGES REQUESTED (B-05, sudah ditutup) |
| **Hasil terkini** | **APPROVED WITH NITS** @ `5defaed` (0 `blocking`, 1 `issue`: I-13) |

Template `docs/_templates/code-review.md` tidak ada di repo, jadi struktur dokumen ini dibuat sendiri.

## Pemeriksaan yang dijalankan

| Pemeriksaan | Hasil |
|---|---|
| `npm run typecheck` | Lulus |
| `npm run lint` | Lulus |
| `npm test` | Lulus, 18 file, 142 test |
| `npm run build` | Lulus (di salinan branch) |
| `npm audit --omit=dev --audit-level=high` | 0 vulnerability |
| Uji perilaku | Server action asli dan build produksi di salinan terpisah, data sintetis |

Tidak diperiksa: status CI di GitHub, tampilan visual terhadap Penpot (bagian Shoko), dan perangkat TV fisik.

## Blocking

### B-01 · Login tanpa autentikasi bisa aktif di produksi
**blocking:** `lib/cms/oidc.ts:8`, `.env.example:18`

`ADMIN_MOCK_OIDC=true` tetap berlaku saat `NODE_ENV=production`, dan nilai itu adalah isi bawaan `.env.example` yang disuruh disalin oleh `COMMANDS.md:16`.

- **Bukti:** pada build produksi dengan env itu, `/admin/login` menampilkan tombol masuk Editor dan Publisher, tanpa kredensial. Email staf juga ikut tampil.
- **Dampak:** siapa pun yang bisa membuka host ini dapat menerbitkan atau mencabut konten.
- **Perbaikan:** mock selalu mati di produksi, apa pun isi env. Jadikan `false` di `.env.example` dan tambahkan test untuk kombinasi produksi + `true`.

### B-02 · Dua aksi bersamaan saling menimpa, termasuk pencabutan izin
**blocking:** `lib/cms/store.ts:79-84`, pola `read()` lalu `write()` di seluruh `app/admin/actions.ts`

Seluruh state ditulis ulang tanpa antrean, dan nama berkas sementara hanya dibedakan PID.

- **Bukti:** 20 putaran, masing-masing dua aksi dikirim pada saat yang sama (kondisi terburuk).
  - Cabut izin kiosk + buat draf lain: 18 dari 20 pencabutan dibalas sukses, tetapi entri **masih tayang**.
  - Dua draf baru: 20 draf dibalas sukses tetapi hilang, 15 aksi lain gagal dengan `ENOENT` saat rename.
- **Dampak:** melanggar BR-04 dan AC-08.5. Optimistic lock tidak menolong karena pemeriksaannya memakai state yang sudah basi.
- **Perbaikan:** tambahkan `store.update(fn)` yang mengantrekan baca, ubah, dan tulis dalam satu proses, pakai di semua aksi, dan beri nama berkas sementara unik. Tambahkan test konkuren. Batasi ke satu instance sampai adapter PostgreSQL ada.

### B-03 · Ketikan Editor hilang saat simpan gagal
**blocking:** `app/admin/_components/ActionForm.tsx:63,115-117`

React 19 me-reset input `defaultValue` setelah form action selesai, termasuk ketika aksi membalas galat.

- **Bukti (browser):** judul dan narasi diketik, lalu simpan dengan revisi lama. Setelah pesan konflik muncul, kedua kolom kembali ke nilai lama, sementara layar menulis "Isian Anda tetap utuh".
- **Dampak:** melanggar AC-07.5. Mekanisme yang sama berlaku untuk galat validasi dan sesi berakhir (tidak diuji terpisah).
- **Perbaikan:** kembalikan nilai kiriman lewat `ActionState` sebagai nilai awal, atau jadikan input controlled. Uji di level komponen atau browser.

### B-04 · "Ajukan review" membuang perubahan yang belum disimpan
**blocking:** `app/admin/actions.ts:134-142`

Cabang `submit` hanya membaca `entryId`. Isi form dan `expectedRevision` yang ikut terkirim diabaikan.

- **Bukti:** kirim `title.en = "NEW TITLE"` dengan intent `submit` dan revisi `0`. Aksi sukses, status `in_review`, judul tersimpan tetap yang lama.
- **Dampak:** Editor kehilangan ketikan tanpa peringatan, dan draf langsung terkunci baca-saja. Publisher mereview teks lama.
- **Perbaikan:** simpan lalu ajukan dalam satu operasi dengan pemeriksaan revisi. Bila validasi review gagal, ketikan tetap tersimpan sebagai draf.

## Issue

**I-01 · issue:** `lib/cms/store.ts:93`, `.env.example:25`. `CMS_DATA_FILE=` kosong tidak jatuh ke nilai bawaan karena memakai `??`. Dengan nilai kosong itu, penyimpanan gagal `ENOENT` (terbukti). Mengikuti `COMMANDS.md` apa adanya membuat CMS tidak bisa menyimpan. Pakai `?.trim() ||`.

**I-02 · issue:** `app/kiosk/_components/TvScreen.tsx:78`, `lib/kiosk/playlist.ts:45`. Tombol *On your phone* dan URL QR hanya bergantung pada flag. Dengan galeri aktif tetapi nol entri berizin `gallery`, keduanya tetap muncul (terbukti). BR-07 dan AC-05.2 meminta keduanya disembunyikan.

**I-03 · issue:** `lib/cms/workflow.ts:237`. Alamat foto tidak divalidasi. URL luar diterima dan bisa tayang. Pada build produksi gambarnya ditolak 400 oleh optimizer, dan pada mode dev muncul error di Idle. Batasi ke path lokal yang diawali satu `/`, atau daftar host yang disetujui.

**I-04 · issue:** `lib/cms/workflow.ts:472-503,518-535`. Alasan pencabutan dan arsip diwajibkan tetapi tidak disimpan di mana pun (terbukti). Simpan di field privat entri, bukan di ringkasan audit, karena bisa memuat data pribadi.

**I-05 · issue:** `app/admin/entries/[id]/page.tsx:362-413`. Belum ada dialog konfirmasi dampak untuk cabut izin dan arsip, padahal diminta AC-08.4 dan AC-08.5.

**I-06 · issue:** `app/admin/actions.ts:290,314`. `channel` dari form hanya di-cast. Nilai `foo` diterima dan tersimpan sebagai izin (terbukti). Validasi terhadap daftar kanal di server.

**I-07 · issue:** `lib/cms/workflow.ts:380-391`. Publish tidak memeriksa revisi. Publisher dengan halaman lama dapat menerbitkan versi yang belum ia lihat bila entri sempat dikembalikan, diedit, dan diajukan ulang. Kirim `expectedRevision`. (Dari pembacaan kode.)

**I-08 · issue:** `lib/cms/validation.ts:137`. Alt EN/ID hanya diwajibkan untuk album. Artikel berfoto tanpa alt lolos review (terbukti). BR-02 meminta teks alternatif dan caption dwibahasa; caption tidak diperiksa sama sekali.

**I-09 · issue:** `lib/cms/session.ts:6-16`. `ADMIN_SESSION_SECRET` disebut wajib di produksi, tetapi bila kosong atau pendek kode diam-diam memakai secret acak. Hentikan dengan galat jelas di produksi.

## Suggestion, nit, question

- **suggestion:** `app/admin/entries/[id]/page.tsx:340`. Izin Pencarian Nama (P1) tampil tanpa flag. Sembunyikan sampai `ALUMNI_NAME_SEARCH_ENABLED=true`.
- **suggestion:** `tests/`. Server action, store berkas, dan `ActionForm` belum punya test. Keempat blocking lolos dari 142 test karena berada di lapisan ini.
- **nit:** `docs/COMMANDS.md:58`. Status CMS masih "Sedang dalam pengerjaan" dan cara menjalankannya hanya ada di README.
- **nit:** `lib/cms/content-repository.ts:7`. Komentar tidak lagi sesuai dengan import di bawahnya.
- **question (Sakuta):** tombol *On your phone* di detail masih nonaktif (`lib/kiosk/nav.ts:86`) dan QR masih kotak contoh, jadi AC-05.1 belum terpenuhi. README menyebut menunggu persetujuan pustaka QR. Apakah ini memang di luar rilis ini? Bila tidak, kirim usulan pustakanya untuk saya nilai.
- **question (Sakuta):** unggah foto (AC-07.2, AC-07.4) belum ada. Apakah penundaannya sudah disetujui user?

## Praise

- **praise:** `lib/cms/workflow.ts`. Aturan bisnis berupa fungsi murni dan mudah diuji. Peran dicek di server per operasi; Editor yang memanggil publish ditolak `FORBIDDEN` (diuji).
- **praise:** `lib/cms/auth.ts`. Status staf dibaca ulang tiap request, jadi akun yang dinonaktifkan langsung kehilangan akses.
- **praise:** `lib/gallery/visibility.ts`. Satu gerbang izin untuk seluruh Galeri HP.
- **praise:** Pembatasan QR di Idle, Home, submenu, daftar koleksi, dan halaman angkatan sesuai BR-07 dan tertutup test.

## Syarat review ulang

1. B-01 sampai B-04 diperbaiki, masing-masing dengan test yang gagal sebelum perbaikan.
2. I-01 dan I-02 ikut diperbaiki di putaran ini karena kecil dan langsung terasa saat QA.
3. I-03 sampai I-09 diperbaiki, atau dicatat sebagai task dengan persetujuan Sakuta.

---

# Review ke-2

| | |
|---|---|
| Tanggal | 2026-12-16 |
| Cakupan | Diff perbaikan `5b81b95..006b8ff` (4 commit lokal) |
| **Hasil** | **CHANGES REQUESTED** (B-01 s.d. B-04 ditutup, 1 `blocking` baru dari perbaikan B-03) |

## Pemeriksaan yang dijalankan

| Pemeriksaan | Hasil |
|---|---|
| `npm run typecheck`, `npm run lint`, `npm run build` | Lulus |
| `npm test` | Lulus, 22 file, 170 test |
| Test baru dijalankan pada kode lama `5b81b95` | 24 test gagal di 6 file, jadi test memang menangkap temuannya |
| `npm audit --omit=dev --audit-level=high` | 0 vulnerability |
| Server action pada build produksi, dan form di browser (mode dev) | Salinan terpisah, data sintetis |

Tidak diperiksa: CI (commit belum di-push), tampilan visual terhadap Penpot, TV fisik.

## Status temuan Review ke-1

| ID | Status | Bukti |
|---|---|---|
| B-01 | Ditutup | Build produksi + `ADMIN_MOCK_OIDC=true`: akun tidak tampil, pemanggilan langsung `loginAction` tidak memberi cookie |
| B-02 | Ditutup | Aksi bersamaan lewat halaman berbeda: 0 pencabutan sukses yang masih tayang, 0 draf hilang. Sisa: I-11 |
| B-03 | Ditutup | Ketikan tetap ada setelah konflik, galat validasi server, dan sesi berakhir. Sisa: B-05, I-10 |
| B-04 | Ditutup | Judul baru ikut tersimpan dan diajukan; revisi basi ditolak `CONFLICT`; validasi gagal tetap tersimpan sebagai draf |
| I-01 | Ditutup | Test gagal di kode lama, lulus di kode baru |
| I-02 | Ditutup | Nol entri galeri: tombol hilang. Setelah satu izin galeri diberikan: tombol muncul |
| I-03, I-06, I-07 | Ditutup | URL luar, kanal `foo`, dan publish dengan revisi basi ditolak di server |
| I-04 | Ditutup | Alasan tersimpan di `privateReasons`, tidak muncul di audit maupun halaman entri |
| I-05 | Ditutup | Dialog muncul, Batal tidak mengubah data, konfirmasi mengarsipkan |
| I-08, I-09 | Ditutup | Test gagal di kode lama, lulus di kode baru |

## Temuan baru

### B-05 · Bukti izin privat bisa masuk ke URL
**blocking:** `app/admin/_components/ActionForm.tsx` (elemen `<form onSubmit={handleSubmit}>`)

Form tidak lagi punya `action` maupun `method`. Bila dikirim sebelum JavaScript siap (jaringan lambat, skrip gagal dimuat), browser memakai GET bawaan.

- **Bukti:** form Terbitkan dikirim tanpa JavaScript menghasilkan `/admin/entries/r1?expectedRevision=1&entryId=r1&kioskEvidence=BUKTI-PRIVAT&galleryEvidence=`.
- **Dampak:** bukti izin dan isi draf tercatat di riwayat browser dan log server, padahal bukti izin bersifat privat. Ini regresi dari perbaikan B-03.
- **Perbaikan:** `method="post"` pada form, dan tombol kirim nonaktif sampai komponen siap. Tambahkan test render yang memastikan `method="post"`.

### I-10 · Klik kedua menambah foto ganda
**issue:** `app/admin/_components/ActionForm.tsx`, dipakai `addImageAction`

Isian sekarang juga bertahan setelah sukses, dan revisinya ikut naik. Klik "Tambahkan foto" dua kali menghasilkan `img-1` dan `img-2` yang sama (terbukti). Kosongkan form tambah foto hanya setelah sukses.

### I-11 · Penyimpanan gagal bila berkas sedang dibaca (Windows)
**issue:** `lib/cms/store.ts`, `writeState`

`rename` menolak dengan `EPERM` saat berkas tujuan sedang dibaca.

- **Bukti:** 41 dari 90 aksi dibalas 500 dengan 8 pembaca tanpa jeda (beban ekstrem). Pada beban wajar, sampai 5 klien tiap 200 ms, 0 dari 400 aksi gagal. Data tidak rusak, tetapi 41 berkas `.tmp` berisi salinan data CMS tertinggal.
- **Perbaikan:** coba ulang `rename` beberapa kali untuk `EPERM`/`EBUSY`/`EACCES`, dan hapus berkas sementara bila tetap gagal.

### I-12 · Galat server menghapus ketikan
**issue:** `app/admin/_components/ActionForm.tsx`, `handleSubmit`

Bila aksi melempar galat, seluruh halaman diganti "This page couldn't load" dan ketikan hilang (terbukti). Tangkap galat tak terduga dan tampilkan sebagai pesan di form. Jangan menelan sinyal redirect Next.js.

### Lainnya
- **suggestion:** dialog konfirmasi tidak memindahkan fokus ke dalam dialog dan tidak menutup dengan Escape (terbukti). `<dialog>` dengan `showModal()` menangani keduanya.
- **suggestion:** `lib/cms/oidc.ts`. Di luar produksi, mock masih aktif bila env tidak diisi. Pakai `=== "true"` agar sesuai komentar `.env.example`.
- **nit:** `describeField` belum mengenali `images.0.alt.en`, jadi label teknis tampil ke staf.
- **catatan:** sejak B-01 ditutup, CMS produksi tidak punya jalan masuk sampai OIDC asli (D-02) tersedia. Ini perilaku yang benar, tetapi menentukan kapan CMS bisa dipakai.

## Syarat review ulang

1. B-05 diperbaiki dengan test.
2. I-10, I-11, dan I-12 ikut putaran ini karena kecil dan berada di dua berkas yang sama.
3. Suggestion dan nit boleh ikut atau dicatat sebagai task.

---

# Review ke-3

| | |
|---|---|
| Tanggal | 2026-12-16 |
| Cakupan | `006b8ff..5defaed`, 12 file, +407 / -57 |
| **Hasil** | **APPROVED WITH NITS** |

## Pemeriksaan yang dijalankan

| Pemeriksaan | Hasil |
|---|---|
| `npm run typecheck`, `npm run lint`, `npm run build` | Lulus |
| `npm test` | Lulus, 25 file, 185 test |
| `npm audit --omit=dev --audit-level=high` | 0 vulnerability |
| Test baru dijalankan di kode lama `006b8ff` | 11 test gagal, dan `cms-action-errors.test.ts` gagal dimuat karena modulnya belum ada |
| Uji perilaku | Server produksi (beban) dan server dev (browser) di salinan terpisah, data sintetis |

Tidak diperiksa: CI di GitHub (commit belum di-push), tampilan terhadap Penpot (bagian Shoko), dan perangkat TV fisik.

## Status temuan Review ke-2

| Temuan | Status | Bukti |
|---|---|---|
| B-05 bukti izin masuk URL | Ditutup | Tanpa JavaScript tombol kirim nonaktif. Form yang dipaksa terkirim memakai POST, URL tetap `/admin/entries/r1`, data tidak berubah. |
| I-10 foto ganda | Ditutup | Form kosong setelah sukses, klik kedua tidak menambah foto, foto kedua yang berbeda berhasil. Saat galat, isian tetap ada. |
| I-11 gagal simpan saat dibaca | Ditutup untuk beban wajar | 5 klien tiap 1 detik: 0 dari 90 gagal. 8 pembaca tanpa jeda: 3 dari 270 gagal (sebelumnya 41 dari 90). Tidak ada data hilang dan tidak ada sisa `.tmp`. |
| I-12 galat server menghapus ketikan | Ditutup | Pesan galat tampil di form, ketikan utuh, dan simpan ulang berhasil. |
| Dialog: fokus dan Escape | Ditutup | Fokus masuk ke kolom alasan, Escape dan Batal menutup tanpa mengubah data, konfirmasi mengarsipkan. |
| OIDC `=== "true"`, label field foto | Ditutup | Ada test. |

Regresi B-03 ikut diuji ulang: konflik, validasi, dan sesi berakhir tetap mempertahankan ketikan.

## Temuan baru

### I-13 · Dialog konfirmasi menempel di pojok kiri atas
**issue:** `app/admin/_components/ActionForm.tsx:216`

Reset CSS Tailwind 4 membuat margin `<dialog>` menjadi 0, sehingga dialog tidak lagi di tengah seperti sebelumnya. Ini regresi tampilan, fungsinya tetap benar.

- **Bukti:** pada viewport 1920×1067, posisi dialog (0, 0). Dengan margin `auto`, posisinya (696, 394).
- **Perbaikan:** tambahkan `m-auto` ke `className` dialog. Kerjakan sebelum review visual Shoko.

### Lainnya
- **nit:** `README.md:76` dan `docs/implementation/progress.md:75` masih menulis mock aktif "atau di luar produksi". Sekarang hanya aktif bila `ADMIN_MOCK_OIDC=true` dan bukan produksi.
- **nit:** `lib/cms/validation.ts:51`. Komentar "Label field" kini berada di atas konstanta regex, bukan `describeField`.
- **catatan:** sisa kegagalan pada beban ekstrem berasal dari store berkas JSON di Windows. Staf melihat pesan galat dan bisa mencoba lagi. Hilang saat store pindah ke PostgreSQL.
