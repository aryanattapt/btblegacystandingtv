# User Flow — BTB Legacy (P0 + P1 Terkunci)

| Atribut | Nilai |
| --- | --- |
| Fitur | BTB Legacy · Bina Tunas Bangsa School |
| Versi | 1.3 (Selaras Spec v1.2: QR hanya di detail konten/album, Penpot `V1`) |
| Tanggal | 15 Desember 2026 |
| Penyusun | Shoko Makinohara (UI/UX) |
| Sinkronisasi | Mai Sakurajima (SWE, v1.1) & Tomoe Koga (BSA, v1.2 dari `docs/design/progress.md` 11 Des 2026) |
| Acuan | `docs/specs/btb-legacy-p0.md` v1.2 (G1 Approved + Change Request QR), `docs/design/DESIGN.md` v1.3, `docs/design/progress.md` |

> Catatan v1.3: Change Request user 15 Des 2026. QR di Standing TV **hanya** muncul di detail konten/album (`/kiosk/entry/[id]`). Idle `TV-01`, Home `TV-02`/`TV-02b`, submenu, daftar koleksi, dan layar angkatan **tidak** memuat QR, dan tombol *On your phone* / *Buka di HP* di NavBar disembunyikan di layar-layar itu. Angka Standing TV di §0 dan §5 dihitung ulang langsung dari Penpot `V1` pada 15 Des 2026 (102 papan layar + 930 interaksi).

---

## 0. Peta Permukaan

| Permukaan | Halaman Penpot | Layar | Interaksi | Flow |
| --- | --- | --- | --- | --- |
| Standing TV Touchscreen (`/kiosk/*`) | `01 Standing TV (1080x1920)` | 102 papan (`52` EN + `49` versi ID + `1` papan demo) | 930 | `Standing TV Interaktif`, mulai `TV-01` |
| Galeri HP & Tablet (`/gallery/*`) | `02 Galeri HP (360)` | 11 layar + 1 papan demo | 39 | `Galeri HP`, mulai `HP-01` |
| CMS Staf (`/admin/*`) | `03 CMS Staf (1440x900)` | 10 layar + 1 papan demo | 33 | `CMS Staf`, mulai `CMS-01` |

`TV-D1`, `HP-D1`, dan `CMS-D1` adalah papan demo untuk membuka layar state di mode prototype. Ketiganya **bukan** bagian produk dan tidak diimplementasikan di aplikasi.

---

## 1. Alur Pengunjung Standing TV Touchscreen (`/kiosk/*`)

```mermaid
flowchart TD
    Idle["TV-01 Idle · Attract (slideshow)<br/>8 dtk/slide, tanpa QR (v1.2)"]
    Home["TV-02 Home (EN) / TV-02b Home (ID)<br/>6 Menu Utama"]

    Idle -- "Sentuh area mana pun (<=1 dtk)" --> Home

    Home -- "01 Our History" --> CatA["TV-03 Kategori · 01 Our History"]
    Home -- "02 Alumni Gallery" --> CatB["TV-03a Kategori · 02 Alumni Gallery"]
    Home -- "03 Memories Through the Years" --> CatC["TV-03b Kategori · 03 Memories"]
    Home -- "04 Alumni Stories" --> CatD["TV-03c Kategori · 04 Alumni Stories"]
    Home -- "05 Hall of Fame" --> CatE["TV-03d Kategori · 05 Hall of Fame"]
    Home -- "06 People Who Shaped BTB" --> CatF["TV-03e Kategori · 06 People"]
    Home -- "Language EN/ID" --> Home
    Home -- "Find Your Year" --> FindYear["TV-07 Find Your Year"]
    QR["TV-09 Lembar QR Kontekstual<br/>hanya dari layar detail"]

    CatA -- "School Timeline" --> T04["TV-04 Koleksi · School Timeline"]
    CatA -- "The Beginning" --> T05["TV-05 Detail · The Beginning (album)"]
    CatA -- "Our Campuses" --> T18["TV-18 Koleksi · Our Campuses"]
    CatA -- "Milestones" --> T19["TV-19 Koleksi · Milestones"]
    CatA -- "Then & Now (P1)" --> T11["TV-11 Detail · Then & Now (P1)"]

    CatB -- "Class Photos" --> T20["TV-20 Koleksi · Class Photos"]
    CatB -- "Graduation Memories" --> T21["TV-21 Koleksi · Graduation Memories"]
    CatB -- "Alumni Reunions" --> T22["TV-22 Koleksi · Alumni Reunions"]
    CatB -- "Alumni by Graduation Year" --> FindYear
    CatB -- "Find Your Year" --> FindYear

    CatC -- "School Life" --> T06["TV-06 Koleksi · School Life (grid album)"]
    CatC -- "Field Trips & Excursions" --> T23["TV-23"]
    CatC -- "Sports & Competitions" --> T24["TV-24"]
    CatC -- "Arts & Performances" --> T25["TV-25"]
    CatC -- "School Events & Celebrations" --> T26["TV-26"]
    CatC -- "Graduation Day" --> T27["TV-27"]

    CatD -- "Where Are They Now?" --> T28["TV-28"]
    CatD -- "Alumni Achievements" --> T29["TV-29"]
    CatD -- "Alumni at Universities" --> T30["TV-30"]
    CatD -- "Career & Success Stories" --> T31["TV-31"]
    CatD -- "Messages from Alumni" --> T32["TV-32"]

    CatE -- "Academic Achievements" --> T33["TV-33"]
    CatE -- "Sports Achievements" --> T34["TV-34"]
    CatE -- "Arts & Creativity" --> T35["TV-35"]
    CatE -- "International Competitions" --> T36["TV-36"]
    CatE -- "Outstanding Alumni" --> T37["TV-37"]

    CatF -- "Founders & Leadership" --> T38["TV-38"]
    CatF -- "Principals Through the Years" --> T39["TV-39"]
    CatF -- "Teachers Through the Years" --> T40["TV-40"]
    CatF -- "Staff & School Community" --> T41["TV-41"]
    CatF -- "Appreciation & Tributes" --> T42["TV-42"]

    T06 --> Album["TV-05 Detail album<br/>Previous / Next + caption"]
    T18 --> Album
    T19 --> Album
    T20 --> Album
    T21 --> Album
    T22 --> Album
    T23 --> Album
    T24 --> Album
    T25 --> Album
    T26 --> Album
    T27 --> Album

    T28 --> Profil["TV-43 Detail · Profil Alumni"]
    T29 --> Profil
    T30 --> Profil
    T31 --> Profil
    T32 --> Profil
    T33 --> Award["TV-44 Detail · Prestasi"]
    T34 --> Award
    T35 --> Award
    T36 --> Award
    T37 --> Award
    T38 --> Tokoh["TV-45 Detail · Tokoh"]
    T39 --> Tokoh
    T40 --> Tokoh
    T41 --> Tokoh
    T42 --> Tokoh

    FindYear -- "Pilih angkatan (mis. 2005/2006)" --> Year["TV-08 Halaman angkatan · Class of 2005"]
    Year --> Album

    Home -.->|"P1 aktif: Search by Name"| Search["TV-14b Search by name · hasil<br/>TV-14 keyboard layar"]
    Search --> Profil

    T04 --> State{"State otomatis"}
    Album --> State
    Profil --> State
    State -- "Memuat" --> S15["TV-15 Loading<br/>(demo: auto ke TV-05 dlm 3 dtk)"]
    S15 -. "Auto 3 dtk (demo)" .-> Album
    State -- "Belum ada entri" --> S16["TV-16 Koleksi Kosong"]
    State -- "Media gagal muat / Try again" --> S17["TV-17 Media Gagal Muat"]
    State -- "Izin dicabut (<=60 dtk)" --> S12["TV-12 Entri dicabut<br/>(auto ke Home dlm 5 dtk)"]
    S12 -- "Auto 5 dtk" --> Home
    State -- "Tanpa playlist / gangguan" --> S13["TV-13 Layar merek<br/>(demo: auto ke Idle dlm 6 dtk)"]
    S13 --> Idle

    Home -- "Diam 60 dtk" --> T10["TV-10 Still exploring?<br/>hitung mundur 10 dtk"]
    CatA -- "Diam 60 dtk" --> T10
    Album -- "Diam 60 dtk" --> T10
    T10 -- "Keep exploring" --> Home
    T10 -- "Back to slideshow / habis 10 dtk" --> Idle

    Album -- "On your phone (hanya di detail)" --> QR
    Profil -- "On your phone" --> QR
    Award -- "On your phone" --> QR
    Tokoh -- "On your phone" --> QR
    T11 -- "On your phone" --> QR
    QR -- "Close" --> Album

    Demo["TV-D1 Demo · Pintu masuk layar state<br/>(khusus prototype)"] -.-> S15
    Demo -.-> S16
    Demo -.-> S17
    Demo -.-> S12
    Demo -.-> S13
    Demo -.-> T10
    Demo -.-> T11
    Demo -.-> Search
```

Aturan navigasi yang berlaku di semua layar dalam: `Back` kembali ke layar sebelumnya, `Home` ke `TV-02` (atau `TV-02b` di mode ID), `Find Your Year` ke `TV-07` / `TV-07-ID`, `Language` menukar EN ↔ ID secara dua arah pada layar yang sama. `On your phone` ke `TV-09` / `TV-09-ID` **hanya ada di layar detail** (`TV-05`, `TV-43`–`TV-45`, `TV-11`, serta state milik detail `TV-10`, `TV-15`, `TV-17`, juga `-ID`), dan hanya bila Galeri HP aktif; di layar lain tombolnya disembunyikan sehingga NavBar berisi 4 tombol (Back, Home, Find Your Year, Language). Jika entri tidak berizin `gallery`, QR menuju koleksi induknya; jika Galeri HP nonaktif, QR dan tombolnya disembunyikan (BR-07, AC-05.2). Diam 60 detik di seluruh layar isi memicu `TV-10` / `TV-10-ID`. Tombol navigasi berada di dua per tiga bawah layar agar terjangkau dari posisi berdiri.

---

## 2. Alur Pengunjung Galeri Online HP & Tablet/Desktop (`/gallery/*`)

```mermaid
flowchart TD
    Scan["Pindai QR dari Standing TV / buka URL /gallery/*"] --> FlagCheck{"Flag Galeri HP aktif?"}
    FlagCheck -- "Nonaktif" --> Disabled["HP-05.5 State · Gallery disabled<br/>Arahkan ke Standing TV sekolah"]
    Disabled -- "Back" --> HomeHP
    FlagCheck -- "Aktif" --> LoadCheck{"Status muat & jaringan?"}

    LoadCheck -- "Sedang memuat" --> LoadHP["HP-05.1 State · Loading"]
    LoadHP -- "Back" --> HomeHP
    LoadCheck -- "Jaringan terputus" --> NetErr["HP-05.3 State · Network error<br/>Try again"]
    NetErr -- "Try again" --> LoadCheck
    LoadCheck -- "Entri dicabut (izin gallery mati)" --> RemovedHP["HP-05.4 State · Item removed<br/>Back to gallery"]
    RemovedHP --> HomeHP

    LoadCheck -- "Berhasil" --> HomeHP["HP-01 Home galeri (360px 1 kolom)<br/>HP-07 Tablet & Desktop (>=600px 2 kolom)"]
    HomeHP -- "Pilih kategori" --> CatHP["HP-02 Kategori · Our History"]
    HomeHP -- "Find Your Year" --> YearHP["HP-04 Find Your Year<br/>filter tahun + All years / Clear filters"]
    HomeHP -- "P1 aktif: Search by Name" --> SearchHP["HP-06 Search by name (P1)"]

    YearHP -- "Hasil filter nol" --> EmptyHP["HP-05.2 State · Empty filter"]
    EmptyHP -- "Clear filters" --> YearHP

    CatHP -- "Pilih koleksi" --> DetailHP["HP-03 Detail · The First Building (album)<br/>pertahankan bahasa & state filter saat Back"]
    YearHP --> DetailHP
    SearchHP --> DetailHP
    DetailHP -- "Back" --> CatHP
    YearHP -- "Back" --> HomeHP

    Demo["HP-D1 Demo · Pintu masuk layar state<br/>(khusus prototype)"] -.-> LoadHP
    Demo -.-> EmptyHP
    Demo -.-> NetErr
    Demo -.-> RemovedHP
    Demo -.-> Disabled
    Demo -.-> SearchHP
    Demo -.-> HomeHP
```

Perilaku wajib: `Back` tidak boleh menghapus bahasa terpilih maupun filter tahun yang sedang aktif (AC galeri). Lebar 360 px memakai satu kolom, 960 px ke atas dua kolom.

---

## 3. Alur Staf Sekolah di CMS (`/admin/*`)

```mermaid
flowchart TD
    OpenCMS["Buka /admin/* (Jaringan sekolah / VPN)"] --> OIDC["CMS-01 Login (OIDC akun sekolah)"]
    OIDC -- "Akun tidak terdaftar / nonaktif" --> Err403["CMS-08 Error Akses OIDC Ditolak (403)"]
    Err403 -- "Kembali ke halaman masuk" --> OIDC

    OIDC -- "Sesi valid (Editor / Publisher)" --> List["CMS-02 Daftar entri (1440px tabel)<br/>CMS-10 Layout Layar Sempit (1024px mode kartu)"]
    List -- "Sesi habis" --> OIDC

    List -- "Buat draf baru / Edit draf" --> Draft["CMS-03 Draf entri (Editor)<br/>judul, ringkasan, ringkasan TV <=120 kar, narasi, caption & alt<br/>WAJIB EN & ID lengkap (BR-02)"]
    Draft -- "Simpan bersamaan versi lebih baru" --> Conflict409["CMS-09 Dialog Konflik Simpan (409)<br/>input lokal aman + Muat versi terbaru"]
    Conflict409 --> Draft
    Draft -- "Field wajib kurang" --> DraftErr["Validasi 422 · sorot kolom kurang"] --> Draft
    Draft -- "Syarat lengkap + Ajukan review" --> InReview["Status: in_review<br/>baca-saja untuk Editor"]

    List -- "Tinjau entri in_review (Publisher)" --> Review["CMS-04 Review & izin per kanal (Publisher)<br/>bukti izin privat: kiosk (wajib), gallery (opsional)"]
    InReview --> Review
    Review -- "Kembalikan ke draf + catatan" --> Draft
    Review -- "Bukti kiosk kosong" --> BlockPub["Tolak 422 PUBLISH_BLOCKED"] --> Review
    Review -- "Bukti valid + Terbitkan" --> Published["Status: published<br/>izin aktif tercatat di audit_events"]

    List -- "Playlist Standing TV (Publisher)" --> Playlist["CMS-05 Playlist Standing TV (mode idle)<br/>urutan slide & status aktif"]
    List -- "Tarik tayang entri published" --> RevokeDlg["CMS-06 Dialog tarik tayang<br/>cabut gallery / name_search (P1) / semua kanal (<=60 dtk)"]
    RevokeDlg -- "Tarik semua kanal / Arsipkan" --> Archived["Status: archived<br/>keluar playlist & layar aktif bersih <=60 dtk"]

    List -- "Menu Arsip (Publisher)" --> ArchiveView["CMS-07 Arsip & Pulihkan Draf"]
    Archived --> ArchiveView
    ArchiveView -- "Pulihkan sebagai draf (AC-08.6)" --> BumpVer["content_version +1, izin lama tetap nonaktif"] --> Draft

    Demo["CMS-D1 Demo · Pintu masuk layar state<br/>(khusus prototype)"] -.-> ArchiveView
    Demo -.-> Err403
    Demo -.-> Conflict409
    Demo -.-> List
```

Batas waktu tayang: perubahan status apa pun harus terlihat di layar Standing TV yang sedang aktif dalam waktu **kurang dari atau sama dengan 60 detik**.

---

## 4. Inventaris Layar Penpot `V1`

### 4.1 Standing TV — 102 papan (`52` EN + `49` versi ID + `1` papan demo)

| Kelompok | Layar |
| --- | --- |
| Idle & Home | `TV-01` Idle · Attract, `TV-02` Home (EN), `TV-02b` Home (ID) |
| Submenu 6 menu utama | `TV-03` Our History, `TV-03a` Alumni Gallery, `TV-03b` Memories Through the Years, `TV-03c` Alumni Stories, `TV-03d` Hall of Fame, `TV-03e` People Who Shaped BTB |
| Our History | `TV-04` School Timeline, `TV-05` Detail The Beginning (album), `TV-18` Our Campuses, `TV-19` Milestones |
| Alumni Gallery | `TV-20` Class Photos, `TV-21` Graduation Memories, `TV-22` Alumni Reunions |
| Memories Through the Years | `TV-06` School Life (grid album), `TV-23` Field Trips & Excursions, `TV-24` Sports & Competitions, `TV-25` Arts & Performances, `TV-26` School Events & Celebrations, `TV-27` Graduation Day |
| Alumni Stories | `TV-28` Where Are They Now?, `TV-29` Alumni Achievements, `TV-30` Alumni at Universities, `TV-31` Career & Success Stories, `TV-32` Messages from Alumni |
| Hall of Fame | `TV-33` Academic Achievements, `TV-34` Sports Achievements, `TV-35` Arts & Creativity, `TV-36` International Competitions, `TV-37` Outstanding Alumni |
| People Who Shaped BTB | `TV-38` Founders & Leadership, `TV-39` Principals Through the Years, `TV-40` Teachers Through the Years, `TV-41` Staff & School Community, `TV-42` Appreciation & Tributes |
| Template detail | `TV-43` Detail · Profil Alumni (dipakai `TV-28`–`TV-32`), `TV-44` Detail · Prestasi (dipakai `TV-33`–`TV-37`), `TV-45` Detail · Tokoh (dipakai `TV-38`–`TV-42`) |
| Tampilan angkatan | `TV-07` Find Your Year, `TV-08` Halaman angkatan · Class of 2005 |
| QR & P1 | `TV-09` Lembar QR (dibuka hanya dari layar detail), `TV-11` Detail Then & Now (P1), `TV-14` Search by name keyboard layar (P1), `TV-14b` Search by name hasil (P1) |
| State & gangguan | `TV-10` Still exploring?, `TV-12` Entri dicabut, `TV-13` Layar merek, `TV-15` Loading, `TV-16` Koleksi Kosong, `TV-17` Media Gagal Muat |
| Versi Indonesia (-ID) | 49 papan ID lengkap di sisi kanan kanvas (x EN + 13000): TV-03-ID–TV-03e-ID (6 submenu), TV-04-ID–TV-09-ID, TV-10-ID (*Masih menjelajah?*), TV-11-ID–TV-17-ID, TV-14b-ID, TV-18-ID–TV-42-ID (25 koleksi), TV-43-ID–TV-45-ID (3 template detail). TV-02b menjadi Home ID. |
| Prototype | TV-D1 Demo · Pintu masuk layar state (bukan bagian produk) |

### 4.2 Galeri HP — 11 layar + 1 papan demo

| Kelompok | Layar |
| --- | --- |
| Inti | `HP-01` Home galeri (360), `HP-02` Kategori · Our History, `HP-03` Detail · The First Building (album), `HP-04` Find Your Year |
| State | `HP-05.1` Loading, `HP-05.2` Empty filter, `HP-05.3` Network error, `HP-05.4` Item removed, `HP-05.5` Gallery disabled |
| P1 & responsif | `HP-06` Search by name (P1), `HP-07` Tablet & Desktop 2 kolom (960) |
| Prototype | `HP-D1` Demo · Pintu masuk layar state (bukan bagian produk) |

### 4.3 CMS Staf — 10 layar + 1 papan demo

| Kelompok | Layar |
| --- | --- |
| Inti | `CMS-01` Login (OIDC akun sekolah), `CMS-02` Daftar entri, `CMS-03` Draf entri (Editor), `CMS-04` Review & izin per kanal (Publisher), `CMS-05` Playlist Standing TV, `CMS-06` Dialog tarik tayang, `CMS-07` Arsip & Pulihkan Draf |
| Error & responsif | `CMS-08` Error Akses OIDC Ditolak (403), `CMS-09` Dialog Konflik Simpan (409), `CMS-10` Layout Layar Sempit (1024px) |
| Prototype | `CMS-D1` Demo · Pintu masuk layar state (bukan bagian produk) |

### 4.4 Design System & catatan

- Halaman `00 Design System`: 2 papan token (`Tokens / Color`, `Tokens / Typography & Spacing`) dan 4 komponen (`TV / TV Header`, `TV / TV NavBar`, `TV / TV CollectionRow`, `TV / TV CategoryCard`). Tanpa interaksi, memang tidak perlu.
- Halaman `04 Catatan & Keputusan`: 4 papan catatan, termasuk daftar artboard, keputusan terkunci G1, dan item terbuka D-02 sampai D-04.

---

## 5. Hasil Pemeriksaan Prototype

Pemeriksaan dilakukan langsung pada file Penpot `V1` dengan membaca seluruh interaksi tiap papan, lalu menelusuri jalur klik dari layar awal masing-masing flow.

| Cek | Standing TV | Galeri HP | CMS Staf |
| --- | --- | --- | --- |
| Interaksi | 930 | 39 | 33 |
| Tautan putus (tujuan kosong) | 0 | 0 | 0 |
| Layar tak terjangkau dari layar awal | 1 (`TV-13-ID`, lihat catatan) | 0 | 0 |
| Layar buntu (tanpa jalan keluar) | 0 | 0 | 0 |
| Teks meluber | 0 | 0 | 0 |
| Flow aktif | `Standing TV Interaktif` | `Galeri HP` | `CMS Staf` |

Catatan teknis (dihitung ulang 15 Des 2026 pada 102 papan Standing TV, pasca Change Request QR): 930 interaksi, 0 tautan putus, 0 layar buntu. Satu layar tak terjangkau dari `TV-01`: `TV-13-ID` (layar merek versi ID). Layar ini hanya muncul otomatis saat gangguan layanan dan, seperti `TV-13` (EN), dibuka lewat papan demo `TV-D1` yang baru memuat versi EN; keadaan ini sudah ada sebelum perubahan QR dan tidak disentuh. Rekomendasi: tambahkan tombol demo `TV-13-ID` bila G2 menghendaki 0 layar tak terjangkau. Meluber teks: pemeriksaan batas kotak teks menandai kartu daftar koleksi (kotak teks 24 px lebih lebar dari kartu karena padding), bukan teks yang terpotong; layar yang saya ubah (`TV-01`, `TV-02`, `TV-02b`, NavBar) tidak meluber pada ekspor gambar. Flow `Standing TV Interaktif` dibuat ulang karena hilang dari halaman saat pemeriksaan, dan mulai di `TV-01`. Layar awal ketiga flow diletakkan di posisi paling atas panel Layers, karena tombol Share Penpot selalu membuka `index=0`. Papan demo, papan ID, dan anotasi memakai `sendToBack()` agar link Share tidak mendarat di papan yang salah.

---

## 6. Batasan yang Perlu Diketahui

- **Penpot hanya untuk demo dan acuan desain.** Produk aslinya aplikasi Next.js; untuk uji di perangkat, buka link Share layar penuh di browser Standing TV.
- **Tautan antar halaman Penpot tidak bisa dibuat.** QR di layar TV tidak bisa mengklik ke halaman `02 Galeri HP`; untuk melihat alur galeri, pilih flow `Galeri HP` di View Mode.
- **Layar state muncul otomatis di aplikasi**, bukan lewat klik pengguna. Karena itu disediakan papan demo `TV-D1`, `HP-D1`, dan `CMS-D1` khusus prototype.
- **Isi konten masih contoh.** Foto memakai 11 foto contoh berulang, nama berlabel `(contoh)`, dan jumlah foto per album masih karangan. Isi sebenarnya menunggu paket konten pilot (D-04).
- **Satu template untuk banyak koleksi.** `TV-43`, `TV-44`, dan `TV-45` adalah satu template per jenis; isi asli tiap orang dan tiap prestasi berasal dari data, bukan layar terpisah.
