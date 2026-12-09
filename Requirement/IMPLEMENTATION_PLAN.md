# Implementation Plan — BTB Legacy

Draf roadmap v0.4. P0 menghasilkan pilot yang bisa digunakan di sekolah. P1 menambah fitur dari konsep setelah alur publikasi dan mode kiosk terbukti berjalan.

## 1. Urutan pengerjaan

| Fase | Fitur | Deliverable dan syarat selesai |
| --- | --- | --- |
| P0-01 · Fondasi | FR-01, FR-05, FR-06 | Repo, CI, migrasi, seed enam kategori dan konfigurasi akses TV, galeri HP dan CMS. Uji kontrak kanal dan tentukan URL serta profil perangkat. |
| P0-02 · Login dan draf | FR-05 | OIDC, peran, daftar, tambah angkatan, unggah foto, metadata, dan preview privat. Uji akun nonaktif, media gagal, dan kontrol izin. |
| P0-03 · Review dan publikasi | FR-05, FR-06 | Submit, return, publish, archive/restore, izin TV dan galeri, dan audit. Uji Publisher, bukti, konflik, dan akses langsung setelah revoke. |
| P0-04 · Galeri HP | FR-01, FR-02, FR-03 | Home enam menu, koleksi, satu pemilih angkatan, timeline, cerita, dan album. Uji dua angkatan di HP dan Back yang memulihkan pilihan. |
| P0-05 · Standing TV dan QR | FR-04, FR-06, FR-09 | Pembuka dan detail entri dalam slideshow portrait non-touch, QR Home galeri yang tetap, serta layar merek dan pemulihan. Uji rotate, restart, izin, tampil sembunyi QR, dan pemindaian kamera. |
| P0-06 · Pilot sekolah | FR-01–FR-06, FR-09 | Paket konten disetujui, deployment, jadwal TV, uji perangkat fisik dan HP di lokasi, serta catatan operasi. |
| P1-01 · Media tambahan | FR-07 | Video Memories dan Then & Now di galeri. Uji playback, seek, caption, transkrip, dan Before/After. |
| P1-02 · Cari nama | FR-06, FR-08 | Pencarian nama pada galeri setelah grant disetujui. Uji min tiga karakter, hasil kosong, filter opsional, dan grant pencarian serta galeri yang aktif. |

P0-01 hingga P0-06 dikerjakan berurutan. Fitur P1 bisa dirilis terpisah setelah alur TV dan HP stabil.

## 2. Langkah awal yang bisa langsung dijalankan

1. Jadikan folder proyek berisi tujuh dokumen ini sebagai acuan. Letakkan `AGENTS.md` di root repo dengan tautan dokumen yang sesuai lokasi.
2. Siapkan lingkungan lokal dan staging dengan fixture sintetis. Buat migrasi staf, taxonomy, entri, media, izin, slideshow, dan audit sesuai fase pertama.
3. Seed kategori dan koleksi menurut [Skema Backend](BACKEND_SCHEMA.md). Buat satu akun editor dan satu publisher untuk pengujian dengan identitas uji.
4. Simpan hasil konfirmasi D-01 sampai D-04 di PRD dan TRD saat diterima. Fondasi serta prototipe lokal dapat berjalan menggunakan asumsi kerja yang tertulis.
5. Kerjakan satu fase per perubahan yang dapat ditinjau. Tautkan FR yang dipenuhi, hasil verifikasi, dan batas lingkup fase.

## 3. Matriks verifikasi rilis

| Area | Skenario | Hasil yang diharapkan |
| --- | --- | --- |
| Otorisasi | Editor mencoba publish, staf nonaktif membuka preview, host galeri meminta API kiosk | Aksi ditolak sesuai status HTTP dan konten privat tidak bocor. |
| Persetujuan | Publish tanpa bukti, cabut galeri saja, cabut kiosk, lalu restore arsip | Publish tertahan saat bukti kurang. Revoke galeri mempertahankan kiosk. Revoke kiosk menarik semua kanal. Arsip yang dipulihkan menjadi draf dan memerlukan review serta bukti untuk versi baru. |
| Konsistensi | Dua staf mengedit draf yang sama atau mengurutkan playlist secara bersamaan | Satu perubahan dengan versi lama ditolak secara eksplisit. Tidak ada duplikasi posisi, grant aktif, atau asosiasi media yang rusak. |
| Katalog | Enam menu, dua angkatan, koleksi tanpa hasil, Back dari detail, dan cursor | Menu membuka kategori masing-masing. Setiap kartu album mengarah ke slug yang benar. Back memulihkan pilihan tahun, koleksi, dan posisi daftar. |
| Media | Upload rusak, foto kosong, video putus, tautan media lama | Upload gagal secara terkendali. Tautan media mengulang cek izin setiap kali diakses. |
| Standing TV | Boot, mode fullscreen portrait, pergantian slide, jaringan putus, playlist kosong | TV membuka slideshow sendiri dan melanjutkan ketika pulih. Fallback hanya menampilkan identitas sekolah. |
| Penghapusan izin | Cabut saat detail, slide, hasil pencarian, atau video sedang terbuka | Permintaan baru tertolak dan UI membersihkan tampilan dalam ≤60 detik. |
| Galeri dan QR | Pindai QR TV di Android/iOS, rotasi materi, jaringan pengunjung, tautan detail lama, dan layar 360 px | Posisi dan tujuan QR tetap saat rotasi. HP dapat membuka origin HTTPS resmi. Detail yang dicabut tertolak. |
| Kesiapan pilot | Uji lima pengunjung, ukur waktu muat, lakukan pemulihan pada staging | Target PRD diverifikasi dan langkah pemulihan dapat diulangi. |

## 4. Validasi desain sebelum implementasi

| Tahap | Contoh di PDF | Verifikasi di implementasi |
| --- | --- | --- |
| P0 · TV dan HP | Hlm. 2–9, 10–30, dan 31. | Periksa pembuka dan keterbacaan judul, foto, dan konteks di TV. Pindai QR ketika slide berganti, buka enam menu HP dan koleksinya, lalu uji dua album dan pemulihan koneksi. |
| P0 · CMS | Hlm. 33–39. | Uji submit, hak Editor dan Publisher, bukti TV dan galeri, playlist, serta pencabutan. |
| P1 · Media dan pencarian | Hlm. 12, 16, 19, dan 21. | Uji caption, transkrip, layout Before/After, minimal karakter, dan izin pencarian nama. |

Gunakan URL resmi yang bisa dijangkau HP pengunjung untuk UAT. Urutan desain dapat ditinjau melalui daftar isi dan bookmark. [PDF desain](BTB_Legacy_Desain_Kiosk_Galeri_CMS.pdf)

## 5. Definition of Done

Perubahan memenuhi acceptance criteria FR yang ditangani, mengikuti constraint skema dan otorisasi, serta teruji melalui jalur normal pengguna. CI memverifikasi lint, type check, unit test, integrasi, dan build. Tes browser berjalan untuk alur yang terkena dampak. Review desain memakai satu template per pola layar dan memeriksa variasi perangkat, peran, media, dan status yang tercatat di [Desain UI/UX](UI_UX_DESIGN.md). Migrasi, konfigurasi, dan perubahan kontrak dicatat bersama implementasi. Rilis pilot juga memerlukan verifikasi perangkat fisik, data berizin, dan jalur rollback yang kompatibel.

Dokumen terkait [PRD](PRD.md) · [TRD](TRD.md) · [Alur aplikasi](APPLICATION_FLOW.md) · [Desain UI/UX](UI_UX_DESIGN.md) · [Skema backend](BACKEND_SCHEMA.md) · [Instruksi agen](AGENTS.md)

