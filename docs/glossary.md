# Glosarium Bisnis — BTB Legacy

Daftar istilah resmi yang dipakai konsisten di spesifikasi, desain UI/UX, CMS, dan dokumentasi teknis.

| Istilah | Definisi | Catatan Pemakaian |
| --- | --- | --- |
| **Standing TV** | Layar digital portrait 9:16 (1080×1920) touchscreen di area sekolah yang menjalankan mode idle slideshow dan mode interaktif 6 menu. | Selalu gunakan "Standing TV" pada teks UI staf/pengunjung. Istilah `kiosk` hanya dipakai di kode, route (`/kiosk`), dan nama scope internal. |
| **Mode Idle** | Keadaan Standing TV saat tidak disentuh selama ≥60 detik (+10 detik peringatan); memutar slideshow otomatis dari playlist CMS. | Sentuhan pertama berpindah ke Mode Interaktif; reset idle menghapus seluruh state pengunjung. |
| **Mode Interaktif** | Keadaan Standing TV saat pengunjung menavigasi 6 menu, koleksi, angkatan, dan detail entri secara langsung lewat sentuhan. | Seluruh tombol diletakkan di 2/3 bawah layar (≥96×96 px). |
| **Galeri HP** | Permukaan web responsif (`/gallery`) yang dibuka pengunjung di ponsel setelah memindai QR code dari Standing TV. | Nonaktif secara default hingga sekolah mengaktifkan flag dan menyetujui konten berizin `gallery`. |
| **QR Kontekstual** | QR code di Standing TV yang mengarah langsung ke halaman Galeri HP yang setara dengan layar yang sedang dibuka (Home, menu, koleksi, angkatan, atau entri). | Jika entri tidak berizin `gallery`, QR otomatis turun ke halaman koleksi induknya. |
| **CMS (Content Management System)** | Aplikasi web privat (`/admin`) berbahasa Indonesia bagi staf sekolah untuk menyusun, meninjau, menerbitkan, dan menarik konten serta mengatur playlist. | Hanya dapat diakses lewat jaringan/VPN sekolah dengan login OIDC. |
| **Editor** | Peran staf CMS yang berhak membuat/mengedit draf dwibahasa, menambah angkatan, mengelola media draf, dan mengajukan review. | Tidak memiliki hak publikasi atau pengelolaan playlist. |
| **Publisher** | Peran staf CMS yang berhak meninjau draf, mencatat bukti persetujuan per kanal, menerbitkan, mengembalikan draf, mencabut izin, mengarsipkan, memulihkan draf, dan mengatur playlist. | Penanggung jawab akhir atas kelayakan dan izin tayang konten. |
| **Koleksi Editorial** | Sub-menu di bawah 6 kategori utama yang diisi langsung oleh Editor (total 29 koleksi pada P0/P1). | Berbeda dengan tampilan angkatan dinamis (*Alumni by Graduation Year* & *Find Your Year*). |
| **Angkatan (Cohort)** | Kelompok lulusan sekolah dengan label resmi (mis. `2005/2006`) yang dipetakan ke satu tahun kelulusan numerik (`2006`). | Digunakan sebagai filter bersama pada *Find Your Year*, *Alumni by Graduation Year*, dan *Class Photos*. |
| **Entri (Entry)** | Satu unit konten arsip (cerita, album foto, timeline, profil, penghargaan, pesan, perbandingan *Then & Now*, atau video P1) yang memiliki satu koleksi utama dan satu `slug` unik. | Mendukung konten dwibahasa EN & ID. |
| **Izin Kanal (Channel Grant / Scope)** | Persetujuan tayang per versi konten (`content_version`) yang dicatat Publisher beserta referensi bukti izin privat: `kiosk` (Standing TV), `gallery` (Galeri HP), dan `name_search` (Pencarian Nama P1). | Setiap kanal dapat diaktifkan atau dicabut terpisah; mencabut `kiosk` menarik seluruh kanal. |
| **Tarik Tayang (Revoke)** | Tindakan Publisher mencabut izin satu kanal atau seluruh kanal suatu entri yang sedang tayang. | Permintaan baru langsung ditolak; layar aktif wajib bersih dalam ≤60 detik. |
| **P0 (Pilot)** | Cakupan rilis perdana untuk uji coba resmi di sekolah (6 menu, Touchscreen TV + idle, Galeri HP + QR, dwibahasa EN/ID, CMS & izin kanal). | Prioritas `Must` pada Spec G1. |
| **P1 (Tahap Lanjutan)** | Cakupan fitur lanjutan di balik *feature flag* (default mati): *Then & Now*, *Video Memories*, dan *Search Alumni by Name*. | Dirilis setelah pilot P0 stabil dan disetujui sekolah. |
| **Data Pribadi (`[PII]`)** | Informasi yang dapat mengidentifikasi individu (nama, foto wajah, angkatan, profil alumni/siswa/guru, kueri pencarian nama). | Tunduk pada prinsip persetujuan, minimisasi, dan hak penarikan sesuai UU PDP. |