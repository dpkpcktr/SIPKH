import { jsPDF } from 'jspdf'
import { htmlToPlainText } from './htmlToText'
import { formatTanggalPanjang } from './date'
import { namaBerkasLaporan } from './namaBerkas'

export { namaBerkasLaporan }

// Generator dokumen PDF "Laporan Rekapitulasi Kinerja Harian Bidang".
// Format A4 potret, meniru tata letak dokumen resmi pemerintah.
//
// Bentuk data masukan (hasil mapLaporanBidang):
//   { division, lead, leadNip, iso, summary }
//
// Dokumen ini khusus untuk Bapak Sekretaris, jadi isinya murni teks:
// kop surat, metadata, dan rangkuman yang diketik Kepala Bidang.
//
// Field `detail` (lampiran bukti kinerja beserta NIP, nama, dan keterangan staf)
// SENGAJA tidak dipakai di sini. Lampiran hanya alat bantu internal Kepala Bidang
// untuk menyusun rangkuman, dan tetap dapat dilihat pada dashboard Kabag.

const NAMA_DINAS = 'DINAS PERUMAHAN, KAWASAN PERMUKIMAN, CIPTA KARYA, DAN TATA RUANG'
const JUDUL = 'LAPORAN REKAPITULASI KINERJA HARIAN BIDANG'

const LEBAR = 210
const TINGGI = 297
const MARGIN = 18
const LEBAR_KONTEN = LEBAR - MARGIN * 2
const TENGAH = LEBAR / 2

const TINGGI_BARIS = 5.4
const JEDA_PARAGRAF = 2.2
const BATAS_BAWAH = TINGGI - 28
const Y_HALAMAN_BARU = 24

function kopSurat(doc) {
  let y = 18

  doc.setFont('helvetica', 'normal')
  doc.setFontSize(10)
  doc.text('PEMERINTAH DAERAH', TENGAH, y, { align: 'center' })
  y += 6

  doc.setFont('helvetica', 'bold')
  doc.setFontSize(12)
  for (const baris of doc.splitTextToSize(NAMA_DINAS, LEBAR_KONTEN)) {
    doc.text(baris, TENGAH, y, { align: 'center' })
    y += 5.6
  }

  // Garis ganda tebal-tipis, pola standar kop surat instansi.
  y += 1.5
  doc.setLineWidth(0.9)
  doc.line(MARGIN, y, LEBAR - MARGIN, y)
  doc.setLineWidth(0.2)
  doc.line(MARGIN, y + 1.4, LEBAR - MARGIN, y + 1.4)

  return y + 12
}

function judulDokumen(doc, y) {
  doc.setFont('helvetica', 'bold')
  doc.setFontSize(12)
  doc.text(JUDUL, TENGAH, y, { align: 'center' })

  const lebarJudul = doc.getTextWidth(JUDUL)
  doc.setLineWidth(0.4)
  doc.line(TENGAH - lebarJudul / 2, y + 1.6, TENGAH + lebarJudul / 2, y + 1.6)

  return y + 11
}

function blokMetadata(doc, y, laporan) {
  const baris = [
    ['Bidang', laporan.division ?? '-'],
    ['Kepala Bidang', laporan.lead ?? '-'],
    ['NIP Kepala Bidang', laporan.leadNip ?? '-'],
    ['Tanggal Laporan', formatTanggalPanjang(laporan.iso) || '-'],
  ]

  const xLabel = MARGIN
  const xPemisah = MARGIN + 40
  const xNilai = MARGIN + 44

  doc.setFontSize(10)
  for (const [label, nilai] of baris) {
    doc.setFont('helvetica', 'normal')
    doc.text(label, xLabel, y)
    doc.text(':', xPemisah, y)

    doc.setFont('helvetica', 'bold')
    const nilaiBaris = doc.splitTextToSize(String(nilai), LEBAR - xNilai - MARGIN)
    doc.text(nilaiBaris, xNilai, y)
    y += TINGGI_BARIS * nilaiBaris.length
  }

  return y + 5
}

// Isi utama dokumen: uraian yang ditulis Kepala Bidang.
//
// Teks dipecah dua tahap. Pertama per baris yang benar-benar diketik Kabag
// (htmlToPlainText mengubah tiap paragraf editor menjadi "\n"), lalu tiap
// paragraf dibungkus splitTextToSize agar tidak melewati margin. Dua tahap ini
// perlu supaya struktur paragraf tetap utuh dan tidak menyatu jadi satu blok.
function blokUraianBidang(doc, y, ringkasan) {
  if (y > TINGGI - 45) {
    doc.addPage()
    y = Y_HALAMAN_BARU
  }

  doc.setFont('helvetica', 'bold')
  doc.setFontSize(11)
  doc.text('URAIAN LAPORAN BIDANG', MARGIN, y)
  doc.setLineWidth(0.3)
  doc.line(MARGIN, y + 1.6, MARGIN + doc.getTextWidth('URAIAN LAPORAN BIDANG'), y + 1.6)
  y += 8

  doc.setFont('helvetica', 'normal')
  doc.setFontSize(10)

  const isi = htmlToPlainText(ringkasan) || 'Tidak ada uraian yang disertakan.'
  const paragraf = isi.split('\n')

  paragraf.forEach((teks, i) => {
    // Baris kosong tetap dihormati sebagai jeda antarparagraf.
    if (!teks.trim()) {
      y += JEDA_PARAGRAF
      return
    }

    for (const baris of doc.splitTextToSize(teks, LEBAR_KONTEN)) {
      if (y > BATAS_BAWAH) {
        doc.addPage()
        y = Y_HALAMAN_BARU
      }
      doc.text(baris, MARGIN, y)
      y += TINGGI_BARIS
    }

    if (i < paragraf.length - 1) y += JEDA_PARAGRAF
  })

  return y + 6
}

function blokTandaTangan(doc, y, laporan) {
  // Blok tanda tangan butuh ± 42mm; pindah halaman bila ruang tidak cukup.
  if (y > TINGGI - 60) {
    doc.addPage()
    y = Y_HALAMAN_BARU
  }

  const x = LEBAR - MARGIN
  doc.setFont('helvetica', 'normal')
  doc.setFontSize(10)
  doc.text(formatTanggalPanjang(laporan.iso), x, y, { align: 'right' })
  y += TINGGI_BARIS
  doc.text(`Kepala ${laporan.division ?? 'Bidang'}`, x, y, { align: 'right' })

  y += 24
  doc.setFont('helvetica', 'bold')
  const nama = laporan.lead ?? '-'
  doc.text(nama, x, y, { align: 'right' })

  const lebarNama = doc.getTextWidth(nama)
  doc.setLineWidth(0.2)
  doc.line(x - lebarNama, y + 1.2, x, y + 1.2)

  if (laporan.leadNip) {
    y += 5.2
    doc.setFont('helvetica', 'normal')
    doc.setFontSize(9)
    doc.text(`NIP. ${laporan.leadNip}`, x, y, { align: 'right' })
  }
}

function catatanKaki(doc) {
  const jumlah = doc.getNumberOfPages()
  for (let i = 1; i <= jumlah; i += 1) {
    doc.setPage(i)
    doc.setFont('helvetica', 'normal')
    doc.setFontSize(8)
    doc.setTextColor(120)
    doc.text('Dokumen dihasilkan otomatis oleh SIPKH', MARGIN, TINGGI - 10)
    doc.text(`Halaman ${i} dari ${jumlah}`, LEBAR - MARGIN, TINGGI - 10, { align: 'right' })
    doc.setTextColor(0)
  }
}

/** Membangun dokumen PDF laporan bidang dan mengembalikan instance jsPDF. */
export function buatLaporanBidangPDF(laporan = {}) {
  const doc = new jsPDF({ unit: 'mm', format: 'a4', orientation: 'portrait' })

  doc.setProperties({
    title: `${JUDUL} — ${laporan.division ?? ''}`.trim(),
    subject: 'Laporan Rekapitulasi Kinerja Harian Bidang',
    author: laporan.lead ?? 'SIPKH',
    creator: 'SIPKH — Sistem Informasi Pelaporan Kinerja Harian',
  })

  let y = kopSurat(doc)
  y = judulDokumen(doc, y)
  y = blokMetadata(doc, y, laporan)
  y = blokUraianBidang(doc, y, laporan.summary)
  blokTandaTangan(doc, y, laporan)
  catatanKaki(doc)

  return doc
}

/** Blob URL untuk pratinjau di dalam <iframe>. Pemanggil wajib me-revoke. */
export function urlPratinjauPDF(laporan) {
  const blob = buatLaporanBidangPDF(laporan).output('blob')
  return URL.createObjectURL(blob)
}

/** Membuka PDF di tab baru. Blob sengaja tidak di-revoke agar tab tetap valid. */
export function bukaLaporanPDF(laporan) {
  const blob = buatLaporanBidangPDF(laporan).output('blob')
  window.open(URL.createObjectURL(blob), '_blank', 'noopener')
}

/** Mengunduh berkas .pdf langsung. */
export function unduhLaporanPDF(laporan) {
  buatLaporanBidangPDF(laporan).save(namaBerkasLaporan(laporan))
}
