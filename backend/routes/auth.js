import { Router } from 'express'
import { findUserByNip, sanitizeUser } from '../data/mockData.js'

const router = Router()

// POST /api/auth/login — validasi NIP + password, kembalikan user tanpa password.
router.post('/login', (req, res) => {
  const { nip, password } = req.body ?? {}

  if (!nip || !password) {
    return res.status(400).json({ message: 'NIP dan password wajib diisi.' })
  }

  const user = findUserByNip(String(nip).trim())

  // Pesan error disamakan agar tidak membocorkan NIP mana yang terdaftar.
  if (!user || user.password !== password) {
    return res.status(401).json({ message: 'NIP atau password salah.' })
  }

  res.json({ message: 'Login berhasil.', user: sanitizeUser(user) })
})

export default router
