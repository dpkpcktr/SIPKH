import { compactDate } from './date'

// Dipisah dari generatePDF.js supaya nama berkas bisa dihitung tanpa ikut
// memuat jsPDF — generator PDF-nya di-import dinamis saat dibutuhkan saja.
export function namaBerkasLaporan(laporan = {}) {
  const bidang = (laporan.division ?? 'Bidang')
    .replace(/[^\w\s]/g, '')
    .trim()
    .replace(/\s+/g, '_')
  const tanggal = laporan.iso ? compactDate(String(laporan.iso).slice(0, 10)) : 'tanpa_tanggal'
  return `Laporan_${bidang}_${tanggal}.pdf`
}
