import { Router } from 'express'
import { laporan_pegawai, findUserByNip, nextId } from '../data/mockData.js'
import { normalisasiFoto } from '../utils/foto.js'
import { todayIso } from '../utils/tanggal.js'

const router = Router()

// Keterangan bersifat opsional dan disimpan sebagai teks polos — React meng-escape
// sendiri saat merender, jadi tidak perlu sanitasi HTML seperti dulu.
const MAKS_KETERANGAN = 2000

const bersihkanKeterangan = (nilai) =>
  typeof nilai === 'string' ? nilai.trim().slice(0, MAKS_KETERANGAN) : ''

// POST /api/laporan/pegawai — pegawai mengunggah bukti foto lapangan.
// Foto WAJIB; keterangan hanya pelengkap. Tidak ada status apa pun.
router.post('/', (req, res) => {
  const { nip_pegawai, tanggal, keterangan, photos } = req.body ?? {}

  if (!nip_pegawai) {
    return res.status(400).json({ message: 'nip_pegawai wajib diisi.' })
  }

  if (!findUserByNip(nip_pegawai)) {
    return res.status(404).json({ message: `Pegawai dengan NIP ${nip_pegawai} tidak ditemukan.` })
  }

  const foto = normalisasiFoto(photos)
  if (!foto.length) {
    return res.status(400).json({ message: 'Minimal satu bukti foto lapangan wajib diunggah.' })
  }

  const laporan = {
    id: nextId(laporan_pegawai),
    nip_pegawai,
    // Tanpa tanggal eksplisit, pakai tanggal hari ini menurut waktu server.
    tanggal: tanggal || todayIso(),
    keterangan: bersihkanKeterangan(keterangan),
    photos: foto,
    dibuat_pada: new Date().toISOString(),
  }

  laporan_pegawai.push(laporan)
  res.status(201).json({ message: 'Bukti foto lapangan berhasil dikirim.', laporan })
})

// PUT /api/laporan/pegawai/:id — pegawai memperbaiki laporannya sendiri.
// Tanpa status, tidak ada lagi penguncian setelah dikompilasi.
router.put('/:id', (req, res) => {
  const { nip_pegawai, keterangan, photos, tanggal } = req.body ?? {}

  const laporan = laporan_pegawai.find(l => l.id === Number(req.params.id))
  if (!laporan) {
    return res.status(404).json({ message: `Laporan dengan id ${req.params.id} tidak ditemukan.` })
  }

  if (nip_pegawai && laporan.nip_pegawai !== nip_pegawai) {
    return res.status(403).json({ message: 'Laporan ini bukan milik Anda.' })
  }

  if (photos !== undefined) {
    const foto = normalisasiFoto(photos)
    if (!foto.length) {
      return res.status(400).json({ message: 'Minimal satu bukti foto lapangan wajib diunggah.' })
    }
    laporan.photos = foto
  }

  if (keterangan !== undefined) laporan.keterangan = bersihkanKeterangan(keterangan)
  if (tanggal) laporan.tanggal = tanggal
  laporan.diperbarui_pada = new Date().toISOString()

  res.json({ message: 'Laporan berhasil diperbarui.', laporan })
})

// GET /api/laporan/pegawai/:nip — riwayat laporan seorang pegawai.
// Opsional: ?start=YYYY-MM-DD&end=YYYY-MM-DD untuk filter rentang tanggal.
router.get('/:nip', (req, res) => {
  const { nip } = req.params
  const { start, end } = req.query

  if (!findUserByNip(nip)) {
    return res.status(404).json({ message: `Pegawai dengan NIP ${nip} tidak ditemukan.` })
  }

  const data = laporan_pegawai
    .filter(l => l.nip_pegawai === nip)
    .filter(l => (!start || l.tanggal >= start) && (!end || l.tanggal <= end))
    .sort((a, b) => b.tanggal.localeCompare(a.tanggal) || b.id - a.id)

  res.json({ total: data.length, data })
})

export default router
