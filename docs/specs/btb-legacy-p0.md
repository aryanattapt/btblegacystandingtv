# Spesifikasi Sistem & Bisnis — BTB Legacy (Standing TV, Galeri HP & CMS)

| Atribut | Nilai |
| --- | --- |
| Fitur / Produk | BTB Legacy · Bina Tunas Bangsa School |
| Versi | 1.2 (G1 Approved 7 Des 2026; CR Pembatasan Tampilan QR 15 Des 2026) |
| Tanggal | 15 Desember 2026 (G1 awal: 7 Desember 2026) |
| Penyusun | Tomoe Koga (System & Business Analyst) |
| Status | **Approved (Gate G1 · 7 Desember 2026)** |
| Punya UI? | **Ya** (Standing TV 1080×1920, Galeri HP 360px+, CMS Staf 1440×900) |
| Acuan Sumber | `Requirement/PRD.md`, `TRD.md`, `UI_UX_DESIGN.md`, `APPLICATION_FLOW.md`, `BACKEND_SCHEMA.md`, `IMPLEMENTATION_PLAN.md`, `Proposal_Legacy_Standing_TV.docx`, Keputusan User (7 Des 2026), Change Request User (15 Des 2026) |

---

## 1. Ringkasan & Keputusan Final yang Dikunci

BTB Legacy adalah museum digital sekolah untuk menampilkan arsip sejarah, dokumentasi angkatan, prestasi, dan profil warga sekolah melalui **Standing TV Touchscreen** (**Soflogic ColorVision One Sided**, portrait 9:16, 1080×1920), **Galeri Online HP** (diakses lewat QR code), dan **CMS Staf**.

Keputusan final yang menyelaraskan seluruh kontradiksi dokumen sebelumnya:
1. **Perangkat Standing TV (D-01):** **Touchscreen** (mode interaktif 6 menu + mode idle slideshow otomatis + QR kontekstual khusus pada halaman detail konten/album).
2. **Katalog P0:** Tetap **6 menu utama** (29 koleksi editorial + 2 tampilan angkatan). **4 menu tambahan + submenu dinamis** dari Proposal ditunda ke fase setelah P0.
3. **Visual Standing TV:** Layar pembuka/status gelap (`TV-01` Idle, `TV-02`/`TV-02b` Home, `TV-13` Layar Merek) berlatar **navy gelap**, sedangkan layar isi memakai **kanvas editorial krem hangat (`#FBF7EE`) dengan header ombak navy (`#0B2D52`) dan aksen emas (`#F2B04A`)** (selaras Penpot `V1` & `docs/design/DESIGN.md` v1.2); kontrol sentuh ≥96 px di 2/3 bawah layar.
4. **Bahasa (Dwibahasa Penuh EN & ID):** Pengunjung dapat memilih bahasa (**EN** / **ID**) di Standing TV dan Galeri HP; label antarmuka **dan** konten entri (judul, ringkasan, narasi, caption, teks alternatif) mendukung dua bahasa di CMS.
5. **Then & Now:** Dipindahkan ke **P1 (tahap lanjutan)** bersama *Video Memories* dan *Search Alumni by Name*.
6. **Batas waktu tarik tayang (*revoke*) di layar aktif:** **≤60 detik** (menyelaraskan `TRD` & `UI_UX_DESIGN` yang sebelumnya 35 detik).
7. **Pembatasan Tampilan QR Standing TV (CR 15 Des 2026):** QR di Standing TV **hanya tampil pada halaman detail konten/album (`/kiosk/entry/[id]`)** bila Galeri HP aktif; QR **tidak tampil** di Layar Idle (`TV-01`), Home (`TV-02`/`TV-02b`), Submenu Kategori (`TV-03`), maupun halaman daftar koleksi dan angkatan. Tombol *"On your phone"* / *"Buka di HP"* di bilah navigasi bawah **disembunyikan (*hidden*)** saat pengunjung berada di luar halaman detail konten/album.

---

## 2. Aktor & Hak Akses

| Aktor | Permukaan | Hak Akses Utama | Batasan |
| --- | --- | --- | --- |
| Pengunjung Standing TV | `/kiosk/*` | Menjelajah 6 menu, koleksi, angkatan, ganti bahasa EN/ID, pindai QR ke HP (khusus pada halaman detail konten/album) | Tanpa login, tanpa penyimpanan data sesi di perangkat, mode kiosk terkunci |
| Pengunjung Galeri HP | `/gallery/*` | Membuka halaman dari QR, jelajah 6 menu, filter angkatan, ganti bahasa EN/ID | Hanya melihat konten berizin `gallery` saat flag galeri aktif |
| Editor Konten | `/admin/*` | Login OIDC, buat/edit draf dwibahasa, tambah angkatan, unggah/urutkan media, ajukan review | Tidak bisa publish, return, archive, ubah izin kanal, atau ubah playlist |
| Publisher | `/admin/*` | Semua hak Editor + review, kembalikan draf, publish dengan bukti izin per kanal, tambah/cabut izin, arsip/pulihkan draf, kelola playlist | Wajib menyertakan referensi bukti izin per kanal yang diaktifkan |

---

## 3. Struktur Katalog & Aturan Bisnis

### 3.1 Katalog P0 (6 Menu Utama)
1. **Our History** (`our-history`): The Beginning, School Timeline, Our Campuses, Milestones *(Then & Now → P1)*.
2. **Alumni Gallery** (`alumni-gallery`): Class Photos, Graduation Memories, Alumni Reunions + tampilan angkatan **Alumni by Graduation Year** & pintasan **Find Your Year**.
3. **Memories Through the Years** (`memories`): School Life, Field Trips & Excursions, Sports & Competitions, Arts & Performances, School Events & Celebrations, Graduation Day.
4. **Alumni Stories** (`alumni-stories`): Where Are They Now?, Alumni Achievements, Alumni at Universities, Career & Success Stories, Messages from Alumni.
5. **Hall of Fame** (`hall-of-fame`): Academic Achievements, Sports Achievements, Arts & Creativity, International Competitions, Outstanding Alumni.
6. **People Who Shaped BTB** (`people-of-btb`): Founders & Leadership, Principals Through the Years, Teachers Through the Years, Staff & School Community, Appreciation & Tributes.

### 3.2 Aturan Bisnis Kunci
- **BR-01 (Satu Koleksi Utama & Slug Tetap):** Setiap entri memiliki satu koleksi utama, satu `slug` unik tanpa nama pribadi alumni (`[PII]`), dan satu `content_version` aktif. `slug` dibekukan setelah publikasi pertama.
- **BR-02 (Dwibahasa EN & ID):** Setiap entri di CMS menyimpan teks dalam bahasa Inggris (`en`) dan Indonesia (`id`) untuk judul, ringkasan, ringkasan pendek TV (maks. 120 karakter), narasi, caption, dan teks alternatif media. Default bahasa pengunjung adalah `EN`; pergantian bahasa mengubah label UI dan isi konten sesuai bahasa pilihan. **Kedua bahasa (`en` dan `id`) wajib diisi lengkap sebelum Editor dapat mengajukan review (`in_review`).**
- **BR-03 (Izin Tayang Per Kanal):** Terdapat 3 cakupan izin independen per `content_version`: `kiosk` (wajib saat publish), `gallery` (opsional, untuk Galeri HP), dan `name_search` (P1, opsional, khusus entri bernama alumni).
- **BR-04 (Efek Pencabutan / Revoke):**
  - Cabut `name_search` → hanya menghapus penemuan lewat pencarian nama.
  - Cabut `gallery` → menghentikan akses Galeri HP dan otomatis mencabut `name_search` pada galeri.
  - Cabut `kiosk` atau Arsip → menonaktifkan seluruh kanal dan mengeluarkan entri dari playlist.
  - Permintaan baru langsung ditolak; layar pengunjung yang sedang membuka konten wajib membersihkan tampilan dalam **≤60 detik**.
- **BR-05 (Siklus Hidup & Versi Entri):** `draft → in_review → published → archived → draft`. Entri `in_review` bersifat baca-saja bagi Editor. Memulihkan `archived` ke `draft` menaikkan `content_version` sehingga wajib melalui review dan bukti persetujuan baru.
- **BR-06 (Reset Idle Standing TV):** Tanpa sentuhan selama **60 detik**, dialog *"Still exploring?"* tampil dengan hitung mundur **10 detik**. Tanpa respons, TV kembali ke mode idle dan menghapus seluruh state sesi (bahasa kembali ke default, filter, posisi scroll, riwayat).
- **BR-07 (QR Kontekstual — CR 15 Des 2026):** QR di Standing TV **hanya tampil pada halaman detail konten/album (`/kiosk/entry/[id]`)** saat Galeri HP aktif dan memiliki konten berizin `gallery`. QR **tidak tampil** di Layar Idle (`TV-01`), Home (`TV-02`/`TV-02b`), Submenu Kategori (`TV-03`), maupun halaman daftar koleksi dan angkatan; tombol *"On your phone"* / *"Buka di HP"* di bilah navigasi bawah **disembunyikan (*hidden*)** saat berada di luar halaman detail konten/album. Pada halaman detail konten/album, QR mengarah ke halaman detail Galeri HP yang setara; jika detail entri tidak berizin `gallery`, QR otomatis turun ke halaman koleksi induknya di Galeri HP. Jika Galeri HP nonaktif atau belum memiliki konten berizin, QR dan tombol *"On your phone"* disembunyikan sepenuhnya.
- **BR-08 (Format Angkatan):** Label resmi seperti `2005/2006` dipetakan ke tahun kelulusan `2006` (`year=2006`).

---

## 4. User Stories (INVEST) & Acceptance Criteria

Prioritas menggunakan **MoSCoW** (`Must` = wajib rilis P0; `Should` = P1 tahap lanjutan; `Won't` = di luar rilis ini).

### US-01 · Mode Idle & Slideshow Otomatis Standing TV `[Must · P0]`
Sebagai **Pengunjung Standing TV**, saya ingin melihat slideshow otomatis arsip sekolah saat layar tidak disentuh agar tertarik mengeksplorasi layar.

- **AC-01.1 (Boot & Slideshow Normal):** *Given* perangkat Standing TV menyala pada jaringan privat sekolah dan terdapat ≥1 item playlist aktif berizin `kiosk`, *When* aplikasi terbuka di `/kiosk/idle`, *Then* layar menampilkan pembuka identitas BTB Legacy diikuti slide entri sesuai urutan CMS dengan durasi default 8 detik per slide dan panel *"Touch the screen to explore"*, **tanpa panel QR** (sesuai CR 15 Des 2026).
- **AC-01.2 (Masuk Mode Interaktif):** *Given* TV berada di mode idle, *When* pengunjung menyentuh area mana pun pada layar, *Then* TV berpindah ke halaman Home interaktif (`/kiosk`) dalam ≤1 detik.
- **AC-01.3 (Fallback Playlist Kosong / Koneksi Gagal):** *Given* playlist kosong, seluruh item dicabut, atau pengecekan izin ke server gagal/timeout, *When* mode idle memuat atau mengecek ulang data, *Then* seluruh konten arsip disembunyikan dan layar menampilkan layar merek lokal BTB School, lalu mencoba ulang otomatis setiap ≤60 detik hingga pulih.
- **AC-01.4 (Independensi dari Status Galeri HP):** *Given* flag Galeri HP aktif maupun nonaktif (atau belum ada entri berizin `gallery`), *When* slideshow berjalan di `/kiosk/idle`, *Then* slide berizin `kiosk` tetap diputar normal dan tidak ada panel QR yang ditampilkan di layar Idle.

### US-02 · Jelajah Interaktif 6 Menu, Koleksi, Cerita, Timeline & Album di Standing TV `[Must · P0]`
Sebagai **Pengunjung Standing TV**, saya ingin menavigasi 6 menu, koleksi, cerita, timeline, dan album foto dengan sentuhan agar dapat mengenal sejarah dan komunitas BTB.

- **AC-02.1 (Struktur 6 Menu & Zona Sentuh):** *Given* pengunjung berada di Home TV (`/kiosk`), *When* layar dirender pada 1080×1920 sesuai identitas visual BTB (Home berlatar navy gelap, layar isi editorial krem hangat dengan header ombak navy), *Then* 6 kartu kategori tampil sesuai urutan katalog, seluruh tombol interaktif berada di 2/3 bawah layar dengan ukuran minimal 96×96 px, dan bilah navigasi bawah menampilkan Back (nonaktif di Home), Home, Find Your Year, serta Language — **tanpa panel QR di Home dan dengan tombol *On your phone* / *Buka di HP* disembunyikan (*hidden*)** di luar halaman detail konten/album (CR 15 Des 2026).
- **AC-02.2 (Timeline & Album Foto):** *Given* pengunjung membuka koleksi School Timeline atau entri bertipe album dengan ≥2 foto, *When* melihat daftar timeline, *Then* entri terurut dari tahun/tanggal terlama ke terbaru dengan entri tanpa tahun di akhir; *When* melihat album, *Then* tombol Previous/Next dan gestur swipe berpindah foto dalam album yang sama sambil menampilkan nomor foto dan caption.
- **AC-02.3 (Reset Idle Otomatis):** *Given* pengunjung berada di halaman interaktif mana pun (termasuk setelah mengganti bahasa atau filter), *When* tidak ada sentuhan selama 60 detik, *Then* dialog *"Still exploring?"* muncul dengan hitung mundur 10 detik; *When* tidak disentuh hingga 0 detik, *Then* layar kembali ke mode idle dan seluruh filter, pilihan bahasa, serta riwayat navigasi dihapus tanpa sisa di perangkat.
- **AC-02.4 (Koleksi Kosong):** *Given* suatu kategori atau koleksi belum memiliki entri berizin `kiosk`, *When* pengunjung membukanya, *Then* tampil pesan keadaan kosong beserta tombol kembali yang aktif.
- **AC-02.5 (Media Gagal Muat / Entri Dicabut Saat Dibuka):** *Given* pengunjung sedang membuka detail entri di TV, *When* gambar gagal dimuat, *Then* judul dan caption tetap tampil dengan panel *"Media unavailable"* dan tombol coba lagi; *When* izin `kiosk` entri dicabut saat sedang terbuka, *Then* dalam ≤60 detik layar menutup konten dan menampilkan status tidak tersedia serta kembali ke Home.

### US-03 · Filter & Pencarian Angkatan (`Find Your Year` & `Alumni by Graduation Year`) `[Must · P0]`
Sebagai **Alumni / Pengunjung**, saya ingin mencari dokumentasi berdasarkan tahun kelulusan di TV maupun Galeri HP agar cepat menemukan foto dan kenangan angkatan saya.

- **AC-03.1 (Pilihan Angkatan Dinamis):** *Given* terdapat entri berizin kanal pada beberapa angkatan (mis. `2005/2006` dan `2006/2007`), *When* pengunjung membuka *Find Your Year* atau *Alumni by Graduation Year*, *Then* hanya angkatan yang memiliki entri aktif pada kanal tersebut yang ditawarkan.
- **AC-03.2 (Halaman Angkatan & Filter Kombinasi):** *Given* pengunjung memilih `2005/2006`, *When* halaman angkatan terbuka, *Then* sistem memfilter dengan `year=2006` dan mengelompokkan entri berdasarkan Class Photos, Graduation Memories, dan Alumni Reunions; di Galeri HP filter koleksi dapat digabung, *All years* melepas filter tahun, dan *Clear filters* menghapus semua filter.
- **AC-03.3 (Pemulihan State saat Back):** *Given* pengunjung di Galeri HP memfilter angkatan tertentu lalu membuka detail album, *When* menekan Back, *Then* pilihan angkatan, koleksi, dan posisi daftar dipulihkan.
- **AC-03.4 (Angkatan Tanpa Hasil):** *Given* kombinasi filter angkatan dan koleksi menghasilkan nol entri, *When* hasil dimuat, *Then* tampil pesan *"No items for this year"* beserta aksi *Clear filters*.

### US-04 · Pemilihan Bahasa Dwibahasa (EN / ID) untuk UI & Konten `[Must · P0]`
Sebagai **Pengunjung Standing TV atau Galeri HP**, saya ingin mengganti bahasa tampilan antara Inggris dan Indonesia agar dapat membaca menu dan cerita dalam bahasa yang paling nyaman.

- **AC-04.1 (Ganti Bahasa UI & Konten):** *Given* pengunjung berada di halaman mana pun di Standing TV atau Galeri HP (default `EN`), *When* pengunjung memilih bahasa `ID` (atau sebaliknya `EN`), *Then* seluruh label navigasi, judul kategori/koleksi, pesan sistem, serta konten entri (judul, ringkasan, narasi, caption) langsung berubah ke bahasa terpilih tanpa kehilangan halaman/filter yang sedang dibuka.
- **AC-04.2 (Reset Bahasa di Standing TV):** *Given* pengunjung mengubah bahasa TV ke `ID`, *When* sesi berakhir karena reset idle 60+10 detik, *Then* bahasa TV kembali ke default (`EN`) untuk pengunjung berikutnya.
- **AC-04.3 (Persistensi Bahasa saat Navigasi di Galeri HP):** *Given* pengunjung di Galeri HP memilih bahasa `ID`, *When* berpindah dari Home → kategori → detail → Back, *Then* pilihan bahasa `ID` tetap terjaga selama sesi kunjungan.
- **AC-04.4 (Fallback Jika Terjemahan Tidak Tersedia — Jalur Gagal):** *Given* secara tidak terduga terjemahan untuk bahasa terpilih kosong pada suatu entri lama, *When* entri dibuka, *Then* sistem menampilkan versi bahasa yang tersedia beserta penanda bahasa kecil agar halaman tidak rusak atau kosong.

### US-05 · QR Kontekstual & Akses Galeri Online di HP `[Must · P0]`
Sebagai **Pengunjung Standing TV**, saya ingin memindai QR code saat membuka halaman detail konten/album di layar TV dengan kamera HP agar dapat melanjutkan membaca konten tersebut di HP saya.

- **AC-05.1 (QR Hanya di Halaman Detail Konten/Album — CR 15 Des 2026):** *Given* Galeri HP aktif dan pengunjung membuka halaman detail konten/album (`/kiosk/entry/[id]`) yang berizin `gallery` di Standing TV, *When* layar dirender atau tombol *On your phone* / *Buka di HP* di bilah navigasi bawah ditekan lalu QR dipindai di kamera HP (Android/iOS), *Then* QR tampil dan membuka URL HTTPS resmi Galeri HP untuk halaman detail tersebut tanpa parameter pelacakan sesi; *Given* pengunjung berada di Layar Idle (`TV-01`), Home (`TV-02`/`TV-02b`), Submenu Kategori (`TV-03`), halaman daftar koleksi, atau halaman angkatan, *When* layar dirender (baik saat Galeri HP aktif maupun nonaktif), *Then* tidak ada panel QR yang tampil dan tombol *On your phone* / *Buka di HP* di bilah navigasi bawah disembunyikan (*hidden*).
- **AC-05.2 (Fallback QR Saat Detail Tidak Berizin Galeri & Saat Galeri Nonaktif):** *Given* Galeri HP aktif dan suatu entri di halaman detail (`/kiosk/entry/[id]`) memiliki izin `kiosk` tetapi tidak memiliki izin `gallery`, *When* layar detail dibuka atau tombol *On your phone* ditekan, *Then* QR tetap tersedia namun otomatis turun mengarah ke halaman koleksi induknya di Galeri HP (bukan ke tautan detail yang akan error); *Given* Galeri HP nonaktif atau belum memiliki konten berizin `gallery`, *When* halaman detail dibuka di TV, *Then* panel QR dan tombol *On your phone* disembunyikan sepenuhnya.
- **AC-05.3 (Responsivitas Galeri HP):** *Given* pengunjung membuka Galeri HP di layar 360–599 px, *When* menjelajah Home dan daftar entri, *Then* layout tampil 1 kolom tanpa scroll horizontal, seluruh target sentuh ≥44×44 CSS px.
- **AC-05.4 (Tautan Detail Dicabut / Galeri Nonaktif):** *Given* pengunjung membuka tautan detail HP yang izin `gallery`-nya sudah dicabut, *When* halaman dimuat atau tab dipulihkan, *Then* sistem menampilkan *"This item is no longer available"* beserta tombol *Back to gallery*; jika seluruh Galeri HP dinonaktifkan, tampil halaman status galeri tidak tersedia.
- **AC-05.5 (Gangguan Jaringan di HP):** *Given* koneksi internet HP terputus saat memuat daftar/detail, *When* permintaan gagal, *Then* tampil pesan *"The gallery is temporarily unavailable"* beserta tombol *"Try again"*.

### US-06 · Autentikasi Staf (OIDC) & Otorisasi Peran di CMS `[Must · P0]`
Sebagai **Staf Sekolah (Editor / Publisher)**, saya ingin masuk ke CMS memakai akun resmi sekolah agar hanya staf berwenang yang dapat mengelola arsip.

- **AC-06.1 (Login OIDC Sukses):** *Given* staf terdaftar dan berstatus aktif di `staff_users`, *When* login via OIDC pada host CMS privat, *Then* sesi aktif terbentuk dengan hak akses sesuai peran (`editor` atau `publisher`).
- **AC-06.2 (Akun Nonaktif / Tidak Terdaftar):** *Given* akun OIDC valid tetapi tidak terdaftar atau berstatus nonaktif, *When* mencoba login atau mengakses endpoint admin, *Then* akses ditolak (`403`) dengan pesan akses ditolak dan rujukan ke IT sekolah.
- **AC-06.3 (Sesi Berakhir & Pembatasan Peran):** *Given* sesi staf berakhir, *When* melakukan aksi simpan/buka halaman, *Then* server menolak (`401`) dan mengarahkan login ulang; *Given* staf berperan `editor`, *When* mencoba memanggil aksi `publish`/`archive`/`slideshow`, *Then* server menolak (`403`) dan tidak mengubah data.

### US-07 · Manajemen Draf Dwibahasa, Unggah Media & Ajukan Review (Editor) `[Must · P0]`
Sebagai **Editor Konten**, saya ingin membuat draf konten dalam dua bahasa (EN & ID), mengunggah foto, dan mengajukan review agar Publisher dapat memverifikasi materi sebelum tayang.

- **AC-07.1 (Simpan Draf Dwibahasa & Tambah Angkatan):** *Given* Editor membuka ruang kerja draf, *When* memilih kategori/koleksi editorial, mengisi judul, ringkasan, ringkasan pendek TV (≤120 karakter), dan narasi dalam **EN dan ID**, serta (opsional) menambahkan angkatan baru lewat *Tambah angkatan*, *Then* draf tersimpan dengan status `draft` setelah konfirmasi server.
- **AC-07.2 (Unggah & Kelola Foto):** *Given* draf sudah dibuat, *When* Editor mengunggah gambar JPEG/PNG/WebP (≤12 MB, ≤24 MP), mengisi teks alternatif & caption (EN & ID), mengurutkan, atau melepas foto, *Then* progres tampil per aset dan pratinjau disajikan lewat jalur privat staf.
- **AC-07.3 (Validasi Sebelum Submit Review):** *Given* Editor menekan *Ajukan review*, *When* field wajib (termasuk kedua bahasa EN & ID sesuai A-01, angkatan untuk `class-photos`/`graduation-memories`, dan ≥1 foto berteks alternatif untuk album) lengkap, *Then* status berubah menjadi `in_review` dan tampilan menjadi baca-saja untuk Editor; *When* ada syarat kurang, *Then* sistem menolak (`422`) dan menyorot kolom yang belum lengkap.
- **AC-07.4 (Unggah Gagal / Format Salah):** *Given* Editor mengunggah berkas rusak, format tidak didukung, melebihi 12 MB, atau jaringan terputus, *When* unggah gagal, *Then* kesalahan tampil pada baris berkas tersebut, formulir draf dan foto lain yang sudah tersimpan tetap utuh, dan opsi coba lagi tersedia.
- **AC-07.5 (Konflik Simpan Bersamaan):** *Given* dua staf membuka draf yang sama dan satu staf lebih dulu menyimpan perubahan, *When* staf kedua mencoba menyimpan dengan versi lama, *Then* server menolak (`409 CONFLICT`) dan UI menawarkan *"Muat versi terbaru"* tanpa langsung menghapus input lokal yang belum terkirim.

### US-08 · Review, Persetujuan Izin per Kanal, Publikasi & Tarik Tayang (Publisher) `[Must · P0]`
Sebagai **Publisher**, saya ingin meninjau draf, mencatat bukti persetujuan per kanal, menayangkan, atau menarik konten agar seluruh materi publik memiliki izin resmi sekolah.

- **AC-08.1 (Publish dengan Bukti Izin Per Kanal):** *Given* entri berstatus `in_review`, *When* Publisher memasukkan referensi bukti izin untuk `kiosk` (wajib) dan opsional `gallery`, lalu menekan *Terbitkan*, *Then* status menjadi `published`, izin aktif tercatat untuk `content_version` tersebut, dan aksi terekam di `audit_events`.
- **AC-08.2 (Publish Ditolak Tanpa Bukti):** *Given* entri berstatus `in_review`, *When* Publisher mencoba *Terbitkan* tanpa bukti izin `kiosk`, *Then* server menolak (`422 PUBLISH_BLOCKED`) dan status tetap `in_review`.
- **AC-08.3 (Kembalikan ke Draf):** *Given* entri berstatus `in_review`, *When* Publisher memilih *Kembalikan ke draf* dengan catatan revisi, *Then* status kembali ke `draft` dan Editor dapat mengedit kembali.
- **AC-08.4 (Tambah / Cabut Izin Galeri pada Konten Tayang):** *Given* entri berstatus `published` dengan izin `kiosk`, *When* Publisher menambah izin `gallery` dengan bukti valid, *Then* entri mulai tampil di Galeri HP; *When* Publisher mencabut izin `gallery` dengan alasan dan konfirmasi dialog dampak, *Then* entri hilang dari Galeri HP dalam ≤60 detik namun tetap tayang di Standing TV.
- **AC-08.5 (Tarik Semua Kanal / Arsip):** *Given* entri berstatus `published`, *When* Publisher mencabut izin `kiosk` atau memilih *Arsipkan* dan mengonfirmasi dialog dampak (TV, Galeri HP, playlist), *Then* seluruh izin aktif ditutup, status menjadi `archived`, entri keluar dari playlist, dan layar aktif membersihkan konten dalam ≤60 detik.
- **AC-08.6 (Pulihkan Arsip ke Draf Versi Baru):** *Given* entri berstatus `archived`, *When* Publisher memilih *Pulihkan sebagai draf*, *Then* status menjadi `draft` dengan `content_version` naik +1, dan entri tidak otomatis tayang sebelum melewati review dan bukti izin baru.

### US-09 · Pengelolaan Playlist Slideshow Mode Idle Standing TV (Publisher) `[Must · P0]`
Sebagai **Publisher**, saya ingin mengatur urutan dan status aktif item slideshow mode idle agar tampilan awal Standing TV selalu terkurasi.

- **AC-09.1 (Susun & Simpan Playlist):** *Given* terdapat beberapa entri `published` berizin `kiosk` yang memiliki gambar, *When* Publisher memilih entri, mengurutkan posisi, mengatur aktif/nonaktif, dan menyimpan, *Then* urutan tersimpan secara atomik, preview mengikuti urutan aktif, dan aksi tercatat di audit.
- **AC-09.2 (Konten Dicabut Otomatis Keluar):** *Given* suatu entri aktif di playlist, *When* izin `kiosk`-nya dicabut atau diarsipkan, *Then* manifest slideshow otomatis melewatkan entri tersebut tanpa membuat slideshow error.
- **AC-09.3 (Konflik Edit Playlist Bersamaan):** *Given* dua Publisher membuka halaman playlist bersamaan, *When* Publisher kedua menyimpan dengan versi tertinggal, *Then* server menolak (`409 CONFLICT`) dan tidak menghasilkan posisi duplikat.

### US-10 · Konten *Then & Now* `[Should · P1]`
Sebagai **Pengunjung**, saya ingin melihat perbandingan foto *Before* dan *After* berlabel tahun agar memahami perkembangan sekolah dari masa ke masa.
- **AC-10.1:** Koleksi `then-and-now` menerima tipe entri `comparison` dengan tepat 2 foto berlabel tahun (EN/ID).
- **AC-10.2:** Di TV & HP tampil bertumpuk (*Before* lalu *After*); di desktop tampil berdampingan bila ruang cukup.
- **AC-10.3:** Submit ditolak (`422`) bila jumlah foto ≠ 2 atau label tahun kosong.

### US-11 · *Video Memories* `[Should · P1]`
Sebagai **Pengunjung**, saya ingin memutar video kenangan dengan teks terbuka (*caption*) dan transkrip agar pengalaman arsip lebih hidup dan aksesibel.
- **AC-11.1:** Aktif hanya bila flag `VIDEO_MEMORIES_ENABLED=true`; unggah MP4 H.264/AAC ≤100 MB + file WebVTT + transkrip (EN/ID).
- **AC-11.2:** Di mode idle TV, klip ≤60 detik diputar tanpa suara dengan caption terbuka; di Galeri HP tersedia Play/Pause, seek, dan transkrip.
- **AC-11.3:** Navigasi keluar atau pencabutan izin menghentikan pemutaran dan menolak akses media baru.

### US-12 · Pencarian Alumni Berdasarkan Nama (`Search by Name`) `[Should · P1]`
Sebagai **Pengunjung**, saya ingin mencari nama alumni (minimal 3 karakter) di Alumni Gallery agar dapat menemukan dokumentasi orang tertentu dengan cepat.
- **AC-12.1:** Aktif hanya bila flag `ALUMNI_NAME_SEARCH_ENABLED=true`; input <3 karakter menampilkan petunjuk lokal tanpa mengirim permintaan ke server.
- **AC-12.2:** Hasil hanya menampilkan entri yang memiliki izin kanal aktif **dan** izin `name_search` aktif pada `content_version` yang sama, dengan filter angkatan opsional.
- **AC-12.3:** Di Standing TV memakai keyboard layar di zona sentuh; reset idle atau reload di HP membersihkan kata kunci dan hasil.
- **AC-12.4:** Kata kunci pencarian dan nama alumni (`[PII]`) tidak dicatat di log aplikasi maupun audit.

### Di Luar Cakupan P0 (`Won't` untuk Rilis Pilot)
- **4 menu tambahan + submenu dinamis** (dari Proposal komersial — ditunda ke fase berikutnya sesuai keputusan 7 Des 2026).
- Akun/login alumni, unggahan publik, komentar/like, direktori kontak alumni, integrasi sistem akademik, dan penyimpanan katalog offline di perangkat pengunjung.

---

## 5. Data, Privasi `[PII]`, & Kepatuhan (UU PDP)

| Kategori Data | Contoh | Klasifikasi | Aturan Penanganan |
| --- | --- | --- | --- |
| Identitas Alumni / Siswa / Guru | Nama lengkap, foto wajah, tahun kelulusan, kisah karier/kuliah | `[PII]` | Wajib bukti persetujuan per kanal (`kiosk`, `gallery`, `name_search`) sebelum tayang; `slug` URL tidak boleh memuat nama orang |
| Referensi Bukti Persetujuan | Nomor/tautan dokumen izin internal sekolah | Terbatas | Disimpan sebagai referensi privat di `entry_permissions`; tidak tampil di publik dan tidak ditulis ke log aplikasi |
| Akun Staf CMS | `oidc_issuer`, `oidc_subject`, `display_name`, peran | `[PII]` | Diprovisikan IT sekolah; staf keluar dinonaktifkan (bukan hard-delete) demi integritas jejak audit |
| Kueri Pencarian Nama (P1) | Input nama pengunjung | `[PII]` | Tidak disimpan ke database, tidak dicatat di log/audit, dan dibersihkan saat reset idle/reload |

**Kepatuhan UU PDP (UU No. 27 Tahun 2022):**
- **Dasar pemrosesan & persetujuan granular:** Setiap kanal publikasi memerlukan bukti persetujuan terpisah yang dapat diaudit.
- **Hak penarikan persetujuan:** Pencabutan izin di CMS langsung menolak permintaan baru dan membersihkan tampilan layar aktif dalam **≤60 detik**; media disajikan melalui handler berizin dengan `Cache-Control: no-store`.
- **Minimisasi & tanpa pelacakan pengunjung:** Standing TV tidak menggunakan cookie pengunjung, *browser storage*, atau *service worker*.

---

## 6. Kebutuhan Non-Fungsional

| Aspek | Target Terukur |
| --- | --- |
| Performa Muat Awal | Slide pertama mode idle TV dan Home Galeri HP siap dalam **≤3 detik** pada jaringan pilot normal (di luar transfer media besar) |
| Responsivitas Sentuh TV | Umpan balik visual sentuhan **≤100 ms**; perpindahan layar **≤1 detik** |
| Latensi API | p95 daftar katalog/kategori **≤750 ms** pada dataset pilot |
| Propagasi Pencabutan (Revoke) | Konten yang dicabut hilang dari layar aktif dalam **≤60 detik** |
| Batas Media | Gambar JPEG/PNG/WebP **≤12 MB** (≤24 MP); Video MP4 P1 **≤100 MB**, klip idle TV **≤60 detik** |
| Aksesibilitas & Ergonomi | Kontras teks umum **≥4,5:1**, teks besar/kontrol **≥3:1**; target sentuh TV **≥96×96 px** di 2/3 bawah layar (y ≥ 640 pada 1080×1920), HP **≥44×44 CSS px**; patuhi `prefers-reduced-motion` |
| Keamanan | HTTPS wajib, sesi CMS `HttpOnly` + `Secure`, proteksi CSRF & origin check, pemisahan host (`KIOSK_ORIGIN`, `ADMIN_ORIGIN`, `PUBLIC_GALLERY_ORIGIN`), bucket storage privat, *rate limiting* login & pencarian |
| Ketersediaan & Pemulihan | Mode fallback layar merek lokal saat server/jaringan gagal; rekonsiliasi status izin wajib dijalankan setelah *restore* backup sebelum membuka kanal |

---

## 7. Asumsi Kerja & Pertanyaan Terbuka

### Asumsi Kerja (Bisa Diubah saat Review G1)
- *(A-01 sudah dikonfirmasi user pada 7 Des 2026 dan dipromosikan ke aturan bisnis resmi **BR-02**: EN & ID wajib diisi keduanya sebelum submit review).*
- **A-02 (Default Bahasa):** Bahasa bawaan saat TV selesai reset idle atau pengunjung pertama kali membuka Galeri HP adalah **EN** (Inggris).
- **A-03 (Cakupan Search by Name P1):** Mengikuti `TRD.md` v0.5 (`name_search` berlaku di TV & HP untuk entri *Class Photos* dan *Alumni Stories* yang berizin).

### Pertanyaan Terbuka
| ID | Pertanyaan | Status | Dampak |
| --- | --- | --- | --- |
| Q-01 | Kelengkapan bahasa saat submit review di CMS | **Selesai (7 Des 2026):** Wajib diisi keduanya (EN & ID) | Sudah dikunci di BR-02 & AC-07.3 |
| D-02 | Penyedia OIDC akun sekolah serta domain resmi `KIOSK_ORIGIN`, `ADMIN_ORIGIN`, dan `PUBLIC_GALLERY_ORIGIN` | Blocking untuk staging/produksi (non-blocking untuk dev lokal dengan mock OIDC) | Konfigurasi autentikasi & QR resmi |
| D-03 | Penanggung jawab Publisher, format standar referensi bukti izin, kebijakan retensi, dan target pemulihan backup | Blocking sebelum unggah data asli siswa/alumni | Tata kelola UU PDP & SOP operasional |
| D-04 | Paket konten pilot resmi (min. 1 entri/kategori, 3 slide) dan file logo resmi BTB School | Parsial: logo putih EN (`LOGOBTB-EN.png`) sudah diterima & terpasang di Standing TV; **logo latar terang (Galeri HP & CMS)** serta **paket konten pilot resmi** masih terbuka (blocking untuk UAT pilot) | Penggantian foto contoh & placeholder logo latar terang sebelum uji lapangan |

---

## 8. Riwayat Perubahan

| Versi | Tanggal | Perubahan |
| --- | --- | --- |
| 1.0 | 7 Des 2026 | Penyusunan Spec G1 awal yang menyelaraskan seluruh dokumen Requirement/ dan mengunci keputusan user (Touchscreen, 6 menu P0, full navy, dwibahasa penuh EN/ID, Then & Now → P1, revoke ≤60 detik). |
| 1.0 (G1 Approved) | 7 Des 2026 | User menyetujui Gate G1 dan mengonfirmasi Q-01: konten EN & ID wajib diisi keduanya sebelum submit review di CMS. |
| 1.1 | 15 Des 2026 | Sinkronisasi tema visual Standing TV ke gaya editorial krem hangat + header ombak navy (Home/Idle/Layar Merek tetap navy gelap) selaras Penpot V1 & DESIGN.md v1.2, pembaruan status header G1 Approved, dan pembaruan status D-04 (logo putih EN terpasang di TV; logo latar terang & konten pilot masih terbuka). |
| 1.2 | 15 Des 2026 | **Change Request (Disetujui User):** Pembatasan tampilan QR di Standing TV hanya pada halaman detail konten/album (`/kiosk/entry/[id]`); QR dihapus dari Layar Idle (`TV-01`), Home (`TV-02`/`TV-02b`), Submenu (`TV-03`), daftar koleksi, dan angkatan; tombol *"On your phone"* / *"Buka di HP"* di bilah navigasi bawah disembunyikan (*hidden*) di luar halaman detail; fallback `BR-07` & `AC-05.2` tetap berlaku di halaman detail. Pembaruan pada §1, §2, BR-07, US-01 (`AC-01.1`, `AC-01.4`), `AC-02.1`, dan US-05 (`AC-05.1`, `AC-05.2`). |