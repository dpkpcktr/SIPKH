import express from 'express'
import cors from 'cors'

import authRoutes from './routes/auth.js'
import laporanPegawaiRoutes from './routes/laporanPegawai.js'
import laporanBidangRoutes from './routes/laporanBidang.js'
import laporanSekretarisRoutes from './routes/laporanSekretaris.js'
import { bidang } from './data/mockData.js'

const app = express()
const PORT = process.env.PORT || 4000

// Frontend Vite berjalan di port berbeda, jadi CORS dibuka untuk origin lokal.
app.use(cors({
  origin: ['http://localhost:5173', 'http://localhost:8443', 'http://127.0.0.1:5173', 'http://127.0.0.1:8443'],
  credentials: true,
}))
// Lampiran foto dikirim sebagai data URL Base64 di dalam body JSON,
// jadi batas bawaan Express (100 kb) perlu dinaikkan.
app.use(express.json({ limit: '12mb' }))

app.use('/api/auth', authRoutes)
app.use('/api/laporan/pegawai', laporanPegawaiRoutes)
app.use('/api/laporan/bidang', laporanBidangRoutes)
app.use('/api/laporan/sekretaris', laporanSekretarisRoutes)

app.get('/api/bidang', (req, res) => res.json({ total: bidang.length, data: bidang }))
app.get('/api/health', (req, res) => res.json({ status: 'ok', service: 'SIPKH Mock API', time: new Date().toISOString() }))

app.use((req, res) => {
  res.status(404).json({ message: `Endpoint ${req.method} ${req.originalUrl} tidak ditemukan.` })
})

app.use((err, req, res, next) => {
  // Body JSON yang rusak dilempar oleh express.json() sebagai SyntaxError.
  if (err instanceof SyntaxError && 'body' in err) {
    return res.status(400).json({ message: 'Body request bukan JSON yang valid.' })
  }
  if (err?.type === 'entity.too.large') {
    return res.status(413).json({ message: 'Lampiran terlalu besar. Kecilkan atau kurangi jumlah foto.' })
  }
  console.error(err)
  res.status(500).json({ message: 'Terjadi kesalahan pada server.' })
})

app.listen(PORT, () => {
  console.log(`SIPKH Mock API berjalan di http://localhost:${PORT}`)
})

export default app
