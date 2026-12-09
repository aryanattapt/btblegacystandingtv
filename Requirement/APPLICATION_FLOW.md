# Application Flow Document — BTB Legacy

Draf v0.3. Aturan prioritas merujuk ke [PRD](PRD.md) dan payload serta status HTTP merujuk ke [TRD](TRD.md).

## 1. Standing TV non-touch

| Langkah | Layar | Perilaku |
| --- | --- | --- |
| 1 | Boot dan jam operasional | Perangkat portrait membuka `/kiosk/slideshow` melalui player/browser terkelola. |
| 2 | Pembuka dan playlist | Saat materi berizin tersedia, TV menampilkan pembuka berisi identitas BTB Legacy dan kategori arsip. Berikutnya TV memutar detail entri sesuai urutan CMS. Tampilkan judul, media, caption atau ringkasan, dan metadata yang tersedia. Default delapan detik per slide. QR Home galeri dan URL pendek tetap di posisi yang sama selama galeri tersedia. |
| 3 | Fallback | Jika tidak ada slide layak atau izin TV tidak bisa diverifikasi, TV menampilkan layar merek lokal. Coba ulang tiap 30 detik, lalu lanjutkan slideshow setelah kondisi pulih. |
| 4 | Galeri tidak tersedia | Saat playlist TV sehat dan galeri belum aktif atau tidak memiliki materi berizin, ganti panel QR dengan pesan galeri sementara tidak tersedia. |

## 2. Pindai QR dan jelajahi galeri HP

1. Pengunjung mengarahkan kamera HP ke QR pada TV dan membuka origin HTTPS galeri di browser.
2. Home `/gallery` menampilkan enam menu. Kartu membuka `/gallery/categories/:categorySlug` dan koleksi memakai `?collection=`. Tombol Find Your Year membuka Alumni Gallery dan mengarahkan fokus ke pemilih tahun.
3. Pilih label `2005/2006` untuk memfilter `?year=2006`. Gabungkan filter tahun dan koleksi bila perlu. All years melepas filter tahun. Clear filters menghapus semua filter aktif.
4. Pilih kartu untuk membuka `/gallery/entries/:entrySlug`. Tombol Back dan riwayat browser memulihkan filter serta posisi daftar bila masih tersedia. Dari tautan langsung, Back menuju kategori induk atau Home galeri.
5. Album memakai Previous/Next atau swipe dan menunjukkan caption serta nomor foto. Timeline menyusun catatan dari tahun terlama, menggunakan tanggal jika ada, dan meletakkan catatan tanpa tahun di akhir.

## 3. Media, pencarian, dan akses

- Pada P1, **Search by name** muncul di Alumni Gallery setelah kanal disetujui. Masukkan ≥3 karakter dan, bila diperlukan, pilih angkatan. Hasil memuat cerita berizin galeri dan pencarian dari Alumni Stories. Home dan reload membersihkan input serta hasil. Saat Back memulihkan hasil pada sesi aktif, periksa ulang izin sebelum menampilkannya.
- Video P1 mulai lewat Play. Pause dan seek tersedia. Navigasi keluar, penutupan halaman, atau pencabutan izin menghentikan media. Then & Now mengikuti urutan Before dan After di HP.
- Jika akses detail ditarik, galeri menampilkan “This item is no longer available” serta Back to gallery bila katalog aktif. Bila galeri dinonaktifkan, tampilkan state galeri tidak tersedia. Koneksi yang gagal menyediakan “Try again”.

## 4. CMS staf

| Langkah | Layar | Aksi staf dan respons |
| --- | --- | --- |
| 1 | Login staf | OIDC mengautentikasi akun yang terdaftar. Sesi berakhir meminta login ulang. Akun tidak aktif melihat pesan akses ditolak dan rujukan ke IT sekolah. |
| 2 | Daftar konten · `/admin/entries` | Staf memfilter status atau kategori. Buat draf membuka ruang kerja konten. Pemilih angkatan juga menyediakan Tambah angkatan untuk menyimpan label resmi jika diperlukan. |
| 3 | Draf dan unggah | Di ruang kerja yang sama, urutkan atau lepas aset dan isi teks alternatif serta caption. UI menampilkan progres dan kesalahan per aset, lalu menawarkan coba lagi. Pratinjau media menggunakan jalur privat. Draf tersimpan setelah konfirmasi server. |
| 4 | Review | Editor memilih Ajukan review, lalu melihat state Dalam review dengan isi hanya baca. Publisher membuka entri dari daftar konten pada sesi sendiri. Bukti per kanal menentukan apakah Terbitkan aktif. Publisher juga dapat memilih Kembalikan ke draf dan menulis catatan. |
| 5 | Kelola konten tayang | Publisher dapat menambah izin galeri atau pencarian pada versi yang sedang tayang, mencabut izin kanal, atau mengarsipkan seluruh entri. Konfirmasi menampilkan dampak pada TV, galeri HP, pencarian, atau playlist. Editor mengubah versi baru setelah publisher memulihkan arsip sebagai draf. |
| 6 | Playlist · `/admin/slideshow` | Publisher memilih entri tayang dengan gambar yang layak, mengurutkan, mengaktifkan atau menonaktifkan, lalu menyimpan. Preview mengikuti urutan aktif. |

### Transisi entri

```mermaid
stateDiagram-v2
    direction TB
    [*] --> draft
    draft --> in_review : Submit
    in_review --> draft : Return
    in_review --> published : Publish
    published --> published : Grant or revoke additional scope
    published --> archived : Archive or revoke TV
    archived --> draft : Restore draft
```

Satu ruang kerja menampilkan state yang sesuai dengan status, bukti persetujuan, dan peran sesi. Dialog dampak memakai komponen yang sama dengan isi sesuai tindakan dan kanal. Submit menahan isi untuk review. Bila perlu diedit, Publisher mengembalikan entri ke draf. Arsip yang dipulihkan memasuki versi konten baru dan perlu review ulang. Pencabutan galeri menghentikan akses detail HP serta penemuan melalui pencarian. Pencabutan hanya untuk pencarian menghapus penemuan lewat nama. Pencabutan TV menarik semua kanal entri.

## 5. Penanganan kondisi gagal

| Kondisi | Respons untuk pengunjung atau staf |
| --- | --- |
| Kategori atau filter menghasilkan nol entri | Tampilkan “No items to show” atau “No items for this year”, dengan aksi menghapus filter atau kembali. |
| Input pencarian nama terlalu pendek | Tampilkan instruksi minimal tiga karakter di dekat input. Permintaan ke server belum dikirim. |
| Entri hilang saat terbuka | Galeri menutup media dan menampilkan jalan kembali ke katalog. TV melewati slide yang ditarik, lalu memakai fallback bila semua slide tidak layak. |
| Gambar atau video gagal dimuat | Tetap tampilkan judul dan caption yang masih diizinkan. Tampilkan panel “Media unavailable”, aksi coba lagi, dan navigasi berikutnya yang relevan. |
| Koneksi gagal | Pada Standing TV, sembunyikan materi saat pengecekan gagal dan gunakan layar merek lokal. Pada galeri, tampilkan “The gallery is temporarily unavailable” serta “Try again”. Mode pasif mencoba kembali otomatis. |
| Unggah salah format atau terputus | Tunjukkan masalah pada baris unggah, pertahankan formulir draf dan media yang sudah tersimpan, dan izinkan unggah ulang. |
| Konten ditolak saat publish | Tandai syarat yang belum lengkap, misalnya izin kanal, media wajib, atau teks alternatif. Entitas tetap berada di review. |
| Penyimpanan berkonflik | Beri tahu bahwa data berubah dan tawarkan “Muat versi terbaru” sambil mempertahankan input lokal yang belum dikirim ulang. |
| Akses staf ditolak atau sesi berakhir | Tampilkan pesan akses yang sesuai. Setelah login ulang, arahkan kembali ke halaman asal yang masih diizinkan. Staf mengulang tindakan dengan data terbaru. |

Dokumen terkait [PRD](PRD.md) · [TRD](TRD.md) · [Desain UI/UX](UI_UX_DESIGN.md) · [Skema backend](BACKEND_SCHEMA.md)

