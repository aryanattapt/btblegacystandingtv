# Backend Schema Document — BTB Legacy

Draf model PostgreSQL v0.3. Tabel memisahkan katalog, konten yang ditinjau, dan bukti persetujuan. Aturan API ada di [TRD](TRD.md). Jenis konten P1 dapat dimigrasikan saat fiturnya mulai dikerjakan.

## 1. Konvensi

- Identitas entitas memakai UUID yang dibuat server. `categories.slug` dan `cohorts.graduation_year` memakai kunci alami.
- PK adalah primary key, FK adalah foreign key, UQ adalah unique constraint. Semua kolom wajib diisi kecuali ditandai `NULL`. Waktu memakai `timestamptz` dalam UTC. Tanggal yang diketahui tanpa jam memakai `date`.
- Gunakan FK `ON DELETE RESTRICT` untuk hubungan konten dan audit. Penghapusan sesuai retensi memakai prosedur eksplisit. Baris staf yang keluar dinonaktifkan dengan mempertahankan referensi audit.
- Simpan nilai status dan peran sebagai `text` dengan CHECK. Gunakan migrasi untuk perluasan enum. Teks arsip disimpan sebagai teks biasa. Timestamp `created_at` dan `updated_at` berawal `now()` ketika keduanya tersedia.

## 2. Katalog dan staf

| Tabel | Kolom dan tipe | Constraint |
| --- | --- | --- |
| `staff_users` | `id uuid` PK, `oidc_issuer text`, `oidc_subject text`, `display_name text`, `role text`, `is_active boolean` default true, `created_at timestamptz`, `updated_at timestamptz` | UQ `(oidc_issuer, oidc_subject)`. `role IN ('editor','publisher')`. Akun diprovisikan IT sekolah untuk provider yang disetujui. |
| `categories` | `slug text` PK, `title text`, `position smallint` | UQ `position`, positif. Seed enam kategori sesuai PRD. |
| `collections` | `id uuid` PK, `category_slug text` FK, `slug text`, `title text`, `position smallint` | UQ `(category_slug, slug)` dan `(category_slug, position)`. Posisi positif. |
| `cohorts` | `graduation_year smallint` PK, `label text` | Tahun 1–9999. UQ `label`. Untuk `2005/2006`, PK adalah `2006`. |

| `categories.slug` menurut urutan | Seed `collections.slug` menurut urutan |
| --- | --- |
| `our-history` | `the-beginning`, `school-timeline`, `our-campuses`, `milestones`, `then-and-now` |
| `alumni-gallery` | `class-photos`, `graduation-memories`, `alumni-reunions` |
| `memories` | `school-life`, `field-trips-and-excursions`, `sports-and-competitions`, `arts-and-performances`, `school-events-and-celebrations`, `graduation-day` |
| `alumni-stories` | `where-are-they-now`, `alumni-achievements`, `alumni-at-universities`, `career-and-success-stories`, `messages-from-alumni` |
| `hall-of-fame` | `academic-achievements`, `sports-achievements`, `arts-and-creativity`, `international-competitions`, `outstanding-alumni` |
| `people-of-btb` | `founders-and-leadership`, `principals-through-the-years`, `teachers-through-the-years`, `staff-and-school-community`, `appreciation-and-tributes` |

Seed mengikuti 29 koleksi pada [PRD](PRD.md). Alumni by Graduation Year adalah pengelompokan daftar yang berasal dari `entries.graduation_year` dan `cohorts`. Find Your Year membuka kontrol filter yang sama. Keduanya berada di luar seed koleksi untuk draf baru. Seed staging memakai konten sintetis.

Saat instalasi lama sudah mempunyai entri pada `by-graduation-year`, pertahankan referensi koleksi dan slug entri yang ada sampai staf menentukan koleksi utamanya. Daftar per angkatan tetap membaca entri tersebut sesuai izin kanal. Entri baru memilih salah satu koleksi utama Alumni Gallery.

## 3. Konten dan media

### `entries`

| Kolom | Tipe | Aturan |
| --- | --- | --- |
| `id`, `collection_id` | `uuid`, `uuid` | PK dan FK ke `collections.id` |
| `slug` | `text` | UQ global. Huruf kecil, angka, dan tanda hubung. Gunakan identifier netral tanpa nama alumni. Bekukan setelah publikasi pertama. |
| `type`, `status` | `text` | Tipe `story`, `album`, `comparison` (P1), atau `video` (P1). Koleksi `then-and-now` memakai `comparison`. Status `draft` (default), `in_review`, `published`, atau `archived`. |
| `title`, `summary`, `body` | `text`, `text`, `text NULL` | Judul dan ringkasan wajib terisi sebelum submit. Narasi wajib untuk tipe `story`. |
| `language_code` | `text` | `en` atau `id`. Default `en`. |
| `event_year`, `event_date` | `smallint NULL`, `date NULL` | Tahun 1–9999. Bila tanggal ada, server mengisi tahun yang sama dalam satu mutasi. |
| `graduation_year` | `smallint NULL` | FK `cohorts.graduation_year`. Wajib saat submit untuk `class-photos`, `graduation-memories`, dan entri lama yang masih menggunakan `by-graduation-year`. |
| `search_name`, `search_name_normalized` | `text NULL`, `text NULL` | P1. Satu nama pencarian per `story` di Alumni Stories. Simpan pasangan keduanya atau keduanya kosong. Normalisasi di server. |
| `transcript` | `text NULL` | P1. Wajib untuk tipe `video`. Video berdialog juga diperiksa editor untuk caption terbuka. |
| `revision`, `content_version` | `integer`, `integer` | Positif, default 1. Revision naik pada semua mutasi untuk ETag. Content version naik pada perubahan isi, tipe, media, metadata, atau pemulihan arsip ke draf. |
| `created_by`, `updated_by` | `uuid`, `uuid` | FK ke `staff_users.id` |
| `review_note` | `text NULL` | Catatan perbaikan internal saat kembali ke draf. Dibersihkan ketika draf diajukan lagi. |
| `created_at`, `updated_at`, `published_at` | `timestamptz`, `timestamptz`, `timestamptz NULL` | Versi berstatus published wajib memiliki waktu publish. Saat restore ke draf, kosongkan waktu publish dari versi aktif. |

### `media_assets`

| Kolom | Tipe | Aturan |
| --- | --- | --- |
| `id`, `entry_id` | `uuid`, `uuid` | PK dan FK ke `entries.id`. Satu aset dimiliki satu entri. |
| `kind`, `role`, `position` | `text`, `text`, `integer` | `kind` adalah `image` atau `video`. Role `cover`, `gallery`, `before`, `after`, atau `video`. Posisi positif, UQ `(entry_id, role, position)`. |
| `display_key`, `thumbnail_key` | `text`, `text NULL` | Kunci objek privat per varian. UQ per kolom. Thumbnail wajib untuk gambar. |
| `mime_type`, `size_bytes` | `text`, `bigint` | MIME dan ukuran objek display hasil validasi. Ukuran positif. |
| `width`, `height`, `duration_ms` | `integer`, `integer`, `integer NULL` | Dimensi positif. Durasi positif untuk video dan NULL untuk gambar. |
| `alt_text`, `caption`, `taken_year` | `text NULL`, `text NULL`, `smallint NULL` | Alt text gambar wajib sebelum submit. Caption opsional. Tahun foto digunakan jika diketahui. |
| `uploaded_by`, `created_at` | `uuid`, `timestamptz` | FK ke `staff_users.id` dan waktu unggah |

Role tunggal `cover`, `before`, `after`, dan `video` dibatasi satu per entri dengan unique index parsial. Role `video` mensyaratkan kind video. Role lain mensyaratkan image. Transaksi submit dan publish memeriksa syarat berikut.

| Tipe | Aturan media |
| --- | --- |
| `story` | Cover dan foto galeri opsional. |
| `album` | Minimal satu foto `gallery`. Cover opsional. |
| `comparison` | Tepat satu foto `before` dan satu foto `after`. Cover opsional. |
| `video` | Tepat satu aset `video`. Cover opsional. |

## 4. Persetujuan, slideshow, dan audit

| Tabel | Kolom dan tipe | Aturan |
| --- | --- | --- |
| `entry_permissions` | `id uuid` PK, `entry_id uuid` FK, `content_version integer`, `scope text`, `evidence_ref text`, `approved_by uuid` FK, `approved_at timestamptz`, `revoked_by uuid NULL` FK, `revoked_at timestamptz NULL`, `revoke_reason text NULL` | Scope `kiosk`, `gallery`, atau `gallery_search`. Bukti adalah referensi privat. Satu grant aktif per `(entry_id, content_version, scope)` dengan unique index parsial `WHERE revoked_at IS NULL`. Riwayat pencabutan tetap tersimpan. Kolom pencabutan terisi bersama. |
| `slideshow_items` | `entry_id uuid` PK/FK, `position integer`, `enabled boolean` default true, `updated_by uuid` FK, `updated_at timestamptz` | UQ `position`, positif. Satu entri muncul sekali dalam playlist. |
| `audit_events` | `id uuid` PK, `actor_id uuid` FK, `entry_id uuid NULL` FK, `action text`, `request_id text`, `metadata jsonb` default `{}`, `created_at timestamptz` | Append-only. Rekam perubahan status, scope izin, versi, atau hasil perubahan playlist. Metadata berisi nilai terstruktur yang dibatasi di server. Lampiran persetujuan dan isi pencarian berada di luar audit. |

Semua FK aktor mengarah ke `staff_users.id`. FK entri mengarah ke `entries.id`. Untuk grant dan audit, pertahankan hubungan versi dan aktor sepanjang masa retensi yang diterapkan sekolah.

## 5. Aturan konsistensi dan visibilitas

1. Semua mutasi entri memeriksa peran, status, dan `If-Match` di dalam transaksi setelah mengunci baris entri. Ubah asosiasi media, revision, dan versi konten dalam transaksi yang sama. Simpan audit bersama mutasi editorial yang harus diaudit.
2. Publish dari `in_review` memvalidasi struktur entri dan bukti persetujuan untuk versi aktif. Buat grant `kiosk` untuk Standing TV, grant `gallery` opsional untuk HP, dan grant `gallery_search` opsional ketika fitur P1 aktif serta grant galeri aktif. Tambahkan atau pulihkan izin `gallery` dan `gallery_search` melalui aksi terpisah pada entri yang masih tayang. Aksi itu menyimpan grant baru untuk versi yang sama setelah validasi ulang. Grant aktif ganda ditolak.
3. Entri bisa dibaca pengunjung bila `status='published'` dan izin aktif `kiosk` cocok dengan `content_version`. Galeri online juga mensyaratkan flag aktif dan grant `gallery`. Hasil nama juga mensyaratkan flag aktif, grant aktif `gallery` dan `gallery_search`, tipe `story`, koleksi dalam Alumni Stories, dan nama yang sudah divalidasi. Aturan diterapkan sebelum hasil dan cursor dihitung.
4. Media mengikuti izin parent dan dibaca melalui handler aplikasi. `gallery_search` mengatur penemuan melalui nama pada galeri. Handler media TV memakai izin `kiosk`. Handler media galeri juga membutuhkan izin `gallery` aktif. Nama yang hanya disimpan untuk search tidak menjadi bagian otomatis dari DTO daftar atau detail.
5. Revoke `gallery` juga menutup grant `gallery_search` yang bergantung padanya dalam transaksi yang sama. Revoke `gallery_search` saja mempertahankan galeri dan akses TV. Kedua aksi menaikkan revision. Revoke `kiosk` atau archive menutup seluruh grant aktif versi itu dan mengubah status menjadi `archived`. Restore menjadi draf menaikkan `content_version`, sehingga semua jalur tayang membutuhkan review baru.
6. Manifest slideshow memilih item `enabled` yang memenuhi izin kiosk dan memiliki gambar. Pilih cover dahulu, lalu gallery pertama, lalu before. Gunakan caption media atau ringkasan entri. Reorder seluruh daftar dalam satu transaksi dengan lock penulis playlist dan verifikasi ETag. Item yang ditarik otomatis terlewati. `galleryUrl` pada manifest ditentukan dari konfigurasi dan ketersediaan galeri yang saat ini masih memenuhi syarat.
7. Normalisasi nama dan query ke NFC, huruf kecil, pangkas spasi luar, dan rapatkan spasi beruntun. Validasi panjang 3–80 karakter. Gunakan pencarian prefix terparameterisasi dengan escape karakter wildcard. Limit dan cursor mengikuti kontrak API.

## 6. Indeks awal

| Indeks | Jalur baca |
| --- | --- |
| `entries(collection_id, published_at DESC, slug) WHERE status = 'published'` | Daftar koleksi dan detail setelah validasi kanal |
| `entries(collection_id, event_year, event_date, slug) WHERE status = 'published'` | School Timeline |
| `entries(graduation_year, collection_id) WHERE status = 'published'` | Filter dan opsi tahun angkatan |
| `entries(search_name_normalized text_pattern_ops) WHERE status = 'published' AND search_name_normalized IS NOT NULL` | Pencarian nama awalan pada P1 |
| `media_assets(entry_id, role, position)` | Constraint unik sekaligus urutan media |
| `entry_permissions(entry_id, content_version, scope) WHERE revoked_at IS NULL` | Constraint unik dan pemeriksaan izin |
| `audit_events(entry_id, created_at DESC)` | Riwayat editorial per entri |

Uji query dengan data perwakilan setelah seed. Tambahkan indeks berdasarkan jalur query yang terukur. Rekonsiliasi izin setelah pemulihan backup, sebelum perangkat pengunjung menerima trafik.

Dokumen terkait [PRD](PRD.md) · [TRD](TRD.md) · [Alur aplikasi](APPLICATION_FLOW.md) · [Rencana implementasi](IMPLEMENTATION_PLAN.md)

