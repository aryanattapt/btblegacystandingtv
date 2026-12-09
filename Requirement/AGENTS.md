# AGENTS.md — BTB Legacy

Instruksi kerja untuk agen yang mengembangkan repository BTB Legacy. BTB Legacy adalah museum digital sekolah untuk Standing TV, CMS staf, dan galeri online. Gunakan Bahasa Indonesia untuk komunikasi proyek. Pertahankan label pengunjung dan identitas BTB yang ditetapkan di spesifikasi.

## Acuan utama

| Dokumen | Baca untuk | Status |
| --- | --- | --- |
| [Konsep Standing TV (PDF)](https://drive.google.com/file/d/1wAVpxWC_wdyc3UEwcSZBF4JUKMpphFG2/view) | Acuan utama: enam menu, 31 sub-menu, fitur tambahan, perlindungan data, dan keputusan teknis | Ada |
| [UI_UX_DESIGN.md](UI_UX_DESIGN.md) | Token visual, struktur konten, fase P0/P1, state layar, layout, dan aksesibilitas | Ada |
| [PDF desain](BTB_Legacy_Desain_Standing_TV_Galeri_CMS.pdf) | Layar Standing TV, galeri HP, desktop, dan CMS | Ada |
| [TRD.md](TRD.md) | Keputusan D-01–D-03, perilaku kanal Standing TV, stack, model katalog, API, otorisasi, penyimpanan, dan deployment | Ada |
| PRD.md | Masalah, pengguna, ruang lingkup, prioritas, dan acceptance criteria | Belum ada di folder |
| APPLICATION_FLOW.md | Alur Standing TV (mode idle dan interaktif), galeri, CMS, dan penanganan error | Belum ada di folder |
| BACKEND_SCHEMA.md | Tabel, relasi, versi, izin publikasi, dan transaksi | Belum ada di folder |
| IMPLEMENTATION_PLAN.md | Fase, dependensi, UAT, dan kesiapan rilis | Belum ada di folder |

Instruksi pengguna yang terbaru menentukan perubahan scope. Bila dokumen saling bertentangan, ikuti urutan ini: konsep, lalu UI/UX dan PDF desain, lalu TRD. Konsep menentukan menu, nama, dan fitur; UI/UX dan TRD menentukan cara membangunnya. Mulai dari bagian dan fase yang relevan. Periksa kode, migrasi, dan jalur pengguna yang sudah ada sebelum mengubahnya. Catat penyesuaian kontrak yang diperlukan pada dokumen terkait. Tandai keputusan yang masih bergantung pada sekolah (D-02 dan D-03). D-01 sudah terkonfirmasi: Standing TV adalah touchscreen.

## Alur pengerjaan

1. Baca spesifikasi dan cari implementasi, tes, dan konfigurasi yang terkait. Tetapkan bagian kecil yang dapat diperiksa dengan acceptance criteria.
2. Gunakan komponen, akses database, dan validasi yang sudah ada. Pertahankan TypeScript yang jelas, batas input server, serta modul yang sesuai tanggung jawab.
3. Untuk perubahan database, buat migrasi yang dapat dijalankan dari DB kosong dan dari versi sebelumnya. Bungkus transaksi yang mengubah status, approval, revision, dan audit sesuai skema.
4. Jalankan pengecekan yang relevan. Susun uji tambahan jika perubahan membuka kasus regresi yang belum tercakup, khususnya untuk visibilitas, race condition, timer, dan pemulihan.
5. Laporkan bagian yang selesai, file utama yang berubah, hasil tes yang benar-benar dijalankan, dan keputusan atau verifikasi yang masih terbuka.

## Alat dan perintah

| Kebutuhan | Alat atau perintah |
| --- | --- |
| Cari file dan referensi | `rg --files` dan `rg`. Gunakan `Get-ChildItem` dan `Select-String` pada Windows jika `rg` belum tersedia. |
| Ubah dan tinjau kode | Patch kecil, `git status`, dan `git diff` |
| Dependensi | `npm ci` dengan lockfile repo |
| Pemeriksaan aplikasi | `npm run lint`, `npm run typecheck`, `npm test`, `npm run build` |
| Integrasi dan browser | `npm run test:integration` untuk PostgreSQL, `npm run test:e2e` untuk Playwright |
| Infrastruktur lokal | Docker dan database/bucket dev sesuai dokumentasi repo |
| Debug UI | Browser lokal dan Playwright untuk Standing TV 1080 × 1920 dengan `hasTouch` aktif, ponsel 360 px, tablet 768 px, dan desktop 1440 × 900 (galeri dan CMS). Uji timer idle dengan jam palsu (fake timers). UAT fisik dilakukan pada perangkat yang disediakan sekolah. |

Perintah npm merupakan target untuk repo baru. Pada repo yang sudah berjalan, periksa `package.json` dan gunakan skrip yang tersedia untuk pekerjaan yang sama. Simpan konfigurasi uji terpisah dari produksi. Aksi push, merge, deployment, dan perubahan produksi mengikuti otorisasi yang berlaku pada tugas.

## Aturan domain dan keamanan

- Katalog memuat enam menu dan 31 koleksi sesuai konsep, dengan nama dan urutan yang sama. Jangan menambah, mengganti nama, atau menggabungkan item tanpa keputusan tertulis.
- Nama `kiosk` hanya dipakai di kode, route, dan scope. Teks yang dilihat staf dan pengunjung memakai "Standing TV".
- Gunakan fungsi visibilitas yang sama untuk katalog, angkatan, detail, media, QR, slideshow, dan hasil pencarian. Semua jalur baca pengunjung wajib memeriksa kanal dan versi persetujuan aktif.
- Standing TV adalah touchscreen dengan mode idle dan mode interaktif. Semua kontrol TV berada di dua pertiga bawah layar dengan target ≥96 px. Reset idle wajib membuang seluruh state pengunjung; jangan pakai browser storage, cookie pengunjung, atau service worker di kanal TV.
- Standing TV memakai akses jaringan privat dan berjalan dalam mode kiosk terkunci. Galeri online hanya menampilkan konten dengan izin galeri dan flag aktif. Pertahankan default nonaktif untuk galeri online, pencarian nama, dan video sampai sekolah mengesahkan kanal atau fitur tersebut.
- Verifikasi peran dan status sesi di server untuk setiap aksi staf. Simpan bukti persetujuan sebagai referensi privat dan catat aksi editorial dalam transaksi.
- Perlakukan capture konten, kredensial, dan materi yang mengidentifikasi siswa atau alumni sebagai data terbatas. Fixtures, log, tangkapan layar pengujian, dan contoh dokumentasi memakai data sintetis atau materi yang sudah disetujui untuk artefak tersebut.
- Upload wajib memvalidasi ukuran, signature, dan format. Pertahankan kontrol baca objek privat, pengosongan state Standing TV, serta pengecekan izin berkala (30 detik, timeout 5 detik).
- Utamakan jalur yang dapat diverifikasi dari UI sampai API. Pastikan navigasi, state loading dan error, akses keyboard, serta reduced motion mengikuti UI/UX dan PDF desain.
