import { Router } from 'express'
import { laporan_pegawai, findUserByNip, nextId } from '../data/mockData.js'
import { normalisasiFoto } from '../utils/foto.js'
import { todayIso } from '../utils/tanggal.js'

const router = Router()

// Keterangan bersifat opsional dan disimpan sebagai teks polos — React meng-escape
// sendiri saat merender, jadi tidak perlu sanitasi HTML.
const MAKS_KETERANGAN = 2000

const bersihkanKeterangan = (nilai) =>
  typeof nilai === 'string' ? nilai.trim().slice(0, MAKS_KETERANGAN) : ''

// Laporan yang sudah dikompilasi Kepala Bidang terkunci: tidak bisa diubah
// maupun dihapus pegawai. Aturan ini ditegakkan di server, bukan hanya di UI.
const pesanTerkunci = 'Laporan sudah dikompilasi Kepala Bidang sehingga tidak dapat diubah atau dihapus.'

// POST /api/laporan/pegawai — pegawai mengunggah lampiran bukti kinerja.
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
    return res.status(400).json({ message: 'Minimal satu lampiran bukti kinerja wajib diunggah.' })
  }

  const laporan = {
    id: nextId(laporan_pegawai),
    nip_pegawai,
    tanggal: tanggal || todayIso(),
    keterangan: bersihkanKeterangan(keterangan),
    photos: foto,
    // Penanda internal: belum ikut kompilasi Kepala Bidang mana pun.
    isCompiled: false,
    dibuat_pada: new Date().toISOString(),
  }

  laporan_pegawai.push(laporan)
  res.status(201).json({ message: 'Lampiran bukti kinerja berhasil dikirim.', laporan })
})

// PUT /api/laporan/pegawai/:id — pegawai memperbaiki laporannya sendiri.
router.put('/:id', (req, res) => {
  const { nip_pegawai, keterangan, photos, tanggal } = req.body ?? {}

  const laporan = laporan_pegawai.find(l => l.id === Number(req.params.id))
  if (!laporan) {
    return res.status(404).json({ message: `Laporan dengan id ${req.params.id} tidak ditemukan.` })
  }

  if (nip_pegawai && laporan.nip_pegawai !== nip_pegawai) {
    return res.status(403).json({ message: 'Laporan ini bukan milik Anda.' })
  }

  if (laporan.isCompiled) {
    return res.status(409).json({ message: pesanTerkunci, isCompiled: true })
  }

  if (photos !== undefined) {
    const foto = normalisasiFoto(photos)
    if (!foto.length) {
      return res.status(400).json({ message: 'Minimal satu lampiran bukti kinerja wajib diunggah.' })
    }
    laporan.photos = foto
  }

  if (keterangan !== undefined) laporan.keterangan = bersihkanKeterangan(keterangan)
  if (tanggal) laporan.tanggal = tanggal
  laporan.diperbarui_pada = new Date().toISOString()

  res.json({ message: 'Laporan berhasil diperbarui.', laporan })
})

// DELETE /api/laporan/pegawai/:id — pegawai menghapus laporannya sendiri.
router.delete('/:id', (req, res) => {
  const { nip_pegawai } = req.body ?? {}
  const indeks = laporan_pegawai.findIndex(l => l.id === Number(req.params.id))

  if (indeks === -1) {
    return res.status(404).json({ message: `Laporan dengan id ${req.params.id} tidak ditemukan.` })
  }

  const laporan = laporan_pegawai[indeks]

  if (nip_pegawai && laporan.nip_pegawai !== nip_pegawai) {
    return res.status(403).json({ message: 'Laporan ini bukan milik Anda.' })
  }

  if (laporan.isCompiled) {
    return res.status(409).json({ message: pesanTerkunci, isCompiled: true })
  }

  laporan_pegawai.splice(indeks, 1)
  res.json({ message: 'Laporan berhasil dihapus.', id: laporan.id })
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
