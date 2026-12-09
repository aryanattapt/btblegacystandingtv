# Product Requirements Document — BTB Legacy

| Atribut | Nilai |
| --- | --- |
| Produk | BTB Legacy · BTB School |
| Tagline | Our Story. Our People. Our Journey. |
| Status | Draf spesifikasi v0.4 · 19 November 2026 |
| Rilis | P0 untuk pilot sekolah, P1 untuk perluasan pengalaman pengunjung |

## 1. Masalah dan tujuan

Arsip sejarah, foto angkatan, prestasi, dan cerita warga sekolah ditampilkan melalui Standing TV **Soflogic ColorVision Digital Signage One Sided**. Model pilot adalah signage portrait 9:16 non-touch. TV menayangkan materi kurasi secara otomatis dan menampilkan QR yang dipindai dengan kamera HP pengunjung. Galeri di HP menyediakan enam menu, koleksi, filter, dan detail. Staf mengelola kedua kanal dari CMS.

| Pengguna | Kebutuhan utama | Tugas yang ingin diselesaikan |
| --- | --- | --- |
| Alumni | Menemukan dokumentasi angkatannya | Pilih tahun, buka album, lihat foto angkatan |
| Siswa dan warga sekolah | Mengenal sejarah dan pencapaian BTB | Buka timeline, koleksi kegiatan, atau Hall of Fame |
| Orang tua dan tamu | Memahami perjalanan dan komunitas sekolah | Jelajahi sejarah, prestasi, dan profil warga sekolah |
| Editor konten | Menata arsip yang siap ditinjau | Buat draf, unggah media, isi deskripsi, ajukan review |
| Publisher | Mengendalikan materi yang tampil | Periksa izin, tayangkan, kelola slideshow, tarik publikasi |

**Target uji pilot usulan** adalah minimal 4 dari 5 pengunjung uji dapat memindai QR dari TV dan menemukan album angkatan yang tersedia di galeri HP dalam 30 detik tanpa bantuan. Uji publikasi juga harus menunjukkan bahwa seluruh sampel yang tayang memiliki catatan persetujuan untuk kanalnya.

## 2. Struktur katalog

Urutan ini mengikuti konsep BTB Legacy. Label panjang digunakan di halaman kategori. Home galeri HP dapat memakai label singkat “Memories” dan “People of BTB”.

| Urutan | Menu dan slug | Koleksi atau pintasan |
| --- | --- | --- |
| 1 | Our History · `our-history` | The Beginning, School Timeline, Our Campuses, Milestones, Then & Now |
| 2 | Alumni Gallery · `alumni-gallery` | Class Photos, Graduation Memories, Alumni Reunions. Tampilan **Alumni by Graduation Year** dan pintasan **Find Your Year** memakai filter angkatan yang sama. |
| 3 | Memories Through the Years · `memories` | School Life, Field Trips & Excursions, Sports & Competitions, Arts & Performances, School Events & Celebrations, Graduation Day |
| 4 | Alumni Stories · `alumni-stories` | Where Are They Now?, Alumni Achievements, Alumni at Universities, Career & Success Stories, Messages from Alumni |
| 5 | Hall of Fame · `hall-of-fame` | Academic Achievements, Sports Achievements, Arts & Creativity, International Competitions, Outstanding Alumni |
| 6 | People Who Shaped BTB · `people-of-btb` | Founders & Leadership, Principals Through the Years, Teachers Through the Years, Staff & School Community, Appreciation & Tributes |

Proposal memuat enam menu dan 31 butir di bawahnya. Katalog memakai 29 koleksi. **Alumni by Graduation Year** mengelompokkan entri Alumni Gallery berdasarkan angkatan, sedangkan **Find Your Year** membawa pengunjung ke kontrol pemilih tahun pada tampilan yang sama. Pintasan di Home galeri membuka Alumni Gallery dengan fokus ke kontrol tersebut.

Satu cerita atau album memiliki satu koleksi utama, satu `slug`, satu versi konten aktif, dan izin per kanal. Pilih koleksi berdasarkan tujuan utama materi. Jika materi yang sama dirujuk dari konteks lain, gunakan tautan ke detail yang sama setelah cek izin kanal.

| Koleksi yang berdekatan | Pedoman penempatan |
| --- | --- |
| Graduation Memories · Graduation Day | Graduation Memories berisi kenangan yang dikurasi untuk suatu angkatan. Graduation Day mendokumentasikan acara sekolah pada tanggal tertentu. |
| Alumni Achievements · Outstanding Alumni | Alumni Achievements berisi cerita perjalanan dan pencapaian alumni. Outstanding Alumni berisi pengakuan kehormatan yang dikurasi sekolah. |
| Sports & Competitions · Sports Achievements · International Competitions | Koleksi Memories mendokumentasikan kegiatan. Hall of Fame menonjolkan hasil dan penghargaan. Pakai International Competitions ketika konteks kompetisi internasional menjadi pokok cerita. |
| Arts & Performances · Arts & Creativity | Memories mendokumentasikan pertunjukan atau proses kegiatan. Hall of Fame menonjolkan karya dan pencapaian yang dikurasi. |
| School Timeline · Milestones | School Timeline menyusun catatan sejarah secara kronologis. Milestones menonjolkan momen yang dipilih sebagai tonggak. |

Enam kategori dapat dibuka dari Home galeri. Tawarkan pilihan koleksi dan angkatan berdasarkan materi yang tayang pada kanal tersebut. Jika hasilnya kosong, tampilkan jalan untuk menghapus filter atau kembali.

## 3. Scope dan acceptance criteria

| ID | Prioritas | Fitur | Acceptance criteria |
| --- | --- | --- | --- |
| FR-01 | P0 | Home galeri dan jelajah katalog | QR membuka Home galeri di HP dengan enam kategori. Setiap kartu menuju kategorinya. Template kategori memuat koleksi, daftar, dan detail sesuai izin galeri. Back memulihkan filter dan posisi daftar. Kategori kosong memberi aksi kembali. |
| FR-02 | P0 | Jelajah dan filter angkatan | Alumni by Graduation Year dan Find Your Year memakai satu pemilih tahun di Alumni Gallery. Opsi berasal dari entri galeri berizin. Label `2005/2006` memakai `year=2006`. Filter koleksi dapat dipakai bersamaan. Setiap hasil membuka slug entri yang dipilih. All years melepas filter tahun. Clear filters menghapus semua filter aktif. |
| FR-03 | P0 | Cerita, timeline, dan album foto | Galeri menyediakan narasi, timeline dari tanggal paling lama dengan entri tanpa tahun di akhir, serta album minimal satu foto berteks alternatif. Kontrol Next/Previous dan swipe berpindah dalam album yang sama. |
| FR-04 | P0 | Standing TV dan slideshow otomatis | Pada jam operasional, TV portrait non-touch membuka playlist otomatis saat boot, reload, atau pemulihan koneksi. Playlist yang sehat menampilkan pembuka lalu detail entri berizin sesuai urutan CMS. Tiap detail menampilkan kategori, koleksi, judul, media, ringkasan atau caption, serta metadata tanggal atau angkatan jika tersedia. Jika playlist kosong atau izin TV tidak bisa dipastikan, ganti isi dengan layar merek lokal dan cek ulang layanan secara berkala. |
| FR-05 | P0 | CMS kurasi dan review | Editor membuat draf, menambah angkatan, mengurutkan media, mengisi teks alternatif dan caption, lalu mengajukan review. Setelah submit Editor melihat isi hanya baca. Publisher memeriksa bukti untuk TV dan, jika dipilih, galeri HP, lalu dapat terbitkan, mengembalikan, mengelola playlist, mengarsipkan, dan memulihkan draf. Server memeriksa peran per tindakan. |
| FR-06 | P0 | Visibilitas dan pencabutan izin | Daftar, detail, playlist, hasil pencarian, dan media dibatasi ke versi aktif yang disetujui untuk kanalnya. Cabut galeri menonaktifkan akses HP dan kelayakan hasil pencarian. Cabut pencarian menghapus penemuan via nama saja. Cabut Standing TV mengarsipkan entri dan menarik semua kanal. Permintaan baru tertolak segera dan tampilan aktif diperbarui dalam ≤60 detik. Aksi editorial tercatat. |
| FR-07 | P1 | Video Memories dan Then & Now | Di galeri HP, video mulai saat Play dan menyediakan Pause, seek, transkrip, caption terbuka untuk dialog, serta coba lagi saat gagal. Then & Now menampilkan foto Before dan After dengan tahun bila diketahui dan menumpuknya berurutan pada layar sempit. |
| FR-08 | P1 | Search Alumni berdasarkan nama | Search by name di galeri HP hanya aktif setelah persetujuan sekolah. Input minimal tiga karakter dan angkatan opsional. Hasil hanya cerita Alumni Stories dengan izin galeri dan pencarian yang aktif. Hasil membuka detail galeri. Home atau reload membersihkan input dan hasil. |
| FR-09 | P0 | QR Standing TV ke galeri HP | TV menampilkan QR dan URL ringkas untuk Home galeri pada posisi yang tetap selama slide berganti. QR muncul hanya ketika galeri resmi aktif dan memiliki entri berizin. Jika galeri tidak tersedia, TV tetap memutar slide berizin dan menampilkan status galeri. Pada gangguan TV, gunakan layar merek lokal. Tautan detail yang sudah ditarik membuka state tidak tersedia. |

## 4. Batasan dan aturan konten

- Pilot berfokus pada satu instalasi sekolah, satu katalog, serta satu playlist kurasi. Pengunjung melihat konten tanpa akun pribadi.
- Staf mengelola foto dan narasi dari materi resmi sekolah. Publisher mencatat referensi persetujuan yang mencakup seluruh materi dalam satu versi entri, termasuk foto, caption, nama, dan teks cerita. Standing TV, galeri HP, dan pencarian nama mempunyai persetujuan masing-masing.
- P0 mencakup slideshow Standing TV, galeri HP lewat QR, foto, cerita, timeline, filter angkatan, CMS, dan izin TV serta galeri. P1 mencakup Video Memories, Then & Now, dan pencarian nama. Rancangan touchscreen di proposal menjadi opsi perangkat terpisah jika model pilot diganti.
- Rilis ini tidak mencakup akun alumni, unggahan publik, komentar, daftar kontak alumni, integrasi data akademik, dan penyimpanan katalog offline.
- UI pengunjung memakai label navigasi berbahasa Inggris. Isi arsip mengikuti bahasa materi yang disetujui sekolah. CMS menggunakan Bahasa Indonesia.

## 5. Keputusan yang perlu dikonfirmasi

| ID | Keputusan | Asumsi kerja dan dampak |
| --- | --- | --- |
| D-01 | SKU dan lokasi Standing TV | Acuan pilot adalah ColorVision One Sided non-touch. Gunakan artboard portrait 1080 × 1920. IT memverifikasi SKU, resolusi fisik, browser atau player yang dapat membuka URL saat boot, jam operasional, jaringan, serta titik pindai QR. |
| D-02 | Hosting, akses perangkat dan identitas staf | IT memverifikasi host privat Standing TV dan CMS, OIDC staf, serta origin HTTPS galeri yang bisa dijangkau dari HP pengunjung pada jaringan yang disetujui. URL dan jaringan HP dipastikan sebelum aktivasi QR. |
| D-03 | Penanggung jawab serta aturan izin dan retensi | Sekolah menetapkan publisher, bentuk bukti persetujuan, masa simpan, dan prosedur pencabutan sebelum pemakaian data asli. Galeri pilot dan pencarian nama diaktifkan setelah persetujuan kanal terkait. Pencarian nama memerlukan grant tambahan. |
| D-04 | Paket konten pilot dan identitas visual | Sekolah mengesahkan logo, aset, caption, dan entri untuk demo. Siapkan minimal satu entri tayang di setiap kategori dan tiga slide yang telah disetujui sebagai target kurasi pilot. |

## 6. Cakupan review desain

| Jalur | Contoh di PDF desain |
| --- | --- |
| Standing TV portrait | Pembuka dan enam halaman detail per kategori dengan QR tetap di hlm. 2–8. Galeri belum aktif dan fallback di hlm. 31. |
| Galeri HP | Home enam menu di hlm. 9. Seluruh 29 koleksi tersusun dari menu hingga detail di hlm. 10–30. Dua angkatan dan album berbeda di hlm. 13 dan 15. |
| CMS | Draf, review, publikasi, izin, pencabutan, dan playlist di hlm. 33–39. |

Daftar isi PDF dan kartu koleksi menyediakan tautan antarlayar. Desain menggunakan ilustrasi, tanggal contoh, serta placeholder QR. Uji pemindaian dan kompatibilitas player dilakukan setelah SKU dan URL disepakati. [PDF desain](BTB_Legacy_Desain_Kiosk_Galeri_CMS.pdf) · [Desain UI/UX](UI_UX_DESIGN.md)

## Rujukan

Proposal `BTB_Legacy_Konsep_Standing_TV_261118_100037.pdf` halaman 1–4 menjadi acuan enam menu, 31 butir, dan konsep Home. Halaman 5 memuat fungsi tambahan dan membedakan layar sentuh serta slideshow TV biasa. Spesifikasi model mencantumkan rasio 9:16, FHD, dan Android 11. Katalog vendor menandainya Non-Touch. [Spesifikasi Soflogic](https://soflogic.co.id/display/colorvision-digital-signage-one-sided/) · [Katalog Soflogic](https://soflogic.co.id/produk/display/)

| Fitur dari proposal halaman 5 | Requirement |
| --- | --- |
| Search Alumni dan Year Filter | FR-02 untuk angkatan, FR-08 untuk nama |
| Photo Album | FR-03 |
| Video Memories dan Then & Now | FR-07 |
| QR Code | FR-09 |
| Auto Slideshow dan pilihan TV | FR-04 dan D-01 |
| Persetujuan publikasi | FR-05, FR-06, dan D-03 |

Dokumen terkait [TRD](TRD.md) · [Alur aplikasi](APPLICATION_FLOW.md) · [Desain UI/UX](UI_UX_DESIGN.md) · [Skema backend](BACKEND_SCHEMA.md) · [Rencana implementasi](IMPLEMENTATION_PLAN.md) · [Instruksi agen](AGENTS.md)

