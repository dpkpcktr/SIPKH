import { Router } from 'express'
import { laporan_bidang } from '../data/mockData.js'
import { enrichLaporanBidang, urutTerbaru, statistikLaporanBidang } from '../utils/laporanBidangView.js'

const router = Router()

// GET /api/laporan/sekretaris — seluruh laporan bidang untuk dibaca Sekretaris.
//
// Alur ini tanpa persetujuan: Sekretaris hanya melihat PDF final, sehingga
// tidak ada lagi endpoint untuk menyetujui atau mengembalikan laporan.
router.get('/', (req, res) => {
  const data = laporan_bidang.map(enrichLaporanBidang).sort(urutTerbaru)

  res.json({ statistik: statistikLaporanBidang(), total: data.length, data })
})

export default router
