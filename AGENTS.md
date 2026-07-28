# SIPKH — Sistem Informasi Pelaporan Kinerja Harian

Monorepo sederhana dengan dua bagian terpisah:

- `frontend/` — React + Vite + Tailwind CSS v4 (aplikasi Figma Make)
- `backend/` — Node.js + Express 5, mock API dengan data in-memory

## Menjalankan

Backend dan frontend dijalankan terpisah, masing-masing punya `package.json` sendiri.

```bash
npm run dev:frontend    # dari root — Vite di port 8443
npm run dev:backend     # dari root — Express di port 4000
```

Atau langsung dari foldernya: `cd frontend && npm run dev`.

Di dalam Figma Make, Vite dev server selalu berjalan pada `$PORT` (default 8443) dan hot reload
aktif otomatis — tidak perlu dijalankan manual.

## Key Files

### Frontend
- `frontend/src/App.jsx` - Root komponen, routing peran & halaman
- `frontend/src/main.jsx` - React entry point
- `frontend/src/index.css` - Global styles & Tailwind CSS import
- `frontend/src/context/AppContext.jsx` - State bersama antar peran
- `frontend/src/pages/` - Login, PegawaiDashboard, KabagDashboard, SekretarisDashboard
- `frontend/src/components/` - Komponen UI yang dipakai ulang
- `frontend/vite.config.ts` - Konfigurasi Vite (infrastruktur Figma Make)

### Backend
- `backend/server.js` - Entry point Express, middleware, pendaftaran rute
- `backend/data/mockData.js` - Data in-memory (users, laporan_pegawai, laporan_bidang)
- `backend/routes/` - auth, laporanPegawai, laporanBidang, laporanSekretaris
- `backend/README.md` - Dokumentasi endpoint & akun demo

## Styling

Proyek ini memakai **Tailwind CSS v4**. Gunakan utility class langsung di JSX. Tailwind dimuat
lewat Vite plugin — tidak perlu konfigurasi PostCSS.

Desain UI sudah final. Jangan mengubah class Tailwind, inline style, atau struktur HTML kecuali
diminta secara eksplisit.
