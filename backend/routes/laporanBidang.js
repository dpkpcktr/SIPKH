import { Router } from 'express'
import { users, bidang, laporan_pegawai, laporan_bidang, nextId } from '../data/mockData.js'
import { sanitizeHtml, teksPolos } from '../utils/sanitizeHtml.js'
import { enrichLaporanBidang, urutTerbaru, statistikLaporanBidang } from '../utils/laporanBidangView.js'
import { todayIso } from '../utils/tanggal.js'

const router = Router()

const nipsInBidang = (bidangId) => users.filter(u => u.role === 'pegawai' && u.bidang_id === bidangId).map(u => u.nip)
const namaPegawai = (nip) => users.find(u => u.nip === nip)?.nama ?? 'Tidak diketahui'

// GET /api/laporan/bidang — laporan bidang yang sudah dikompilasi.
// Opsional: ?bidang_id=2 untuk riwayat milik satu Kabag saja.
// Setiap baris memuat detail_laporan (foto + keterangan staf) sehingga generator
// PDF di frontend punya seluruh data yang dibutuhkan.
router.get('/', (req, res) => {
  const { bidang_id } = req.query

  if (bidang_id !== undefined && !bidang.some(b => b.id === Number(bidang_id))) {
    return res.status(404).json({ message: `Bidang dengan id ${bidang_id} tidak ditemukan.` })
  }

  const terpilih = laporan_bidang.filter(l => bidang_id === undefined || l.bidang_id === Number(bidang_id))
  const data = terpilih.map(enrichLaporanBidang).sort(urutTerbaru)

  res.json({ statistik: statistikLaporanBidang(terpilih), total: data.length, data })
})

// POST /api/laporan/bidang/compile — Kabag mengirim rangkuman yang ia tulis sendiri
// beserta laporan staf yang dipilih. Didaftarkan sebelum '/:bidang_id/staf'
// agar 'compile' tidak tertangkap sebagai parameter.
router.post('/compile', (req, res) => {
  const { bidang_id, laporan_ids, ringkasan, tanggal } = req.body ?? {}

  if (!bidang_id) {
    return res.status(400).json({ message: 'bidang_id wajib diisi.' })
  }

  // Rangkuman adalah isi utama laporan bidang, jadi wajib ada.
  const isiRingkasan = sanitizeHtml(ringkasan)
  if (!teksPolos(isiRingkasan)) {
    return res.status(400).json({ message: 'Rangkuman Laporan Bidang wajib diisi.' })
  }

  const bidangId = Number(bidang_id)
  if (!bidang.some(b => b.id === bidangId)) {
    return res.status(404).json({ message: `Bidang dengan id ${bidang_id} tidak ditemukan.` })
  }

  // Laporan staf bersifat pelengkap — rangkuman saja sudah cukup untuk dikirim.
  const ids = Array.isArray(laporan_ids) ? laporan_ids.map(Number) : []
  const anggota = nipsInBidang(bidangId)
  const terpilih = laporan_pegawai.filter(l => ids.includes(l.id))

  const tidakDitemukan = ids.filter(id => !terpilih.some(l => l.id === id))
  if (tidakDitemukan.length) {
    return res.status(404).json({ message: `Laporan tidak ditemukan: ${tidakDitemukan.join(', ')}.` })
  }

  // Cegah Kabag mengompilasi laporan milik bidang lain.
  const bukanAnggota = terpilih.filter(l => !anggota.includes(l.nip_pegawai))
  if (bukanAnggota.length) {
    return res.status(403).json({ message: `Laporan ${bukanAnggota.map(l => l.id).join(', ')} bukan milik bidang ini.` })
  }

  const laporan = {
    id: nextId(laporan_bidang),
    bidang_id: bidangId,
    tanggal: tanggal || todayIso(),
    ringkasan: isiRingkasan,
    laporan_ids: terpilih.map(l => l.id),
    dibuat_pada: new Date().toISOString(),
  }

  laporan_bidang.push(laporan)
  res.status(201).json({ message: 'Laporan bidang berhasil dikirim ke Sekretaris.', laporan })
})

// GET /api/laporan/bidang/:bidang_id/staf — seluruh bukti foto staf pada satu bidang.
// Tanpa status, tidak ada lagi "antrean pending"; Kabag melihat semuanya lalu
// menyaring berdasarkan tanggal. Opsional: ?tanggal=YYYY-MM-DD.
router.get('/:bidang_id/staf', (req, res) => {
  const bidangId = Number(req.params.bidang_id)
  const { tanggal } = req.query

  if (!bidang.some(b => b.id === bidangId)) {
    return res.status(404).json({ message: `Bidang dengan id ${req.params.bidang_id} tidak ditemukan.` })
  }

  const anggota = nipsInBidang(bidangId)
  const data = laporan_pegawai
    .filter(l => anggota.includes(l.nip_pegawai))
    .filter(l => !tanggal || l.tanggal === tanggal)
    .map(l => ({ ...l, nama_pegawai: namaPegawai(l.nip_pegawai) }))
    .sort((a, b) => b.tanggal.localeCompare(a.tanggal) || b.id - a.id)

  res.json({
    bidang_id: bidangId,
    jumlah_pegawai: anggota.length,
    total: data.length,
    data,
  })
})

export default router
