import { useState } from 'react'
import Modal from './Modal'
import IkonPengguna from './IkonPengguna'
import { useApp } from '../context/AppContext'
import { useToast } from './ToastProvider'
import { LABEL_PERAN } from '../supabase/skema'

const PANJANG_MIN = 6

export default function ProfilModal({ onClose }) {
  const { user, ubahPassword, errorTerakhir } = useApp()
  const toast = useToast()
  const [lama, setLama] = useState('')
  const [baru, setBaru] = useState('')
  const [konfirmasi, setKonfirmasi] = useState('')
  const [menyimpan, setMenyimpan] = useState(false)
  const [gagal, setGagal] = useState('')

  const terlaluPendek = baru.length > 0 && baru.length < PANJANG_MIN
  const tidakCocok = konfirmasi.length > 0 && baru !== konfirmasi
  const samaDenganLama = baru.length > 0 && baru === lama
  const siap = lama.length > 0 && baru.length >= PANJANG_MIN && baru === konfirmasi && !samaDenganLama

  const info = [
    ['Nama Lengkap', user?.nama],
    ['NIP', user?.nip],
    ['Unit Kerja', user?.nama_bidang],
    ['Peran', LABEL_PERAN[user?.role] ?? user?.role],
  ]

  const simpan = async (e) => {
    e.preventDefault()
    if (!siap || menyimpan) return
    setGagal('')
    setMenyimpan(true)
    const hasil = await ubahPassword(lama, baru)
    setMenyimpan(false)

    if (!hasil.berhasil) {
      const pesan = hasil.sebab === 'password-lama'
        ? 'Password lama salah!'
        : (errorTerakhir || 'Password gagal diubah.')
      setGagal(pesan)
      toast(pesan, 'gagal')
      return
    }

    toast('Password berhasil diubah!')
    onClose()
  }

  return (
    <Modal title="Profil & Pengaturan" onClose={onClose}>
      <div className="flex items-center gap-3 border-b border-slate-100 pb-4">
        <span className="grid h-12 w-12 shrink-0 place-items-center rounded-full bg-navy text-gold">
          <IkonPengguna className="h-6 w-6" />
        </span>
        <div className="min-w-0">
          <b className="block truncate text-sm text-navy">{user?.nama ?? '—'}</b>
          <span className="font-mono text-[10px] text-slate-500">{user?.nip ?? '—'}</span>
        </div>
      </div>

      <div className="mt-4 space-y-3 rounded-lg bg-slate-50 p-4">
        {info.map(([label, nilai]) => (
          <div key={label} className="flex items-start justify-between gap-4 text-sm">
            <span className="shrink-0 text-slate-500">{label}</span>
            <b className="min-w-0 text-right text-navy [overflow-wrap:anywhere]">{nilai || '—'}</b>
          </div>
        ))}
      </div>

      <form onSubmit={simpan} className="mt-6 border-t border-slate-100 pt-5">
        <h3 className="text-xs font-bold text-navy">Ubah Password</h3>
        <p className="mt-1 text-sm text-slate-500">Password lama diperlukan untuk memastikan perubahan dilakukan oleh Anda sendiri.</p>

        <label className="mt-4 block">
          <span className="mb-2 block text-xs font-bold text-slate-700">Password Lama</span>
          <input type="password" value={lama} onChange={e => setLama(e.target.value)} className="input-official" placeholder="Password yang sedang dipakai" autoComplete="current-password" required />
        </label>

        <label className="mt-5 block">
          <span className="mb-2 block text-xs font-bold text-slate-700">Password Baru</span>
          <input type="password" value={baru} onChange={e => setBaru(e.target.value)} className="input-official" placeholder={`Minimal ${PANJANG_MIN} karakter`} autoComplete="new-password" minLength={PANJANG_MIN} required />
          {terlaluPendek && <span className="mt-1 block text-[11px] font-semibold text-rose-600">Password minimal {PANJANG_MIN} karakter.</span>}
          {samaDenganLama && <span className="mt-1 block text-[11px] font-semibold text-rose-600">Password baru harus berbeda dari password lama.</span>}
        </label>

        <label className="mt-5 block">
          <span className="mb-2 block text-xs font-bold text-slate-700">Konfirmasi Password Baru</span>
          <input type="password" value={konfirmasi} onChange={e => setKonfirmasi(e.target.value)} className="input-official" placeholder="Ulangi password baru" autoComplete="new-password" required />
          {tidakCocok && <span className="mt-1 block text-[11px] font-semibold text-rose-600">Konfirmasi password belum sama.</span>}
        </label>

        {gagal && <p className="mt-4 rounded-lg bg-rose-50 px-4 py-3 text-xs font-semibold text-rose-700">{gagal}</p>}

        <div className="mt-6 flex flex-col-reverse gap-3 border-t border-slate-100 pt-5 sm:flex-row sm:items-center sm:justify-between">
          <button type="button" onClick={onClose} className="text-xs font-bold text-slate-500 hover:text-navy">Tutup</button>
          <button type="submit" disabled={!siap || menyimpan} className="rounded-lg bg-navy px-5 py-3 text-sm font-bold text-white shadow-[0_4px_12px_rgba(26,54,93,.2)] transition hover:bg-navy-deep disabled:opacity-45">
            {menyimpan ? 'Menyimpan…' : 'Simpan Password'}
          </button>
        </div>
      </form>
    </Modal>
  )
}
