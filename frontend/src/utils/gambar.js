// Mengubah berkas foto pilihan pengguna menjadi data URL Base64.
//
// Gambar dinormalkan ke JPEG dan dikecilkan lebih dulu: foto kamera ponsel bisa
// 4–8 MB, dan Base64 menambah ~33% lagi. Tanpa ini, body JSON gampang menembus
// batas server dan PDF hasil kompilasi jadi sangat berat.

export const MAKS_FOTO = 5
const MAKS_DIMENSI = 1280
const KUALITAS_JPEG = 0.72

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

export async function bacaFotoSebagaiBase64(files, maks = MAKS_FOTO) {
  const terpilih = Array.from(files ?? [])
    .filter(f => f.type?.startsWith('image/'))
    .slice(0, maks)

  return Promise.all(terpilih.map(bacaSatuFoto))
}
