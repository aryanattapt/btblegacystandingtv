# Progres Desain BTB Legacy (Penpot)

- **Tanggal:** 2026-12-15 (revisi: Change Request QR hanya di detail, lihat bagian 4b; sebelumnya 2026-12-11 versi ID TV selesai)
- **Pemilik:** Shoko Makinohara (UI/UX)
- **File desain:** Penpot `New File 1`, versi `V1`
- **Status gate:** G1 approved (2026-12-07). **G2 belum approved** (hanya user yang dapat menyetujui, lewat Sakuta).
- **Catatan:** Penpot adalah acuan desain dan prototype, bukan aplikasi kiosk. Produk asli tetap Next.js (`/kiosk/*`, `/gallery/*`, `/admin/*`).

## 1. Ringkasan angka (dicek otomatis di Penpot)

| Halaman Penpot | Layar | Interaksi | Tautan putus | Layar buntu | Tak terjangkau dari layar awal | Flow (layar awal) |
| --- | --- | --- | --- | --- | --- | --- |
| `01 Standing TV (1080x1920)` | 102 papan `TV-*` (52 EN + 49 versi ID + 1 papan demo) | 930 | 0 | 0 | 1 (`TV-13-ID`, lihat 4b) | `Standing TV Interaktif` (`TV-01`, dibuat ulang 2026-12-15) |
| `02 Galeri HP (360)` | 11 layar + `HP-D1` | 39 | 0 | 0 | 0 | `Galeri HP` (`HP-01`) |
| `03 CMS Staf (1440x900)` | 10 layar + `CMS-D1` | 33 | 0 | 0 | 0 | `CMS Staf` (`CMS-01`) |

Angka halaman 02 dan 03 berasal dari pemeriksaan sebelumnya (tidak disentuh di ronde terakhir). Angka halaman `01` dihitung ulang langsung di Penpot pada 2026-12-15 (setelah Change Request QR).

## 2. Identitas visual TV (gaya editorial krem hangat)

- Kanvas kertas arsip krem `#FBF7EE`, header gelombang navy `#0B2D52` dengan garis emas `#F2B04A`.
- Font: judul DM Serif Display, tagline Dancing Script, isi Plus Jakarta Sans.
- Toggle bahasa: aktif oranye `#ee922e` dengan teks `#002449`; tidak aktif tanpa isi dengan teks `#b8cbe0`.
- **Logo resmi (diganti 2026-12-09):** gambar `LOGOBTB-EN.png` (versi putih, 3279x621 px, rasio 5,28:1; file sumber di `E:\Client Projects\BTB Standing TV\LOGOBTB-EN.png`). Menggantikan lambang perisai buatan dan teks "BTB School" di halaman TV.
  - Header semua layar TV: satu persegi panjang berisi gambar logo, 380x72 px, di komponen `TV / TV Header` (Design System). Perubahan di komponen utama otomatis berlaku di 60 layar, termasuk 10 layar ID.
  - `TV-01` Idle: logo 440x83 px di tengah atas. `TV-13` Layar merek: logo 640x121 px.
  - Logo versi putih hanya terbaca di latar gelap. Halaman `02 Galeri HP` dan `03 CMS Staf` (latar terang) **belum diganti**; butuh versi logo untuk latar terang (berwarna atau gelap) dari klien/user.
  - Hanya ada versi EN; layar ID memakai logo yang sama.
- **Status dokumen:** `docs/design/DESIGN.md` sudah diselaraskan ke v1.2 (2026-12-15) mengikuti gaya editorial krem hangat + header ombak navy ini (menunggu review Shoko & Gate G2).

## 3. Struktur layar Standing TV

- `TV-01` layar awal (attract), `TV-02` / `TV-02b` Home (6 menu).
- Submenu: `TV-03`, `TV-03a` sampai `TV-03e` (satu per menu).
- Koleksi: `TV-04` sampai `TV-06`, `TV-18` sampai `TV-42` (29 koleksi editorial).
- Detail: `TV-05` (foto), `TV-11` (Then & Now, P1), template bersama `TV-43` Profil Alumni, `TV-44` Prestasi, `TV-45` Tokoh.
- Utilitas: `TV-07` Find Your Year, `TV-08` halaman angkatan, `TV-09` QR, `TV-10` Still exploring (timeout 60 detik + hitung mundur 10 detik), `TV-14` / `TV-14b` Search by name (P1).
- State: `TV-12` entri dicabut, `TV-13` layar merek, `TV-15` loading, `TV-16` koleksi kosong, `TV-17` media gagal muat.
- Papan prototype (bukan produk): `TV-D1` pintu masuk layar state, `HP-D1`, `CMS-D1`.

## 4. Interaksi yang sudah dipasang (TV)

- Semua layar isi membuka `TV-10` setelah 60 detik tanpa sentuhan. Keep exploring kembali ke layar tadi; hitung mundur 10 detik menuju `TV-01`.
- `TV-12` otomatis ke `TV-02` setelah 5 detik. `TV-13` kembali ke `TV-01` setelah 6 detik (tambahan demo, belum ada di spec G1). `TV-15` ke `TV-05` setelah 3 detik (tambahan demo).
- 60 kartu koleksi membuka template detail sesuai jenis. 15 koleksi foto membuka `TV-05`.
- `TV-14` tidak lagi buntu; `TV-16` dan `TV-17` tombolnya diperbaiki satu tujuan.
- Share Penpot memakai layar paling atas di Layers (index 0). `TV-01`, `HP-01`, `CMS-01` harus tetap elemen paling atas halamannya. Papan baru memakai `sendToBack()`.
- Bahasa dua arah (2026-12-11): setiap layar EN yang punya versi ID memiliki tombol Bahasa ke versi ID-nya, dan sebaliknya. Semua tautan dari layar ID ke layar EN yang punya versi ID diarahkan ke versi ID-nya. Tombol Bahasa di `TV-02b` tetap ke `TV-02` (EN).

## 4b. Change Request QR hanya di detail konten/album (2026-12-15, Spec v1.2)

Permintaan user: QR di Standing TV hanya muncul setelah masuk ke detail konten/album; tombol *On your phone* di-hide di luar detail.

**Yang diubah di Penpot (`01 Standing TV`):**

| Layar | Perubahan | Bukti |
| --- | --- | --- |
| `TV-01` | Panel QR dihapus; panel bawah *Touch to explore* kini satu blok rata tengah 920 px (ikon sentuh + teks) | Ekspor gambar |
| `TV-02` dan `TV-02b` | Panel QR *Continue on your phone* / *Lanjutkan di HP* dihapus; kartu *Find Your Year* / *Cari Angkatan* selebar penuh 984×320 px, panah di tepi kanan; 1 interaksi tetap ke `TV-07` | Ekspor gambar `TV-02b` |
| 78 papan non-detail (`TV-02`/`02b`, `TV-03`–`03e`, `TV-04`, `TV-06`–`TV-08`, `TV-12`, `TV-14b`, `TV-16`, `TV-18`–`TV-42`, plus pasangan `-ID`; `TV-13` dan `TV-14` tidak punya NavBar) | Tombol *On your phone* / *Buka di HP* di NavBar disembunyikan; 3 tombol lain 253 px, Language 177 px, jarak 16 px, bilah terisi penuh sampai tepi kanan (x 1032) | Pembacaan 78 papan: pola 253/253/253/177 dan tepi kanan 1032; ekspor `TV-07-ID` |
| 18 papan detail dan state detail (`TV-05`, `TV-09`, `TV-10`, `TV-11`, `TV-15`, `TV-17`, `TV-43`–`TV-45`, plus `-ID`) | NavBar 5 tombol tidak diubah (193 px, Language 148 px); QR panel tetap di `TV-05`, `TV-17`, `TV-43`–`45`, `TV-10`; tombol *On your phone* tetap membuka `TV-09` | Ekspor `TV-05`; 7 papan EN dan 7 papan ID berlink ke `TV-09`/`TV-09-ID` |

**Asumsi yang saya ambil (perlu persetujuan bila berbeda):**
1. `TV-10` (*Still exploring?*) adalah dialog di atas layar detail (latar album + QR), jadi diperlakukan sebagai state detail: QR dan tombol dipertahankan. Sebelumnya sempat disembunyikan, lalu dikembalikan.
2. `TV-15` (loading) dan `TV-17` (media gagal) dianggap state milik detail, sehingga tetap 5 tombol. `TV-17` memuat panel QR.
3. `TV-11` (Then & Now, P1) tidak punya panel QR di draf, hanya tombol *On your phone*.
4. `TV-13` (layar merek) tidak punya NavBar; tidak berubah.

**Pemeriksaan ulang prototype (2026-12-15):** 102 papan TV, 930 interaksi, 0 tautan putus, 0 layar buntu, `TV-01` tetap elemen paling atas di Layers, halaman Galeri HP dan CMS Staf tidak disentuh. **1 layar tak terjangkau: `TV-13-ID`** (hanya muncul otomatis saat gangguan layanan dan `TV-D1` baru memuat versi EN; ada sebelum perubahan ini). Pemeriksaan batas kotak teks menandai kartu koleksi (kotak teks lebih lebar dari kartu karena padding, tidak terpotong di ekspor); layar yang diubah tidak meluber.

**Temuan:** flow `Standing TV Interaktif` hilang dari halaman `01` saat pemeriksaan; dibuat ulang dan mulai di `TV-01`. Link Share belum diuji ulang di browser (lihat bagian 7 butir 4).

## 5. Versi Indonesia (dwibahasa) pada TV

Selesai (opsi 1, layar utama saja), 10 papan di sisi kanan kanvas (x + 13000):

| Papan ID | Asal |
| --- | --- |
| `TV-03-ID` Sejarah Kami | `TV-03` |
| `TV-03a-ID` sampai `TV-03e-ID` | `TV-03a` sampai `TV-03e` |
| `TV-43-ID`, `TV-44-ID`, `TV-45-ID` | template detail |
| `TV-10-ID` Masih menjelajah? | `TV-10` |

- `TV-02b` (Home ID) sudah ada sebelumnya; kartu menunya kini membuka hub ID.
- Tombol Bahasa dua arah di 9 layar EN dan 10 layar ID. Di layar ID, Beranda membuka `TV-02b` dan idle 60 detik membuka `TV-10-ID`.
- Opsi 2 selesai (2026-12-11): 39 papan ID baru, yaitu `TV-04-ID` sampai `TV-09-ID`, `TV-11-ID` sampai `TV-17-ID`, `TV-14b-ID`, dan `TV-18-ID` sampai `TV-42-ID`. Posisinya x EN + 13000 dengan y yang sama, dan semuanya di-`sendToBack()`. Terjemahan mengikuti glosarium. Layar koleksi memakai judul dan keterangan yang sama dengan templatenya.
- Kartu koleksi dari hub ID kini membuka versi ID-nya (tidak lagi ke halaman EN).
- Judul "Perpustakaan & Lab" di `TV-41-ID` diperpendek dari "Laboratorium" karena meluber dari kartu.

Glosarium yang dipakai:

| EN | ID |
| --- | --- |
| Our History | Sejarah Kami |
| Alumni Gallery | Galeri Alumni |
| Memories Through the Years | Kenangan dari Masa ke Masa |
| Alumni Stories | Cerita Alumni |
| Hall of Fame | Dinding Prestasi |
| People Who Shaped BTB | Tokoh yang Membentuk BTB |
| Class Photos | Foto Angkatan |
| Find Your Year | Cari Angkatan |
| On your phone | Buka di HP |
| Language | Bahasa |

## 6. Galeri HP dan CMS

- Galeri HP: tombol Back di `HP-03`, `HP-05.1` sampai `HP-05.5`, `HP-06`; `HP-05.2` Clear filters ke `HP-04`; `HP-05.3` Try again; `HP-05.4` Back to gallery ke `HP-01`; baris hasil `HP-06` ke `HP-03`. Papan `HP-D1` (dibuka dari area tak terlihat 48x48 px di logo `HP-01`).
- CMS: menu samping `CMS-10` tersambung; menu Arsip di `CMS-03`, `CMS-04`, `CMS-05`, `CMS-09` ke `CMS-07`. Papan `CMS-D1` (dibuka dari area tak terlihat 96x96 px di pojok `CMS-01`).
- Halaman HP dan CMS belum dipercantik ke gaya krem baru dan belum diperiksa visual satu per satu di View Mode.

## 7. Belum selesai

1. ~~Versi ID untuk `TV-04` sampai `TV-09`, `TV-11` sampai `TV-42`~~ Selesai 2026-12-11 (lihat bagian 5).
2. Detail koleksi masih 3 template dengan nama berlabel "(contoh)" dan foto contoh berulang. Isi asli menunggu D-04.
3. ~~Chip di `TV-43-ID` ("Angkatan 2005", "Teknik", "Singapura") jaraknya belum rata.~~ Selesai 2026-12-11: jarak antar-chip 12 px.
4. Link Share belum dibuka ulang di tab baru (butuh izin browser dari user). Belum terbukti membuka `TV-01`, `HP-01`, `CMS-01`.
5. ~~`docs/design/DESIGN.md` masih tema full navy; perlu diselaraskan dengan gaya krem sebelum implementasi.~~ Disinkronkan ke v1.2 (2026-12-15, menunggu review Shoko & Gate G2).
6. ~~`docs/design/flows/btb-legacy-p0.md` belum memuat 49 papan ID dan `TV-15` auto-advance (belum diperbarui 2026-12-11).~~ Disinkronkan ke v1.2 (2026-12-15).
7. Prototype HTML lokal (`docs/design/mockups`) belum disinkronkan dengan gaya baru.
8. **G2 belum approved.**

## 7b. Logo di Galeri HP dan CMS

Logo kecil di HP (`HP-01`, `HP-07`) dan CMS (semua layar CMS, 40x40 px) masih placeholder lama. Menunggu logo untuk latar terang atau keputusan memakai versi berwarna.

## 8. Keputusan klien yang masih terbuka (bukan tugas desain)

- D-02: penyedia OIDC dan domain tiap permukaan.
- D-03: PIC Publisher, bukti izin tayang, retensi.
- D-04: paket konten pilot dan logo resmi.

## 9. Catatan teknis untuk pekerjaan Penpot berikutnya

- Mengubah `text.characters` lewat plugin kadang tidak memperbarui tampilan kanvas dan ekspor (teks lama tetap tergambar). Solusi yang berhasil: ubah `growType` teks (mis. ke `fixed` atau `auto-height`), isi ulang `characters`, lalu kembalikan `growType` aslinya pada panggilan terpisah.
- Kloning puluhan papan dalam satu panggilan membuat Penpot macet ("Page Unresponsive"). Kerjakan per batch kecil (sekitar 10 papan).
- Memasukkan gambar ke Penpot: `uploadMediaUrl` gagal untuk alamat lokal (backend Penpot yang mengunduh). Cara yang berhasil: salin gambar ke clipboard (format PNG, alpha terjaga), tempel di kanvas, lalu pakai `fills[0].fillImage`-nya untuk persegi panjang lain. Hapus gambar tempelan dan bentuk sisa dari root halaman supaya layar awal tetap paling atas di Layers.
- Header TV adalah salinan komponen (`TV Header`): struktur tidak bisa diubah di salinan, ubah di komponen utama pada halaman `00 Design System` (halaman itu harus sedang aktif).
- Tab Penpot bisa ter-suspend sehingga MCP terputus; fokuskan tab untuk membangunkan.
- Halaman aktif Penpot bisa berpindah sendiri di tengah sesi (terjadi 2026-12-11, dari `01` ke `04`). Panggil `penpot.openPage(...)` di awal setiap langkah yang memakai `penpot.root`.
- Pindah tujuan interaksi: `i.remove()` lalu `shape.addInteraction(trigger, { type: 'navigate-to', destination: papan }, delay)`. Delay hanya untuk trigger `after-delay`.
- Kloning 5 papan per panggilan berjalan lancar pada 2026-12-11. Mengubah `characters` langsung tampil di ekspor untuk papan ID yang baru, jadi trik `growType` tidak dipakai.
- Pil bahasa `EN | ID`: papan anak `EN active` atau `ID active` berwarna oranye. Saat menduplikasi layar EN ke ID, pindahkan oranye ke `ID active` dan ubah teks `ID` ke `#002449`, `EN` ke `#b8cbe0`.