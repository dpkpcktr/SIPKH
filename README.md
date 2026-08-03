# SIPKH — Sistem Informasi Pelaporan Kinerja Harian

Aplikasi pelaporan kinerja harian pegawai Dinas PKPCKTR, dengan empat peran:
**Admin** (kelola akun) dan alur pelaporan **Pegawai** → **Kepala Bidang** → **Sekretaris**.

## Arsitektur

| Lapisan | Teknologi |
| --- | --- |
| Frontend | React 19 + Vite + Tailwind CSS v4 |
| Database & Auth | Supabase (PostgreSQL + Supabase Auth) |
| Penyimpanan gambar | Cloudinary (unsigned upload) |

Tidak ada server backend sendiri. Seluruh query berjalan langsung dari browser ke Supabase
melalui `@supabase/supabase-js`, dengan RLS sebagai pengaman akses.

## Struktur Proyek

```
SIPKH/
├── frontend/
│   ├── src/
│   │   ├── App.jsx
│   │   ├── main.jsx
│   │   ├── index.css
│   │   ├── supabaseClient.js   inisialisasi klien Supabase
│   │   ├── context/            AppContext — satu-satunya lapisan data
│   │   ├── supabase/skema.js   nama tabel/kolom, DAFTAR_BIDANG, PERAN
│   │   ├── pages/              Login, Admin, Pegawai, Kabag, Sekretaris
│   │   ├── components/         komponen UI dipakai ulang
│   │   ├── data/navigasi.js    konfigurasi menu sidebar
│   │   └── utils/              cloudinary, gambar, generatePDF, date, …
│   ├── public/
│   ├── index.html
│   ├── vite.config.ts
│   └── package.json
│
├── package.json       launcher (tanpa dependensi)
├── AGENTS.md
└── README.md
```

## Instalasi

```bash
npm run install:all
```

Atau manual: `cd frontend && npm install`.

## Konfigurasi

Buat `frontend/.env` (tidak ikut ter-commit):

```
VITE_SUPABASE_URL=https://<project>.supabase.co
VITE_SUPABASE_ANON_KEY=<anon key>
```

Cloud name dan unsigned upload preset Cloudinary diatur di
`frontend/src/utils/cloudinary.js`.

Tabel Supabase yang dipakai: `profiles`, `laporan_pegawai`, `laporan_bidang`. Nama kolomnya
terpusat di `frontend/src/supabase/skema.js` — ubah di sana bila skema berubah.

## Menjalankan

```bash
npm run dev        # http://localhost:8443
npm run build
npm run preview
```

