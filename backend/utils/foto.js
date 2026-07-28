// Lampiran foto disimpan sebagai { nama, data } dengan data berupa data URL Base64.
// Nama berkas tetap dipertahankan supaya UI bisa menampilkan keterangan di bawah gambar.

export const MAKS_FOTO = 5

// ~4 MB per foto sudah sangat longgar; frontend mengecilkan gambar sebelum kirim.
const MAKS_PANJANG_DATA = 4 * 1024 * 1024

export function normalisasiFoto(photos) {
  if (!Array.isArray(photos)) return []

  return photos
    .map(p => {
      // Bentuk lama (hanya nama berkas) tetap diterima agar tidak memutus data lama.
      if (typeof p === 'string') return { nama: p, data: '' }
      if (!p || typeof p !== 'object') return null
      const nama = typeof p.nama === 'string' && p.nama.trim() ? p.nama.trim() : 'foto'
      const data = typeof p.data === 'string' ? p.data : ''
      return { nama, data }
    })
    .filter(p => p !== null)
    .filter(p => p.data === '' || (p.data.startsWith('data:image/') && p.data.length <= MAKS_PANJANG_DATA))
    .slice(0, MAKS_FOTO)
}
