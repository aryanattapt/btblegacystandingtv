# Perintah Project — BTB Legacy

| Atribut | Nilai |
| --- | --- |
| Versi | 0.1 (draf awal, menunggu review Tech Lead) |
| Tanggal | 9 Desember 2026 |
| Penyusun | Mai Sakurajima (SWE) |
| Acuan | `docs/specs/btb-legacy-p0.md` v1.0 (G1 Approved) |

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

## 3. Rute yang Sudah Ada

| Rute | Keterangan |
| --- | --- |
| `/` | Mengalihkan ke `/kiosk/idle` |
| `/kiosk/idle` | Mode idle Standing TV (slideshow atau layar merek) |
| `/kiosk` | Home interaktif 6 menu utama |
| `/kiosk/menu/[slug]` | Daftar koleksi satu menu utama |

Tambahkan `?lang=id` untuk versi Bahasa Indonesia.

## 4. Belum Tersedia

Perintah berikut **belum ada** karena lapisan datanya belum dibuat, dan sengaja tidak ditulis agar tidak menyesatkan:

- migrasi database (`db/migrations/` belum ada),
- seed data,
- test API/E2E (milik QA),
- audit dependency dan secret scan otomatis (menyusul bersama CI).

Katalog saat ini dibaca dari `lib/catalog/menus.ts` lewat `CatalogRepository`. Saat PostgreSQL siap, hanya implementasi repository yang berubah; lapisan UI tidak perlu disentuh.
