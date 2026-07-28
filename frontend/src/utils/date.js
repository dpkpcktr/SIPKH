const MONTHS_ID = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des']
const MONTHS_ID_PANJANG = ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember']
const HARI_ID = ['Minggu', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu']

const pad = (n) => String(n).padStart(2, '0')
const isoDari = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`

/** Tanggal hari ini menurut waktu lokal — bukan UTC, agar tidak meleset di WIB. */
export function todayIso() {
  return isoDari(new Date())
}

/** Tanggal pertama dan terakhir bulan berjalan, untuk nilai awal filter rentang. */
export function awalBulanIso() {
  const d = new Date()
  return isoDari(new Date(d.getFullYear(), d.getMonth(), 1))
}

export function akhirBulanIso() {
  const d = new Date()
  return isoDari(new Date(d.getFullYear(), d.getMonth() + 1, 0))
}

/** "2026-07-27" → "27 Juli 2026" — bentuk resmi untuk dokumen PDF. */
export function formatTanggalPanjang(iso) {
  if (!iso) return ''
  const [year, month, day] = String(iso).slice(0, 10).split('-')
  return `${parseInt(day, 10)} ${MONTHS_ID_PANJANG[parseInt(month, 10) - 1]} ${year}`
}

/** "2026-07-27" → "Senin, 27 Juli 2026". */
export function formatTanggalLengkap(iso = todayIso()) {
  const [year, month, day] = String(iso).slice(0, 10).split('-')
  const d = new Date(Number(year), Number(month) - 1, Number(day))
  return `${HARI_ID[d.getDay()]}, ${formatTanggalPanjang(iso)}`
}

export function formatDisplayDate(iso) {
  if (!iso) return ''
  const [year, month, day] = iso.split('-')
  return `${parseInt(day, 10)} ${MONTHS_ID[parseInt(month, 10) - 1]} ${year}`
}

export function compactDate(iso) {
  const [year, month, day] = iso.split('-')
  return `${day}${month}${year}`
}

/** "2026-07-25T08:12:00.000Z" → "25 Jul 2026 · 15:12" (waktu lokal). */
export function formatDateTime(isoDateTime, fallbackDate = '') {
  if (!isoDateTime) return formatDisplayDate(fallbackDate)
  const d = new Date(isoDateTime)
  if (Number.isNaN(d.getTime())) return formatDisplayDate(fallbackDate)
  return `${formatDisplayDate(isoDari(d))} · ${pad(d.getHours())}:${pad(d.getMinutes())}`
}

/** Jam-menit lokal, mis. "15:42 WIB". */
export function jamMenit(isoDateTime) {
  if (!isoDateTime) return ''
  const d = new Date(isoDateTime)
  if (Number.isNaN(d.getTime())) return ''
  return `${pad(d.getHours())}:${pad(d.getMinutes())} WIB`
}

/** Tahun-bulan berjalan, format "YYYY-MM". */
export function bulanBerjalan() {
  const d = new Date()
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}`
}

/** "Juli 2026" — label periode pada judul dan kartu statistik. */
export function namaBulanTahun() {
  const d = new Date()
  return `${MONTHS_ID_PANJANG[d.getMonth()]} ${d.getFullYear()}`
}

/** Sapaan sesuai jam setempat: pagi / siang / sore / malam. */
export function salamWaktu() {
  const jam = new Date().getHours()
  if (jam < 11) return 'pagi'
  if (jam < 15) return 'siang'
  if (jam < 19) return 'sore'
  return 'malam'
}

/** Pekan ke-berapa dalam bulan (0–4) untuk sebuah tanggal ISO. */
export function pekanKe(iso) {
  const hari = parseInt(String(iso).slice(8, 10), 10)
  if (Number.isNaN(hari)) return 0
  return Math.min(4, Math.floor((hari - 1) / 7))
}
