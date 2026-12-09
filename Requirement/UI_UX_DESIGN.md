# Ringkasan Desain UI/UX — BTB Legacy

Draf v1.2 · 19 November 2026. Acuan utama: [BTB Legacy Konsep Standing TV](https://drive.google.com/file/d/1wAVpxWC_wdyc3UEwcSZBF4JUKMpphFG2/view) (selanjutnya "konsep"). Layar rinci ada di [PDF desain](BTB_Legacy_Desain_Standing_TV_Galeri_CMS.pdf).

Pilot memakai Standing TV Soflogic ColorVision One Sided, **touchscreen**, dalam orientasi portrait 9:16 (D-01 terkonfirmasi 19 November 2026). Sesuai konsep, pengunjung menjelajah enam menu langsung di layar, dan layar memutar slideshow otomatis saat tidak disentuh. QR membawa pengunjung ke galeri online di HP bila ingin melanjutkan atau membawa satu halaman pulang. CMS staf mengatur konten, izin, dan playlist.

## 1. Identitas visual

Navy `#00305E` mengikuti situs resmi btbschool.org. Oranye, oranye muda, putih, dan warna netral mengikuti mockup Home Screen di konsep hlm. 4.

| Token | Nilai | Penggunaan |
| --- | --- | --- |
| `--brand` | `#00305E` | Hero, header dan bilah navigasi Standing TV, judul, tautan, dan tombol utama pada bidang terang |
| `--brand-pressed` | `#002449` | Latar layar TV, teks pada tombol oranye, dan tombol navy saat ditekan |
| `--accent` | `#EE922E` | Label sekolah, nomor kategori, Find Your Year, penanda aktif dan item yang sedang disentuh |
| `--accent-light` | `#F6AE54` | Tagline dan metadata singkat di atas navy |
| `--accent-tint` | `#FFF2E3` | Chip terpilih, panel informasi, dan sorotan kartu |
| `--surface` | `#FFFFFF` | Kartu, panel, QR, dan teks utama di atas navy |
| `--canvas` | `#F3F6FA` | Latar terang galeri dan CMS |
| `--text` | `#24334A` | Teks isi pada permukaan terang |
| `--muted` | `#526179` | Caption, metadata, dan teks pendamping pada permukaan terang |
| `--border` | `#C8D8EA` | Batas halus panel, kartu, dan pemisah |
| `--focus-light` | `#236BB2` | Cincin fokus pada permukaan terang |
| `--focus-dark` | `#A6D3FF` | Cincin fokus pada permukaan navy |
| `--danger` | `#B42318` | Pesan gagal dan tindakan penarikan di CMS |

### Penggunaan warna

- **Standing TV.** Layar memakai latar navy. Judul putih, label sekolah dan nomor kategori oranye, tagline oranye muda. Kartu dan baris yang bisa disentuh memakai putih 8% di atas `--brand-pressed`; yang sedang disentuh atau terpilih diberi garis oranye 2 px. Find Your Year memakai tombol oranye berteks navy gelap. Panel QR memakai modul navy di atas putih.
- **Galeri.** Find Your Year memakai tombol oranye berteks navy gelap di hero. Tombol utama pada bidang terang memakai navy berteks putih. Filter terpilih memakai latar oranye lembut, teks navy, dan garis penanda.
- **CMS.** Kartu putih di atas kanvas abu-biru muda. Aksen oranye lembut untuk sorotan aktif. Status persetujuan dan pesan error memakai warna semantik dengan label teks. Dialog tampil di atas lapisan navy semi-transparan (55%) agar layar di belakangnya tetap terlihat.

Gunakan cincin fokus selebar 3 CSS px dengan offset 2 CSS px. Letakkan kontrol di atas foto pada bidang solid. Garisbawahi tautan di dalam paragraf.

Gunakan Inter dengan fallback system sans-serif. Simpan font yang disetujui bersama aplikasi. Gunakan bobot 700 untuk judul, 600 untuk label aksi, dan 400–500 untuk narasi dan caption. Ukuran di bawah adalah titik awal pada viewport referensi dan diuji di perangkat fisik.

| Peran teks | Standing TV portrait 1080 × 1920 | Ponsel 360–599 CSS px |
| --- | --- | --- |
| Judul BTB Legacy | 72–96 CSS px | 36–48 CSS px |
| Judul halaman | 48–64 CSS px | 28–36 CSS px |
| Label tombol dan kartu sentuh | 32–40 CSS px | 16–18 CSS px |
| Narasi | 32–38 CSS px, line-height 1,35 | 16–18 CSS px, line-height 1,5 |
| Caption/metadata | 20–24 CSS px | ≥14 CSS px |

Pakai spacing 8, 16, 24, 32, dan 48 px. Kartu navigasi memakai radius 16 px dengan batas visual yang jelas. Target sentuh minimal **96 × 96 px di TV** (artboard 1080 × 1920) dan 44 × 44 CSS px di HP, dengan jarak antar target ≥16 px. Pertahankan warna asli foto sekolah. Gunakan bidang solid atau scrim yang teruji bila teks tampil di atas foto. Foto utama dan materi slideshow mengutamakan framing penuh; thumbnail boleh dipotong selama subjek tetap terlihat.

## 2. Struktur konten dan fase

Enam menu dan seluruh 31 sub-menu dari konsep hlm. 1–3 menjadi koleksi, dengan nama dan urutan yang sama di Standing TV dan galeri HP. Home TV dan Home galeri memakai label pendek dari konsep hlm. 4: **Memories** dan **People of BTB**. Halaman menu memakai nama lengkap.

| Menu | Koleksi |
| --- | --- |
| 01 Our History | The Beginning, School Timeline, Our Campuses, Milestones, Then & Now |
| 02 Alumni Gallery | Alumni by Graduation Year, Class Photos, Graduation Memories, Alumni Reunions, Find Your Year |
| 03 Memories Through the Years | School Life, Field Trips & Excursions, Sports & Competitions, Arts & Performances, School Events & Celebrations, Graduation Day |
| 04 Alumni Stories | Where Are They Now?, Alumni Achievements, Alumni at Universities, Career & Success Stories, Messages from Alumni |
| 05 Hall of Fame | Academic Achievements, Sports Achievements, Arts & Creativity, International Competitions, Outstanding Alumni |
| 06 People Who Shaped BTB | Founders & Leadership, Principals Through the Years, Teachers Through the Years, Staff & School Community, Appreciation & Tributes |

Di Alumni Gallery, Class Photos, Graduation Memories, dan Alumni Reunions adalah koleksi yang diisi editor. **Alumni by Graduation Year** menampilkan daftar angkatan, lalu satu halaman angkatan yang mengumpulkan semua materi kelas tersebut. **Find Your Year** adalah pemilih cepat yang membuka halaman angkatan yang sama: di TV berupa tombol tahun, di HP berupa input tahun atau daftar. Keduanya tetap tampil sebagai item di daftar koleksi seperti di konsep.

Fitur tambahan dari konsep hlm. 5:

| Fitur konsep | Wujud di desain | Fase |
| --- | --- | --- |
| Search Alumni | Angkatan: Find Your Year dan Alumni by Graduation Year, di TV dan HP. Nama: Search by name di Alumni Gallery. | P0 untuk angkatan, P1 untuk nama |
| Year Filter | Pilihan tahun di Class Photos dan halaman angkatan | P0 |
| Photo Album | Detail album dengan Previous/Next dan swipe | P0 |
| Video Memories | Pemutar dengan teks di TV dan HP; klip tanpa suara di mode idle TV | P1 |
| Then & Now | Koleksi di Our History dengan dua foto bertahun | P0 |
| QR Code | Mengikuti layar TV yang sedang dibuka (Home, menu, koleksi, angkatan, atau entri); tersedia di Home, detail, dan tombol On your phone | P0 |
| Auto Slideshow | Mode idle TV saat layar tidak disentuh; playlist dari CMS, 8 detik per slide | P0 |

P0 masuk rilis pilot. P1 aktif setelah pilot, dengan flag yang default nonaktif.

## 3. Standing TV

### Dua mode

| Mode | Perilaku |
| --- | --- |
| Idle | Slideshow otomatis dari playlist CMS. Diawali visual Home konsep tanpa kontrol, lalu satu entri berizin TV per slide (8 detik). Panel oranye bawah berisi "Touch the screen to explore" dan QR galeri. Sentuhan di mana pun membuka Home. |
| Interaktif | Home → kategori → koleksi → detail, sama dengan pola galeri HP. Find Your Year bisa dibuka dari Home dan dari bilah navigasi. |
| Kembali ke idle | Setelah 60 detik tanpa sentuhan, dialog "Still exploring?" menghitung mundur 10 detik. Sentuhan apa pun membatalkan. Tanpa respons, layar kembali ke mode idle dan semua state (filter, posisi, isian pencarian) dihapus. |

### Tata letak dan navigasi

- **Zona sentuh.** Semua kontrol berada di dua pertiga bawah layar supaya terjangkau anak-anak dan pengguna kursi roda. Sepertiga atas hanya untuk identitas, judul, dan gambar. Verifikasi tinggi pemasangan di lokasi.
- **Bilah navigasi tetap** di bawah: Back, Home, Find Your Year, dan On your phone. Back nonaktif di Home. On your phone membuka lembar QR untuk layar yang sedang dibuka. Gestur geser (album) selalu punya tombol pendamping.
- **Respons sentuh.** Umpan balik visual ≤100 ms, perpindahan layar ≤1 detik di jaringan sekolah. Tidak ada efek hover; state aktif ditandai garis oranye.
- **Mode kiosk terkunci.** Fullscreen tanpa address bar, menu tekan-lama, zoom cubit, seleksi teks, atau tautan keluar. Pengunjung tidak bisa keluar ke sistem operasi.
- **Satu pengguna, tanpa jejak.** Tidak ada login dan tidak ada data pengunjung yang disimpan di perangkat atau dicatat di log.

### Layar

| Layar | Rancangan | Hlm. PDF desain |
| --- | --- | --- |
| Home | Mengikuti Home Screen konsep hlm. 4: label **BTB SCHOOL**, judul **BTB LEGACY**, tagline *Our Story. Our People. Our Journey.*, pengantar *Explore BTB School memories and milestones*, enam kartu kategori yang bisa disentuh, tombol Find Your Year, dan panel QR "Continue on your phone" (disembunyikan bila galeri nonaktif). | 7 |
| Kategori | Nomor dan nama menu, deskripsi, lalu semua koleksi sebagai baris besar bergambar. | 9, 12, 15, 19, 22, 25 |
| Koleksi | Kartu besar bergambar per entri. Timeline memakai daftar urut tahun. Class Photos punya chip tahun. Messages from Alumni dan Appreciation & Tributes memakai kartu kutipan. | 9–27 |
| Detail | Gambar besar, metadata (tanggal, angkatan, peran), ringkasan, teks. Album dengan Previous/Next besar dan swipe. Then & Now dengan dua foto bertumpuk berlabel tahun. QR "Take this home" bila entri berizin galeri. | 9–27 |
| Find Your Year | Grid tombol tahun (tiga kolom) tanpa keyboard, menuju halaman angkatan. Alumni by Graduation Year membuka halaman angkatan yang sama dari daftar tahun. | 12, 14 |
| Mode idle | Pembuka, slide entri, slide video P1 (klip ≤60 detik tanpa suara, teks terbuka dari WebVTT). | 8 |
| Keadaan khusus | Still exploring?, lembar QR Continue on your phone (contoh dari menu Our History), entri dicabut ("This item is no longer available" + Back to Home), layar merek saat gangguan. | 28 |
| Fitur P1 | Search by name dengan keyboard layar di zona sentuh (menutupi bilah navigasi saat mengetik) dan pemutar video dengan teks; volume mengikuti setelan sekolah, default mati. | 36 |

Ambil metadata dan ringkasan pendek (maks. 120 karakter) dari versi yang disetujui untuk TV. Bila izin entri dicabut saat sedang dibuka, layar kembali ke Home paling lama 35 detik. Bila layanan gagal atau tidak ada konten, layar merek lokal tampil dan TV kembali ke mode idle otomatis setelah pulih.

Gunakan artboard **1080 × 1920** sebagai acuan portrait FHD. Halaman produk juga menyebut resolusi maksimal 4K, sehingga ukuran fisik dan area gambar diverifikasi pada SKU yang dipasang. Cek fullscreen, skala OS, kalibrasi sentuh, kecerahan, pantulan cahaya, keterbacaan, jaringan, dan auto-launch pada unit sebenarnya. [Spesifikasi Soflogic](https://soflogic.co.id/display/colorvision-digital-signage-one-sided/) · [Katalog Soflogic](https://soflogic.co.id/produk/display/)

**QR mengikuti layar yang sedang dibuka.** Pengunjung yang sudah memilih menu di TV tidak perlu mengulang dari awal di HP:

| Layar TV yang dibuka | QR membuka di HP |
| --- | --- |
| Home | Home galeri dengan enam menu |
| Menu, mis. Our History | Halaman menu yang sama |
| Koleksi, mis. School Timeline | Koleksi yang sama |
| Find Your Year atau halaman angkatan | Pemilih atau halaman angkatan yang sama |
| Detail entri | Entri yang sama; bila entri tidak berizin galeri, koleksinya |

QR memakai modul gelap pada permukaan putih dan quiet zone empat modul. Lembar On your phone menampilkan QR sekitar 450 × 450 px pada artboard; panel QR di Home dan detail lebih kecil. Sediakan alamat yang bisa diketik di dekat QR. Ukuran final ditentukan dari uji jarak dengan kamera Android/iOS di lokasi. QR memakai origin HTTPS galeri resmi; frame desain memakai QR contoh ke `gallery.example.com`.

## 4. Galeri HP dan desktop

Galeri online melanjutkan pengalaman TV di HP pengunjung, dengan struktur koleksi yang sama. Karena isi 31 koleksi sudah digambar lengkap di bagian Standing TV, PDF desain menampilkan galeri HP sebagai template per jenis layar (hlm. 29–35).

| Alur | Rancangan |
| --- | --- |
| Masuk dari QR | Browser membuka halaman galeri yang sama dengan layar TV saat QR dipindai: Home, menu, koleksi, angkatan, atau entri. Dari sana pengunjung bisa kembali ke Home galeri dan memilih enam menu. Galeri dapat dijangkau pada jaringan HP yang dipilih sekolah. |
| Kategori | Enam menu mengikuti urutan konsep. Halaman kategori memakai judul lengkap dan daftar seluruh koleksinya. Setiap koleksi membuka daftar entri yang bisa discroll dan satu detail per slug. |
| Angkatan | Find Your Year di Home dan di Alumni Gallery membuka pemilih angkatan. Alumni by Graduation Year membuka daftar angkatan. Keduanya menuju halaman angkatan yang mengelompokkan Class Photos, Graduation Memories, dan Alumni Reunions. Class Photos punya pilihan tahun sendiri; 2005/2006 dan 2006/2007 memakai album berbeda. Back memulihkan pilihan tahun, koleksi, dan posisi. |
| Foto dan timeline | Foto memiliki caption, status, dan tombol Previous/Next. Swipe juga tersedia di HP. Timeline mengikuti urutan kronologis, termasuk tanggal ketika tersedia. |
| Then & Now | Detail perbandingan menumpuk foto Then lalu Now di HP dan berdampingan di desktop bila ruang cukup. Masing-masing berlabel tahun. |
| Video Memories · P1 | Media video bisa dipakai di Graduation Memories, Alumni Reunions, School Events & Celebrations, Graduation Day, dan Arts & Performances. Pemutar menyediakan Play/Pause, seek, teks terbuka untuk dialog, dan transkrip. Sebelum P1 aktif, entri tersebut tampil sebagai album foto. |
| Search by name · P1 | Entry point di Alumni Gallery setelah izin aktif. Minimum tiga karakter, filter angkatan opsional. Hasil mencakup album Class Photos dan Alumni Stories yang punya izin pencarian nama, masing-masing dengan nama, angkatan, dan koleksi. Sediakan keadaan tanpa hasil. |
| Tautan dan jaringan gagal | Detail yang dicabut menampilkan "This item is no longer available" dengan Back to gallery. Untuk gangguan jaringan, tampilkan "Try again". Kategori atau filter kosong memberi Clear filters. |

Di 360–599 CSS px, gunakan satu kolom dan padding 16 px. Pada 600–1023 CSS px, gunakan dua kolom untuk kartu. Pada ≥1024 CSS px, gunakan hingga tiga kolom. Jaga posisi fokus, label kontrol, serta status media untuk keyboard dan pembaca layar. Gunakan kontras 4,5:1 untuk teks umum dan 3:1 untuk teks besar serta penanda kontrol yang diperlukan. Patuhi `prefers-reduced-motion` di web dan hindari perubahan visual mendadak di TV. Label pengunjung berbahasa Inggris. Narasi mengikuti bahasa konten yang disetujui dan CMS memakai Bahasa Indonesia.

## 5. CMS staf

Label kanal yang dilihat staf selalu **Standing TV**, **Galeri HP**, dan **Pencarian nama**. Nama `kiosk` hanya dipakai di kode dan API.

| Ruang kerja | Rancangan |
| --- | --- |
| Login dan daftar | OIDC akun sekolah, filter status dan kategori, kolom kanal tayang. Layar sempit memakai kartu. Sesi berakhir menampilkan aksi login ulang. |
| Draf | Form judul, kategori/koleksi, angkatan dengan Tambah angkatan, ringkasan pengunjung, dan ringkasan pendek untuk Standing TV. Unggah foto atau video (P1), edit teks alternatif dan caption, urutkan, dan lepas aset. Unggah gagal mempertahankan perubahan lain dan memberi aksi coba lagi. |
| Dalam review · Editor | Tampilan hanya baca selama menunggu keputusan Publisher. |
| Dalam review · Publisher | Pratinjau privat dan bukti persetujuan per kanal. Bukti Standing TV wajib. Galeri HP opsional. Pencarian nama hanya untuk entri berisi nama alumni, aktif setelah P1. |
| Tayang dan arsip | Status Standing TV, Galeri HP, dan Pencarian nama terlihat terpisah. Entri berizin TV langsung bisa dibuka dari menu TV. Dialog menjelaskan dampak cabut galeri, cabut pencarian, atau tarik dari semua kanal dan playlist. Layar yang sedang menampilkan materi yang ditarik diperbarui paling lama 35 detik. Arsip dipulihkan sebagai draf versi baru. |
| Playlist | Publisher mengurutkan entri berizin TV untuk slideshow mode idle, mengaktifkan atau menonaktifkan item, dan melihat pratinjau urutan aktif. Konten yang ditarik hilang dari daftar tayang. |

## 6. Rujukan layar dalam PDF desain

Daftar isi (hlm. 2), peta konten (hlm. 3), dan kartu menu dapat diklik. Bookmark PDF memuat satu entri per halaman, dan tombol Daftar isi di setiap halaman membawa kembali ke hlm. 2. Bagian Standing TV memuat contoh daftar dan detail untuk semua 31 koleksi dengan pola **menu → koleksi → detail**. Galeri HP memakai koleksi yang sama dan ditampilkan sebagai template per jenis layar. Judul, tanggal, narasi, ilustrasi, dan QR di layar adalah materi contoh.

| Bagian | Hlm. PDF desain |
| --- | --- |
| 00 Acuan konsep: peta konten, fitur, fase, keputusan | 3–4 |
| 01 Sistem visual | 5 |
| 02 Standing TV: dua mode, Home, mode idle | 6–8 |
| Our History | 9–11 |
| Alumni Gallery | 12–14 |
| Memories Through the Years | 15–18 |
| Alumni Stories | 19–21 |
| Hall of Fame | 22–24 |
| People Who Shaped BTB | 25–27 |
| Keadaan khusus TV | 28 |
| 03 Galeri HP: Home, menu dan detail, template foto dan timeline, template teks, angkatan, kondisi, desktop | 29–35 |
| 04 Fitur P1: TV, Search by name HP, Video Memories HP | 36–38 |
| 05 CMS staf: login, daftar, draf, review, playlist, izin kanal, arsip | 39–46 |
| 06 Verifikasi di lokasi | 47 |

Verifikasi di lokasi meliputi resolusi dan skala layar, kalibrasi dan jangkauan sentuh, mode kiosk terkunci, reset idle, keterbacaan dari posisi berdiri, pemindaian QR Android/iOS pada jaringan pengunjung, layar merek setelah gangguan, dan pencabutan izin ketika entri sedang dibuka.

Dokumen terkait: [TRD](TRD.md) · [AGENTS](AGENTS.md) · [PDF desain](BTB_Legacy_Desain_Standing_TV_Galeri_CMS.pdf). PRD, alur aplikasi, skema backend, dan rencana implementasi belum ada di folder ini.
