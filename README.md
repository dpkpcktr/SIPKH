# SIPKH — Sistem Informasi Pelaporan Kinerja Harian

Aplikasi pelaporan kinerja harian pegawai Dinas PKPCKTR, dengan tiga peran:
**Pegawai** → **Kepala Bidang** → **Sekretaris**.

## Struktur Proyek

```
SIPKH/
├── frontend/          React + Vite + Tailwind CSS v4
│   ├── src/
│   │   ├── App.jsx
│   │   ├── main.jsx
│   │   ├── index.css
│   │   ├── components/     komponen UI dipakai ulang
│   │   ├── pages/          Login, Pegawai, Kabag, Sekretaris
│   │   ├── context/        AppContext — state bersama
│   │   ├── data/           data mock frontend
│   │   └── utils/
│   ├── public/
│   ├── index.html
│   ├── vite.config.ts
│   └── package.json
│
├── backend/           Node.js + Express 5 (mock API, data in-memory)
│   ├── server.js
│   ├── data/mockData.js
│   ├── routes/
│   ├── README.md      ← dokumentasi endpoint lengkap
│   └── package.json
│
├── package.json       launcher (tanpa dependensi)
├── AGENTS.md
└── README.md
```

Frontend dan backend benar-benar terpisah: masing-masing punya `package.json` dan
`node_modules` sendiri, sehingga dependensinya tidak bercampur.

## Instalasi

```bash
npm run install:all
```

Atau manual: `cd frontend && npm install`, lalu `cd backend && npm install`.

## Menjalankan

Butuh **dua terminal** karena keduanya adalah proses yang berjalan bersamaan.

```bash
# Terminal 1 — Backend, http://localhost:4000
npm run dev:backend

# Terminal 2 — Frontend, http://localhost:8443
npm run dev:frontend
```

Perintah lain: `npm run build` (build frontend), `npm run preview`, `npm run start:backend`.

## Status

Frontend **sudah tersambung** ke backend lewat `fetch` (`frontend/src/api/`). Semua data yang
tampil berasal dari Express, bukan state lokal — jadi **backend harus berjalan lebih dulu**,
kalau tidak semua tabel akan kosong dan kegagalan tercatat di console browser.

Data mock dimulai kosong; isi tabel muncul dari input Anda sendiri. Lihat
[backend/README.md](backend/README.md) untuk daftar endpoint dan akun demo.

Alur yang berjalan: Pegawai kirim uraian tugas (rich text) → masuk antrean Kepala Bidang →
Kabag kompilasi + ringkasan → laporan bidang tampil di dashboard Sekretaris → Approve/Return.
Laporan yang sudah dikirim tetap terlihat Kabag pada tabel "Riwayat Laporan Bidang Terkirim".

## Dokumen PDF

Laporan bidang dihasilkan sebagai PDF A4 sungguhan memakai `jspdf` + `jspdf-autotable`
(`frontend/src/utils/generatePDF.js`) — kop dinas, judul, metadata, ringkasan, tabel uraian
staf, blok tanda tangan, dan nomor halaman. Tombol "Lihat PDF" (Kabag) dan ikon dokumen
(Sekretaris) membuka pratinjau lalu dapat dibuka di tab baru.

Pustaka PDF di-`import()` dinamis, jadi ±433 kB itu baru diunduh saat dokumen pertama dibuka
dan tidak membebani muat awal aplikasi.
