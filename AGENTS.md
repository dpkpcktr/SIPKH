# SIPKH — Sistem Informasi Pelaporan Kinerja Harian

Aplikasi satu bagian: **React (frontend) + Supabase (database & auth) + Cloudinary (penyimpanan
gambar)**. Tidak ada server Node sendiri — folder `backend/` Express sudah dihapus dan seluruh
data diambil langsung dari Supabase lewat `@supabase/supabase-js`.

- `frontend/` — React 19 + Vite + Tailwind CSS v4

## Menjalankan

```bash
npm run dev        # dari root — Vite di port 8443
npm run build      # build produksi
npm run preview    # pratinjau hasil build
```

Atau langsung dari foldernya: `cd frontend && npm run dev`.

Di dalam Figma Make, Vite dev server selalu berjalan pada `$PORT` (default 8443) dan hot reload
aktif otomatis — tidak perlu dijalankan manual.

### Variabel lingkungan

`frontend/.env` (gitignored) wajib berisi:

```
VITE_SUPABASE_URL=…
VITE_SUPABASE_ANON_KEY=…
```

Konfigurasi Cloudinary (cloud name & unsigned upload preset) ada di
`frontend/src/utils/cloudinary.js`.

## Key Files

- `frontend/src/App.jsx` — Root komponen, routing peran & halaman
- `frontend/src/main.jsx` — React entry point
- `frontend/src/index.css` — Global styles & Tailwind CSS import
- `frontend/src/supabaseClient.js` — Inisialisasi klien Supabase
- `frontend/src/context/AppContext.jsx` — **Satu-satunya lapisan data.** Seluruh query
  Supabase, unggah Cloudinary, auth, dan state bersama antar peran ada di sini
- `frontend/src/supabase/skema.js` — Sumber tunggal nama tabel/kolom, `DAFTAR_BIDANG`,
  `PERAN`, dan pembentuk email dari NIP
- `frontend/src/pages/` — Login, AdminDashboard, PegawaiDashboard, KabagDashboard,
  SekretarisDashboard
- `frontend/src/components/` — Komponen UI yang dipakai ulang
- `frontend/src/utils/` — cloudinary, gambar (kompresi), generatePDF, date, sanitizeHtml
- `frontend/src/data/navigasi.js` — Konfigurasi menu sidebar per peran (bukan data laporan)
- `frontend/vite.config.ts` — Konfigurasi Vite (infrastruktur Figma Make)

## Aturan data

Tidak ada data contoh di dalam kode. Setiap dashboard **wajib** memetakan hasil query Supabase
dan menampilkan empty state bila kosong — jangan pernah menambahkan array dummy sebagai
pengisi tampilan.

Kolom `profiles.bidang` bertipe teks bebas dan dicocokkan dengan perbandingan string persis.
Nilainya harus berasal dari `DAFTAR_BIDANG`; nama yang tidak sama persis akan memutus relasi
Kepala Bidang ↔ Pegawai.

## Styling

Proyek ini memakai **Tailwind CSS v4**. Gunakan utility class langsung di JSX. Tailwind dimuat
lewat Vite plugin — tidak perlu konfigurasi PostCSS.

Desain UI sudah final. Jangan mengubah class Tailwind, inline style, atau struktur HTML kecuali
diminta secara eksplisit.
