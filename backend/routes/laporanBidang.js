import { Router } from 'express'
import { users, bidang, laporan_pegawai, laporan_bidang, nextId } from '../data/mockData.js'
import { sanitizeHtml, teksPolos } from '../utils/sanitizeHtml.js'
import { enrichLaporanBidang, urutTerbaru, statistikLaporanBidang } from '../utils/laporanBidangView.js'
import { todayIso } from '../utils/tanggal.js'

const router = Router()

const nipsInBidang = (bidangId) => users.filter(u => u.role === 'pegawai' && u.bidang_id === bidangId).map(u => u.nip)
const namaPegawai = (nip) => users.find(u => u.nip === nip)?.nama ?? 'Tidak diketahui'

// Menerima `bidang_id` (angka) maupun `bidang` (nama unit). Hanya empat unit
// resmi pada data mock yang bisa cocok, jadi nama di luar itu otomatis ditolak.
function resolveBidang(nilai) {
  if (nilai === undefined || nilai === null || nilai === '') return null
  const angka = Number(nilai)
  if (!Number.isNaN(angka)) return bidang.find(b => b.id === angka) ?? null
  const nama = String(nilai).trim().toLowerCase()
  return bidang.find(b => b.nama.toLowerCase() === nama) ?? null
}

// GET /api/laporan/bidang — laporan bidang yang sudah dikompilasi.
// Opsional: ?bidang_id=2 untuk riwayat milik satu Kabag saja.
router.get('/', (req, res) => {
  const { bidang_id } = req.query

  if (bidang_id !== undefined && !resolveBidang(bidang_id)) {
    return res.status(404).json({ message: `Bidang dengan id ${bidang_id} tidak ditemukan.` })
  }

  const terpilih = laporan_bidang.filter(l => bidang_id === undefined || l.bidang_id === Number(bidang_id))
  const data = terpilih.map(enrichLaporanBidang).sort(urutTerbaru)

  res.json({ statistik: statistikLaporanBidang(terpilih), total: data.length, data })
})

// POST /api/laporan/bidang/compile — Kabag mengirim rangkuman harian.
//
// Payload yang diproses HANYA: bidang (atau bidang_id), tanggal, nama_kabag,
// nip_kabag, dan rangkuman_teks. Tidak ada gambar Base64 di sini — PDF Sekretaris
// murni teks, dan lampiran staf tetap tersimpan pada laporan pegawai masing-masing.
//
// Laporan staf yang tercakup ditentukan server dari bidang + tanggal, lalu
// ditandai isCompiled: true agar terkunci dan hilang dari antrean Kabag.
router.post('/compile', (req, res) => {
  const { bidang: namaBidang, bidang_id, tanggal, nama_kabag, nip_kabag, rangkuman_teks, ringkasan } = req.body ?? {}

  const unit = resolveBidang(bidang_id ?? namaBidang)
  if (!unit) {
    return res.status(404).json({ message: 'Unit kerja tidak dikenali. Gunakan salah satu dari empat unit resmi.' })
  }

  // `ringkasan` diterima sebagai nama lama agar klien versi sebelumnya tidak putus.
  const isiRangkuman = sanitizeHtml(rangkuman_teks ?? ringkasan)
  if (!teksPolos(isiRangkuman)) {
    return res.status(400).json({ message: 'Rangkuman Laporan Bidang wajib diisi.' })
  }

  const tanggalLaporan = tanggal || todayIso()
  const anggota = nipsInBidang(unit.id)

  // Snapshot laporan staf yang ikut terkompilasi pada tanggal tersebut.
  const tercakup = laporan_pegawai.filter(
    l => anggota.includes(l.nip_pegawai) && l.tanggal === tanggalLaporan && !l.isCompiled,
  )
  tercakup.forEach(l => { l.isCompiled = true })

  const kabag = users.find(u => u.role === 'kabag' && u.bidang_id === unit.id)

  const laporan = {
    id: nextId(laporan_bidang),
    bidang_id: unit.id,
    tanggal: tanggalLaporan,
    // Identitas penanda tangan diambil dari payload, jatuh ke data akun bila kosong.
    nama_kabag: nama_kabag || kabag?.nama || null,
    nip_kabag: nip_kabag || kabag?.nip || null,
    rangkuman_teks: isiRangkuman,
    laporan_ids: tercakup.map(l => l.id),
    dibuat_pada: new Date().toISOString(),
  }

  laporan_bidang.push(laporan)
  res.status(201).json({
    message: 'Laporan bidang berhasil dikirim ke Sekretaris.',
    laporan,
    laporan_terkunci: tercakup.length,
  })
})

// GET /api/laporan/bidang/:bidang_id/staf — antrean laporan staf untuk Kabag.
//
// Penyaringan ketat: unit kerja Kabag, tanggal (default hari ini), dan hanya
// yang belum dikompilasi. Laporan yang sudah dirangkum tidak muncul lagi.
router.get('/:bidang_id/staf', (req, res) => {
  const unit = resolveBidang(req.params.bidang_id)
  if (!unit) {
    return res.status(404).json({ message: `Bidang dengan id ${req.params.bidang_id} tidak ditemukan.` })
  }

  const tanggal = req.query.tanggal || todayIso()
  const anggota = nipsInBidang(unit.id)

  const data = laporan_pegawai
    .filter(l => anggota.includes(l.nip_pegawai))
    .filter(l => l.tanggal === tanggal)
    .filter(l => !l.isCompiled)
    .map(l => ({ ...l, nama_pegawai: namaPegawai(l.nip_pegawai) }))
    .sort((a, b) => b.id - a.id)

  res.json({
    bidang_id: unit.id,
    nama_bidang: unit.nama,
    tanggal,
    jumlah_pegawai: anggota.length,
    total: data.length,
    data,
  })
})

export default router
