# Perintah Project — BTB Legacy

| Atribut | Nilai |
| --- | --- |
| Versi | 0.2 (Selaras rute Standing TV, Galeri HP, & CI; menunggu review Tech Lead) |
| Tanggal | 15 Desember 2026 |
| Penyusun | Mai Sakurajima (SWE); sinkronisasi v0.2 oleh Tomoe Koga (BSA) |
| Acuan | `docs/specs/btb-legacy-p0.md` v1.1 (G1 Approved) |

Semua perintah dijalankan dari akar project dengan Node.js ≥ 20.9 (diuji pada Node 26.14.0 dan npm 11.21.3).

## 1. Persiapan

```bash
npm install
cp .env.example .env.local
```

Tidak ada perintah instalasi global. Bila npm menolak skrip instalasi paket (fitur `allowScripts`), setujui hanya untuk paket build tool:

```bash
npm install-scripts approve @tailwindcss/oxide
npm install-scripts approve esbuild
```

Untuk mencoba Galeri HP (`/gallery/*`) secara lokal, setel `GALLERY_ENABLED=true` di `.env.local` (default `false` sesuai BR-07).

## 2. Perintah Harian

| Tujuan | Perintah |
| --- | --- |
| Jalankan server pengembangan | `npm run dev` lalu buka `http://localhost:3000/kiosk/idle` |
| Build produksi | `npm run build` |
| Jalankan hasil build | `npm start` |
| Lint | `npm run lint` |
| Type check | `npm run typecheck` |
| Unit test | `npm test` |
| Unit test mode pantau | `npm run test:watch` |
| Cek penuh CI lokal | `npm run ci` (`typecheck` + `lint` + `test` + `build`) |

## 3. Rute yang Sudah Ada

| Permukaan | Rute | Keterangan |
| --- | --- | --- |
| Umum | `/` | Mengalihkan ke `/kiosk/idle` |
| Standing TV | `/kiosk/idle` | Mode idle Standing TV (slideshow atau layar merek) |
| Standing TV | `/kiosk` | Home interaktif 6 menu utama |
| Standing TV | `/kiosk/menu/[slug]` | Daftar koleksi satu menu utama |
| Standing TV | `/kiosk/menu/[slug]/[collection]` | Daftar entri dalam satu koleksi |
| Standing TV | `/kiosk/entry/[id]` | Halaman detail entri (album, timeline, atau template TV-43–TV-45) |
| Standing TV | `/kiosk/year` & `/kiosk/year/[year]` | Find Your Year & halaman angkatan |
| Standing TV API | `/kiosk/api/playlist` & `/kiosk/api/entries/[id]/status` | Cek playlist idle & status izin entri (`no-store`) |
| Galeri HP | `/gallery` | Home Galeri Online HP & tablet (aktif saat `GALLERY_ENABLED=true`) |
| Galeri HP | `/gallery/[slug]` & `/gallery/[slug]/[collection]` | Daftar koleksi & entri Galeri HP |
| Galeri HP | `/gallery/entry/[id]` | Detail entri Galeri HP |
| Galeri HP | `/gallery/year` | Filter angkatan & koleksi Galeri HP |
| Galeri HP API | `/gallery/api/entries/[id]/status` | Cek status izin kanal `gallery` |
| CMS Staf | `/admin/*` | Sedang dalam pengerjaan (lihat `docs/implementation/progress.md`) |

Tambahkan `?lang=id` untuk versi Bahasa Indonesia.

## 4. Belum Tersedia

Perintah berikut **belum ada** karena lapisan datanya belum dibuat, dan sengaja tidak ditulis agar tidak menyesatkan:

- migrasi database (`db/migrations/` belum ada),
- seed data,
- test API/E2E (milik QA).

CI GitHub Actions (`.github/workflows/ci.yml`) sudah aktif untuk `typecheck`, `lint`, `test`, `build`, dan audit.

Katalog dan konten saat ini dibaca lewat `CatalogRepository` (`lib/catalog/menus.ts`) dan `lib/content/repository.ts` (implementasi statis). Saat PostgreSQL siap, hanya implementasi repository yang berubah; lapisan UI tidak perlu disentuh.