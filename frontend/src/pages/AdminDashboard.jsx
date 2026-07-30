import { useEffect, useMemo, useState } from 'react'
import { useApp } from '../context/AppContext'
import { useToast } from '../components/ToastProvider'
import Metric from '../components/Metric'
import { DAFTAR_BIDANG, DOMAIN_EMAIL, KOLOM, LABEL_PERAN, PERAN } from '../supabase/skema'
import { formatTanggalPanjang, todayIso } from '../utils/date'

const P = KOLOM.profil

const KOSONG = { password: '', nip: '', nama: '', role: PERAN.pegawai, bidang: '' }

const NADA_PERAN = {
  [PERAN.admin]: 'border-slate-200 bg-slate-100 text-slate-700',
  [PERAN.sekretaris]: 'border-amber-200 bg-amber-50 text-amber-800',
  [PERAN.kabag]: 'border-emerald-200 bg-emerald-50 text-emerald-800',
  [PERAN.pegawai]: 'border-slate-200 bg-slate-50 text-slate-600',
}

export default function AdminDashboard({ page }) {
  const { user, daftarPengguna, tambahPegawai, refreshDaftarPengguna, errorTerakhir } = useApp()
  const toast = useToast()
  const [form, setForm] = useState(KOSONG)
  const [menyimpan, setMenyimpan] = useState(false)

  useEffect(() => { refreshDaftarPengguna() }, [refreshDaftarPengguna])

  const ubah = (kunci) => (e) => setForm(prev => ({ ...prev, [kunci]: e.target.value }))

  const rekap = useMemo(() => ({
    total: daftarPengguna.length,
    pegawai: daftarPengguna.filter(p => p[P.role] === PERAN.pegawai).length,
    bidang: new Set(daftarPengguna.map(p => p[P.bidang]).filter(Boolean)).size,
  }), [daftarPengguna])

  const lengkap = form.password && form.nip && form.nama && form.bidang

  const simpan = async (e) => {
    e.preventDefault()
    if (!lengkap || menyimpan) return
    setMenyimpan(true)
    const hasil = await tambahPegawai(form)
    setMenyimpan(false)

    if (!hasil.berhasil) {
      toast(`Gagal menambah pegawai: ${hasil.pesan || errorTerakhir || 'penyebab tidak diketahui'}`, 'gagal')
      return
    }

    setForm(KOSONG)
    if (hasil.adminTergusur) {
      toast('Pegawai berhasil ditambahkan. Silakan login kembali sebagai Admin')
      return
    }
    toast('Pegawai berhasil ditambahkan')
    if (hasil.perluKonfirmasi) {
      toast('Akun baru masih menunggu konfirmasi email sebelum dapat login', 'gagal')
    }
  }

  return <main className="flex-1 overflow-y-auto p-4 sm:p-7"><div className="mx-auto max-w-6xl space-y-6">

    {page === 'dashboard' && <>
      <section className="relative overflow-hidden rounded-xl bg-navy px-6 py-7 text-white"><div className="absolute -right-12 -top-16 h-52 w-52 rounded-full border-[28px] border-gold/10" /><div className="relative"><p className="text-[10px] font-bold tracking-[.16em] text-gold">MANAJEMEN PENGGUNA · {formatTanggalPanjang(todayIso()).toUpperCase()}</p><h2 className="mt-2 font-serif text-2xl font-bold">Kelola akun pengguna SIPKH.</h2><p className="mt-2 max-w-xl text-sm leading-6 text-blue-100">Tambahkan akun pegawai baru dan tinjau seluruh pengguna yang terdaftar pada sistem.</p></div></section>
      <div className="grid gap-4 sm:grid-cols-3"><Metric label="Total pengguna" value={rekap.total} note={`terdaftar di ${user?.nama_bidang ? 'sistem' : 'sistem'}`} /><Metric label="Pegawai" value={rekap.pegawai} note="berperan pegawai" tone="green" /><Metric label="Unit kerja" value={rekap.bidang} note="bidang berbeda" tone="gold" /></div>
    </>}

    <section className="official-card overflow-hidden">
      <div className="border-b border-slate-200 px-6 py-5">
        <h2 className="font-serif text-lg font-bold text-navy">Daftar Pengguna</h2>
        <p className="mt-1 text-sm text-slate-500">Seluruh akun yang terdaftar pada tabel profiles.</p>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full min-w-[760px] text-sm">
          <thead>
            <tr className="table-head">
              <th className="px-6 py-3">Nama Lengkap</th>
              <th className="px-4 py-3">NIP</th>
              <th className="px-4 py-3">Peran</th>
              <th className="px-6 py-3">Unit Kerja</th>
            </tr>
          </thead>
          <tbody>
            {daftarPengguna.map(p => (
              <tr key={p[P.id]} className="border-b border-slate-100 transition hover:bg-slate-50">
                <td className="px-6 py-4"><b className="text-sm text-navy">{p[P.nama] || '—'}</b></td>
                <td className="px-4 py-4 font-mono text-[11px] text-slate-500">{p[P.nip] || '—'}</td>
                <td className="px-4 py-4"><span className={`status ${NADA_PERAN[p[P.role]] ?? NADA_PERAN[PERAN.pegawai]}`}><i className="h-1.5 w-1.5 rounded-full bg-current" />{LABEL_PERAN[p[P.role]] ?? p[P.role]}</span></td>
                <td className="px-6 py-4 text-slate-600">{p[P.bidang] || '—'}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {daftarPengguna.length === 0 && <p className="py-10 text-center text-sm text-slate-500">Belum ada pengguna terdaftar.</p>}
    </section>

    <section className="official-card overflow-hidden">
      <div className="border-b border-slate-200 px-6 py-5">
        <h2 className="font-serif text-lg font-bold text-navy">Tambah Pegawai Baru</h2>
        <p className="mt-1 text-sm text-slate-500">Akun dibuat melalui Supabase Auth, lalu datanya dicatat pada tabel profiles.</p>
      </div>

      <form onSubmit={simpan} className="space-y-5 p-6">
        <div className="grid gap-5 sm:grid-cols-2">
          <label className="block">
            <span className="mb-2 block text-xs font-bold text-slate-700">NIP</span>
            <input value={form.nip} onChange={ubah('nip')} className="input-official" placeholder="18 digit NIP" required />
            <span className="mt-1 block text-[11px] text-slate-500">Akun login dibentuk otomatis: {(form.nip || 'NIP') + DOMAIN_EMAIL}</span>
          </label>

          <label className="block">
            <span className="mb-2 block text-xs font-bold text-slate-700">Password</span>
            <input type="password" value={form.password} onChange={ubah('password')} className="input-official" placeholder="Minimal 6 karakter" minLength={6} required />
          </label>

          <label className="block">
            <span className="mb-2 block text-xs font-bold text-slate-700">Nama Lengkap</span>
            <input value={form.nama} onChange={ubah('nama')} className="input-official" placeholder="Nama beserta gelar" required />
          </label>

          <label className="block">
            <span className="mb-2 block text-xs font-bold text-slate-700">Peran</span>
            <select value={form.role} onChange={ubah('role')} className="input-official [color-scheme:light]">
              <option value={PERAN.pegawai}>{LABEL_PERAN[PERAN.pegawai]}</option>
              <option value={PERAN.kabag}>{LABEL_PERAN[PERAN.kabag]}</option>
              <option value={PERAN.sekretaris}>{LABEL_PERAN[PERAN.sekretaris]}</option>
              <option value={PERAN.admin}>{LABEL_PERAN[PERAN.admin]}</option>
            </select>
          </label>

          <label className="block">
            <span className="mb-2 block text-xs font-bold text-slate-700">Unit Kerja</span>
            <select value={form.bidang} onChange={ubah('bidang')} className="input-official [color-scheme:light]" required>
              <option value="" className="bg-white text-slate-800">Pilih unit kerja…</option>
              {DAFTAR_BIDANG.map(b => <option key={b} value={b} className="bg-white text-slate-800">{b}</option>)}
            </select>
          </label>
        </div>

        <div className="flex flex-col-reverse gap-3 border-t border-slate-100 pt-5 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-xs text-slate-500">Akun baru langsung dapat digunakan setelah proses konfirmasi email selesai.</p>
          <button type="submit" disabled={!lengkap || menyimpan} className="rounded-lg bg-navy px-5 py-3 text-sm font-bold text-white shadow-[0_4px_12px_rgba(26,54,93,.2)] transition hover:bg-navy-deep disabled:opacity-45">
            {menyimpan ? 'Menyimpan…' : 'Tambah Pegawai'}
          </button>
        </div>
      </form>
    </section>

  </div></main>
}
