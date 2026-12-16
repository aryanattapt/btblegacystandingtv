# Design System — BTB Legacy

| Atribut | Nilai |
| --- | --- |
| Produk | BTB Legacy · Bina Tunas Bangsa School |
| Versi | 1.3 (Selaras Spec v1.2: QR hanya di detail konten/album) |
| Tanggal | 15 Desember 2026 |
| Penyusun | Shoko Makinohara (UI/UX); sinkronisasi v1.2 oleh Tomoe Koga (BSA) |
| Acuan | `docs/specs/btb-legacy-p0.md` v1.2 (G1 Approved + Change Request QR 15 Des 2026), Penpot `New File 1` (`V1`), `docs/design/progress.md` |
| Status | Draf desain selaras Penpot `V1` (menunggu review Shoko & approval Gate G2) |

Tema visual: **gaya editorial krem hangat dengan jangkar navy gelap**. Layar pembuka dan status gelap (`TV-01` Idle, `TV-02`/`TV-02b` Home, `TV-13` Layar Merek) memakai latar navy gelap (`#061F3E`–`#0A315E`), sedangkan seluruh layar isi memakai kanvas kertas arsip krem hangat (`#FBF7EE`) dengan header ombak navy (`#0B2D52` / `#0B335E`) dan garis/aksen emas hangat (`#F2B04A` / `#E9A63B`).

## 1. Token Warna

Token di bawah selaras dengan Penpot `00 Design System` / `01 Standing TV` dan `app/globals.css`.

| Token (`globals.css`) | Nilai | Pemakaian |
| --- | --- | --- |
| `--color-canvas` | `#FBF7EE` | Latar kanvas kertas arsip (layar isi TV & editorial) |
| `--color-canvas-edge` | `#F2EBDB` | Tepi / gradasi halus kanvas krem |
| `--color-card` | `#FFFFFF` | Kartu konten di atas kanvas krem |
| `--color-line` / `--color-sand-line` | `#E3D8C1` / `#E6DCC9` | Garis pemisah tipis & batas kartu krem |
| `--color-ink` | `#1B2A3A` | Teks utama di atas krem & putih |
| `--color-ink-muted` | `#4A5B6D` | Subjudul, metadata, ringkasan sekunder di atas krem |
| `--color-navy` | `#00305E` | Navy utama identitas BTB, cincin fokus |
| `--color-navy-ink` / `--color-wave` | `#0B2D52` / `#0B335E` | Header ombak navy layar isi |
| `--color-night-top` / `mid` / `bottom` | `#061F3E` / `#0A315E` / `#061A33` | Latar navy gelap (`TV-01` Idle, `TV-02` Home, `TV-13` Layar Merek) |
| `--color-navy-deep` / `--color-nav-deep` | `#001C3A` / `#002449` | Area bawah, teks aktif di atas oranye |
| `--color-nav` / `--color-nav-button` | `#0A2B50` / `#133F6F` | Bilah navigasi bawah & tombol navbar TV |
| `--color-gold` / `--color-wave-gold` | `#F2B04A` / `#E9A63B` | Garis emas header/navbar, ikon, tombol CTA utama |
| `--color-gold-ink` | `#8A6522` | Label aksen emas di atas latar krem (kontras aman) |
| `--color-orange` | `#EE922E` | Toggle bahasa aktif (teks `#002449`; nonaktif teks `#B8CBE0`) |
| `--color-success` (CMS) | `#5FD3A0` | Penanda status terbit |
| `--color-danger` (CMS/State) | `#FF9C8A` | Penanda status dicabut / error media |

Semua pasangan teks utama di atas latar krem (`#1B2A3A` di `#FBF7EE`) maupun teks terang di atas navy (`#FFFFFF` / `#FBF7EE` di `#0B2D52`) dijaga memenuhi **WCAG 2.2 AA** (≥ 4,5:1).

Aturan: **informasi tidak boleh hanya lewat warna.** Status dicabut selalu disertai judul *"This item is no longer available"* (ID: *"Item ini tidak lagi tersedia"*); status kosong selalu disertai kalimat penjelas dan tombol keluar.

## 2. Spacing, Radius, Target Sentuh

| Token | Nilai | Catatan |
| --- | --- | --- |
| `--s1` … `--s6` | 8 / 16 / 24 / 32 / 48 / 64 px | Skala kelipatan 8 |
| `--r-sm` / `--r-md` / `--r-lg` / `--r-pill` | 12 / 22 / 30 / 999 px | TV memakai radius besar supaya sudut tidak terasa tajam |
| `--touch` | ≥ 96 px (`min-block-size: 6rem`, target 104 px) | Target minimum TV sesuai AC-02.1 |
| Zona sentuh TV | 2/3 bawah layar (`y ≥ 640` dari `1920`) | Header & judul di 1/3 atas (`min(640px, 33.333vh)`) |
| Navbar bawah | Bilah dengan garis emas: **5 tombol di layar detail**, **4 tombol di layar lain** | Detail: Back, Home, Find Your Year, On your phone, Language. Non-detail: Back (nonaktif di Home), Home, Find Your Year, Language (*On your phone* disembunyikan, lihat §4a) |
| Tombol Previous/Next album | 300 × 112 px | Di dalam zona sentuh |
| Baris daftar | ≥ 150 px | Satu baris = satu tujuan |
| Target HP (Galeri) | ≥ 44 × 44 CSS px | Sesuai AC-05.3 |

Jarak antar kartu `--s3` (24 px) supaya tidak salah tekan saat tangan lembap atau layar berminyak.

## 3. Tipografi

Tiga keluarga font Google Fonts (selaras Penpot `V1` & `app/globals.css`):
- **DM Serif Display** (`--font-display`): judul halaman & judul editorial.
- **Dancing Script** (`--font-script`, bobot 600 & 700): tagline & aksen editorial.
- **Plus Jakarta Sans** (`--font-sans`): isi, label tombol, chip, metadata, Galeri HP, dan CMS.

| Peran | Ukuran / bobot | Layar |
| --- | --- | --- |
| Judul halaman | 66–78 px / DM Serif Display | TV |
| Tagline editorial | 36–44 px / Dancing Script 600–700 | TV |
| Judul kartu | 36 px / Plus Jakarta Sans 700 | TV |
| Judul baris | 32 px / Plus Jakarta Sans 700 | TV |
| Isi & ringkasan | 26–30 px / Plus Jakarta Sans 400 | TV |
| Label tombol | 24–30 px / Plus Jakarta Sans 700 | TV |
| Eyebrow / label kecil | 20–22 px / 600, letter-spacing .14em | TV |
| Teks HP | 14–17 px / 400 | Galeri HP 360–599 px |
| CMS | 13–15 px / 400 | 1440 × 900 |

Ukuran besar di TV bukan soal estetika: pengunjung berdiri 1–2 meter dari layar.

## 4. Logo & Komponen

**Logo resmi:**
- Standing TV memakai `LOGOBTB-EN.png` (versi putih, 3279×621 px, rasio 5,28:1): **380×72 px** di `TV Header`, **440×83 px** di `TV-01` Idle, dan **640×121 px** di `TV-13` Layar Merek. Layar ID sementara memakai file logo EN yang sama.
- Galeri HP & CMS (latar terang): masih placeholder; menunggu logo versi berwarna/gelap dari klien (**D-04**).

| Komponen | Aturan |
| --- | --- |
| `TV Header` | Header navy (tinggi 160 px di implementasi, ombak navy `#0B335E` + garis emas `#E9A63B` di layar editorial), logo resmi putih 380×72 px, jam, dan toggle bahasa EN/ID |
| `TV NavBar` | Dua varian di dasar layar (`#0A2B50`, tombol `#133F6F`). **Varian detail (5 tombol):** Back, Home, Find Your Year, On your phone, Language, tiap tombol 193 px (Language 148 px). **Varian non-detail (4 tombol):** *On your phone* disembunyikan, lalu Back, Home, Find Your Year selebar 253 px dan Language 177 px dengan jarak 16 px, sehingga bilah tetap penuh selebar 984 px tanpa celah kosong di kanan |
| `TV CategoryCard` | Grid 3×2 di Home (`TV-02`/`TV-02b`), sampul foto, judul singkat + jumlah koleksi |
| `TV Row` | Baris daftar koleksi/entri bergaya editorial (`TV-03`), thumbnail, judul + deskripsi singkat, chevron kanan |
| `TV AlbumBar` | Polaroid/bingkai putih + pita kertas, Previous / counter / Next, tombol ≥ 300 × 112 px |
| `TV Detail Templates` | 3 template bersama: `TV-43` Profil Alumni, `TV-44` Prestasi, `TV-45` Tokoh (beserta versi `-ID`) |
| `TV QR panel` (*QR · Take this home*) | Panel QR kecil + kalimat *"Scan to open this story on your phone"* / *"Pindai untuk membuka cerita ini di HP"*. **Hanya dipakai di layar detail konten/album** (`TV-05`, `TV-43`–`TV-45`, `-ID`, dan state detail `TV-17`) dan hanya bila `GALLERY_ENABLED=true` |
| `TV QRSheet` | Lembar bawah `TV-09`, dibuka dari tombol *On your phone* di layar detail: QR kontekstual + kalimat penjelas + URL tujuan (tampil hanya jika `GALLERY_ENABLED=true`) |
| `Idle · Touch to explore` | Panel bawah `TV-01`: ikon sentuh, *"Touch the screen to explore"* dan kalimat pendamping, **tanpa QR**, rata tengah selebar 920 px |
| `Home · Find Your Year CTA` | Satu kartu CTA selebar penuh 984 × 320 px (`TV-02`/`TV-02b`), panah di tepi kanan; **tanpa panel QR** di sebelahnya |
| `TV IdleDialog` | `TV-10` / `TV-10-ID`: *"Still exploring?"* / *"Masih menjelajah?"* + cincin hitung mundur 10 detik + dua pilihan |
| `TV StatePanel` | Kartu pesan krem dengan tombol emas: kosong (`TV-16`), media gagal (`TV-17`), entri dicabut (`TV-12`, kembali ke Home 5 dtk). Selalu punya tombol keluar |
| `HP Card / Row` | 1 kolom (360–599 px) / 2 kolom (600–1023 px), target ≥ 44 px, tanpa scroll horizontal |
| `CMS Form` | Field EN dan ID berdampingan; penanda wajib keduanya sebelum submit review (Q-01) |

## 4a. Aturan Tampil QR & Tombol *On your phone* (Spec v1.2, `BR-07`)

Change Request user 15 Des 2026: QR hanya muncul setelah pengunjung masuk ke **detail konten/album** (`/kiosk/entry/[id]`).

| Kelompok layar | Panel QR | Tombol *On your phone* / *Buka di HP* | NavBar |
| --- | --- | --- | --- |
| Idle `TV-01` | Tidak ada | Tidak ada NavBar | Tidak ada |
| Home `TV-02`/`TV-02b` | Tidak ada | Disembunyikan | 4 tombol |
| Submenu `TV-03`–`TV-03e` (+`-ID`) | Tidak ada | Disembunyikan | 4 tombol |
| Daftar koleksi `TV-04`, `TV-06`, `TV-18`–`TV-42` (+`-ID`) | Tidak ada | Disembunyikan | 4 tombol |
| Cari Angkatan `TV-07` dan Halaman angkatan `TV-08` (+`-ID`) | Tidak ada | Disembunyikan | 4 tombol |
| Layar bantu non-detail: `TV-12` Entri dicabut, `TV-14b` Search by name (hasil), `TV-16` Koleksi kosong (+`-ID`); `TV-13` Layar merek dan `TV-14` (keyboard layar) tanpa NavBar | Tidak ada | Disembunyikan | 4 tombol |
| Detail konten/album: `TV-05`, `TV-43`, `TV-44`, `TV-45` (+`-ID`) | **Tampil** | **Tampil**, membuka `TV-09` | 5 tombol |
| Detail P1 `TV-11` Then & Now (+`-ID`) | Tidak ada di draf | **Tampil**, membuka `TV-09` | 5 tombol |
| State milik detail: `TV-10` Still exploring (dialog di atas detail), `TV-15` Loading, `TV-17` Media gagal muat (+`-ID`) | `TV-10` dan `TV-17` tampil (latar/media milik detail) | Tampil | 5 tombol |
| Lembar QR `TV-09` (+`-ID`) | Lembar QR penuh | Tampil (aktif) | 5 tombol |

Aturan turunan (tetap dari `BR-07` / `AC-05.2`):
- Jika detail entri **tidak berizin `gallery`**, QR turun ke halaman koleksi induknya di Galeri HP.
- Jika **Galeri HP nonaktif** (`GALLERY_ENABLED` mati), panel QR dan tombol *On your phone* disembunyikan penuh, bahkan di layar detail, dan bilah kembali 4 tombol.
- Layar non-detail memakai komponen `TV NavBar` yang **sama**; tombol *On your phone* disembunyikan (bukan dihapus) dan lebar tombol lain disesuaikan. Di kode: render `On your phone` hanya bila rute `/kiosk/entry/[id]` **dan** Galeri HP aktif.
- `TV-10`, `TV-15` dan `TV-17` dianggap state milik layar detail karena muncul di atas detail (timeout), saat entri dimuat, atau saat media entri gagal. Keputusan ini asumsi desain (Spec v1.2 hanya menyebut `/kiosk/entry/[id]`); bila ingin QR dicabut juga dari dua layar itu, cukup ubah satu baris di tabel ini.

## 5. State yang wajib ada di setiap layar data

1. **default** — data ada.
2. **loading** — skeleton 4 baris + teks *"Loading archive…"* (`TV-15` / `HP-05.1`).
3. **empty** — judul, penjelasan satu kalimat, tombol kembali (`TV-16` / `HP-05.2`).
4. **error** — media gagal (panel *"Media unavailable"* + *Try again*, `TV-17`), gangguan jaringan (`HP-05.3`), atau entri dicabut (panel *"no longer available"*, `TV-12` / `HP-05.4`).
5. **disabled** — tombol Previous di foto pertama, Back di Home, atau Galeri HP nonaktif (`HP-05.5`).
6. **focus** — cincin fokus 4 px (`--color-navy`, offset 3 px) yang jelas dari jarak berdiri, tidak boleh dihapus.

## 6. Transisi & Breakpoint

**Transisi (selaras Penpot `V1`):**
- Navigasi maju: dissolve **250 ms** `ease-out` (React `ViewTransition`).
- Navigasi kembali & ganti bahasa: tanpa animasi.
- Slide idle, foto album, dialog *"Still exploring?"*: fade **400 ms**.
- Wajib mematuhi `prefers-reduced-motion` (seluruh animasi dimatikan).

| Permukaan | Lebar | Perilaku |
| --- | --- | --- |
| Standing TV | 1080 × 1920 tetap | Tanpa scroll horizontal, kontrol di 2/3 bawah |
| Galeri HP | 360–599 px | 1 kolom, target ≥ 44 px |
| Galeri HP besar / tablet | 600–1023 px | 2 kolom |
| CMS | 1440 × 900 (min 1024) | Sidebar kiri, tabel kanan |

## 7. Aturan mikrokopi & interaksi

- Tombol memakai kata kerja: *"Back to Home"*, *"Try again"*, *"Keep exploring"*, *"Back to slideshow"*. Bukan *"OK"*.
- Ganti bahasa mengubah **label UI dan isi konten** tanpa memuat ulang halaman dan tanpa kehilangan posisi serta filter aktif (`year`, `decade`, `from`).
- Timer diam 60 detik di-reset oleh setiap sentuhan, termasuk ganti bahasa dan filter. Dialog tampil 10 detik, lalu bahasa, filter, dan riwayat dihapus.
- Aksi yang tidak bisa dibatalkan (tarik tayang) wajib dialog konfirmasi dengan dampak per kanal dan batas ≤ 60 detik.
- Ikuti `prefers-reduced-motion`: animasi transisi, pulse, dan skeleton dimatikan.

## 8. Riwayat Perubahan

| Versi | Tanggal | Perubahan |
| --- | --- | --- |
| 1.0 | 7 Des 2026 | Token awal dari `UI_UX_DESIGN.md` v1.2 (15 warna + success/warning). |
| 1.1 | 8 Des 2026 | Latar TV jadi navy penuh `#00305E` (keputusan user), kartu dinaikkan tonalitas, aksen emas tunggal, aturan dwibahasa EN/ID untuk UI dan konten, reset idle 60 + 10 detik, tarik tayang ≤ 60 detik. |
| 1.3 | 15 Des 2026 | Selaras Spec v1.2 (Change Request QR): QR dicabut dari Idle dan Home, kartu *Find Your Year* jadi satu baris penuh, tombol *On your phone* disembunyikan di layar non-detail (varian NavBar 4 tombol), tabel aturan tampil QR (§4a) ditambahkan. |
| 1.2 | 15 Des 2026 | Sinkronisasi penuh dengan Penpot `V1` dan `app/globals.css`: tema editorial krem hangat `#FBF7EE` + header ombak navy `#0B2D52` (Home/Idle/Layar Merek tetap navy gelap), tipografi DM Serif Display + Dancing Script + Plus Jakarta Sans, logo resmi `LOGOBTB-EN.png` di TV, template detail `TV-43`–`TV-45`, dan aturan transisi dissolve 250 ms. |