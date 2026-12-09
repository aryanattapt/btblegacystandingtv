# Design System — BTB Legacy

| Atribut | Nilai |
| --- | --- |
| Produk | BTB Legacy · Bina Tunas Bangsa School |
| Versi | 1.1 |
| Tanggal | 8 Desember 2026 |
| Penyusun | Shoko Makinohara (UI/UX) |
| Acuan | `docs/specs/btb-legacy-p0.md` v1.0 (G1 Approved), `Requirement/UI_UX_DESIGN.md` v1.2 |
| Status | Draf desain (menunggu Gate G2) |

Tema visual: **navy penuh yang tenang, bukan gelap pekat**. Latar navy `#00305E` jadi panggung; kartu dinaikkan satu tingkat tonalitas, bukan diberi bayangan berat. Aksen emas hangat hanya untuk hal yang bisa disentuh atau informasi penting, maksimal satu aksen per layar.

## 1. Token Warna

| Token | Nilai | Pemakaian | Kontras terukur |
| --- | --- | --- | --- |
| `--navy-bg` | `#00305E` | Latar seluruh layar TV | — |
| `--navy-deep` | `#001F3F` | Header, navbar bawah, panel idle | — |
| `--navy-card` | `#0A4373` | Kartu kategori, baris daftar, panel status | — |
| `--navy-card-2` | `#12558F` | Hover / fokus kartu | — |
| `--navy-line` | `rgba(255,255,255,.16)` | Garis pemisah tipis, garis kartu | — |
| `--cream` | `#F7F3EA` | Judul, label tombol | 11,97:1 di `--navy-card` |
| `--text` | `#FFFFFF` | Judul halaman | 13,25:1 di `--navy-bg` |
| `--text-muted` | `#C9D8E8` | Subjudul, ringkasan, captions | 9,13:1 di `--navy-bg` |
| `--gold` | `#F2B04A` | Ikon, aksen, tombol utama | 7,00:1 di `--navy-bg` |
| `--gold-soft` | `#FFC46B` | Chip, tautan kecil | ≥ 8:1 di `--navy-card` |
| `--focus` | `#FFD79A` | Cincin fokus keyboard 7 px | ≥ 7:1 di semua latar navy |
| `--success` | `#5FD3A0` | Status terbit (CMS) | 8,4:1 di navy |
| `--danger` | `#FF9C8A` | Status dicabut / error media | 6,8:1 di navy |

Semua pasangan teks di atas lolos **WCAG 2.2 AA** (≥ 4,5:1). Teks navy `#00305E` di atas tombol emas juga 7:1, jadi tombol utama aman untuk label.

Aturan: **informasi tidak boleh hanya lewat warna.** Status dicabut selalu disertai judul "This item is no longer available"; status kosong selalu disertai kalimat penjelas dan tombol keluar.

## 2. Spacing, Radius, Target Sentuh

| Token | Nilai | Catatan |
| --- | --- | --- |
| `--s1` … `--s6` | 8 / 16 / 24 / 32 / 48 / 64 px | Skala kelipatan 8 |
| `--r-sm` / `--r-md` / `--r-lg` / `--r-pill` | 12 / 22 / 30 / 999 px | TV memakai radius besar supaya sudut tidak terasa tajam |
| `--touch` | 104 px | Target minimum TV, spec ≥ 96 px |
| Navbar bawah | 196 px tinggi, tombol 148 px | Seluruh kontrol ada di 2/3 bawah (y ≥ 640 dari 1920) |
| Tombol Previous/Next album | 300 × 112 px | Di dalam zona sentuh |
| Baris daftar | ≥ 150 px | Satu baris = satu tujuan |
| Target HP (Galeri) | ≥ 44 × 44 CSS px | Sesuai AC-05.3 |

Jarak antar kartu `--s3` (24 px) supaya tidak salah tekan saat tangan lembap atau layar berminyak.

## 3. Tipografi

Font: **Inter** (fallback `Segoe UI`, `system-ui`). Satu keluarga font, tiga bobot (500, 700, 800).

| Peran | Ukuran / bobot | Layar |
| --- | --- | --- |
| Judul halaman | 66–78 px / 800 | TV |
| Judul kartu | 36 px / 700 | TV |
| Judul baris | 32 px / 700 | TV |
| Isi & ringkasan | 26–30 px / 400 | TV |
| Label tombol | 24–30 px / 700 | TV |
| Eyebrow / label kecil | 20–22 px / 600, letter-spacing .14em | TV |
| Teks HP | 14–17 px / 400 | Galeri HP 360–599 px |
| CMS | 13–15 px / 400 | 1440 × 900 |

Ukuran besar di TV bukan soal estetika: pengunjung berdiri 1–2 meter dari layar dan sering datang setelah seharian beraktivitas.

## 4. Komponen

| Komponen | Aturan |
| --- | --- |
| `TV Header` | Navy deep, tinggi 150 px, logo placeholder BTB 84 px, status bahasa di kanan |
| `TV NavBar` | 5 tombol: Back (nonaktif di Home), Home, Find Your Year, On your phone, Language. Ikon 40 px + label, tinggi 148 px |
| `TV CategoryCard` | 2 kolom, min 300 px, ikon emas, judul + jumlah koleksi |
| `TV Row` | Baris daftar koleksi/entri, chip tahun di atas judul, chevron kanan |
| `TV AlbumBar` | Previous / counter / Next, tombol ≥ 300 × 112 px |
| `TV QRSheet` | Lembar bawah: QR + kalimat penjelas + URL contoh |
| `TV IdleDialog` | "Still exploring?" + hitung mundur 10 detik + dua pilihan |
| `TV StatePanel` | Panel status: kosong, media gagal, entri dicabut. Selalu punya tombol keluar |
| `HP Card / Row` | 1 kolom, target ≥ 44 px, tanpa scroll horizontal |
| `CMS Form` | Field EN dan ID berdampingan; penanda wajib sebelum submit review |

## 5. State yang wajib ada di setiap layar data

1. **default** — data ada.
2. **loading** — skeleton 4 baris + teks "Loading archive…".
3. **empty** — judul, penjelasan satu kalimat, tombol kembali.
4. **error** — media gagal (panel "Media unavailable" + Try again) atau entri dicabut (panel "no longer available").
5. **disabled** — tombol Previous di foto pertama, Back di Home.
6. **focus** — cincin `--focus` 7 px, offset 5 px, tidak dihapus.

## 6. Breakpoint

| Permukaan | Lebar | Perilaku |
| --- | --- | --- |
| Standing TV | 1080 × 1920 tetap | Tanpa scroll horizontal, kontrol di 2/3 bawah |
| Galeri HP | 360–599 px | 1 kolom, target ≥ 44 px |
| Galeri HP besar / tablet | 600–1023 px | 2 kolom |
| CMS | 1440 × 900 (min 1024) | Sidebar kiri, tabel kanan |

## 7. Aturan mikrokopi & interaksi

- Tombol memakai kata kerja: "Back to Home", "Try again", "Keep exploring", "Back to slideshow". Bukan "OK".
- Ganti bahasa mengubah **label UI dan isi konten** tanpa memuat ulang halaman dan tanpa kehilangan posisi.
- Timer diam 60 detik di-reset oleh setiap sentuhan, termasuk ganti bahasa dan filter. Dialog tampil 10 detik, lalu bahasa, filter, dan riwayat dihapus.
- Aksi yang tidak bisa dibatalkan (tarik tayang) wajib dialog konfirmasi dengan dampak per kanal dan batas 60 detik.
- Ikuti `prefers-reduced-motion`: animasi pulse dan skeleton dimatikan.

## 8. Riwayat Perubahan

| Versi | Tanggal | Perubahan |
| --- | --- | --- |
| 1.0 | 7 Des 2026 | Token awal dari `UI_UX_DESIGN.md` v1.2 (15 warna + success/warning). |
| 1.1 | 8 Des 2026 | Latar TV jadi navy penuh `#00305E` (keputusan user), kartu dinaikkan tonalitas, aksen emas tunggal, aturan dwibahasa EN/ID untuk UI dan konten, reset idle 60 + 10 detik, tarik tayang ≤ 60 detik. |
