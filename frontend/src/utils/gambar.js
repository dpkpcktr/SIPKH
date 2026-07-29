// Mengubah berkas lampiran pilihan pengguna menjadi data URL Base64.
//
// Gambar dinormalkan ke JPEG dan dikecilkan lebih dulu supaya body JSON tidak
// membengkak. Namun pemeriksaan ukuran dilakukan pada berkas ASLI sebelum
// diproses — berkas di atas 1 MB langsung ditolak tanpa dibaca sama sekali.

export const MAKS_FOTO = 1
export const MAKS_UKURAN_BERKAS = 1024 * 1024 // 1 MB

const MAKS_DIMENSI = 1280
const KUALITAS_JPEG = 0.72

export const ALASAN_TERLALU_BESAR = 'terlalu besar'
export const ALASAN_BUKAN_GAMBAR = 'bukan gambar'

function bacaSatuFoto(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onerror = () => reject(new Error(`Gagal membaca berkas ${file.name}.`))

    reader.onload = () => {
      const img = new Image()
      // Berkas yang tidak bisa didekode tetap dicatat namanya, tanpa data gambar.
      img.onerror = () => resolve({ nama: file.name, data: '' })
      img.onload = () => {
        const skala = Math.min(1, MAKS_DIMENSI / Math.max(img.width, img.height))
        const lebar = Math.max(1, Math.round(img.width * skala))
        const tinggi = Math.max(1, Math.round(img.height * skala))

        const canvas = document.createElement('canvas')
        canvas.width = lebar
        canvas.height = tinggi

        const ctx = canvas.getContext('2d')
        // JPEG tidak mengenal transparansi — alas putih mencegah latar jadi hitam.
        ctx.fillStyle = '#ffffff'
        ctx.fillRect(0, 0, lebar, tinggi)
        ctx.drawImage(img, 0, 0, lebar, tinggi)

        resolve({ nama: file.name, data: canvas.toDataURL('image/jpeg', KUALITAS_JPEG) })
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
    // Pemeriksaan ukuran dilakukan SEBELUM konversi Base64.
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
