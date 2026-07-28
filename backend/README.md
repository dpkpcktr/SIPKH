# SIPKH Mock API

Mock backend untuk **Sistem Informasi Pelaporan Kinerja Harian (SIPKH)**.
Node.js + Express 5 + CORS, dengan data **in-memory** (belum ada database).

> Semua data disimpan di array JavaScript. Setiap kali server di-restart, data kembali ke kondisi awal.

## Setup

```bash
cd backend
npm install          # express, cors, nodemon
npm run dev          # nodemon — auto-reload saat file berubah
npm start            # node biasa
```

Server berjalan di `http://localhost:4000` (ubah lewat env `PORT`).

## Struktur

```
backend/
├── server.js                    # entry point, middleware, mounting rute
├── package.json
├── data/mockData.js             # users, laporan_pegawai, laporan_bidang, bidang
└── routes/
    ├── auth.js                  # /api/auth
    ├── laporanPegawai.js        # /api/laporan/pegawai
    ├── laporanBidang.js         # /api/laporan/bidang
    └── laporanSekretaris.js     # /api/laporan/sekretaris
```

## Akun Demo

Tepat satu akun per peran. `laporan_pegawai` dan `laporan_bidang` sengaja dimulai **kosong** —
semua isi tabel muncul dari hasil input Anda sendiri.

| Role       | NIP                  | Password        | Unit kerja                                 |
|------------|----------------------|-----------------|--------------------------------------------|
| pegawai    | 198604122010012011   | pegawai123      | 4 — Bidang Penataan Bangunan dan Lingkungan |
| kabag      | 197305181998032005   | kabag123        | 4 — Bidang Penataan Bangunan dan Lingkungan |
| sekretaris | 196811121994031006   | sekretaris123   | —                                          |

Pegawai dan Kabag sengaja berada pada unit yang sama agar alur
Pegawai → Kabag → Sekretaris bisa diuji utuh hanya dengan akun-akun di atas.

## Unit Kerja

Tepat empat unit mengirim laporan kepada Sekretaris. Daftarnya di
`data/mockData.js` dan menjadi satu-satunya sumber kebenaran — frontend
mengambilnya lewat `GET /api/bidang`, tidak ada nama unit yang di-hardcode di UI.

| id | Nama                                     |
|----|------------------------------------------|
| 1  | Sub Bagian Umum                          |
| 2  | Sub Bagian Program dan Keuangan          |
| 3  | Bidang Penataan Ruang dan Pertanahan     |
| 4  | Bidang Penataan Bangunan dan Lingkungan  |

## Endpoint

### `POST /api/auth/login`
```json
{ "nip": "197305181998032005", "password": "kabag123" }
```
→ `200` objek user **tanpa password** · `401` kredensial salah · `400` field kosong.

### `POST /api/laporan/pegawai`
```json
{
  "nip_pegawai": "198604122010012011",
  "tanggal": "2026-07-24",
  "uraian_tugas": "<b>Inspeksi drainase</b><ol><li>Survei</li><li>Rekomendasi</li></ol>",
  "photos": ["survey_01.jpg"]
}
```
→ `201` laporan baru dengan `status: "Pending Review"`.

`uraian_tugas` berupa **HTML** dari rich text editor (`<b>`, `<i>`, `<ol><li>`). Tag dan atribut
berbahaya (`<script>`, `on*=`, `javascript:`) dibuang sebelum disimpan; frontend membersihkan
sekali lagi dengan daftar-izin saat merender. Uraian yang secara teks kosong — misal
`<div><br></div>` — ditolak `400`. `photos` opsional, maksimal 5 nama berkas.

### `GET /api/laporan/pegawai/:nip`
Riwayat laporan pegawai, terbaru dulu. Filter opsional: `?start=2026-07-01&end=2026-07-31`.

### `GET /api/laporan/bidang`
Laporan bidang yang sudah dikompilasi. Filter opsional `?bidang_id=2` (riwayat milik satu
Kabag) dan `?status=Pending Review`. Setiap baris memuat `detail_laporan` — uraian staf
lengkap beserta `nama_pegawai` — sehingga generator PDF di frontend punya seluruh data
untuk membangun tabelnya. `?bidang_id` yang tidak dikenal → `404`.

### `GET /api/laporan/bidang/:bidang_id/pending`
Uraian tugas staf pada satu bidang yang masih `Pending Review` — antrean review Kabag.
Setiap baris disertai `nama_pegawai`; respons juga memuat `jumlah_pegawai` bidang tersebut
untuk menghitung kepatuhan.

### `POST /api/laporan/bidang/compile`
```json
{ "bidang_id": 2, "laporan_ids": [2, 4, 8], "ringkasan": "Capaian bidang…", "tanggal": "2026-07-24" }
```
Membuat laporan bidang baru (`status_sekretaris: "Pending Review"`) **dan** mengubah status
laporan staf terpilih menjadi `Compiled`, sehingga hilang dari antrean pending Kabag.
`tanggal` opsional — default hari ini. → `403` bila ada laporan milik bidang lain.

### `GET /api/laporan/sekretaris`
Seluruh laporan bidang terkompilasi + `statistik` siap pakai untuk stat card:
```json
{ "statistik": { "total": 3, "disetujui": 2, "menunggu_tinjauan": 1, "perlu_revisi": 0 }, "data": [ … ] }
```
Bentuknya identik dengan `GET /api/laporan/bidang` (keduanya memakai
`utils/laporanBidangView.js`): `nama_bidang`, `kepala_bidang`, `kepala_bidang_nip`,
`jumlah_laporan`, `detail_laporan`, `dibuat_pada` (waktu kompilasi), dan `kelengkapan` —
persentase pegawai bidang yang uraiannya ikut terkompilasi, dipakai untuk progress bar.
Filter opsional: `?status=Pending Review`. Statistik selalu dihitung dari seluruh laporan,
bukan dari hasil filter.

### `PATCH /api/laporan/sekretaris/:id`
```json
{ "status_sekretaris": "Approved" }
```
Nilai yang diterima: `Pending Review`, `Approved`, `Revision`.

### Utilitas
- `GET /api/bidang` — daftar bidang.
- `GET /api/health` — cek server hidup.

## CORS

Origin yang diizinkan: `localhost:5173` dan `localhost:8443` (juga varian `127.0.0.1`).
Frontend Vite proyek ini berjalan di **8443**; tambahkan origin lain di `server.js` bila perlu.

## Status

**Laporan pegawai:** `Pending Review` → `Approved` / `Revision` / `Compiled`
**Laporan bidang:** `Pending Review` → `Approved` / `Revision`
