// Tanggal hari ini menurut zona waktu server (bukan UTC).
// new Date().toISOString() akan meleset satu hari untuk WIB saat lewat pukul 07:00 UTC.
export function todayIso() {
  const d = new Date()
  const pad = (n) => String(n).padStart(2, '0')
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`
}
