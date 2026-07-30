export const CLOUDINARY_CLOUD = 'kyhrhtow'
export const CLOUDINARY_PRESET = 'sipkh_uploads'

const ENDPOINT = `https://api.cloudinary.com/v1_1/${CLOUDINARY_CLOUD}/image/upload`

async function keBlob(dataUrl) {
  const res = await fetch(dataUrl)
  return res.blob()
}

/** Mengunggah satu gambar; mengembalikan secure_url dari Cloudinary. */
export async function unggahKeCloudinary(foto) {
  if (!foto?.data) return null
  if (!foto.data.startsWith('data:')) return foto.data

  const berkas = new FormData()
  berkas.append('file', await keBlob(foto.data), foto.nama || 'lampiran.jpg')
  berkas.append('upload_preset', CLOUDINARY_PRESET)

  const res = await fetch(ENDPOINT, { method: 'POST', body: berkas })
  const hasil = await res.json().catch(() => ({}))

  if (!res.ok || !hasil.secure_url) {
    throw new Error(hasil.error?.message || `Unggah ke Cloudinary gagal (HTTP ${res.status}).`)
  }
  return hasil.secure_url
}

/**
 * Mengunggah seluruh gambar secara paralel lewat Promise.all.
 * onProgress(selesai, total) dipanggil tiap satu berkas tuntas agar UI bisa
 * menampilkan "Mengunggah 3/5 foto…".
 */
export async function unggahBanyakKeCloudinary(fotos = [], onProgress) {
  const daftar = fotos.filter(f => f?.data)
  if (!daftar.length) return []

  let selesai = 0
  onProgress?.(0, daftar.length)

  const url = await Promise.all(daftar.map(async (foto) => {
    const hasil = await unggahKeCloudinary(foto)
    selesai += 1
    onProgress?.(selesai, daftar.length)
    return hasil
  }))

  return url.filter(Boolean)
}
