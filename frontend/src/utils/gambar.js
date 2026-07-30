// Menyiapkan berkas lampiran sebelum diunggah ke Cloudinary.
//
// Gambar dikecilkan dan dikompresi lebih dulu, sehingga yang benar-benar
// terkirim selalu ringan. Karena itu batas pada berkas ASLI dibuat longgar —
// foto ponsel biasanya 2–8 MB dan tetap harus bisa diterima.

export const MAKS_FOTO = 5
export const MAKS_UKURAN_BERKAS = 10 * 1024 * 1024
export const MAKS_UKURAN_UNGGAH = 1024 * 1024

const MAKS_DIMENSI = 1280
const TINGKAT_KUALITAS = [0.72, 0.6, 0.45]

export const ALASAN_TERLALU_BESAR = 'terlalu besar'
export const ALASAN_BUKAN_GAMBAR = 'bukan gambar'

function ukuranDataUrl(dataUrl) {
  const base64 = dataUrl.slice(dataUrl.indexOf(',') + 1)
  return Math.round(base64.length * 0.75)
}

function bacaSatuFoto(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onerror = () => reject(new Error(`Gagal membaca berkas ${file.name}.`))

    reader.onload = () => {
      const img = new Image()
      img.onerror = () => resolve({ nama: file.name, data: '' })
      img.onload = () => {
        const skala = Math.min(1, MAKS_DIMENSI / Math.max(img.width, img.height))
        const lebar = Math.max(1, Math.round(img.width * skala))
        const tinggi = Math.max(1, Math.round(img.height * skala))

        const canvas = document.createElement('canvas')
        canvas.width = lebar
        canvas.height = tinggi

        const ctx = canvas.getContext('2d')
        ctx.fillStyle = '#ffffff'
        ctx.fillRect(0, 0, lebar, tinggi)
        ctx.drawImage(img, 0, 0, lebar, tinggi)

        // Turunkan kualitas bertahap sampai hasilnya di bawah batas unggah.
        let data = canvas.toDataURL('image/jpeg', TINGKAT_KUALITAS[0])
        for (let i = 1; i < TINGKAT_KUALITAS.length && ukuranDataUrl(data) > MAKS_UKURAN_UNGGAH; i += 1) {
          data = canvas.toDataURL('image/jpeg', TINGKAT_KUALITAS[i])
        }

        resolve({ nama: file.name, data })
      }
      img.src = reader.result
    }

    reader.readAsDataURL(file)
  })
}

/**
 * Menyaring lalu membaca berkas terpilih.
 * Mengembalikan { diterima, ditolak, berlebih } supaya pemanggil bisa
 * menampilkan alasan penolakan kepada pengguna.
 */
export async function bacaFotoSebagaiBase64(files, maks = MAKS_FOTO) {
  const ditolak = []
  const layak = []

  for (const berkas of Array.from(files ?? [])) {
    if (!berkas.type?.startsWith('image/')) {
      ditolak.push({ nama: berkas.name, alasan: ALASAN_BUKAN_GAMBAR })
      continue
    }
    if (berkas.size > MAKS_UKURAN_BERKAS) {
      ditolak.push({ nama: berkas.name, alasan: ALASAN_TERLALU_BESAR, ukuran: berkas.size })
      continue
    }
    layak.push(berkas)
  }

  const terpilih = layak.slice(0, maks)
  const diterima = await Promise.all(terpilih.map(bacaSatuFoto))

  return { diterima, ditolak, berlebih: layak.length - terpilih.length }
}

/** "1536000" → "1,5 MB" untuk pesan kesalahan. */
export function formatUkuran(byte) {
  if (!byte) return ''
  const mb = byte / (1024 * 1024)
  return mb >= 1 ? `${mb.toFixed(1).replace('.', ',')} MB` : `${Math.round(byte / 1024)} KB`
}
