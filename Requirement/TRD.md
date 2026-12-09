# Technical Requirements Document — BTB Legacy

Draf arsitektur v0.5 · 19 November 2026. Struktur menu dan fitur mengikuti [BTB Legacy Konsep Standing TV](https://drive.google.com/file/d/1wAVpxWC_wdyc3UEwcSZBF4JUKMpphFG2/view) ("konsep"). Perilaku layar mengikuti [UI/UX](UI_UX_DESIGN.md) dan [PDF desain](BTB_Legacy_Desain_Standing_TV_Galeri_CMS.pdf).

## 0. Keputusan

| ID | Topik | Asumsi dokumen ini | Status |
| --- | --- | --- | --- |
| D-01 | Perangkat Standing TV | Touchscreen. Pengunjung menjelajah enam menu di TV; slideshow menjadi mode idle; QR membuka galeri online di HP. | Terkonfirmasi 19 November 2026 (konsep bagian 05) |
| D-02 | Penyedia identitas staf | OIDC akun sekolah | Penyedia ditunjuk sekolah |
| D-03 | Hosting dan cadangan | Satu deployment, PostgreSQL, object storage privat | Lokasi hosting, target pemulihan, dan retensi ditetapkan sekolah |

## 1. Arsitektur

Satu aplikasi web melayani Standing TV touchscreen, galeri HP, dan CMS. Endpoint dan scope internal memakai nama `kiosk` untuk kanal TV; label yang dilihat staf dan pengunjung selalu "Standing TV". Ketiganya memakai data dan aturan publikasi yang sama. Gunakan domain terpisah per permukaan dengan akses yang ditetapkan oleh gateway HTTPS dan diverifikasi ulang oleh aplikasi.

| Permukaan | Route | Akses dan batasan |
| --- | --- | --- |
| Standing TV | `/kiosk` (Home), `/kiosk/categories/:categorySlug`, `/kiosk/entries/:entrySlug`, `/kiosk/years`, `/kiosk/years/:cohortSlug`, `/kiosk/find-your-year`, `/kiosk/idle` | Akses privat melalui jaringan atau VPN sekolah. Browser terkelola dalam mode kiosk membuka `/kiosk/idle` saat boot, fullscreen portrait, tanpa address bar dan tanpa jalan keluar ke sistem operasi. |
| Galeri HP · P0 | `/gallery`, `/gallery/categories/:categorySlug`, `/gallery/entries/:entrySlug`, `/gallery/years`, `/gallery/years/:cohortSlug`, `/gallery/find-your-year` | Internet melalui domain resmi. Hanya materi berizin `gallery` saat fitur aktif. |
| CMS | `/admin` | HTTPS pada domain staf yang dibatasi jaringan sekolah atau VPN, ditambah login OIDC dan otorisasi per tindakan. |

Gateway memblokir akses langsung ke upstream dan membatasi masing-masing host ke kelompok route serta API yang diizinkan. Aplikasi menggunakan konfigurasi host tepercaya dan konteks dari gateway, mengabaikan header identitas dari klien, serta menolak akses silang antarhost. Parameter atau header dari browser tidak menentukan kanal atau peran. Berkas aplikasi statis dapat dimuat di tiap host.

### Perilaku kanal Standing TV

- **Mode idle dan interaktif.** `/kiosk/idle` memutar manifest slideshow. Sentuhan pertama membuka `/kiosk`. Halaman interaktif memakai data katalog yang sama dengan galeri, disaring dengan izin `kiosk`.
- **Reset idle.** Klien memulai hitung mundur setelah `KIOSK_IDLE_SECONDS` tanpa sentuhan, menampilkan dialog selama `KIOSK_IDLE_WARNING_SECONDS`, lalu kembali ke `/kiosk/idle`. Reset membuang seluruh state di memori (filter, posisi, isian pencarian, riwayat navigasi). Tidak ada browser storage, cookie pengunjung, atau service worker di kanal ini.
- **Penguncian.** Nonaktifkan menu konteks, seleksi teks, zoom cubit dan zoom ganda, gestur kembali sistem, serta tautan ke origin lain. Tautan keluar hanya berupa QR. Konfigurasi kiosk browser atau MDM ditetapkan bersama IT sekolah.
- **QR lanjut di HP.** Setiap respons kanal `kiosk` untuk katalog, kategori, angkatan, dan entri menyertakan `galleryUrl` yang menunjuk ke halaman galeri yang setara (Home, menu, koleksi, angkatan, atau entri) dari `PUBLIC_GALLERY_ORIGIN`. Bila entri tidak berizin `gallery`, `galleryUrl` turun ke koleksinya; bila galeri nonaktif, `galleryUrl` kosong dan QR disembunyikan. URL dibentuk server dari slug, tanpa parameter sesi atau pelacakan.
- **Input.** Semua kontrol adalah tombol dengan target ≥96 px pada artboard 1080 × 1920. Keyboard layar milik aplikasi (bukan keyboard OS) dipakai untuk pencarian nama P1.

| Lapisan | Usulan | Pemakaian |
| --- | --- | --- |
| Web dan API | Next.js App Router, TypeScript, Node.js LTS, npm | Halaman server/client, API versi 1, komponen bersama, dan lifecycle CMS |
| Gaya antarmuka | Tailwind CSS dan token CSS | Satu sistem desain dengan layout TV portrait dan galeri responsif |
| Data | PostgreSQL dan Drizzle ORM | Migrasi SQL, transaksi, pencarian awalan, dan penyaringan kanal |
| Media | Object storage kompatibel S3 privat, Sharp, FFmpeg/ffprobe pada P1 | Validasi, turunan gambar, video terkontrol, dan pengiriman media |
| Identitas | Auth.js dengan OIDC yang ditunjuk sekolah (D-02) | Login staf. Peran dan status aktif diperiksa dari `staff_users` pada permintaan admin. |
| Infra dan CI | Docker, reverse proxy HTTPS, GitHub Actions jika repo memakai GitHub | Build yang sama untuk staging dan produksi. PostgreSQL dan bucket sesuai lingkungan. |
| Verifikasi | Vitest, PostgreSQL untuk integrasi, Playwright | Uji aturan publikasi, route, CMS, dan interaksi browser |

Gunakan versi runtime dan dependensi stabil yang dikunci saat inisialisasi repo. Struktur modul usulan memisahkan `catalog`, `editorial`, `media`, `slideshow`, dan `staff-auth`. Semua jalur baca, termasuk render sisi server, memakai satu fungsi visibilitas yang memeriksa kanal, versi yang disetujui, dan flag fitur. Paket awal memakai satu deployment dan satu basis data.

### Model katalog

Katalog memuat enam kategori dan 31 koleksi sesuai konsep hlm. 1–3, dengan slug dan urutan tetap dari seed migrasi. Dua item Alumni Gallery adalah tampilan turunan, bukan koleksi yang diisi editor:

| Item | Jenis | Sumber data |
| --- | --- | --- |
| Alumni by Graduation Year | Tampilan angkatan | `cohorts` yang punya entri terlihat di kanal, dikelompokkan per koleksi |
| Find Your Year | Pemilih angkatan | Daftar `cohorts` yang sama, dengan input tahun kelulusan |
| 29 koleksi lainnya | Koleksi editorial | Entri yang dibuat di CMS |

Tata letak detail ditentukan dari jenis entri: `story`, `album`, `timeline`, `comparison`, `profile`, `recognition`, `message`, dan `video` (P1). Entri `comparison` untuk Then & Now membutuhkan tepat dua gambar, masing-masing dengan label tahun. Then & Now termasuk P0.

## 2. Kontrak API publikasi

Semua route berada di bawah `/api/v1`. Pilihan `{channel}` adalah `kiosk` atau `gallery` dan diverifikasi terhadap host. HTTP menggunakan JSON `{ "data": ..., "meta": ... }` untuk sukses dan `{ "error": { "code": "...", "message": "...", "requestId": "..." } }` untuk gagal. Detail kegagalan per kolom dapat dikirim sebagai `error.fields`. Respons media mengirim stream biner.

| Metode dan path | Kontrak |
| --- | --- |
| `GET /{channel}/catalog` | Enam kategori terurut dengan judul lengkap, label pendek Home, dan daftar koleksi beserta jenisnya, serta status fitur yang berlaku pada kanal. Untuk `kiosk`, sertakan `galleryUrl` Home galeri. |
| `GET /{channel}/categories/:categorySlug` | `collection` dan `cursor` opsional. Untuk `kiosk`, sertakan `galleryUrl` menu atau koleksi yang setara. Respons memuat ringkasan entri dan pilihan filter yang tersedia pada kanal. Untuk Class Photos, `year` opsional menyaring per angkatan. |
| `GET /{channel}/cohorts` | Daftar angkatan dengan entri yang terlihat di kanal: label resmi, tahun kelulusan, slug, dan jumlah koleksi. Dipakai oleh Alumni by Graduation Year dan Find Your Year. Parameter `graduationYear` opsional mengembalikan satu angkatan yang cocok. |
| `GET /{channel}/cohorts/:cohortSlug` | Untuk `kiosk`, sertakan `galleryUrl` halaman angkatan. Halaman angkatan: entri terlihat dikelompokkan per koleksi (Class Photos, Graduation Memories, Alumni Reunions). |
| `GET /{channel}/entries/:entrySlug` | Detail, jenis tata letak, dan daftar media dalam urutan tayang. Untuk `kiosk`, sertakan ringkasan pendek TV dan `galleryUrl` entri (atau koleksinya bila entri tidak berizin `gallery`) untuk QR "Take this home". |
| `GET /{channel}/media/:assetId` | Parameter `variant=display\|thumbnail\|poster`, default `display`. Setiap permintaan memeriksa izin entri induk. Pada P1, video mendukung HTTP Range untuk navigasi waktu, dan `GET /{channel}/media/:assetId/captions` mengirim WebVTT yang disetujui. |
| `GET /kiosk/slideshow` | Manifest berurutan dengan nomor dan label pendek kategori, koleksi, judul, media, ringkasan pendek TV, durasi, dan referensi slug dari versi entri berizin TV. Sertakan tanggal atau tahun peristiwa dan label angkatan bila tersedia. Manifest ini hanya untuk mode idle. Item gambar memakai `SLIDE_SECONDS`. Pada P1, item video memuat `mediaType: "video"`, URL caption, dan durasi klip (≤60 detik) sebagai durasi slide; player memutarnya tanpa suara. Player menyusun slide pembuka dari katalog dan slide entri dari manifest. Manifest menyertakan `galleryUrl` opsional berupa URL Home galeri dari origin HTTPS resmi saat flag galeri aktif dan ada entri galeri yang layak. |
| `POST /{channel}/alumni/search` | P1. Body `{ "query": "Sam", "graduationYear": 2006, "cursor": null }`. Minimal tiga karakter; parameter tahun opsional. Mencari nama tampilan yang disetujui pada entri Class Photos dan Alumni Stories. Hasil berisi nama, label angkatan, koleksi, judul entri, dan slug detail. Setiap hasil membutuhkan grant kanal (`kiosk` atau `gallery`) dan `name_search` aktif di versi yang sama. |

Daftar memakai cursor opak, 24 entri per halaman, dengan urutan stabil sampai pemecah seri slug. Timeline mengurutkan tahun lalu tanggal terlama ke terbaru dengan tahun kosong di akhir. Daftar angkatan mengurutkan tahun kelulusan terbaru lebih dulu. Daftar lain mengurutkan publikasi terbaru. Cursor dipagari ke kanal, filter, serta pengurutan yang sesuai. UI menggabungkan halaman dan menyaring item duplikat berdasarkan slug jika katalog berubah selama pengunjung menjelajah.

| Metode dan path admin | Kontrak |
| --- | --- |
| `GET /admin/entries`, `POST /admin/entries` | Daftar dengan filter status dan kategori, termasuk ringkasan kanal tayang, atau pembuatan draf baru. |
| `GET /admin/entries/:entryId`, `PATCH /admin/entries/:entryId` | Detail editorial atau pembaruan kolom draf, termasuk ringkasan pendek TV, pengurutan, serta teks alternatif dan caption media yang terpasang. |
| `GET /admin/taxonomy`, `POST /admin/cohorts` | Daftar kategori, koleksi, dan angkatan. Pemilih koleksi untuk draf baru hanya menawarkan koleksi editorial; di Alumni Gallery berarti Class Photos, Graduation Memories, dan Alumni Reunions. Editor atau Publisher menambah angkatan dengan tahun kelulusan dan label resmi. |
| `POST /admin/entries/:entryId/media`, `DELETE /admin/entries/:entryId/media/:assetId` | Unggah multipart satu aset atau lepas aset dari draf. Video dan WebVTT diterima setelah flag P1 aktif. |
| `GET /admin/media/:assetId` | Preview media staf melalui sesi admin. |
| `POST /admin/entries/:entryId/actions/:action` | Aksi `submit`, `return`, `publish`, `archive`, `restore-draft`, `grant-scope`, atau `revoke-scope`. Publish menerima daftar scope dan referensi bukti per scope; bukti `kiosk` wajib. Grant tambahan menerima `gallery` atau `name_search` dan referensi bukti. Scope `name_search` hanya untuk entri yang memuat nama alumni, berlaku di kanal mana pun yang sudah diizinkan untuk entri itu, dan mengikuti aktivasi fitur P1. |
| `GET /admin/slideshow`, `PUT /admin/slideshow` | Baca atau simpan satu urutan playlist mode idle Standing TV. Daftar kiriman memiliki urutan eksplisit dan flag `enabled` per entri. |

Editor dan Publisher dapat membuat draf, mengubah draf, mengelola media draf, menambah angkatan, dan mengirim review. Publisher menangani return, publish, archive, restore draf, penambahan atau pencabutan izin, dan perubahan playlist. Detail admin mengirim ETag berbasis `revision`. Mutasi entri yang sudah ada, termasuk perubahan media dan status, serta penyimpanan playlist mengirim `If-Match` dari pembacaan terakhir. Versi tertinggal menghasilkan `409 CONFLICT`. Header yang tidak ada menghasilkan `428 PRECONDITION_REQUIRED`.

| HTTP | Kode | Kasus |
| --- | --- | --- |
| 400 | `INVALID_INPUT` | Filter, data formulir, cursor, atau aksi tidak valid |
| 401 | `AUTH_REQUIRED` | Sesi staf berakhir |
| 403 | `FORBIDDEN` | Peran staf atau akses permukaan tidak diizinkan |
| 404 | `NOT_FOUND` | Entri, kategori, angkatan, media, atau fitur kanal tidak tersedia |
| 409 | `CONFLICT` | Data berubah sejak dibaca, transisi status tidak sah, atau kode unik bentrok |
| 413 | `MEDIA_TOO_LARGE` | Berkas melewati batas ukuran |
| 422 | `MEDIA_INVALID`, `PUBLISH_BLOCKED` | Format media salah atau syarat publikasi belum lengkap |
| 428 | `PRECONDITION_REQUIRED` | Header versi belum dikirim |
| 429 | `RATE_LIMITED` | Permintaan melampaui batas permukaan |
| 503 | `UNAVAILABLE` | Dependensi belum dapat melayani permintaan |

## 3. Media, akses, dan privasi

- Bucket tertutup. Aplikasi menyimpan objek dengan kunci internal acak dan mengirim media melalui handler yang memeriksa kanal, izin entri, akses staf bila admin, dan keterkaitan aset pada setiap permintaan. Respons konten dan media memakai `Cache-Control: no-store`. Aset merek bawaan boleh di-cache.
- Usulan batas unggah adalah 12 MB per gambar JPEG, PNG, atau WebP dan 100 MB per MP4 pada P1. Batasi dimensi gambar ke 24 megapiksel dan tingkatkan hanya setelah uji perangkat. Batasi body di gateway dan aplikasi, lalu stream ke berkas sementara. Validasi signature dan dekode dengan pustaka gambar. Hasilkan varian display dan thumbnail tanpa metadata sumber. Pada P1, validasi H.264/AAC atau video H.264 tanpa audio, hapus metadata dan track tambahan saat menyiapkan MP4, buat poster frame, uji seek pada browser HP, dan uji autoplay tanpa suara pada WebView TV.
- Objek hasil pemrosesan diunggah sebelum transaksi penautan. Jika transaksi gagal, hapus objek yang baru dibuat secara best effort. Pembersihan harian menangani objek yang tidak direferensikan selama ≥24 jam dengan recheck ke basis data. Hapus berkas sementara setelah proses selesai. Media yang dilepas dari draf mengikuti pembersihan yang sama.
- Gunakan HTTPS, cookie sesi HttpOnly dan Secure, proteksi CSRF serta pemeriksaan origin untuk mutasi CMS, kueri terparameterisasi, pembatasan percobaan login dan pencarian, serta kebijakan CSP. Render narasi dari teks biasa dan tautan internal yang dikonstruksi aplikasi. Referensi persetujuan disimpan sebagai penunjuk dokumen privat sekolah.
- Sistem mencatat aksi editorial, latensi, HTTP status, dan request ID. Log aplikasi menghindari isi pencarian alumni, nama alumni, bukti persetujuan, kredensial, dan URL internal objek. Cegah penyimpanan data publik di cache front-end, meliputi browser storage, service worker, dan prefetch konten.
- Tampilan pengunjung yang aktif mengecek ulang izin dan data yang sedang ditampilkan setiap 30 detik dengan timeout 5 detik, sehingga materi yang ditarik hilang dari layar aktif paling lama 35 detik. Angka ini juga dipakai di teks dialog CMS. Pada Standing TV, entri yang dicabut saat sedang dibuka mengembalikan layar ke Home, dan kegagalan koneksi saat pengecekan menutup konten dan mengaktifkan layar fallback. Galeri online menutup detail yang tidak lagi tersedia dan menampilkan aksi coba lagi ketika koneksi bermasalah. Saat tab atau halaman yang dipulihkan dari riwayat kembali aktif, cek ulang izin sebelum menampilkan materi lama.

## 4. Konfigurasi dan rollout

| Konfigurasi | Pemakaian |
| --- | --- |
| `DATABASE_URL` | Koneksi PostgreSQL untuk lingkungan aktif |
| `OBJECT_STORAGE_ENDPOINT`, `OBJECT_STORAGE_BUCKET`, kredensial storage | Penyimpanan privat per lingkungan dengan akses minimum |
| `OIDC_ISSUER`, `OIDC_CLIENT_ID`, `OIDC_CLIENT_SECRET`, `AUTH_SECRET` | Login dan sesi staf |
| `KIOSK_ORIGIN`, `ADMIN_ORIGIN`, `PUBLIC_GALLERY_ORIGIN` | Host tepercaya dan pembentukan tautan QR dari origin resmi |
| `PUBLIC_GALLERY_ENABLED`, `ALUMNI_NAME_SEARCH_ENABLED`, `VIDEO_MEMORIES_ENABLED` | Default `false`. Dievaluasi di server. Dua flag terakhir mengaktifkan fitur P1. |
| `SLIDE_SECONDS` | Default delapan detik per slide gambar di mode idle |
| `KIOSK_IDLE_SECONDS`, `KIOSK_IDLE_WARNING_SECONDS` | Default 60 dan 10. Waktu tanpa sentuhan sebelum dialog, dan lama hitung mundur sebelum kembali ke mode idle. |
| `KIOSK_VIDEO_MAX_SECONDS` | Default 60. Batas durasi klip video di Standing TV (P1). |

Set up lokal menggunakan layanan PostgreSQL, bucket uji, dan akun OIDC uji yang terpisah. Staging memakai data sintetis serta konfigurasi yang menyerupai produksi. CI menjalankan lint, type check, unit test, integrasi basis data, tes browser untuk alur kritis, dan build image. Jalankan migrasi satu kali per deployment sebelum aplikasi baru menerima trafik. Gunakan perubahan migrasi yang kompatibel dengan aplikasi lama selama rollout.

IT sekolah memverifikasi cara membuka URL saat boot dan fullscreen portrait pada unit Soflogic. Acuan artboard FHD adalah 1080 × 1920. Konfirmasi ukuran, resolusi SKU, kalibrasi dan multi-touch, browser atau WebView Android 11 dengan mode kiosk, dukungan H.264 untuk P1, kontrol jam operasional, dan izin akses host TV. Jika perangkat gagal memuat web, gunakan layar merek yang tersedia di player atau sebagai aset aplikasi lokal. Uji ulang akses Wi-Fi, pemulihan daya, jaringan putus, pemulihan otomatis, dan pemindaian QR ke domain galeri dari HP pengunjung sesuai kebijakan jaringan sekolah. Backup database dan bucket harus memiliki prosedur pemulihan yang sudah diuji. Setelah restore, rekonsiliasi status penerbitan dan pencabutan terhadap catatan sekolah sebelum membuka kanal. Target pemulihan dan retensi mengikuti keputusan D-03. Pada masalah rilis, gunakan image sebelumnya yang kompatibel dan nonaktifkan fitur P1 jika diperlukan.

Target awal di perangkat pilot pada jaringan sekolah: slide pertama mode idle dan Home galeri HP masing-masing siap dalam ≤3 detik pada kondisi normal, umpan balik sentuh di TV ≤100 ms, perpindahan layar TV ≤1 detik, dan p95 daftar API ≤750 ms, di luar transfer media. Ukur pada dataset kurasi pilot. Gunakan thumbnail untuk daftar, lazy loading untuk media di luar viewport, dan monitor kegagalan endpoint, latency, upload, serta akses bucket.

Dokumen terkait: [UI/UX](UI_UX_DESIGN.md) · [AGENTS](AGENTS.md) · [PDF desain](BTB_Legacy_Desain_Standing_TV_Galeri_CMS.pdf). PRD, alur aplikasi, skema backend, dan rencana implementasi belum ada di folder ini; keputusan D-01 hingga D-03 dicatat di bagian 0.
