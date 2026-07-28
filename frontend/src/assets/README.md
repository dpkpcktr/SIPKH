# Aset gambar

## Logo resmi SIPKH

Letakkan berkas logo di folder ini dengan nama **`logo-sipkh`** dan salah satu
ekstensi berikut: `.svg`, `.png`, `.jpg`, `.jpeg`, atau `.webp`.

```
frontend/src/assets/logo-sipkh.png
```

Tidak ada kode yang perlu diubah setelahnya. `src/components/Logo.jsx`
mendeteksi berkas ini otomatis lewat `import.meta.glob`, lalu memakainya di:

- layar login (`src/pages/Login.jsx`) — tinggi `h-20`
- sidebar (`src/components/Sidebar.jsx`) — tinggi `h-14`

Selama berkas belum ada, komponen `Seal` (lambang ✦ lama) tetap ditampilkan
sebagai cadangan, sehingga aplikasi tidak pernah rusak.

**Catatan:** `.svg` paling disarankan agar logo tetap tajam di layar beresolusi
tinggi. Bila memakai PNG, sediakan lebar minimal ~400 px dengan latar transparan.
