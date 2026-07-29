const BULAN = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des']

export function tanggalHariIni() {
  const d = new Date()
  const pad = (n) => String(n).padStart(2, '0')
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`
}

export function formatTanggal(iso) {
  if (!iso) return '—'
  const [tahun, bulan, hari] = String(iso).slice(0, 10).split('-')
  return `${parseInt(hari, 10)} ${BULAN[parseInt(bulan, 10) - 1]} ${tahun}`
}

export function namaBerkasAman(nama) {
  return nama.normalize('NFKD').replace(/[^\w.-]+/g, '_').slice(-80)
}
